import { describe, expect, it } from 'vitest';
import {
  depositDemand,
  openTermDeposit,
  takeLoan,
  withdrawAllDemand,
} from '../engine/bank';
import { resolveEventChoice } from '../engine/events';
import {
  buyAsset,
  buyClubInsider,
  buyProperty,
  buyVehicle,
  createInitialState,
  sellAsset,
  stepDay,
} from '../engine/simulation';
import { setActiveLocale } from './index';

const CYRILLIC_RE = /[А-Яа-яЁё]/;

function makeSeededRng(seed = 777): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

describe('i18n EN mode completeness (zero Cyrillic leaks)', () => {
  it('produces zero Cyrillic characters across 200 simulated days, bank/club actions, and events in EN mode', () => {
    setActiveLocale('en');
    const rng = makeSeededRng(2026);
    const state = createInitialState(rng);
    state.cash = 150_000;

    // Exercise actions
    expect(buyAsset(state, 'BTC', 0.2)).toBeNull();
    expect(sellAsset(state, 'BTC', 0.1)).toBeNull();
    expect(depositDemand(state, 5000)).toBeNull();
    expect(withdrawAllDemand(state)).toBeNull();
    expect(openTermDeposit(state, 5000, 90)).toBeNull();
    expect(takeLoan(state, 2000, 30)).toBeNull();
    expect(buyProperty(state, 'studio')).toBeNull();
    expect(buyVehicle(state, 'business')).toBeNull();
    expect(buyClubInsider(state, 'standard', rng)).toBeNull();

    // Check error messages have no Cyrillic
    const err = buyAsset(state, 'BTC', -5);
    expect(err).not.toBeNull();
    expect(CYRILLIC_RE.test(err!)).toBe(false);

    // Run 200 days (triggers monthly summaries, overdue loan court seizure, dividends, taxes, random events)
    for (let i = 0; i < 200; i++) {
      if (state.activeModal) {
        expect(CYRILLIC_RE.test(state.activeModal.title)).toBe(false);
        expect(CYRILLIC_RE.test(state.activeModal.body)).toBe(false);
        for (const ch of state.activeModal.choices) {
          expect(CYRILLIC_RE.test(ch.label)).toBe(false);
        }
        resolveEventChoice(state, state.activeModal.choices[0].id, rng);
      }
      stepDay(state, rng);
      if (state.gameOver) break;
    }

    for (const item of state.news) {
      expect(CYRILLIC_RE.test(item.text), `Cyrillic leak in news: ${item.text}`).toBe(false);
    }
    if (state.gameOverReason) {
      expect(CYRILLIC_RE.test(state.gameOverReason)).toBe(false);
    }

    // Restore default RU locale
    setActiveLocale('ru');
  });
});
