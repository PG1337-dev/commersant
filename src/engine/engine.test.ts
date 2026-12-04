import { describe, expect, it } from 'vitest';
import {
  breakTermDeposit,
  depositDemand,
  forceLiquidate,
  getMaxLoanLimit,
  openTermDeposit,
  repayLoan,
  takeLoan,
  withdrawAllDemand,
  withdrawDemand,
} from './bank';
import { resolveEventChoice } from './events';
import {
  buyAsset,
  buyClubInsider,
  buyColdWallet,
  buyProperty,
  buyVehicle,
  createInitialState,
  payTaxes,
  sellAsset,
  sellProperty,
  stepDay,
  TRADE_FEE_RATE,
} from './simulation';
import { calcNetWorth, pushModal } from './utils';

function makeSeededRng(seed = 42): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

describe('Kommersant 202X core engine', () => {
  it('initializes all 9 assets including BTC and Gold (XAU)', () => {
    const state = createInitialState(makeSeededRng(1));
    expect(Object.keys(state.assets)).toHaveLength(9);
    expect(state.assets.BTC.price).toBeGreaterThan(0);
    expect(state.assets.XAU.price).toBeGreaterThan(0);
    expect(state.assets.XAU.history.length).toBe(45);
    expect(calcNetWorth(state)).toBeGreaterThan(50000);
  });

  it('buys and sells assets with 0.15% fee and tracks realized profit', () => {
    const state = createInitialState(makeSeededRng(2));
    const startCash = state.cash;
    const xauPrice = state.assets.XAU.price;

    expect(buyAsset(state, 'XAU', 2)).toBeNull();
    expect(state.assets.XAU.quantity).toBe(2);
    const expectedBuyCost = xauPrice * 2 * (1 + TRADE_FEE_RATE);
    expect(state.cash).toBeCloseTo(startCash - expectedBuyCost, 2);

    state.assets.XAU.price = xauPrice + 200;
    expect(sellAsset(state, 'XAU', 2)).toBeNull();
    expect(state.assets.XAU.quantity).toBe(0);
    const expectedSellProceeds = (xauPrice + 200) * 2 * (1 - TRADE_FEE_RATE);
    expect(state.tax.realizedProfitQuarter).toBeCloseTo(
      expectedSellProceeds - expectedBuyCost,
      2
    );
  });

  it('blocks micro-quantity rounding exploits and zero-cash free buys', () => {
    const state = createInitialState(makeSeededRng(10));
    state.assets.BTC.quantity = 1;
    state.assets.BTC.avgBuyPrice = state.assets.BTC.price;
    const cashBefore = state.cash;

    // Micro sell < 1e-6 must be rejected (no free cash dupe)
    expect(sellAsset(state, 'BTC', 0.0000004)).not.toBeNull();
    expect(state.cash).toBe(cashBefore);
    expect(state.assets.BTC.quantity).toBe(1);

    // Micro buy < 1e-6 must be rejected
    expect(buyAsset(state, 'BTC', 0.00000051)).not.toBeNull();

    // $0 cash cannot buy $0.0099 worth of MEME
    state.cash = 0;
    expect(buyAsset(state, 'MEME', 0.04)).not.toBeNull();
  });

  it('rejects NaN inputs in bank and pays out accrued interest on withdrawAllDemand', () => {
    const state = createInitialState(makeSeededRng(11));
    expect(depositDemand(state, Number.NaN)).not.toBeNull();
    expect(withdrawDemand(state, Number.NaN)).not.toBeNull();
    expect(openTermDeposit(state, Number.NaN, 90)).not.toBeNull();
    expect(takeLoan(state, Number.NaN, 30)).not.toBeNull();
    expect(Number.isFinite(state.cash)).toBe(true);

    // Withdraw all includes accrued demand interest
    state.bank.demandDeposit = 5000;
    state.bank.accruedDemandInterest = 12.5;
    const cashBefore = state.cash;
    expect(withdrawAllDemand(state)).toBeNull();
    expect(state.bank.demandDeposit).toBe(0);
    expect(state.bank.accruedDemandInterest).toBe(0);
    expect(state.cash).toBeCloseTo(cashBefore + 5012.5, 2);
  });

  it('liquidates only the needed fraction of an asset stack and denies loans to bankrupt players', () => {
    const state = createInitialState(makeSeededRng(12));
    state.cash = 0;
    state.bank.demandDeposit = 0;
    state.assets.BTC.price = 100000;
    state.assets.BTC.quantity = 10; // $1,000,000 position
    state.assets.BTC.avgBuyPrice = 100000;

    // Need $800 -> should sell ~0.01 BTC at 20% discount, NOT all 10 BTC!
    forceLiquidate(state, 800);
    expect(state.cash).toBeGreaterThanOrEqual(800);
    expect(state.assets.BTC.quantity).toBeGreaterThan(9.98);

    // Bankrupt player gets $0 loan limit
    state.cash = -50000;
    state.assets.BTC.quantity = 0;
    state.assets.OIL.quantity = 0;
    state.properties.studio = 0;
    state.vehicle = 'none';
    expect(getMaxLoanLimit(state)).toBe(0);
  });

  it('blocks bank, club, and property actions while hospitalized', () => {
    const rng = makeSeededRng(13);
    const state = createInitialState(rng);
    state.cash = 100000;
    state.vehicle = 'business';
    state.hospitalDaysLeft = 5;

    expect(depositDemand(state, 1000)).not.toBeNull();
    expect(buyProperty(state, 'studio')).not.toBeNull();
    expect(buyVehicle(state, 'supercar')).not.toBeNull();
    expect(buyClubInsider(state, 'standard', rng)).not.toBeNull();
    expect(buyColdWallet(state)).not.toBeNull();
  });

  it('handles bank deposits, term deposits, loans, and interest over 90 days', () => {
    const rng = makeSeededRng(4);
    const state = createInitialState(rng);
    state.cash = 20000;

    expect(depositDemand(state, 5000)).toBeNull();
    expect(withdrawDemand(state, 2000)).toBeNull();
    expect(openTermDeposit(state, 5000, 90)).toBeNull();

    expect(takeLoan(state, 10000, 30)).toBeNull();
    const loanId = state.bank.loans[0].id;
    expect(repayLoan(state, loanId)).toBeNull();

    const initialDemand = state.bank.demandDeposit;
    for (let i = 0; i < 95; i++) {
      state.activeModal = null;
      state.modalQueue = [];
      stepDay(state, rng);
    }

    expect(state.bank.demandDeposit).toBeGreaterThan(initialDemand);
    expect(state.bank.termDeposits).toHaveLength(0);
  });

  it('handles property, vehicles, cold wallet, insider tips, and taxes', () => {
    const rng = makeSeededRng(5);
    const state = createInitialState(rng);
    state.cash = 200000;

    expect(buyProperty(state, 'studio')).toBeNull();
    expect(state.properties.studio).toBe(2);

    expect(buyColdWallet(state)).toBeNull();
    expect(state.coldWalletOwned).toBe(true);

    expect(buyClubInsider(state, 'standard', rng)).not.toBeNull();
    expect(buyVehicle(state, 'business')).toBeNull();
    expect(buyClubInsider(state, 'standard', rng)).toBeNull();
    expect(state.scheduledShocks).toHaveLength(1);

    state.tax.unpaidTax = 500;
    expect(payTaxes(state)).toBeNull();
    expect(state.tax.unpaidTax).toBe(0);
  });

  it('queues same-day modals in FIFO order and resolves interactive events cleanly', () => {
    const state = createInitialState(makeSeededRng(20));
    const cashBefore = state.cash;

    pushModal(state, {
      id: 'm1',
      title: 'Inherit',
      category: 'news',
      body: 'Uncle left money',
      choices: [{ id: 'inherit_accept', label: 'Accept' }],
      payload: { kind: 'inherit', amount: 5000 },
    });
    pushModal(state, {
      id: 'm2',
      title: 'Tax Decree',
      category: 'tax',
      body: 'Rate changed',
      choices: [{ id: 'tax_decree', label: 'OK' }],
      payload: { kind: 'tax_decree', newRate: 0.22 },
    });

    expect(state.activeModal?.id).toBe('m1');
    expect(state.modalQueue).toHaveLength(1);

    resolveEventChoice(state, 'inherit_accept');
    expect(state.cash).toBe(cashBefore + 5000);
    expect(state.activeModal?.id).toBe('m2');

    resolveEventChoice(state, 'tax_decree');
    expect(state.tax.rate).toBe(0.22);
    expect(state.activeModal).toBeNull();
  });

  it('triggers hospital pneumonia without housing, court seizure on overdue loans, and term deposit breaks', () => {
    const rng = makeSeededRng(21);
    const state = createInitialState(rng);

    // Test breaking term deposit returns principal
    openTermDeposit(state, 2000, 90);
    const depId = state.bank.termDeposits[0].id;
    const cashBeforeBreak = state.cash;
    expect(breakTermDeposit(state, depId)).toBeNull();
    expect(state.cash).toBe(cashBeforeBreak + 2000);

    // Sell only studio -> health decays every 30 days -> hospital by day 60
    expect(sellProperty(state, 'studio')).toBeNull();
    expect(takeLoan(state, 5000, 30)).toBeNull();

    let sawHospital = false;
    let sawCourt = false;
    for (let i = 0; i < 65; i++) {
      if (state.activeModal) {
        if (state.activeModal.category === 'health') sawHospital = true;
        if (state.activeModal.category === 'court') sawCourt = true;
        resolveEventChoice(state, state.activeModal.choices[0].id, rng);
      }
      stepDay(state, rng);
    }

    expect(sawCourt).toBe(true);
    expect(sawHospital).toBe(true);
  });
});
