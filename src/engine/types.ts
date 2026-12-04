export type AssetCategory = 'crypto' | 'stock' | 'commodity';

export type AssetId =
  | 'BTC'
  | 'ETH'
  | 'MEME'
  | 'NVDA'
  | 'TSLA'
  | 'AAPL'
  | 'SPY'
  | 'OIL'
  | 'XAU';

export interface AssetConfig {
  id: AssetId;
  name: string;
  category: AssetCategory;
  initialPrice: number;
  minPrice: number;
  dailyVolatility: number;
  baseAnnualDrift: number;
  dividendYieldAnnual: number; // quarterly payout for stocks/ETF
  meanRevertPrice?: number; // for commodities like OIL
  safeHaven?: boolean; // XAU rises during crises
  cryptoBeta?: number; // sensitivity to crypto cycle
  marketBeta?: number; // sensitivity to macro stock cycle
  description: string;
}

export interface AssetState {
  id: AssetId;
  price: number;
  prevPrice: number;
  history: number[]; // last 90 days of prices
  quantity: number;
  avgBuyPrice: number;
}

export type PropertyId = 'studio' | 'apartment' | 'penthouse' | 'office';

export interface PropertyConfig {
  id: PropertyId;
  name: string;
  price: number;
  monthlyRent: number; // income if extra or commercial
  monthlyUpkeep: number;
  isResidential: boolean;
  prestige: number;
}

export type VehicleId = 'none' | 'sedan' | 'business' | 'supercar';

export interface VehicleConfig {
  id: VehicleId;
  name: string;
  price: number;
  monthlyUpkeep: number;
  clubTier: 0 | 1 | 2; // 0 = no club, 1 = club, 2 = VIP club
}

export type MacroPhase = 'bull' | 'bubble' | 'crisis' | 'recovery';
export type CryptoPhase = 'bullrun' | 'mania' | 'winter' | 'accumulation';

export interface PriceImpulse {
  id: string;
  assetId: AssetId;
  dailyDrift: number;
  daysLeft: number;
  label: string;
}

export interface ScheduledShock {
  id: string;
  triggerDay: number;
  assetId: AssetId;
  dailyDrift: number;
  durationDays: number;
  headline: string;
  isPositive: boolean;
  isFake?: boolean; // false insider tip
}

export interface TermDeposit {
  id: string;
  principal: number;
  annualRate: number;
  startDay: number;
  maturityDay: number;
}

export interface Loan {
  id: string;
  principal: number;
  totalDue: number;
  annualRate: number;
  startDay: number;
  dueDay: number;
  overdueDays: number;
}

export interface BankState {
  baseDepositRate: number; // annual e.g. 0.09
  baseLoanRate: number; // annual e.g. 0.22
  demandDeposit: number;
  accruedDemandInterest: number;
  termDeposits: TermDeposit[];
  loans: Loan[];
}

export interface TaxState {
  rate: number; // e.g. 0.15
  realizedProfitQuarter: number;
  unpaidTax: number;
  dueDay: number | null;
  accountFrozenDays: number;
}

export interface NewsItem {
  id: string;
  day: number;
  dateStr: string;
  text: string;
  tone: 'info' | 'good' | 'bad' | 'warn' | 'insider';
}

export type EventChoiceId =
  | 'ack'
  | 'decline'
  | 'inherit_accept'
  | 'gray_btc_buy'
  | 'hack_lawyers'
  | 'hack_accept'
  | 'tax_decree'
  | 'startup_invest';

export type EventPayload =
  | { kind: 'ack' }
  | { kind: 'inherit'; amount: number }
  | { kind: 'gray_btc'; qty: number; cost: number }
  | { kind: 'hack'; lossPct: number }
  | { kind: 'tax_decree'; newRate: number }
  | { kind: 'startup'; invest: number };

export interface EventChoice {
  id: EventChoiceId;
  label: string;
  description?: string;
}

export interface ActiveEventModal {
  id: string;
  title: string;
  category: 'call' | 'news' | 'court' | 'health' | 'tax' | 'club';
  body: string;
  choices: EventChoice[];
  payload?: EventPayload;
}

export type GameSpeed = 0 | 0.25 | 0.5 | 1 | 2 | 4;

export type ThemeId = 'dos' | 'green' | 'amber';

export interface GameState {
  day: number; // starts at 1 (2026-01-01)
  speed: GameSpeed;
  cash: number;
  health: number; // 0..100
  hospitalDaysLeft: number;
  coldWalletOwned: boolean; // protects crypto from exchange hacks
  assets: Record<AssetId, AssetState>;
  properties: Record<PropertyId, number>; // count owned
  vehicle: VehicleId;
  bank: BankState;
  tax: TaxState;
  macroPhase: MacroPhase;
  macroDaysLeft: number;
  cryptoPhase: CryptoPhase;
  cryptoDaysLeft: number;
  impulses: PriceImpulse[];
  scheduledShocks: ScheduledShock[];
  news: NewsItem[];
  activeModal: ActiveEventModal | null;
  modalQueue: ActiveEventModal[];
  netWorthHistory: number[];
  peakNetWorth: number;
  totalTrades: number;
  gameOver: boolean;
  gameOverReason: string | null;
  clubCooldownDay: number;
  lastSoundCue: 'none' | 'trade' | 'event' | 'good' | 'bad' | 'court';
}
