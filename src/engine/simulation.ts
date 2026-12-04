import { getDict } from '../i18n';
import {
  ASSET_LIST,
  COLD_WALLET_PRICE,
  PROPERTY_LIST,
  PROPERTY_MAP,
  VEHICLE_MAP,
} from './assets';
import { forceLiquidate, stepBankDay } from './bank';
import {
  CLUB_TIERS,
  HOSPITAL_BILL,
  HOSPITAL_DAYS,
  LIVING_COST_MONTHLY,
  PROPERTY_SELL_RATE,
  PROPERTY_TAX_QUARTERLY_RATE,
  TAX_FREEZE_DAYS,
  TAX_GRACE_DAYS,
  TAX_OVERDUE_PENALTY_MULTIPLIER,
  TRADE_FEE_RATE,
  VEHICLE_TRADE_IN_RATE,
} from './constants';
import {
  createInsiderTip,
  maybeTriggerRandomEvent,
  triggerScheduledShocks,
} from './events';
import {
  advanceMarketCycles,
  generateInitialHistory,
  stepMarketPrices,
} from './market';
import type { AssetId, AssetState, GameState, PropertyId, VehicleId } from './types';
import {
  addNews,
  calcNetWorth,
  formatGameDate,
  formatMoney,
  hasResidentialProperty,
  nextId,
  pushModal,
} from './utils';

export { TRADE_FEE_RATE };

export function createInitialState(rng: () => number = Math.random): GameState {
  const d = getDict();
  const assets = {} as Record<AssetId, AssetState>;
  for (const cfg of ASSET_LIST) {
    const history = generateInitialHistory(cfg.id, 45, rng);
    const price = history[history.length - 1];
    assets[cfg.id] = {
      id: cfg.id,
      price,
      prevPrice: history[history.length - 2] ?? price,
      history,
      quantity: 0,
      avgBuyPrice: 0,
    };
  }

  // Starter portfolio homage: 10 barrels of Oil + cash + studio + old sedan
  assets.OIL.quantity = 10;
  assets.OIL.avgBuyPrice = assets.OIL.price;

  const properties = {} as Record<PropertyId, number>;
  for (const prop of PROPERTY_LIST) {
    properties[prop.id] = prop.id === 'studio' ? 1 : 0;
  }

  const state: GameState = {
    day: 1,
    speed: 1,
    cash: 12000,
    health: 100,
    hospitalDaysLeft: 0,
    coldWalletOwned: false,
    assets,
    properties,
    vehicle: 'sedan',
    bank: {
      baseDepositRate: 0.09,
      baseLoanRate: 0.21,
      demandDeposit: 3000,
      accruedDemandInterest: 0,
      termDeposits: [],
      loans: [],
    },
    tax: {
      rate: 0.15,
      realizedProfitQuarter: 0,
      unpaidTax: 0,
      dueDay: null,
      accountFrozenDays: 0,
    },
    macroPhase: 'bull',
    macroDaysLeft: 110,
    cryptoPhase: 'accumulation',
    cryptoDaysLeft: 65,
    impulses: [],
    scheduledShocks: [],
    news: [
      { id: 'init_1', day: 1, dateStr: formatGameDate(1), text: d.newsInit1, tone: 'info' },
      { id: 'init_2', day: 1, dateStr: formatGameDate(1), text: d.newsInit2, tone: 'info' },
    ],
    activeModal: null,
    modalQueue: [],
    netWorthHistory: [],
    peakNetWorth: 0,
    totalTrades: 0,
    gameOver: false,
    gameOverReason: null,
    clubCooldownDay: 0,
    lastSoundCue: 'none',
  };

  const nw = calcNetWorth(state);
  state.netWorthHistory = [nw];
  state.peakNetWorth = nw;
  return state;
}

export function buyAsset(
  state: GameState,
  assetId: AssetId,
  quantity: number
): string | null {
  const d = getDict();
  if (state.hospitalDaysLeft > 0) return d.errHospitalTrade;
  if (state.tax.accountFrozenDays > 0) return d.errAccountFrozen(state.tax.accountFrozenDays);
  if (quantity <= 0 || !Number.isFinite(quantity)) return d.errInvalidQty;

  const qty = Math.floor(quantity * 1e6) / 1e6;
  if (qty <= 0) return d.errTooSmallQty;

  const asset = state.assets[assetId];
  const gross = asset.price * qty;
  const totalCost = gross * (1 + TRADE_FEE_RATE);
  if (totalCost > state.cash + 1e-6) return d.errNotEnoughCashFee;

  const prevQty = asset.quantity;
  const newQty = Number((prevQty + qty).toFixed(6));
  asset.avgBuyPrice =
    newQty > 0 ? (prevQty * asset.avgBuyPrice + totalCost) / newQty : asset.price;
  asset.quantity = newQty;
  state.cash = Math.max(0, state.cash - totalCost);
  state.totalTrades += 1;
  state.lastSoundCue = 'trade';
  return null;
}

