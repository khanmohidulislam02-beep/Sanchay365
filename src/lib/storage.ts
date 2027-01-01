import {
  DEFAULT_INSTALLED_LANGUAGES,
  LOCKED_ENGLISH_LANGUAGE,
} from '../i18n/translations';
import { EntriesMap, LanguageConfig, UserSettings } from '../types';
import { getDefaultStartDate } from './savings';

const STORAGE_KEYS = {
  SETTINGS: 'sanchay365_settings_v1',
  ENTRIES: 'sanchay365_entries_v1',
  LANGUAGES: 'sanchay365_languages_v1',
};

const MIGRATION_KEY_BASE1 = 'sanchay365_migrated_base1';

export function getDefaultSettings(): UserSettings {
  return {
    planMode: 'progressive',
    baseAmount: 1,
    fixedAmount: 100,
    currencyCode: 'BDT',
    startDate: getDefaultStartDate(),
    activeLanguageId: 'en', // English is always default & locked
    numeralSystem: 'en',
    theme: 'light',
    showBalanceTap: true,
    profileStatus: '',
  };
}

export function loadLocalSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) {
      localStorage.setItem(MIGRATION_KEY_BASE1, '1');
      return getDefaultSettings();
    }
    const parsed = JSON.parse(raw) as Partial<UserSettings>;
    const defaults = getDefaultSettings();
    let baseAmount = Number(parsed.baseAmount) >= 1 ? Math.min(1000000, Number(parsed.baseAmount)) : defaults.baseAmount;
    const planMode = parsed.planMode === 'fixed' ? 'fixed' : 'progressive';

    // One-time fix for users who loaded the previous default (baseAmount: 10)
    if (!localStorage.getItem(MIGRATION_KEY_BASE1)) {
      if (planMode === 'progressive' && baseAmount === 10) {
        baseAmount = 1;
      }
      localStorage.setItem(MIGRATION_KEY_BASE1, '1');
    }

    return {
      planMode,
      baseAmount,
      fixedAmount: Number(parsed.fixedAmount) >= 1 ? Math.min(10000000, Number(parsed.fixedAmount)) : defaults.fixedAmount,
      currencyCode: ['BDT', 'INR', 'USD', 'EUR', 'GBP'].includes(String(parsed.currencyCode))
        ? (parsed.currencyCode as UserSettings['currencyCode'])
        : defaults.currencyCode,
      startDate:
        typeof parsed.startDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.startDate)
          ? parsed.startDate
          : defaults.startDate,
      activeLanguageId:
        typeof parsed.activeLanguageId === 'string' && parsed.activeLanguageId.trim().length > 0
          ? parsed.activeLanguageId
          : 'en',
      numeralSystem: parsed.numeralSystem === 'bn' ? 'bn' : 'en',
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      showBalanceTap: typeof parsed.showBalanceTap === 'boolean' ? parsed.showBalanceTap : true,
      profileStatus: typeof parsed.profileStatus === 'string' ? parsed.profileStatus.slice(0, 140) : '',
    };
  } catch {
    return getDefaultSettings();
  }
}

export function saveLocalSettings(settings: UserSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadLocalEntries(): EntriesMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ENTRIES);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as EntriesMap;
    const clean: EntriesMap = {};
    if (parsed && typeof parsed === 'object') {
      for (const [k, v] of Object.entries(parsed)) {
        const day = Number(k);
        if (Number.isInteger(day) && day >= 1 && day <= 365 && v && typeof v === 'object') {
          clean[day] = {
            day,
            saved: Boolean(v.saved),
            amount: Math.max(0, Math.min(100000000, Number(v.amount) || 0)),
            note: typeof v.note === 'string' ? v.note.slice(0, 240) : '',
            savedAt: typeof v.savedAt === 'string' ? v.savedAt.slice(0, 25) : '',
          };
        }
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function saveLocalEntries(entries: EntriesMap): void {
  try {
    localStorage.setItem(STORAGE_KEYS.ENTRIES, JSON.stringify(entries));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function ensureLockedEnglish(langs: LanguageConfig[]): LanguageConfig[] {
  const withoutEn = langs.filter((l) => l.id !== 'en');
  return [LOCKED_ENGLISH_LANGUAGE, ...withoutEn];
}

export function loadLocalLanguages(): LanguageConfig[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.LANGUAGES);
    if (!raw) return DEFAULT_INSTALLED_LANGUAGES;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_INSTALLED_LANGUAGES;
    const valid = parsed
      .filter(
        (l): l is LanguageConfig =>
          Boolean(l) &&
          typeof l.id === 'string' &&
          typeof l.name === 'string' &&
          typeof l.nativeName === 'string' &&
          typeof l.code === 'string'
      )
      .map((l) => ({
        ...l,
        direction: l.direction === 'rtl' ? 'rtl' : 'ltr',
        baseLocale: ['en', 'bn', 'hi', 'es', 'fr', 'ar', 'pt', 'id'].includes(l.baseLocale)
          ? l.baseLocale
          : 'en',
        overrides: l.overrides && typeof l.overrides === 'object' ? l.overrides : {},
        isLocked: l.id === 'en',
        isDefault: l.id === 'en',
      })) as LanguageConfig[];
    return ensureLockedEnglish(valid);
  } catch {
    return DEFAULT_INSTALLED_LANGUAGES;
  }
}

export function saveLocalLanguages(langs: LanguageConfig[]): void {
  try {
    const safe = ensureLockedEnglish(langs);
    localStorage.setItem(STORAGE_KEYS.LANGUAGES, JSON.stringify(safe));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function exportAsJSON(
  settings: UserSettings,
  entries: EntriesMap,
  languages: LanguageConfig[]
): void {
  const payload = {
    app: 'Sanchay 365',
    exportedAt: new Date().toISOString(),
    settings,
    languages: languages.filter((l) => l.id !== 'en'),
    entries,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  triggerDownload(blob, `sanchay-365-backup-${new Date().toISOString().slice(0, 10)}.json`);
}

export function exportAsCSV(
  settings: UserSettings,
  entries: EntriesMap,
  getDayTargetFn: (day: number) => number,
  getDayDateISO: (day: number) => string
): void {
  const header = ['Day', 'Date', 'Status', 'Target', 'SavedAmount', 'Currency', 'Note', 'SavedAt'];
  const rows = [header.join(',')];
  for (let day = 1; day <= 365; day++) {
    const entry = entries[day];
    const saved = entry?.saved ? 'Saved' : 'Remaining';
    const target = getDayTargetFn(day);
    const amount = entry?.saved ? entry.amount : 0;
    const note = `"${String(entry?.note ?? '').replace(/"/g, '""')}"`;
    rows.push(
      [day, getDayDateISO(day), saved, target, amount, settings.currencyCode, note, entry?.savedAt ?? ''].join(',')
    );
  }
  const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, `sanchay-365-${new Date().toISOString().slice(0, 10)}.csv`);
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
