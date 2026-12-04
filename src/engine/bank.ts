import { getDict } from '../i18n';
import { ASSET_LIST, PROPERTY_LIST, VEHICLE_MAP } from './assets';
import {
  COURT_ASSET_DISCOUNT,
  COURT_PROPERTY_DISCOUNT,
  LOAN_DAILY_PENALTY_MULTIPLIER,
  LOAN_OVERDUE_COURT_DAYS,
  LOAN_RATE_FLOOR,
  MAX_LOANS,
  MAX_TERM_DEPOSITS,
  MIN_LOAN_AMOUNT,
  MIN_TERM_DEPOSIT,
  TERM_DEPOSIT_BONUS,
} from './constants';
import type { GameState } from './types';
import {
  addNews,
  calcLoansDebt,
  calcNetWorth,
  formatMoney,
  nextId,
  pushModal,
} from './utils';

export function getLoanRate(state: GameState, days: 30 | 90 | 180): number {
  const rateAdj = days === 30 ? 0.02 : days === 180 ? -0.02 : 0;
  return Math.max(
    LOAN_RATE_FLOOR,
    Math.round((state.bank.baseLoanRate + rateAdj) * 1000) / 1000
  );
}

export function getMaxLoanLimit(state: GameState): number {
  const netWorth = calcNetWorth(state);
  if (netWorth <= 0) return 0;
  const currentDebt = calcLoansDebt(state);
  const totalCap = Math.min(2_000_000, Math.round(netWorth * 0.65));
  return Math.max(0, totalCap - currentDebt);
}

export function depositDemand(state: GameState, amount: number): string | null {
  const d = getDict();
  if (state.hospitalDaysLeft > 0) return d.errHospitalBank;
  if (!Number.isFinite(amount)) return d.errInvalidAmount;
  const amt = Math.floor(amount);
  if (amt <= 0) return d.errAmountGtZero;
  if (amt > state.cash) return d.errNotEnoughCash;
  state.cash -= amt;
  state.bank.demandDeposit += amt;
  state.lastSoundCue = 'trade';
  addNews(state, d.newsDeposit(formatMoney(amt)), 'info');
  return null;
}

export function withdrawDemand(state: GameState, amount: number): string | null {
  const d = getDict();
  if (state.hospitalDaysLeft > 0) return d.errHospitalBank;
  if (!Number.isFinite(amount)) return d.errInvalidAmount;
  const amt = Math.floor(amount);
  if (amt <= 0) return d.errAmountGtZero;
  if (amt > state.bank.demandDeposit) return d.errNotEnoughDeposit;
  state.bank.demandDeposit -= amt;
  state.cash += amt;
  state.lastSoundCue = 'trade';
  addNews(state, d.newsWithdraw(formatMoney(amt)), 'info');
  return null;
}

export function withdrawAllDemand(state: GameState): string | null {
  const d = getDict();
  if (state.hospitalDaysLeft > 0) return d.errHospitalBank;
  const total = state.bank.demandDeposit + state.bank.accruedDemandInterest;
  if (total <= 0.0001) return d.errEmptyDeposit;
  const payout = Math.round(total * 100) / 100;
  state.bank.demandDeposit = 0;
  state.bank.accruedDemandInterest = 0;
  state.cash += payout;
  state.lastSoundCue = 'trade';
  addNews(state, d.newsWithdrawAll(formatMoney(payout)), 'info');
  return null;
}

export function openTermDeposit(
  state: GameState,
  amount: number,
  days: 90 | 180
): string | null {
  const d = getDict();
  if (state.hospitalDaysLeft > 0) return d.errHospitalBank;
  if (!Number.isFinite(amount)) return d.errInvalidAmount;
  const amt = Math.floor(amount);
  if (amt < MIN_TERM_DEPOSIT) return d.errMinTermDeposit;
  if (amt > state.cash) return d.errNotEnoughCash;
  if (state.bank.termDeposits.length >= MAX_TERM_DEPOSITS) return d.errMaxTermDeposits;

  const annualRate =
    Math.round((state.bank.baseDepositRate + TERM_DEPOSIT_BONUS[days]) * 1000) / 1000;

  state.cash -= amt;
  state.bank.termDeposits.push({
    id: nextId('tdep'),
    principal: amt,
    annualRate,
    startDay: state.day,
    maturityDay: state.day + days,
  });
  state.lastSoundCue = 'trade';
  addNews(
    state,
    d.newsTermOpen(formatMoney(amt), (annualRate * 100).toFixed(1), days),
    'good'
  );
  return null;
}