export function sellAsset(
  state: GameState,
  assetId: AssetId,
  quantity: number
): string | null {
  const d = getDict();
  if (state.hospitalDaysLeft > 0) return d.errHospitalTrade;
  if (state.tax.accountFrozenDays > 0) return d.errAccountFrozen(state.tax.accountFrozenDays);
  if (quantity <= 0 || !Number.isFinite(quantity)) return d.errInvalidQty;

  const asset = state.assets[assetId];
  const quantized = Math.floor(quantity * 1e6) / 1e6;
  const qty = Math.min(quantized, asset.quantity);
  if (qty <= 0) return d.errNoAsset;

  const gross = asset.price * qty;
  const netProceeds = gross * (1 - TRADE_FEE_RATE);
  const costBasis = asset.avgBuyPrice * qty;
  const profit = netProceeds - costBasis;

  asset.quantity = Number(Math.max(0, asset.quantity - qty).toFixed(6));
  if (asset.quantity < 0.000001) {
    asset.quantity = 0;
    asset.avgBuyPrice = 0;
  }

  state.cash += netProceeds;
  state.tax.realizedProfitQuarter += profit;
  state.totalTrades += 1;
  state.lastSoundCue = 'trade';
  return null;
}

export function buyProperty(state: GameState, propId: PropertyId): string | null {
  const d = getDict();
  if (state.hospitalDaysLeft > 0) return d.errHospitalProperty;
  const prop = PROPERTY_MAP[propId];
  if (state.cash < prop.price) return d.errNotEnoughCashNeed(formatMoney(prop.price));
  state.cash -= prop.price;
  state.properties[propId] += 1;
  state.lastSoundCue = 'trade';
  addNews(state, d.newsPropBought(d.properties[propId], formatMoney(prop.price)), 'good');
  return null;
}

export function sellProperty(state: GameState, propId: PropertyId): string | null {
  const d = getDict();
  if (state.hospitalDaysLeft > 0) return d.errHospitalProperty;
  if (state.properties[propId] <= 0) return d.errNoProperty;
  const prop = PROPERTY_MAP[propId];
  const proceeds = Math.round(prop.price * PROPERTY_SELL_RATE);
  state.properties[propId] -= 1;
  state.cash += proceeds;
  state.lastSoundCue = 'trade';
  addNews(state, d.newsPropSold(d.properties[propId], formatMoney(proceeds)), 'info');
  return null;
}

export function buyVehicle(state: GameState, vehId: VehicleId): string | null {
  const d = getDict();
  if (state.hospitalDaysLeft > 0) return d.errHospitalVehicle;
  if (state.vehicle === vehId) return d.errSameVehicle;
  const target = VEHICLE_MAP[vehId];
  const current = VEHICLE_MAP[state.vehicle];
  const tradeIn = Math.round(current.price * VEHICLE_TRADE_IN_RATE);
  const netCost = target.price - tradeIn;
  if (netCost > state.cash) {
    return d.errVehicleNetCost(formatMoney(netCost), formatMoney(tradeIn));
  }
  state.cash -= netCost;
  state.vehicle = vehId;
  state.lastSoundCue = 'trade';
  addNews(state, d.newsVehUpdated(d.vehicles[vehId]), 'good');
  return null;
}

export function buyColdWallet(state: GameState): string | null {
  const d = getDict();
  if (state.hospitalDaysLeft > 0) return d.errHospitalWallet;
  if (state.coldWalletOwned) return d.errWalletOwned;
  if (state.cash < COLD_WALLET_PRICE) {
    return d.errNotEnoughCashNeed(formatMoney(COLD_WALLET_PRICE));
  }
  state.cash -= COLD_WALLET_PRICE;
  state.coldWalletOwned = true;
  state.lastSoundCue = 'good';
  addNews(state, d.newsWalletBought, 'good');
  return null;
}

