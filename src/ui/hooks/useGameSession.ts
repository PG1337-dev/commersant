import { useCallback, useEffect, useRef, useState } from 'react';
import { retroSound } from '../../audio/retroSound';
import { ASSET_LIST } from '../../engine/assets';
import { resolveEventChoice } from '../../engine/events';
import { createInitialState, stepDay } from '../../engine/simulation';
import type {
  AssetCategory,
  AssetId,
  GameSpeed,
  GameState,
  ThemeId,
} from '../../engine/types';
import { getActiveLocale, loadLocale, setActiveLocale, type Locale } from '../../i18n';
import {
  clearSave,
  loadGame,
  loadHighScore,
  loadMuted,
  loadTheme,
  saveGame,
  saveMuted,
  saveTheme,
} from '../../infra/storage';

export type OpenDialog =
  | null
  | { type: 'trade'; assetId: AssetId }
  | { type: 'bank' }
  | { type: 'property' }
  | { type: 'club' }
  | { type: 'tax' }
  | { type: 'help' }
  | { type: 'confirmReset' };

export type MarketFilter = 'all' | AssetCategory;

const FILTERS: MarketFilter[] = ['all', 'crypto', 'stock', 'commodity'];
const SPEEDS: GameSpeed[] = [0, 0.25, 0.5, 1, 2, 4];
const THEMES: ThemeId[] = ['dos', 'green', 'amber'];

const SPEED_MS: Record<Exclude<GameSpeed, 0>, number> = {
  0.25: 8800,
  0.5: 4400,
  1: 2200,
  2: 1050,
  4: 450,
};

