import { useCallback, useEffect, useRef, useState } from 'react';
import { retroSound } from '../../audio/retroSound';
import { resolveEventChoice } from '../../engine/events';
import { createInitialState, stepDay } from '../../engine/simulation';
import type { AssetId, GameSpeed, GameState, ThemeId } from '../../engine/types';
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
  | { type: 'confirmReset' };

const SPEED_MS: Record<Exclude<GameSpeed, 0>, number> = {
  1: 2200,
  2: 1050,
  4: 450,
};

export function useGameSession() {
  // Load locale first so initial state news uses persisted locale
  const [locale, setLocale] = useState<Locale>(() => loadLocale());
  const [state, setState] = useState<GameState>(() => loadGame() ?? createInitialState());
  const [dialog, setDialog] = useState<OpenDialog>(null);
  const [theme, setTheme] = useState<ThemeId>(() => loadTheme());
  const [muted, setMuted] = useState<boolean>(() => loadMuted());
  const [highScore, setHighScore] = useState<number>(() => loadHighScore());

  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Sync locale to document & i18n module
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

  // Persist on tab hide / unload so throttled ticks never lose progress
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

  // Real-time game loop (auto-paused when any dialog or event modal is open)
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

  // Global DOS hotkeys
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        if (e.key === 'Escape') setDialog(null);
        return;
      }

      if (stateRef.current.gameOver) return;

      const active = stateRef.current.activeModal;
      if (active) {
        if (e.key >= '1' && e.key <= '9') {
          const idx = Number(e.key) - 1;
          if (idx < active.choices.length) {
            e.preventDefault();
            mutate((draft) => resolveEventChoice(draft, active.choices[idx].id));
          }
        }
        return;
      }

      if (e.key === 'Escape') {
        setDialog(null);
      } else if (e.key === ' ') {
        e.preventDefault();
        mutate((draft) => {
          draft.speed = draft.speed === 0 ? 1 : 0;
        });
      } else if (e.key === '1') {
        setDialog(null);
      } else if (e.key === '2') {
        setDialog({ type: 'bank' });
      } else if (e.key === '3') {
        setDialog({ type: 'property' });
      } else if (e.key === '4') {
        setDialog({ type: 'club' });
      } else if (e.key === '5') {
        setDialog({ type: 'tax' });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mutate]);

  const handleRestart = useCallback(() => {
    setActiveLocale(getActiveLocale());
    clearSave();
    const fresh = createInitialState();
    setDialog(null);
    stateRef.current = fresh;
    setState(fresh);
    saveGame(fresh);
  }, []);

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
    mutate,
    handleRestart,
  };
}