export function payTaxes(state: GameState): string | null {
  const d = getDict();
  if (state.tax.unpaidTax <= 0) return d.errNoTaxesDue;
  if (state.cash < state.tax.unpaidTax) {
    return d.errNotEnoughCashNeed(formatMoney(state.tax.unpaidTax));
  }
  const paid = state.tax.unpaidTax;
  state.cash -= paid;
  state.tax.unpaidTax = 0;
  state.tax.dueDay = null;
  state.lastSoundCue = 'good';
  addNews(state, d.newsTaxesPaid(formatMoney(paid)), 'good');
  return null;
}

export function buyClubInsider(
  state: GameState,
  tier: 'standard' | 'vip',
  rng: () => number = Math.random
): string | null {
  const d = getDict();
  if (state.hospitalDaysLeft > 0) return d.errHospitalClub;
  const veh = VEHICLE_MAP[state.vehicle];
  if (state.day < state.clubCooldownDay) {
    return d.errClubCooldown(state.clubCooldownDay - state.day);
  }
  const cfg = CLUB_TIERS[tier];
  if (veh.clubTier < cfg.minVehicleTier) {
    return tier === 'vip' ? d.errClubNeedSupercar : d.errClubNeedBusiness;
  }
  return createInsiderTip(state, cfg.cost, cfg.accuracy, rng);
}

