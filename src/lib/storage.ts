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
            ...(typeof v.paidAtMs === 'number' && Number.isFinite(v.paidAtMs)
              ? { paidAtMs: v.paidAtMs }
              : {}),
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

export interface ImportedBackupData {
  entries: EntriesMap;
  entryCount: number;
  savedCount: number;
  settings?: Partial<UserSettings>;
  languages?: LanguageConfig[];
}

const VALID_CURRENCIES: UserSettings['currencyCode'][] = ['BDT', 'INR', 'USD', 'EUR', 'GBP'];
const VALID_LOCALES: LanguageConfig['baseLocale'][] = ['en', 'bn', 'hi', 'es', 'fr', 'ar', 'pt', 'id'];

function sanitizeEntry(day: number, raw: Record<string, unknown>): EntriesMap[number] {
  const saved = Boolean(raw.saved);
  const amount = Math.max(0, Math.min(100000000, Number(raw.amount) || 0));
  const note = typeof raw.note === 'string' ? raw.note.trim().slice(0, 240) : '';
  const savedAtRaw = typeof raw.savedAt === 'string' ? raw.savedAt.trim().slice(0, 25) : '';
  const savedAt = savedAtRaw && /^\d{4}-\d{2}-\d{2}/.test(savedAtRaw) ? savedAtRaw.slice(0, 10) : '';
  const paidAtMs =
    typeof raw.paidAtMs === 'number' && Number.isFinite(raw.paidAtMs) && raw.paidAtMs > 0
      ? raw.paidAtMs
      : undefined;

  return {
    day,
    saved,
    amount: saved ? amount : 0,
    note,
    savedAt: saved ? savedAt : '',
    ...(paidAtMs ? { paidAtMs } : {}),
  };
}

export function parseImportedJSON(rawText: string): ImportedBackupData {
  const cleaned = rawText.replace(/^\uFEFF/, '').trim();
  if (!cleaned) {
    throw new Error('Empty JSON file');
  }
  const parsed = JSON.parse(cleaned) as Record<string, unknown>;
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Invalid backup structure');
  }

  const rawEntries =
    parsed.entries && typeof parsed.entries === 'object' && !Array.isArray(parsed.entries)
      ? (parsed.entries as Record<string, unknown>)
      : parsed;

  const entries: EntriesMap = {};
  let entryCount = 0;
  let savedCount = 0;

  for (const [key, val] of Object.entries(rawEntries)) {
    const day = Number(key);
    if (
      Number.isInteger(day) &&
      day >= 1 &&
      day <= 365 &&
      val &&
      typeof val === 'object' &&
      !Array.isArray(val)
    ) {
      const sanitized = sanitizeEntry(day, val as Record<string, unknown>);
      entries[day] = sanitized;
      entryCount += 1;
      if (sanitized.saved) savedCount += 1;
    }
  }

  let settings: Partial<UserSettings> | undefined;
  if (parsed.settings && typeof parsed.settings === 'object' && !Array.isArray(parsed.settings)) {
    const s = parsed.settings as Record<string, unknown>;
    const partial: Partial<UserSettings> = {};
    if (s.planMode === 'progressive' || s.planMode === 'fixed') partial.planMode = s.planMode;
    if (Number.isFinite(Number(s.baseAmount)) && Number(s.baseAmount) >= 1) {
      partial.baseAmount = Math.min(1000000, Number(s.baseAmount));
    }
    if (Number.isFinite(Number(s.fixedAmount)) && Number(s.fixedAmount) >= 1) {
      partial.fixedAmount = Math.min(10000000, Number(s.fixedAmount));
    }
    if (VALID_CURRENCIES.includes(String(s.currencyCode) as UserSettings['currencyCode'])) {
      partial.currencyCode = s.currencyCode as UserSettings['currencyCode'];
    }
    if (typeof s.startDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.startDate)) {
      partial.startDate = s.startDate;
    }
    if (typeof s.activeLanguageId === 'string' && s.activeLanguageId.trim().length > 0) {
      partial.activeLanguageId = s.activeLanguageId.trim().slice(0, 40);
    }
    if (s.numeralSystem === 'en' || s.numeralSystem === 'bn') {
      partial.numeralSystem = s.numeralSystem;
    }
    if (s.theme === 'light' || s.theme === 'dark') {
      partial.theme = s.theme;
    }
    if (typeof s.showBalanceTap === 'boolean') {
      partial.showBalanceTap = s.showBalanceTap;
    }
    if (typeof s.profileStatus === 'string') {
      partial.profileStatus = s.profileStatus.slice(0, 140);
    }
    if (Object.keys(partial).length > 0) {
      settings = partial;
    }
  }

  let languages: LanguageConfig[] | undefined;
  if (Array.isArray(parsed.languages)) {
    const validLangs = parsed.languages
      .filter(
        (l): l is Record<string, unknown> =>
          Boolean(l) &&
          typeof l === 'object' &&
          typeof (l as Record<string, unknown>).id === 'string' &&
          (l as Record<string, unknown>).id !== 'en' &&
          typeof (l as Record<string, unknown>).name === 'string' &&
          typeof (l as Record<string, unknown>).nativeName === 'string' &&
          typeof (l as Record<string, unknown>).code === 'string'
      )
      .slice(0, 25)
      .map((l) => ({
        id: String(l.id).slice(0, 40),
        name: String(l.name).slice(0, 48),
        nativeName: String(l.nativeName).slice(0, 48),
        code: String(l.code).slice(0, 12),
        direction: (l.direction === 'rtl' ? 'rtl' : 'ltr') as LanguageConfig['direction'],
        baseLocale: VALID_LOCALES.includes(String(l.baseLocale) as LanguageConfig['baseLocale'])
          ? (l.baseLocale as LanguageConfig['baseLocale'])
          : 'en',
        overrides:
          l.overrides && typeof l.overrides === 'object' && !Array.isArray(l.overrides)
            ? (l.overrides as Record<string, string>)
            : {},
        isLocked: false,
        isDefault: false,
      }));
    if (validLangs.length > 0) {
      languages = ensureLockedEnglish(validLangs);
    }
  }

  if (entryCount === 0 && !settings && !languages) {
    throw new Error('No valid backup data found');
  }

  return { entries, entryCount, savedCount, settings, languages };
}

function parseCsvRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      i += 1;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((r) => r.some((cell) => cell.trim().length > 0));
}

export function parseImportedCSV(rawText: string): ImportedBackupData {
  const cleaned = rawText.replace(/^\uFEFF/, '');
  const rows = parseCsvRows(cleaned);
  if (rows.length < 2) {
    throw new Error('CSV file has no data rows');
  }

  const headers = rows[0].map((h) => h.trim().toLowerCase());
  const dayIdx = headers.indexOf('day');
  if (dayIdx === -1) {
    throw new Error('Missing Day column in CSV');
  }
  const statusIdx = headers.indexOf('status');
  const amountIdx = headers.indexOf('savedamount') !== -1 ? headers.indexOf('savedamount') : headers.indexOf('amount');
  const noteIdx = headers.indexOf('note');
  const savedAtIdx = headers.indexOf('savedat');

  const entries: EntriesMap = {};
  let entryCount = 0;
  let savedCount = 0;

  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const day = Number((r[dayIdx] ?? '').trim());
    if (!Number.isInteger(day) || day < 1 || day > 365) continue;

    const statusRaw = statusIdx !== -1 ? (r[statusIdx] ?? '').trim().toLowerCase() : '';
    const amountRaw = amountIdx !== -1 ? Number((r[amountIdx] ?? '').trim()) || 0 : 0;
    const saved =
      statusRaw === 'saved' ||
      statusRaw === 'true' ||
      statusRaw === '1' ||
      statusRaw === 'yes' ||
      (statusIdx === -1 && amountRaw > 0);
    const noteRaw = noteIdx !== -1 ? r[noteIdx] ?? '' : '';
    const savedAtRaw = savedAtIdx !== -1 ? r[savedAtIdx] ?? '' : '';

    const sanitized = sanitizeEntry(day, {
      saved,
      amount: amountRaw,
      note: noteRaw,
      savedAt: savedAtRaw,
    });

    entries[day] = sanitized;
    entryCount += 1;
    if (sanitized.saved) savedCount += 1;
  }

  if (entryCount === 0) {
    throw new Error('No valid day rows found in CSV');
  }

  return { entries, entryCount, savedCount };
}