export function breakTermDeposit(state: GameState, depositId: string): string | null {
  const d = getDict();
  if (state.hospitalDaysLeft > 0) return d.errHospitalBank;
  const idx = state.bank.termDeposits.findIndex((dep) => dep.id === depositId);
  if (idx === -1) return d.errDepositNotFound;
  const dep = state.bank.termDeposits[idx];
  state.bank.termDeposits.splice(idx, 1);
  state.cash += dep.principal;
  state.lastSoundCue = 'trade';
  addNews(state, d.newsTermBreak(formatMoney(dep.principal)), 'warn');
  return null;
}

export function takeLoan(
  state: GameState,
  amount: number,
  days: 30 | 90 | 180
): string | null {
  const d = getDict();
  if (state.hospitalDaysLeft > 0) return d.errHospitalBank;
  if (!Number.isFinite(amount)) return d.errInvalidAmount;
  const amt = Math.floor(amount);
  if (amt < MIN_LOAN_AMOUNT) return d.errMinLoan;
  const limit = getMaxLoanLimit(state);
  if (amt > limit) return d.errLoanLimit(formatMoney(limit));
  if (state.bank.loans.length >= MAX_LOANS) return d.errMaxLoans;

  const annualRate = getLoanRate(state, days);
  const interest = Math.round(amt * annualRate * (days / 365));
  const totalDue = amt + interest;

  state.cash += amt;
  state.bank.loans.push({
    id: nextId('loan'),
    principal: amt,
    totalDue,
    annualRate,
    startDay: state.day,
    dueDay: state.day + days,
    overdueDays: 0,
  });
  state.lastSoundCue = 'trade';
  addNews(
    state,
    d.newsLoanTaken(
      formatMoney(amt),
      days,
      (annualRate * 100).toFixed(1),
      formatMoney(totalDue)
    ),
    'warn'
  );
  return null;
}

export function repayLoan(state: GameState, loanId: string): string | null {
  const d = getDict();
  if (state.hospitalDaysLeft > 0) return d.errHospitalBank;
  const idx = state.bank.loans.findIndex((l) => l.id === loanId);
  if (idx === -1) return d.errLoanNotFound;
  const loan = state.bank.loans[idx];
  if (state.cash < loan.totalDue) {
    return d.errNotEnoughCashNeed(formatMoney(loan.totalDue));
  }
  state.cash -= loan.totalDue;
  state.bank.loans.splice(idx, 1);
  state.lastSoundCue = 'good';
  addNews(state, d.newsLoanRepaid(formatMoney(loan.totalDue)), 'good');
  return null;
}

/**
 * Court forced liquidation (inspired by 1991 Kommersant court bailiffs).
 * Liquidates only the amount needed to reach targetCash.
 */
export function forceLiquidate(state: GameState, targetCash: number): string[] {
  const d = getDict();
  const soldLog: string[] = [];

  // 1. Drain demand deposit
  if (state.cash < targetCash && state.bank.demandDeposit > 0) {
    const take = Math.min(state.bank.demandDeposit, Math.ceil(targetCash - state.cash));
    state.bank.demandDeposit = Math.max(0, state.bank.demandDeposit - take);
    state.cash += take;
    soldLog.push(d.liqDemand(formatMoney(take)));
  }

  // 2. Break term deposits
  while (state.cash < targetCash && state.bank.termDeposits.length > 0) {
    const dep = state.bank.termDeposits.pop();
    if (!dep) break;
    state.cash += dep.principal;
    soldLog.push(d.liqTerm(formatMoney(dep.principal)));
  }

  // 3. Sell only the needed portion of financial assets at court discount
  for (const cfg of ASSET_LIST) {
    if (state.cash >= targetCash) break;
    const asset = state.assets[cfg.id];
    if (asset.quantity > 0 && asset.price > 0) {
      const discountedPrice = asset.price * COURT_ASSET_DISCOUNT;
      const shortfall = targetCash - state.cash;
      const qtyToSell = Math.min(
        asset.quantity,
        Math.ceil((shortfall / discountedPrice) * 1e6) / 1e6
      );
      if (qtyToSell <= 0) continue;

      const proceeds = Math.round(qtyToSell * discountedPrice * 100) / 100;
      const profit = proceeds - qtyToSell * asset.avgBuyPrice;
      asset.quantity = Number(Math.max(0, asset.quantity - qtyToSell).toFixed(6));
      if (asset.quantity < 0.000001) {
        asset.quantity = 0;
        asset.avgBuyPrice = 0;
      }
      state.cash += proceeds;
      state.tax.realizedProfitQuarter += profit;
      soldLog.push(d.liqAsset(cfg.id, formatMoney(proceeds)));
    }
  }

  // 4. Sell properties at court discount (most expensive first)
  const propsDesc = [...PROPERTY_LIST].reverse();
  for (const prop of propsDesc) {
    while (state.cash < targetCash && state.properties[prop.id] > 0) {
      state.properties[prop.id] -= 1;
      const proceeds = Math.round(prop.price * COURT_PROPERTY_DISCOUNT);
      state.cash += proceeds;
      soldLog.push(d.liqProp(d.properties[prop.id], formatMoney(proceeds)));
    }
  }

  // 5. Sell vehicle at court discount
  if (state.cash < targetCash && state.vehicle !== 'none') {
    const veh = VEHICLE_MAP[state.vehicle];
    const proceeds = Math.round(veh.price * COURT_PROPERTY_DISCOUNT);
    const vehLabel = d.vehicles[state.vehicle];
    state.vehicle = 'none';
    state.cash += proceeds;
    soldLog.push(d.liqVeh(vehLabel, formatMoney(proceeds)));
  }

  return soldLog;
}

