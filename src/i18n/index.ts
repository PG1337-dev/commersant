import { en } from './en';
import { ru } from './ru';
import type { Dictionary, Locale } from './types';

export type { Dictionary, Locale };

const LOCALE_KEY = 'commersant_202x_locale_v1';

const DICTS: Record<Locale, Dictionary> = { ru, en };

let activeLocale: Locale = 'ru';

export function loadLocale(): Locale {
  try {
    const raw = localStorage.getItem(LOCALE_KEY);
    if (raw === 'ru' || raw === 'en') {
      activeLocale = raw;
      return raw;
    }
  } catch {
    // ignore in non-browser environments
  }
  activeLocale = 'ru';
  return 'ru';
}

export function setActiveLocale(locale: Locale): void {
  activeLocale = locale;
  try {
    localStorage.setItem(LOCALE_KEY, locale);
  } catch {
    // ignore
  }
}

export function getActiveLocale(): Locale {
  return activeLocale;
}

export function getDict(locale: Locale = activeLocale): Dictionary {
  return DICTS[locale];
}
