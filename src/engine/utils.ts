import { getDict, type Locale } from '../i18n';
import { ASSET_LIST, PROPERTY_LIST, VEHICLE_MAP } from './assets';
import { VEHICLE_TRADE_IN_RATE } from './constants';
import type { ActiveEventModal, GameState, NewsItem } from './types';

let idCounter = 1;
export function nextId(prefix: string): string {
  idCounter += 1;
  return `${prefix}_${Date.now().toString(36)}_${idCounter}`;
}

const START_DATE = new Date(Date.UTC(2026, 0, 1));

export function formatGameDate(day: number): string {
  const d = new Date(START_DATE.getTime() + (day - 1) * 86400000);
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = d.getUTCFullYear();
  return `${dd}.${mm}.${yyyy}`;
}

export function formatMoney(amount: number): string {
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(amount);
  if (abs >= 1_000_000_000) {
    return `${sign}$${(abs / 1_000_000_000).toFixed(2)}B`;
  }
  if (abs >= 10_000_000) {
    return `${sign}$${(abs / 1_000_000).toFixed(2)}M`;
  }
  return `${sign}$${Math.round(abs).toLocaleString('en-US')}`;
}

export function formatPrice(price: number): string {
  if (price >= 1000) return `$${Math.round(price).toLocaleString('en-US')}`;
  if (price >= 10) return `$${price.toFixed(2)}`;
  return `$${price.toFixed(4)}`;
}

export function formatQty(qty: number): string {
  if (qty === 0) return '0';
  if (qty >= 100) return qty.toFixed(1);
  if (qty >= 1) return qty.toFixed(2);
  return qty.toFixed(4);
}

export function calcPortfolioValue(state: GameState): number {
  let sum = 0;
  for (const cfg of ASSET_LIST) {
    const a = state.assets[cfg.id];
    sum += a.quantity * a.price;
  }
  return sum;
}

export function calcPropertiesValue(state: GameState): number {
  let sum = 0;
  for (const prop of PROPERTY_LIST) {
    sum += (state.properties[prop.id] || 0) * prop.price;
  }
  return sum;
}

export function calcBankDepositsValue(state: GameState): number {
  const termSum = state.bank.termDeposits.reduce((s, d) => s + d.principal, 0);
  return state.bank.demandDeposit + state.bank.accruedDemandInterest + termSum;
}

export function calcLoansDebt(state: GameState): number {
  return state.bank.loans.reduce((s, l) => s + l.totalDue, 0);
}

export function calcVehicleValue(state: GameState): number {
  return Math.round(VEHICLE_MAP[state.vehicle].price * VEHICLE_TRADE_IN_RATE);
}

export function calcNetWorth(state: GameState): number {
  const vehicleVal = calcVehicleValue(state);
  return (
    state.cash +
    calcPortfolioValue(state) +
    calcPropertiesValue(state) +
    vehicleVal +
    calcBankDepositsValue(state) -
    calcLoansDebt(state) -
    state.tax.unpaidTax
  );
}

export function pushModal(state: GameState, modal: ActiveEventModal): void {
  if (!state.modalQueue) state.modalQueue = [];
  if (!state.activeModal) {
    state.activeModal = modal;
  } else {
    state.modalQueue.push(modal);
  }
}

export function hasResidentialProperty(state: GameState): boolean {
  return PROPERTY_LIST.some((p) => p.isResidential && (state.properties[p.id] || 0) > 0);
}

export function getPlayerRank(netWorth: number, locale?: Locale): string {
  const r = getDict(locale).ranks;
  if (netWorth < 0) return r.bankrupt;
  if (netWorth < 25_000) return r.beginner;
  if (netWorth < 100_000) return r.investor;
  if (netWorth < 350_000) return r.merchant;
  if (netWorth < 1_000_000) return r.shark;
  if (netWorth < 5_000_000) return r.millionaire;
  if (netWorth < 25_000_000) return r.whale;
  if (netWorth < 100_000_000) return r.tycoon;
  return r.oligarch;
}

export function addNews(
  state: GameState,
  text: string,
  tone: NewsItem['tone'] = 'info'
): void {
  state.news.unshift({
    id: nextId('news'),
    day: state.day,
    dateStr: formatGameDate(state.day),
    text,
    tone,
  });
  if (state.news.length > 60) {
    state.news.length = 60;
  }
}