export function stepDay(
  state: GameState,
  rng: () => number = Math.random
): void {
  if (state.gameOver || state.activeModal) return;

  const d = getDict();
  state.lastSoundCue = 'none';
  state.day += 1;

  // 1. Timers: hospital & account freeze
  if (state.hospitalDaysLeft > 0) {
    state.hospitalDaysLeft -= 1;
    if (state.hospitalDaysLeft === 0) {
      state.health = 85;
      addNews(state, d.newsHospitalOut, 'good');
    }
  }
  if (state.tax.accountFrozenDays > 0) {
    state.tax.accountFrozenDays -= 1;
    if (state.tax.accountFrozenDays === 0) {
      addNews(state, d.newsAccountUnfrozen, 'good');
    }
  }

  // 2. Market cycles, scheduled shocks & daily price step
  const { macroChanged, cryptoChanged } = advanceMarketCycles(state, rng);
  if (macroChanged) {
    addNews(
      state,
      d.newsMacroPhase(
        d.macroPhases[state.macroPhase],
        (state.bank.baseDepositRate * 100).toFixed(0)
      ),
      state.macroPhase === 'crisis' ? 'bad' : 'info'
    );
  }
  if (cryptoChanged) {
    addNews(
      state,
      d.newsCryptoPhase(d.cryptoPhases[state.cryptoPhase]),
      state.cryptoPhase === 'winter' ? 'bad' : 'good'
    );
  }

  triggerScheduledShocks(state);
  stepMarketPrices(state, rng);
  stepBankDay(state);
  if (state.gameOver) return;

  // 3. Monthly living costs, rent, property upkeep & housing health check (every 30 days)
  if (state.day % 30 === 0) {
    const vehicleUpkeep = VEHICLE_MAP[state.vehicle].monthlyUpkeep;
    let propUpkeep = 0;
    let rentIncome = 0;

    for (const prop of PROPERTY_LIST) {
      const count = state.properties[prop.id];
      if (count > 0) {
        propUpkeep += count * prop.monthlyUpkeep;
        rentIncome += count * prop.monthlyRent;
      }
    }

    // Subtract rent of cheapest owned residential unit (player lives in it)
    const cheapestOwnedHome = [...PROPERTY_LIST]
      .filter((p) => p.isResidential && state.properties[p.id] > 0)
      .sort((a, b) => a.monthlyRent - b.monthlyRent)[0];
    if (cheapestOwnedHome) {
      rentIncome -= cheapestOwnedHome.monthlyRent;
    }

    const totalExpenses = LIVING_COST_MONTHLY + vehicleUpkeep + propUpkeep;
    const netMonthly = rentIncome - totalExpenses;
    state.cash += netMonthly;
    addNews(
      state,
      d.newsMonthlySummary(
        formatMoney(rentIncome),
        formatMoney(totalExpenses),
        netMonthly >= 0 ? '+' : '',
        formatMoney(netMonthly)
      ),
      netMonthly >= 0 ? 'info' : 'warn'
    );

    // Housing check (homage to 1991 pneumonia without a home)
    if (!hasResidentialProperty(state)) {
      state.health = Math.max(20, state.health - 25);
      if (state.health <= 50 && state.hospitalDaysLeft === 0) {
        state.hospitalDaysLeft = HOSPITAL_DAYS;
        state.cash -= HOSPITAL_BILL;
        state.lastSoundCue = 'bad';
        pushModal(state, {
          id: nextId('hosp'),
          title: d.modalHospitalTitle,
          category: 'health',
          body: d.modalHospitalBody(formatMoney(HOSPITAL_BILL)),
          choices: [{ id: 'ack', label: d.modalHospitalBtn }],
          payload: { kind: 'ack' },
        });
      }
    } else {
      state.health = Math.min(100, state.health + 10);
    }
  }

  // 4. Quarterly dividends & taxes (every 90 days)
  if (state.day % 90 === 0) {
    let totalDiv = 0;
    for (const cfg of ASSET_LIST) {
      if (cfg.dividendYieldAnnual > 0) {
        const asset = state.assets[cfg.id];
        if (asset.quantity > 0) {
          totalDiv += asset.quantity * asset.price * (cfg.dividendYieldAnnual / 4);
        }
      }
    }
    if (totalDiv >= 1) {
      const divRounded = Math.round(totalDiv);
      state.cash += divRounded;
      addNews(state, d.newsDividends(formatMoney(divRounded)), 'good');
    }

    let propTax = 0;
    for (const prop of PROPERTY_LIST) {
      propTax += state.properties[prop.id] * prop.price * PROPERTY_TAX_QUARTERLY_RATE;
    }
    const profitTax =
      state.tax.realizedProfitQuarter > 0
        ? state.tax.realizedProfitQuarter * state.tax.rate
        : 0;
    const totalTax = Math.round(profitTax + propTax);
    state.tax.realizedProfitQuarter = 0;

    if (totalTax > 0) {
      state.tax.unpaidTax += totalTax;
      if (state.tax.dueDay === null) {
        state.tax.dueDay = state.day + TAX_GRACE_DAYS;
      }
      addNews(state, d.newsTaxAssessed(formatMoney(totalTax)), 'warn');
    }
  }

  // 5. Overdue tax enforcement
  if (state.tax.unpaidTax > 0 && state.tax.dueDay !== null && state.day > state.tax.dueDay) {
    const penalty = Math.round(state.tax.unpaidTax * TAX_OVERDUE_PENALTY_MULTIPLIER);
    const soldLog = forceLiquidate(state, penalty);
    state.tax.unpaidTax = 0;
    state.tax.dueDay = null;
    state.tax.accountFrozenDays = TAX_FREEZE_DAYS;

    if (state.cash >= penalty) {
      state.cash -= penalty;
      state.lastSoundCue = 'court';
      pushModal(state, {
        id: nextId('taxcourt'),
        title: d.modalTaxArrestTitle,
        category: 'court',
        body: d.modalTaxArrestBody(
          formatMoney(penalty),
          soldLog.length > 0 ? soldLog.join('\n') : d.liqFallbackCash
        ),
        choices: [{ id: 'ack', label: d.modalTaxArrestBtn }],
        payload: { kind: 'ack' },
      });
    } else {
      state.cash -= penalty;
      state.gameOver = true;
      state.gameOverReason = d.gameOverTax(formatMoney(penalty));
      state.lastSoundCue = 'court';
      return;
    }
  }

  // 6. Random events
  if (!state.gameOver && !state.activeModal) {
    maybeTriggerRandomEvent(state, rng);
  }

  // 7. Track net worth & bankruptcy check on negative cash
  if (state.cash < -500) {
    const soldLog = forceLiquidate(state, 500);
    if (soldLog.length > 0) {
      addNews(state, d.newsCashGapLiquidation(soldLog.join('; ')), 'bad');
    }
    if (state.cash < 0 && calcNetWorth(state) <= 0) {
      state.gameOver = true;
      state.gameOverReason = d.gameOverCashGap(soldLog[0] ?? '');
    }
  }

  const nw = Math.round(calcNetWorth(state));
  if (nw > state.peakNetWorth) state.peakNetWorth = nw;
  if (state.day % 5 === 0 || state.netWorthHistory.length === 0) {
    state.netWorthHistory.push(nw);
    if (state.netWorthHistory.length > 120) {
      state.netWorthHistory.shift();
    }
  }
}
