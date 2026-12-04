export const TRADE_FEE_RATE = 0.0015; // 0.15% brokerage commission
export const VEHICLE_TRADE_IN_RATE = 0.75;
export const PROPERTY_SELL_RATE = 0.92; // 8% broker fee
export const COURT_ASSET_DISCOUNT = 0.8; // 20% court auction discount
export const COURT_PROPERTY_DISCOUNT = 0.75; // 25% court auction discount

export const MIN_TERM_DEPOSIT = 1000;
export const MAX_TERM_DEPOSITS = 4;
export const TERM_DEPOSIT_BONUS = {
  90: 0.04,
  180: 0.06,
} as const;

export const MIN_LOAN_AMOUNT = 1000;
export const MAX_LOANS = 3;
export const LOAN_RATE_FLOOR = 0.14;
export const LOAN_OVERDUE_COURT_DAYS = 5;
export const LOAN_DAILY_PENALTY_MULTIPLIER = 1.015;

export const LIVING_COST_MONTHLY = 350;
export const HOSPITAL_BILL = 1200;
export const HOSPITAL_DAYS = 7;
export const PROPERTY_TAX_QUARTERLY_RATE = 0.0025;
export const TAX_GRACE_DAYS = 15;
export const TAX_OVERDUE_PENALTY_MULTIPLIER = 1.25;
export const TAX_FREEZE_DAYS = 7;

export const CLUB_COOLDOWN_DAYS = 12;
export const CLUB_TIERS = {
  standard: { cost: 2500, accuracy: 0.78, minVehicleTier: 1 },
  vip: { cost: 7500, accuracy: 0.92, minVehicleTier: 2 },
} as const;

export const CYBER_LAWYERS_COST = 2500;
export const HACK_CRYPTO_LOSS_PCT = 0.22;