export function useGameSession() {
  const [locale, setLocale] = useState<Locale>(() => loadLocale());
  const [state, setState] = useState<GameState>(() => loadGame() ?? createInitialState());
  const [dialog, setDialog] = useState<OpenDialog>(null);
  const [theme, setTheme] = useState<ThemeId>(() => loadTheme());
  const [muted, setMuted] = useState<boolean>(() => loadMuted());
  const [highScore, setHighScore] = useState<number>(() => loadHighScore());
  const [filter, setFilter] = useState<MarketFilter>('all');
  const [selectedIdx, setSelectedIdx] = useState<number>(0);

  const stateRef = useRef(state);
  const dialogRef = useRef(dialog);
  const filterRef = useRef(filter);
  const selectedIdxRef = useRef(selectedIdx);
  const lastNonZeroSpeedRef = useRef<Exclude<GameSpeed, 0>>(
    state.speed === 0 ? 1 : state.speed
  );

  useEffect(() => {
    stateRef.current = state;
    if (state.speed !== 0) {
      lastNonZeroSpeedRef.current = state.speed;
    }
  }, [state]);
  useEffect(() => {
    dialogRef.current = dialog;
  }, [dialog]);
  useEffect(() => {
    filterRef.current = filter;
  }, [filter]);
  useEffect(() => {
    selectedIdxRef.current = selectedIdx;
  }, [selectedIdx]);

  // Clamp selectedIdx when filter changes
  useEffect(() => {
    const visible = ASSET_LIST.filter((a) => filter === 'all' || a.category === filter);
    setSelectedIdx((idx) => Math.min(idx, Math.max(0, visible.length - 1)));
  }, [filter]);

  useEffect(() => {
    setActiveLocale(locale);
    document.documentElement.lang = locale;
    document.title =
      locale === 'en'
        ? 'KOMMERSANT 202X — Economic Terminal'
        : 'КОММЕРСАНТЪ 202X — Экономический терминал';
  }, [locale]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    retroSound.muted = muted;
    saveMuted(muted);
  }, [muted]);

  useEffect(() => {
    const flushSave = () => saveGame(stateRef.current);
    const onVisChange = () => {
      if (document.visibilityState === 'hidden') flushSave();
    };
    window.addEventListener('beforeunload', flushSave);
    document.addEventListener('visibilitychange', onVisChange);
    return () => {
      window.removeEventListener('beforeunload', flushSave);
      document.removeEventListener('visibilitychange', onVisChange);
    };
  }, []);

  const mutate = useCallback(
    (fn: (draft: GameState) => string | null | void, immediateSave = true): string | null => {
      const draft = structuredClone(stateRef.current);
      const result = fn(draft);
      if (draft.lastSoundCue !== 'none') {
        retroSound.play(draft.lastSoundCue);
        draft.lastSoundCue = 'none';
      }
      stateRef.current = draft;
      if (immediateSave || draft.day % 5 === 0 || draft.gameOver || draft.activeModal !== null) {
        saveGame(draft);
      }
      setHighScore((prev) => Math.max(prev, Math.round(draft.peakNetWorth)));
      setState(draft);
      return typeof result === 'string' ? result : null;
    },
    []
  );

  const handleRestart = useCallback(() => {
    setActiveLocale(getActiveLocale());
    clearSave();
    const fresh = createInitialState();
    setDialog(null);
    stateRef.current = fresh;
    setState(fresh);
    saveGame(fresh);
  }, []);

  const isPaused =
    state.speed === 0 || state.gameOver || state.activeModal !== null || dialog !== null;

  useEffect(() => {
    if (isPaused || state.speed === 0) return;
    const ms = SPEED_MS[state.speed];
    const timer = window.setInterval(() => {
      mutate((draft) => {
        stepDay(draft);
      }, false);
    }, ms);
    return () => window.clearInterval(timer);
  }, [isPaused, state.speed, mutate]);

  // Full layout-independent DOS keyboard navigation (uses e.code so RU/EN layouts both work)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        if (e.code === 'Escape') {
          e.preventDefault();
          target.blur();
          setDialog(null);
        }
        return;
      }

      // 1. Game Over modal
      if (stateRef.current.gameOver) {
        if (e.code === 'Enter') {
          e.preventDefault();
          handleRestart();
        }
        return;
      }

      // 2. Blocking Event Modal (1-9 or Enter for primary choice)
      const active = stateRef.current.activeModal;
      if (active) {
        if (e.code === 'Enter' && active.choices.length > 0) {
          e.preventDefault();
          mutate((draft) => resolveEventChoice(draft, active.choices[0].id));
          return;
        }
        if (e.code.startsWith('Digit')) {
          const idx = Number(e.code.replace('Digit', '')) - 1;
          if (idx >= 0 && idx < active.choices.length) {
            e.preventDefault();
            mutate((draft) => resolveEventChoice(draft, active.choices[idx].id));
          }
        }
        return;
      }

      const curDialog = dialogRef.current;

      // 3. F1 toggles Help from anywhere
      if (e.code === 'F1') {
        e.preventDefault();
        setDialog((prev) => (prev?.type === 'help' ? null : { type: 'help' }));
        return;
      }

      // 4. Escape closes any open dialog
      if (e.code === 'Escape') {
        if (curDialog !== null) {
          e.preventDefault();
          setDialog(null);
        }
        return;
      }

      // 5. Confirm Reset dialog
      if (curDialog?.type === 'confirmReset') {
        if (e.code === 'Enter') {
          e.preventDefault();
          handleRestart();
        }
        return;
      }

      // 6. Help dialog
      if (curDialog?.type === 'help') {
        if (e.code === 'KeyH' || e.code === 'Slash') {
          e.preventDefault();
          setDialog(null);
        }
        return;
      }

      // If another dialog (trade/bank/property/club/tax) is open, let its own handler handle keys
      if (curDialog !== null) return;

      // 7. Main Market Terminal controls
      const visibleAssets = ASSET_LIST.filter(
        (a) => filterRef.current === 'all' || a.category === filterRef.current
      );

      switch (e.code) {
        case 'ArrowUp':
        case 'KeyW':
        case 'KeyK':
          e.preventDefault();
          setSelectedIdx((idx) => (idx <= 0 ? Math.max(0, visibleAssets.length - 1) : idx - 1));
          break;
        case 'ArrowDown':
        case 'KeyS':
        case 'KeyJ':
          e.preventDefault();
          setSelectedIdx((idx) => (idx >= visibleAssets.length - 1 ? 0 : idx + 1));
          break;
        case 'ArrowLeft':
          e.preventDefault();
          setFilter((f) => FILTERS[(FILTERS.indexOf(f) - 1 + FILTERS.length) % FILTERS.length]);
          break;
        case 'ArrowRight':
          e.preventDefault();
          setFilter((f) => FILTERS[(FILTERS.indexOf(f) + 1) % FILTERS.length]);
          break;
        case 'Enter': {
          const picked = visibleAssets[selectedIdxRef.current];
          if (picked) {
            e.preventDefault();
            setDialog({ type: 'trade', assetId: picked.id });
          }
          break;
        }
        case 'Space':
          e.preventDefault();
          mutate((draft) => {
            draft.speed = draft.speed === 0 ? lastNonZeroSpeedRef.current : 0;
          });
          break;
        case 'Equal':
        case 'BracketRight':
          e.preventDefault();
          mutate((draft) => {
            const idx = SPEEDS.indexOf(draft.speed);
            draft.speed = SPEEDS[Math.min(SPEEDS.length - 1, idx + 1)];
          });
          break;
        case 'Minus':
        case 'BracketLeft':
          e.preventDefault();
          mutate((draft) => {
            const idx = SPEEDS.indexOf(draft.speed);
            draft.speed = SPEEDS[Math.max(0, idx - 1)];
          });
          break;
        case 'Digit1':
          setDialog(null);
          break;
        case 'Digit2':
          setDialog({ type: 'bank' });
          break;
        case 'Digit3':
          setDialog({ type: 'property' });
          break;
        case 'Digit4':
          setDialog({ type: 'club' });
          break;
        case 'Digit5':
          setDialog({ type: 'tax' });
          break;
        case 'KeyT':
          setTheme((t) => THEMES[(THEMES.indexOf(t) + 1) % THEMES.length]);
          break;
        case 'KeyM':
          setMuted((m) => !m);
          break;
        case 'KeyL':
          setLocale((l) => (l === 'ru' ? 'en' : 'ru'));
          break;
        case 'KeyH':
        case 'Slash':
          e.preventDefault();
          setDialog({ type: 'help' });
          break;
        default:
          break;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mutate, handleRestart]);

  return {
    state,
    locale,
    setLocale,
    theme,
    setTheme,
    muted,
    setMuted,
    dialog,
    setDialog,
    highScore,
    filter,
    setFilter,
    selectedIdx,
    setSelectedIdx,
    mutate,
    handleRestart,
  };
}
