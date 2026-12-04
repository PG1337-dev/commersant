import type {
  AssetCategory,
  AssetId,
  CryptoPhase,
  MacroPhase,
  PropertyId,
  VehicleId,
} from '../engine/types';

export type Locale = 'ru' | 'en';

export interface Dictionary {
  appTitle: string;
  dayLabel: string;
  cash: string;
  netWorth: string;
  health: string;
  pause: string;
  play: string;
  reset: string;
  speedTooltip: string;
  soundTooltip: string;
  themeTooltip: string;
  langTooltip: string;
  resetTooltip: string;

  // Alerts
  alertHospital: (days: number) => string;
  alertFrozen: (days: number) => string;
  alertTaxDue: (amount: string, date: string) => string;
  alertOverdueLoan: string;

  // Market table
  marketHeader: string;
  filterAll: string;
  filterCrypto: string;
  filterStock: string;
  filterCommodity: string;
  economyLabel: string;
  cryptoCycleLabel: string;
  colAsset: string;
  colPrice: string;
  colDayDelta: string;
  colChart: string;
  colOwned: string;
  colPnl: string;
  categories: Record<AssetCategory, string>;
  macroPhases: Record<MacroPhase, string>;
  cryptoPhases: Record<CryptoPhase, string>;

  // Assets, Properties, Vehicles
  assets: Record<AssetId, { name: string; description: string }>;
  properties: Record<PropertyId, string>;
  vehicles: Record<VehicleId, string>;
  ranks: {
    bankrupt: string;
    beginner: string;
    investor: string;
    merchant: string;
    shark: string;
    millionaire: string;
    whale: string;
    tycoon: string;
    oligarch: string;
  };

  // Portfolio & News
  portfolioHeader: string;
  highScore: string;
  statusLabel: string;
  bankDeposits: string;
  securitiesPortfolio: string;
  realEstate: string;
  loansDebt: string;
  taxesDue: string;
  vehicleAndSecurity: string;
  walletBadge: string;
  newsHeader: string;

  // Hotkey bar
  navMainAria: string;
  navMarket: string;
  navBank: string;
  navProperty: string;
  navClub: string;
  navTaxes: string;
  navHelp: string;

  // Help modal (DOS keymap)
  helpHeader: string;
  helpNoteLayout: string;
  helpSecGlobal: string;
  helpSecMarket: string;
  helpSecModals: string;
  helpRowsGlobal: Array<{ keys: string; desc: string }>;
  helpRowsMarket: Array<{ keys: string; desc: string }>;
  helpRowsModals: Array<{ keys: string; desc: string }>;

  // Common modal
  closeEsc: string;
  cancelEsc: string;
  pauseTag: string;

  // Trade modal
  tradeHeader: (id: string, name: string) => string;
  currentPrice: string;
  minMaxDays: (min: string, max: string, days: number) => string;
  yourPosition: string;
  quantity: string;
  value: string;
  avgBuyPrice: string;
  pnl: string;
  quickBuyHeader: (cash: string, feePct: string) => string;
  buyAll: string;
  buyPct: (pct: number) => string;
  exactQtyPlaceholder: string;
  buyQtyBtn: string;
  sellQtyBtn: string;
  quickSellHeader: string;
  sellAll: string;
  sellPct: (pct: number) => string;
  boughtMsg: (qty: string, id: string) => string;
  soldMsg: (qty: string, id: string) => string;

  // Bank modal
  bankHeader: string;
  bankRatesSummary: (cash: string, depRate: string, minLoanRate: string) => string;
  bankHospitalWarn: (days: number) => string;
  demandDepositHeader: (rate: string) => string;
  demandBalanceLabel: string;
  depositBtn: string;
  withdrawBtn: string;
  withdrawAllBtn: string;
  termDepositsHeader: string;
  daysShort: (days: number) => string;
  untilDate: (date: string) => string;
  breakEarlyBtn: string;
  loansHeader: (limit: string) => string;
  loansWarning: string;
  dueAmount: (amount: string, date: string, overdue: number) => string;
  repayBtn: string;
  okDeposit: string;
  okWithdraw: string;
  okWithdrawAll: string;
  okTermOpen: (days: number) => string;
  okTermBreak: string;
  okLoanTaken: (days: number) => string;
  okLoanRepaid: string;

  // Property modal
  propertyHeader: string;
  housingStatusLabel: string;
  housingOwned: string;
  housingMissing: string;
  realEstateSection: string;
  inStock: (count: number) => string;
  propMeta: (price: string, rent: string, upkeep: string) => string;
  buyBtn: string;
  sellBtn: string;
  vehiclesSection: (tradeIn: string) => string;
  currentTag: string;
  vehMeta: (price: string, upkeep: string, clubAccess: string) => string;
  clubAccessNone: string;
  clubAccessMain: string;
  clubAccessVip: string;
  selectedBtn: string;
  payExtraBtn: (amount: string) => string;
  receiveBackBtn: (amount: string) => string;
  cyberSection: string;
  coldWalletTitle: string;
  coldWalletDesc: string;
  purchasedBtn: string;
  buyForBtn: (price: string) => string;

  // Club modal
  clubHeader: string;
  clubIntro: string;
  clubCooldown: (days: number) => string;
  clubMainSection: string;
  clubMainTitle: string;
  clubMainDesc: string;
  needBusinessBtn: string;
  clubVipSection: string;
  clubVipTitle: string;
  clubVipDesc: string;
  needSupercarBtn: string;
  activeTipsSection: (count: number) => string;
  tipExpected: (assetId: string, days: number) => string;
  yourCash: string;
  insiderBoughtOk: string;

