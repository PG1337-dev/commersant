import { ASSET_LIST, PROPERTY_LIST } from '../engine/assets';
import { generateInitialHistory } from '../engine/market';
import type { GameState, PropertyId, ThemeId } from '../engine/types';

export const SAVE_SCHEMA_VERSION = 1;

const SAVE_KEY = 'commersant_202x_save_v1';
const HIGH_SCORE_KEY = 'commersant_202x_highscore_v1';
const THEME_KEY = 'commersant_202x_theme_v1';
const MUTED_KEY = 'commersant_202x_muted_v1';

interface VersionedSave {
  schemaVersion: number;
  savedAt: number;
  state: GameState;
}

/**
 * Validates and migrates raw parsed save data (both legacy unversioned saves
 * and versioned envelopes) so future asset/property additions never crash
 * returning players' saves.
 */
export function migrateSave(raw: unknown): GameState | null {
  if (!raw || typeof raw !== 'object') return null;

  const maybeEnvelope = raw as Partial<VersionedSave>;
  const candidate: unknown =
    typeof maybeEnvelope.schemaVersion === 'number' && maybeEnvelope.state
      ? maybeEnvelope.state
      : raw;

  if (!candidate || typeof candidate !== 'object') return null;
  const s = candidate as Partial<GameState>;

  if (
    typeof s.day !== 'number' ||
    !Number.isFinite(s.day) ||
    s.day < 1 ||
    typeof s.cash !== 'number' ||
    !Number.isFinite(s.cash) ||
    !s.assets ||
    typeof s.assets !== 'object' ||
    !s.bank ||
    !s.tax
  ) {
    return null;
  }

  // Ensure every configured asset exists (forward-compatible when new assets are added)
  for (const cfg of ASSET_LIST) {
    const existing = s.assets[cfg.id];
    if (!existing || !Number.isFinite(existing.price)) {
      const history = generateInitialHistory(cfg.id, 45);
      const price = history[history.length - 1];
      s.assets[cfg.id] = {
        id: cfg.id,
        price,
        prevPrice: history[history.length - 2] ?? price,
        history,
        quantity: 0,
        avgBuyPrice: 0,
      };
    }
  }

  // Ensure every configured property key exists
  if (!s.properties || typeof s.properties !== 'object') {
    s.properties = {} as Record<PropertyId, number>;
  }
  for (const prop of PROPERTY_LIST) {
    if (typeof s.properties[prop.id] !== 'number' || !Number.isFinite(s.properties[prop.id])) {
      s.properties[prop.id] = 0;
    }
  }

  if (!Array.isArray(s.modalQueue)) s.modalQueue = [];
  if (!Array.isArray(s.impulses)) s.impulses = [];
  if (!Array.isArray(s.scheduledShocks)) s.scheduledShocks = [];
  if (!Array.isArray(s.news)) s.news = [];
  if (!Array.isArray(s.netWorthHistory)) s.netWorthHistory = [];

  // Never restore transient sound cue from disk
  s.lastSoundCue = 'none';

  return s as GameState;
}

export function saveGame(state: GameState): void {
  try {
    const envelope: VersionedSave = {
      schemaVersion: SAVE_SCHEMA_VERSION,
      savedAt: Date.now(),
      state: { ...state, lastSoundCue: 'none' },
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(envelope));
    const prevBest = loadHighScore();
    if (state.peakNetWorth > prevBest) {
      localStorage.setItem(HIGH_SCORE_KEY, String(Math.round(state.peakNetWorth)));
    }
  } catch {
    // ignore storage quota errors
  }
}

export function loadGame(): GameState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    return migrateSave(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function clearSave(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // ignore
  }
}

export function loadHighScore(): number {
  try {
    const raw = localStorage.getItem(HIGH_SCORE_KEY);
    return raw ? Number(raw) || 0 : 0;
  } catch {
    return 0;
  }
}

export function saveTheme(theme: ThemeId): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore
  }
}

export function loadTheme(): ThemeId {
  try {
    const raw = localStorage.getItem(THEME_KEY);
    if (raw === 'dos' || raw === 'green' || raw === 'amber') return raw;
  } catch {
    // ignore
  }
  return 'dos';
}

export function saveMuted(muted: boolean): void {
  try {
    localStorage.setItem(MUTED_KEY, muted ? '1' : '0');
  } catch {
    // ignore
  }
}

export function loadMuted(): boolean {
  try {
    return localStorage.getItem(MUTED_KEY) === '1';
  } catch {
    return false;
  }
}
