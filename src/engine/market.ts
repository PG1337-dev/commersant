import { ASSET_LIST, ASSET_MAP } from './assets';
import type {
  AssetId,
  CryptoPhase,
  GameState,
  MacroPhase,
} from './types';

// Standard normal random variable via Box-Muller
export function randomNormal(rng: () => number = Math.random): number {
  let u = 0;
  let v = 0;
  while (u === 0) u = rng();
  while (v === 0) v = rng();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

const MACRO_DRIFT: Record<MacroPhase, number> = {
  bull: 0.00055,
  bubble: 0.0011,
  crisis: -0.0014,
  recovery: 0.00075,
};

const CRYPTO_DRIFT: Record<CryptoPhase, number> = {
  bullrun: 0.0018,
  mania: 0.0038,
  winter: -0.0024,
  accumulation: 0.0002,
};

const NEXT_MACRO: Record<MacroPhase, { phase: MacroPhase; minDays: number; maxDays: number }> = {
  bull: { phase: 'bubble', minDays: 60, maxDays: 140 },
  bubble: { phase: 'crisis', minDays: 45, maxDays: 110 },
  crisis: { phase: 'recovery', minDays: 60, maxDays: 120 },
  recovery: { phase: 'bull', minDays: 90, maxDays: 200 },
};

const NEXT_CRYPTO: Record<CryptoPhase, { phase: CryptoPhase; minDays: number; maxDays: number }> = {
  accumulation: { phase: 'bullrun', minDays: 75, maxDays: 150 },
  bullrun: { phase: 'mania', minDays: 35, maxDays: 75 },
  mania: { phase: 'winter', minDays: 70, maxDays: 150 },
  winter: { phase: 'accumulation', minDays: 60, maxDays: 120 },
};

export function generateInitialHistory(
  assetId: AssetId,
  days = 45,
  rng: () => number = Math.random
): number[] {
  const cfg = ASSET_MAP[assetId];
  const prices: number[] = [cfg.initialPrice];
  let current = cfg.initialPrice;

  // Walk backwards to create plausible history ending at initialPrice
  for (let i = 1; i < days; i++) {
    const shock = randomNormal(rng) * cfg.dailyVolatility * 0.8;
    current = Math.max(cfg.minPrice, current / Math.exp(shock));
    prices.unshift(roundPrice(current));
  }
  return prices;
}

export function roundPrice(price: number): number {
  if (price >= 1000) return Math.round(price);
  if (price >= 10) return Math.round(price * 100) / 100;
  return Math.round(price * 10000) / 10000;
}

export function advanceMarketCycles(
  state: GameState,
  rng: () => number = Math.random
): { macroChanged: boolean; cryptoChanged: boolean } {
  let macroChanged = false;
  let cryptoChanged = false;

  state.macroDaysLeft -= 1;
  if (state.macroDaysLeft <= 0) {
    const next = NEXT_MACRO[state.macroPhase];
    state.macroPhase = next.phase;
    state.macroDaysLeft =
      next.minDays + Math.floor(rng() * (next.maxDays - next.minDays));
    macroChanged = true;

    // Adjust bank rates slightly with macro phase
    if (state.macroPhase === 'crisis') {
      state.bank.baseDepositRate = 0.13;
      state.bank.baseLoanRate = 0.28;
    } else if (state.macroPhase === 'bubble') {
      state.bank.baseDepositRate = 0.07;
      state.bank.baseLoanRate = 0.19;
    } else if (state.macroPhase === 'bull') {
      state.bank.baseDepositRate = 0.09;
      state.bank.baseLoanRate = 0.21;
    } else {
      state.bank.baseDepositRate = 0.11;
      state.bank.baseLoanRate = 0.24;
    }
  }

  state.cryptoDaysLeft -= 1;
  if (state.cryptoDaysLeft <= 0) {
    const next = NEXT_CRYPTO[state.cryptoPhase];
    state.cryptoPhase = next.phase;
    state.cryptoDaysLeft =
      next.minDays + Math.floor(rng() * (next.maxDays - next.minDays));
    cryptoChanged = true;
  }

  return { macroChanged, cryptoChanged };
}

export function stepMarketPrices(
  state: GameState,
  rng: () => number = Math.random
): void {
  // Common market and crypto random factors for realistic correlation
  const commonMarketZ = randomNormal(rng);
  const commonCryptoZ = randomNormal(rng);

  const macroBase = MACRO_DRIFT[state.macroPhase];
  const cryptoBase = CRYPTO_DRIFT[state.cryptoPhase];

  for (const cfg of ASSET_LIST) {
    const asset = state.assets[cfg.id];
    asset.prevPrice = asset.price;

    // 1. Base annual drift
    let drift = cfg.baseAnnualDrift / 365;

    // 2. Macro cycle contribution
    if (cfg.marketBeta) {
      drift += macroBase * cfg.marketBeta;
    }

    // 3. Crypto cycle contribution
    if (cfg.cryptoBeta) {
      drift += cryptoBase * cfg.cryptoBeta;
    }

    // 4. Safe haven boost (Gold shines in crisis!)
    if (cfg.safeHaven && state.macroPhase === 'crisis') {
      drift += 0.0014;
    }

    // 5. Mean reversion for commodities like OIL
    if (cfg.meanRevertPrice) {
      const gap = (cfg.meanRevertPrice - asset.price) / cfg.meanRevertPrice;
      drift += gap * 0.015;
    }

    // 6. Active event impulses
    for (const imp of state.impulses) {
      if (imp.assetId === cfg.id) {
        drift += imp.dailyDrift;
      }
    }

    // 7. Correlated + idiosyncratic noise
    const idioZ = randomNormal(rng);
    let combinedZ = idioZ * 0.72;
    if (cfg.category === 'crypto') {
      combinedZ += commonCryptoZ * 0.28;
    } else if (cfg.category === 'stock') {
      combinedZ += commonMarketZ * 0.28;
    } else if (cfg.safeHaven) {
      combinedZ += -commonMarketZ * 0.2 + idioZ * 0.1;
    } else {
      combinedZ += commonMarketZ * 0.15;
    }

    const volMultiplier =
      state.macroPhase === 'crisis' && cfg.category !== 'commodity'
        ? 1.35
        : state.cryptoPhase === 'mania' && cfg.category === 'crypto'
        ? 1.4
        : 1.0;

    const pctReturn = drift + combinedZ * cfg.dailyVolatility * volMultiplier;
    // Clamp extreme single-day moves so prices stay readable
    const clampedReturn = Math.max(-0.32, Math.min(0.45, pctReturn));
    const nextPrice = Math.max(cfg.minPrice, asset.price * Math.exp(clampedReturn));

    asset.price = roundPrice(nextPrice);
    asset.history.push(asset.price);
    if (asset.history.length > 90) {
      asset.history.shift();
    }
  }

  // Tick down active impulses
  state.impulses = state.impulses
    .map((imp) => ({ ...imp, daysLeft: imp.daysLeft - 1 }))
    .filter((imp) => imp.daysLeft > 0);
}