  // Tax modal
  taxHeader: string;
  taxStatusSection: string;
  taxRateLabel: string;
  quarterlyProfitLabel: string;
  unpaidTaxLabel: string;
  taxDueDateLabel: string;
  taxFootnote: string;
  payTaxesBtn: (amount: string) => string;
  taxesPaidOk: string;

  // Reset & Game Over
  resetConfirmHeader: string;
  resetConfirmBody: string;
  resetConfirmYes: string;
  cancelBtn: string;
  gameOverHeader: string;
  daysSurvived: string;
  peakNetWorth: string;
  achievedRank: string;
  totalTrades: string;
  startNewCareer: string;

  // Engine messages & errors
  errHospitalTrade: string;
  errHospitalBank: string;
  errHospitalProperty: string;
  errHospitalVehicle: string;
  errHospitalWallet: string;
  errHospitalClub: string;
  errAccountFrozen: (days: number) => string;
  errInvalidQty: string;
  errTooSmallQty: string;
  errNotEnoughCashFee: string;
  errNotEnoughCash: string;
  errNotEnoughCashNeed: (need: string) => string;
  errNoAsset: string;
  errInvalidAmount: string;
  errAmountGtZero: string;
  errNotEnoughDeposit: string;
  errEmptyDeposit: string;
  errMinTermDeposit: string;
  errMaxTermDeposits: string;
  errDepositNotFound: string;
  errMinLoan: string;
  errLoanLimit: (limit: string) => string;
  errMaxLoans: string;
  errLoanNotFound: string;
  errNoProperty: string;
  errSameVehicle: string;
  errVehicleNetCost: (net: string, tradeIn: string) => string;
  errWalletOwned: string;
  errNoTaxesDue: string;
  errClubCooldown: (days: number) => string;
  errClubNeedBusiness: string;
  errClubNeedSupercar: string;

  // Dynamic simulation, bank, tax & event news/modals
  newsInit1: string;
  newsInit2: string;
  newsDeposit: (amt: string) => string;
  newsWithdraw: (amt: string) => string;
  newsWithdrawAll: (amt: string) => string;
  newsTermOpen: (amt: string, rate: string, days: number) => string;
  newsTermBreak: (amt: string) => string;
  newsLoanTaken: (amt: string, days: number, rate: string, totalDue: string) => string;
  newsLoanRepaid: (amt: string) => string;
  newsDemandInterest: (payout: string, rate: string) => string;
  newsTermMatured: (total: string, interest: string) => string;
  newsLoanOverdue: (due: string) => string;
  newsCourtSeizure: (owed: string) => string;
  newsPropBought: (name: string, price: string) => string;
  newsPropSold: (name: string, proceeds: string) => string;
  newsVehUpdated: (name: string) => string;
  newsWalletBought: string;
  newsTaxesPaid: (paid: string) => string;
  newsHospitalOut: string;
  newsAccountUnfrozen: string;
  newsMacroPhase: (phase: string, ratePct: string) => string;
  newsCryptoPhase: (phase: string) => string;
  newsMonthlySummary: (rent: string, expenses: string, netSign: string, net: string) => string;
  newsDividends: (amount: string) => string;
  newsTaxAssessed: (amount: string) => string;
  newsCashGapLiquidation: (log: string) => string;
  newsFakeInsider: (assetId: string) => string;
  newsInsiderTip: (delay: number, hint: string) => string;
  newsInherited: (amount: string) => string;
  newsGrayBtcCaught: (fine: string) => string;
  newsGrayBtcLiquidation: (log: string) => string;
  newsGrayBtcOk: (qty: number) => string;
  newsHackLawyersOk: string;
  newsHackNoCash: string;
  newsHackLost: string;
  newsTaxRateChanged: (pct: string) => string;
  newsStartupWin: (payout: string) => string;
  newsStartupRug: (invest: string) => string;

  // Liquidation logs
  liqDemand: (amt: string) => string;
  liqTerm: (amt: string) => string;
  liqAsset: (id: string, amt: string) => string;
  liqProp: (name: string, amt: string) => string;
  liqVeh: (name: string, amt: string) => string;
  liqFallbackCash: string;

  // Modals & Game Over reasons
  modalCourtTitle: string;
  modalCourtBody: (owed: string, details: string) => string;
  modalAck: string;
  modalHospitalTitle: string;
  modalHospitalBody: (bill: string) => string;
  modalHospitalBtn: string;
  modalTaxArrestTitle: string;
  modalTaxArrestBody: (penalty: string, details: string) => string;
  modalTaxArrestBtn: string;
  modalInheritTitle: string;
  modalInheritBody: (amount: string) => string;
  modalInheritBtn: (amount: string) => string;
  modalGrayBtcTitle: string;
  modalGrayBtcBody: (qty: number, cost: string) => string;
  modalGrayBtcBuyBtn: (cost: string) => string;
  modalGrayBtcDeclineBtn: string;
  modalHackProtectedTitle: string;
  modalHackProtectedBody: string;
  modalHackProtectedBtn: string;
  modalHackTitle: string;
  modalHackBody: string;
  modalHackLawyersBtn: string;
  modalHackAcceptBtn: string;
  modalTaxDecreeTitle: string;
  modalTaxDecreeBody: (oldPct: string, newPct: string) => string;
  modalStartupTitle: string;
  modalStartupBody: (invest: string) => string;
  modalStartupInvestBtn: (invest: string) => string;
  modalStartupDeclineBtn: string;

  gameOverCourt: (debt: string) => string;
  gameOverTax: (penalty: string) => string;
  gameOverCashGap: (extra: string) => string;
  gameOverGrayBtc: (fine: string) => string;
}