export function stepBankDay(state: GameState): void {
  const d = getDict();

  // 1. Daily interest on demand deposit
  if (state.bank.demandDeposit > 0) {
    const daily = state.bank.demandDeposit * (state.bank.baseDepositRate / 365);
    state.bank.accruedDemandInterest += daily;
  }

  // Capitalize demand deposit interest every 30 days
  if (state.day % 30 === 0 && state.bank.accruedDemandInterest >= 1) {
    const payout = Math.round(state.bank.accruedDemandInterest);
    state.bank.demandDeposit += payout;
    state.bank.accruedDemandInterest = 0;
    addNews(
      state,
      d.newsDemandInterest(formatMoney(payout), (state.bank.baseDepositRate * 100).toFixed(1)),
      'good'
    );
  }

  // 2. Mature term deposits
  const remainingDeposits = [];
  for (const dep of state.bank.termDeposits) {
    if (state.day >= dep.maturityDay) {
      const days = dep.maturityDay - dep.startDay;
      const interest = Math.round(dep.principal * dep.annualRate * (days / 365));
      const total = dep.principal + interest;
      state.cash += total;
      state.lastSoundCue = 'good';
      addNews(state, d.newsTermMatured(formatMoney(total), formatMoney(interest)), 'good');
    } else {
      remainingDeposits.push(dep);
    }
  }
  state.bank.termDeposits = remainingDeposits;

  // 3. Check overdue loans
  for (let i = state.bank.loans.length - 1; i >= 0; i--) {
    const loan = state.bank.loans[i];
    if (state.day > loan.dueDay) {
      loan.overdueDays += 1;
      loan.totalDue = Math.round(loan.totalDue * LOAN_DAILY_PENALTY_MULTIPLIER);

      if (loan.overdueDays === 1) {
        addNews(state, d.newsLoanOverdue(formatMoney(loan.totalDue)), 'bad');
      }

      if (loan.overdueDays >= LOAN_OVERDUE_COURT_DAYS) {
        const owed = loan.totalDue;
        const soldLog = forceLiquidate(state, owed);
        state.bank.loans.splice(i, 1);

        if (state.cash >= owed) {
          state.cash -= owed;
          state.lastSoundCue = 'court';
          pushModal(state, {
            id: nextId('court'),
            title: d.modalCourtTitle,
            category: 'court',
            body: d.modalCourtBody(
              formatMoney(owed),
              soldLog.length > 0 ? soldLog.join('\n') : d.liqFallbackCash
            ),
            choices: [{ id: 'ack', label: d.modalAck }],
            payload: { kind: 'ack' },
          });
          addNews(state, d.newsCourtSeizure(formatMoney(owed)), 'bad');
        } else {
          state.cash -= owed;
          state.gameOver = true;
          state.gameOverReason = d.gameOverCourt(formatMoney(Math.abs(state.cash)));
          state.lastSoundCue = 'court';
          break;
        }
      }
    }
  }
}
