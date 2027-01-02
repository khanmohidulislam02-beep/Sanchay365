export type PlanMode = 'progressive' | 'fixed';

export type CurrencyCode = 'BDT' | 'INR' | 'USD' | 'EUR' | 'GBP';

export type NumeralSystem = 'en' | 'bn';

export type ThemeMode = 'light' | 'dark';

export type BaseLocale = 'en' | 'bn' | 'hi' | 'es' | 'fr' | 'ar' | 'pt' | 'id';

export type TextDirection = 'ltr' | 'rtl';

export type AppTab = 'home' | 'grid' | 'insights' | 'settings';

export type GridStatusFilter = 'all' | 'saved' | 'remaining' | 'today';

export type SettingsSubView = 'main' | 'plan' | 'language' | 'data' | 'security';

export interface CurrencyOption {
  code: CurrencyCode;
  symbol: string;
  label: string;
  localeName: string;
}

export const CURRENCIES: CurrencyOption[] = [
  { code: 'BDT', symbol: '৳', label: 'BDT', localeName: 'Bangladeshi Taka' },
  { code: 'INR', symbol: '₹', label: 'INR', localeName: 'Indian Rupee' },
  { code: 'USD', symbol: '$', label: 'USD', localeName: 'US Dollar' },
  { code: 'EUR', symbol: '€', label: 'EUR', localeName: 'Euro' },
  { code: 'GBP', symbol: '£', label: 'GBP', localeName: 'British Pound' },
];

export function getCurrencySymbol(code: CurrencyCode): string {
  return CURRENCIES.find((c) => c.code === code)?.symbol ?? '৳';
}

export interface SavingsEntry {
  day: number; // 1..365
  saved: boolean;
  amount: number;
  note: string;
  savedAt: string; // ISO YYYY-MM-DD or empty
  paidAtMs?: number; // Epoch ms when marked paid, for newest-first ordering
}

export type EntriesMap = Record<number, SavingsEntry>;

export interface UserSettings {
  planMode: PlanMode;
  baseAmount: number; // Progressive multiplier (amount * day)
  fixedAmount: number; // Fixed daily deposit
  currencyCode: CurrencyCode;
  startDate: string; // YYYY-MM-DD
  activeLanguageId: string;
  numeralSystem: NumeralSystem;
  theme: ThemeMode;
  showBalanceTap: boolean;
  profileStatus: string;
}

export interface LanguageConfig {
  id: string;
  name: string;
  nativeName: string;
  code: string;
  direction: TextDirection;
  baseLocale: BaseLocale;
  isLocked?: boolean;
  isDefault?: boolean;
  overrides: Record<string, string>;
}

export interface NavState {
  tab: AppTab;
  monthFilter: number; // 0 = All, 1..12 = month index
  statusFilter: GridStatusFilter;
  searchQuery: string;
  settingsSubView: SettingsSubView;
  editingDay: number | null;
  quickPayOpen: boolean;
  daysPopupMode: 'saved' | 'remaining' | null;
  langModalMode: { open: false } | { open: true; editingId: string | null };
  resetModalOpen: boolean;
}

export interface Milestone {
  id: string;
  titleKey: string;
  descKey: string;
  unlocked: boolean;
  progress: number; // 0..100
  metricText: string;
}

export interface MonthlyBucket {
  monthIndex: number; // 1..12
  label: string;
  startDay: number;
  endDay: number;
  target: number;
  saved: number;
  remaining: number;
  savedDays: number;
  totalDays: number;
}

export interface CumulativePoint {
  day: number;
  label: string;
  actual: number;
  planned: number;
}

export interface SavingsStats {
  totalSaved: number;
  totalGoal: number;
  remaining: number;
  percent: number;
  completedDays: number;
  remainingDays: number;
  currentStreak: number;
  bestStreak: number;
  avgDailySaved: number;
  expectedByToday: number;
  aheadBehindAmount: number;
  projectedTotal: number;
  todayDay: number;
  monthly: MonthlyBucket[];
  cumulative: CumulativePoint[];
  milestones: Milestone[];
}
