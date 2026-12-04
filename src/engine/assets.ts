import type {
  AssetConfig,
  AssetId,
  PropertyConfig,
  PropertyId,
  VehicleConfig,
  VehicleId,
} from './types';

export const ASSET_LIST: AssetConfig[] = [
  {
    id: 'BTC',
    name: 'Биткоин',
    category: 'crypto',
    initialPrice: 68000,
    minPrice: 5000,
    dailyVolatility: 0.036,
    baseAnnualDrift: 0.22,
    dividendYieldAnnual: 0,
    cryptoBeta: 1.0,
    marketBeta: 0.25,
    description: 'Цифровое золото. Сильные циклы буллрана и криптозимы.',
  },
  {
    id: 'ETH',
    name: 'Эфириум',
    category: 'crypto',
    initialPrice: 3400,
    minPrice: 250,
    dailyVolatility: 0.044,
    baseAnnualDrift: 0.18,
    dividendYieldAnnual: 0,
    cryptoBeta: 1.2,
    marketBeta: 0.3,
    description: 'Смарт-контракты и DeFi. Волатильнее BTC, ходит за криптоциклом.',
  },
  {
    id: 'MEME',
    name: 'ДогиКоин',
    category: 'crypto',
    initialPrice: 0.24,
    minPrice: 0.01,
    dailyVolatility: 0.085,
    baseAnnualDrift: 0.05,
    dividendYieldAnnual: 0,
    cryptoBeta: 1.6,
    marketBeta: 0.1,
    description: 'Мемкоин. Живёт на твитах миллиардеров и чистом хайпе.',
  },
  {
    id: 'NVDA',
    name: 'NVIDIA',
    category: 'stock',
    initialPrice: 135,
    minPrice: 18,
    dailyVolatility: 0.026,
    baseAnnualDrift: 0.2,
    dividendYieldAnnual: 0.004,
    marketBeta: 1.35,
    description: 'Лидер ИИ-чипов. Высокий рост на хайпе, резкие коррекции.',
  },
  {
    id: 'TSLA',
    name: 'Tesla',
    category: 'stock',
    initialPrice: 245,
    minPrice: 25,
    dailyVolatility: 0.032,
    baseAnnualDrift: 0.14,
    dividendYieldAnnual: 0,
    marketBeta: 1.3,
    description: 'Электрокары и роботы. Чувствительна к новостям и твитам CEO.',
  },
  {
    id: 'AAPL',
    name: 'Apple',
    category: 'stock',
    initialPrice: 220,
    minPrice: 45,
    dailyVolatility: 0.014,
    baseAnnualDrift: 0.11,
    dividendYieldAnnual: 0.012,
    marketBeta: 0.9,
    description: 'Стабильный техгигант с регулярными квартальными дивидендами.',
  },
  {
    id: 'SPY',
    name: 'S&P 500',
    category: 'stock',
    initialPrice: 560,
    minPrice: 180,
    dailyVolatility: 0.009,
    baseAnnualDrift: 0.095,
    dividendYieldAnnual: 0.018,
    marketBeta: 1.0,
    description: 'Широкий индекс 500 компаний США. Тихая гавань в акциях.',
  },
  {
    id: 'OIL',
    name: 'Нефть Brent',
    category: 'commodity',
    initialPrice: 78,
    minPrice: 22,
    dailyVolatility: 0.021,
    baseAnnualDrift: 0.02,
    dividendYieldAnnual: 0,
    meanRevertPrice: 80,
    marketBeta: 0.35,
    description: 'Классика «Коммерсанта». Тяготеет к среднему, скачет от геополитики.',
  },
  {
    id: 'XAU',
    name: 'Золото',
    category: 'commodity',
    initialPrice: 2450,
    minPrice: 1200,
    dailyVolatility: 0.0085,
    baseAnnualDrift: 0.07,
    dividendYieldAnnual: 0,
    safeHaven: true,
    marketBeta: -0.35,
    description: 'Защитный металл. Укрепляется во время кризисов и паники на бирже.',
  },
];

export const ASSET_MAP: Record<AssetId, AssetConfig> = ASSET_LIST.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<AssetId, AssetConfig>
);

export const PROPERTY_LIST: PropertyConfig[] = [
  {
    id: 'studio',
    name: 'Студия у МКАД',
    price: 45000,
    monthlyRent: 280,
    monthlyUpkeep: 80,
    isResidential: true,
    prestige: 1,
  },
  {
    id: 'apartment',
    name: 'Квартира в центре',
    price: 145000,
    monthlyRent: 920,
    monthlyUpkeep: 210,
    isResidential: true,
    prestige: 2,
  },
  {
    id: 'penthouse',
    name: 'Пентхаус в Сити',
    price: 540000,
    monthlyRent: 3600,
    monthlyUpkeep: 780,
    isResidential: true,
    prestige: 4,
  },
  {
    id: 'office',
    name: 'Бизнес-центр',
    price: 1650000,
    monthlyRent: 12500,
    monthlyUpkeep: 2600,
    isResidential: false,
    prestige: 6,
  },
];

export const PROPERTY_MAP: Record<PropertyId, PropertyConfig> =
  PROPERTY_LIST.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<PropertyId, PropertyConfig>
  );

export const VEHICLE_LIST: VehicleConfig[] = [
  {
    id: 'none',
    name: 'Пешком / Метро',
    price: 0,
    monthlyUpkeep: 45,
    clubTier: 0,
  },
  {
    id: 'sedan',
    name: 'Подержанный седан',
    price: 8500,
    monthlyUpkeep: 180,
    clubTier: 0,
  },
  {
    id: 'business',
    name: 'Бизнес-класс',
    price: 52000,
    monthlyUpkeep: 550,
    clubTier: 1,
  },
  {
    id: 'supercar',
    name: 'Суперкар',
    price: 240000,
    monthlyUpkeep: 2200,
    clubTier: 2,
  },
];

export const VEHICLE_MAP: Record<VehicleId, VehicleConfig> =
  VEHICLE_LIST.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<VehicleId, VehicleConfig>
  );

export const COLD_WALLET_PRICE = 1500;
