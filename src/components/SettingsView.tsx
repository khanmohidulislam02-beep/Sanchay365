import React, { useRef } from 'react';
import {
  Check,
  ChevronRight,
  Cloud,
  Download,
  Eye,
  EyeOff,
  Globe,
  Hash,
  Lock,
  LogIn,
  LogOut,
  MessageSquareText,
  Moon,
  Pencil,
  Phone,
  Plus,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { formatCurrency, formatDigits, TranslationKey } from '../i18n/translations';
import { getDayTarget, getTotalGoal } from '../lib/savings';
import { AppLockConfig } from '../lib/appLock';
import { SecuritySettingsView } from './SecuritySettingsView';
import {
  CURRENCIES,
  LanguageConfig,
  SettingsSubView,
  UserSettings,
} from '../types';

interface SettingsViewProps {
  subView: SettingsSubView;
  settings: UserSettings;
  languages: LanguageConfig[];
  activeLanguage: LanguageConfig;
  user: User | null;
  syncing: boolean;
  localEntryCount: number;
  t: (key: TranslationKey) => string;
  onChangeSubView: (view: SettingsSubView) => void;
  onUpdateSettings: (partial: Partial<UserSettings>) => void;
  onSelectLanguage: (langId: string) => void;
  onOpenAddLanguage: () => void;
  onOpenEditLanguage: (langId: string) => void;
  onDeleteLanguage: (langId: string) => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onSyncLocalToCloud: () => void;
  onExportCsv: () => void;
  onExportJson: () => void;
  onImportCsv: (file: File) => void;
  onImportJson: (file: File) => void;
  onOpenReset: () => void;
  appLock: AppLockConfig;
  onUpdateAppLock: (next: AppLockConfig) => void;
  onLockNow: () => void;
  onNotify: (msg: string) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  subView,
  settings,
  languages,
  activeLanguage,
  user,
  syncing,
  localEntryCount,
  t,
  onChangeSubView,
  onUpdateSettings,
  onSelectLanguage,
  onOpenAddLanguage,
  onOpenEditLanguage,
  onDeleteLanguage,
  onSignIn,
  onSignOut,
  onSyncLocalToCloud,
  onExportCsv,
  onExportJson,
  onImportCsv,
  onImportJson,
  onOpenReset,
  appLock,
  onUpdateAppLock,
  onLockNow,
  onNotify,
}) => {
  const csvInputRef = useRef<HTMLInputElement | null>(null);
  const jsonInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    handler: (file: File) => void
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      handler(file);
    }
    e.target.value = '';
  };

  // --- Sub-view: Savings Plan & Currency ---
  if (subView === 'plan') {
    const day1 = getDayTarget(1, settings);
    const day180 = getDayTarget(180, settings);
    const day365 = getDayTarget(365, settings);
    const total = getTotalGoal(settings);

    return (
      <div className="max-w-3xl space-y-5">
        <section className="rounded-2xl bg-white dark:bg-[#121A18] border border-[#E1E7E4] dark:border-[#202C29] p-5 sm:p-6 space-y-5">
          {/* Plan Mode Selector */}
          <div className="space-y-2.5">
            <p className="text-xs font-medium text-[#556660] dark:text-[#8FA39C]">
              {t('currentPlan')}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onUpdateSettings({ planMode: 'progressive' })}
                className={`p-4 rounded-xl border text-left transition-colors cursor-pointer space-y-1 ${
                  settings.planMode === 'progressive'
                    ? 'bg-[#0D7A5F]/8 border-[#0D7A5F] dark:bg-[#2CC49B]/12 dark:border-[#2CC49B]'
                    : 'bg-[#F6F8F7] border-[#E1E7E4] hover:border-[#B5C4BE] dark:bg-[#17211E] dark:border-[#23322E]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#111C19] dark:text-[#ECF2F0]">
                    {t('progressiveMode')}
                  </span>
                  {settings.planMode === 'progressive' && (
                    <Check className="w-4 h-4 text-[#0D7A5F] dark:text-[#2CC49B]" />
                  )}
                </div>
                <p className="text-xs text-[#556660] dark:text-[#8FA39C] leading-relaxed">
                  {t('progressiveDesc')}
                </p>
              </button>

              <button
                type="button"
                onClick={() => onUpdateSettings({ planMode: 'fixed' })}
                className={`p-4 rounded-xl border text-left transition-colors cursor-pointer space-y-1 ${
                  settings.planMode === 'fixed'
                    ? 'bg-[#0D7A5F]/8 border-[#0D7A5F] dark:bg-[#2CC49B]/12 dark:border-[#2CC49B]'
                    : 'bg-[#F6F8F7] border-[#E1E7E4] hover:border-[#B5C4BE] dark:bg-[#17211E] dark:border-[#23322E]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#111C19] dark:text-[#ECF2F0]">
                    {t('fixedMode')}
                  </span>
                  {settings.planMode === 'fixed' && (
                    <Check className="w-4 h-4 text-[#0D7A5F] dark:text-[#2CC49B]" />
                  )}
                </div>
                <p className="text-xs text-[#556660] dark:text-[#8FA39C] leading-relaxed">
                  {t('fixedDesc')}
                </p>
              </button>
            </div>
          </div>

          {/* Amount Input */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#EAEFEC] dark:border-[#1E2B27]">
            <div className="space-y-1.5">
              <label
                htmlFor="plan-amount-input"
                className="text-xs font-medium text-[#556660] dark:text-[#8FA39C]"
              >
                {settings.planMode === 'progressive' ? t('baseMultiplier') : t('dailyAmount')}
              </label>
              <input
                id="plan-amount-input"
                type="number"
                inputMode="decimal"
                min={1}
                max={settings.planMode === 'progressive' ? 1000000 : 10000000}
                value={settings.planMode === 'progressive' ? settings.baseAmount : settings.fixedAmount}
                onChange={(e) => {
                  const val = Math.max(1, Number(e.target.value) || 1);
                  if (settings.planMode === 'progressive') {
                    onUpdateSettings({ baseAmount: Math.min(1000000, val) });
                  } else {
                    onUpdateSettings({ fixedAmount: Math.min(10000000, val) });
                  }
                }}
                className="num w-full min-h-[46px] px-4 rounded-xl bg-[#F6F8F7] dark:bg-[#17211E] border border-[#DCE4E0] dark:border-[#24342F] text-base font-semibold text-[#111C19] dark:text-[#ECF2F0] outline-none focus:border-[#0D7A5F] dark:focus:border-[#2CC49B]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="start-date-input"
                className="text-xs font-medium text-[#556660] dark:text-[#8FA39C]"
              >
                {t('startDate')}
              </label>
              <input
                id="start-date-input"
                type="date"
                value={settings.startDate}
                onChange={(e) => {
                  if (/^\d{4}-\d{2}-\d{2}$/.test(e.target.value)) {
                    onUpdateSettings({ startDate: e.target.value });
                  }
                }}
                className="num w-full min-h-[46px] px-4 rounded-xl bg-[#F6F8F7] dark:bg-[#17211E] border border-[#DCE4E0] dark:border-[#24342F] text-sm font-medium text-[#111C19] dark:text-[#ECF2F0] outline-none focus:border-[#0D7A5F] dark:focus:border-[#2CC49B]"
              />
            </div>
          </div>

          {/* Currency Selection */}
          <div className="space-y-2.5 pt-2 border-t border-[#EAEFEC] dark:border-[#1E2B27]">
            <p className="text-xs font-medium text-[#556660] dark:text-[#8FA39C]">
              {t('currency')}
            </p>
            <div className="grid grid-cols-5 gap-2">
              {CURRENCIES.map((cur) => {
                const active = settings.currencyCode === cur.code;
                return (
                  <button
                    key={cur.code}
                    type="button"
                    onClick={() => onUpdateSettings({ currencyCode: cur.code })}
                    className={`min-h-[52px] rounded-xl border flex flex-col items-center justify-center transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0D7A5F] border-[#0D7A5F] text-white dark:bg-[#2CC49B] dark:border-[#2CC49B] dark:text-[#0B1110]'
                        : 'bg-[#F6F8F7] border-[#E1E7E4] text-[#283733] hover:border-[#0D7A5F]/50 dark:bg-[#17211E] dark:border-[#23322E] dark:text-[#CBD8D3]'
                    }`}
                  >
                    <span className="text-lg font-semibold leading-none">{cur.symbol}</span>
                    <span className="text-[10px] mt-1 opacity-85">{cur.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Plan Preview */}
          <div className="pt-4 border-t border-[#EAEFEC] dark:border-[#1E2B27] space-y-2.5">
            <p className="text-xs font-medium text-[#556660] dark:text-[#8FA39C]">
              {t('planPreview')}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
              <div>
                <p className="text-[11px] text-[#687A73] dark:text-[#7E928B]">
                  {t('day')} {formatDigits(1, settings.numeralSystem)}
                </p>
                <p className="num font-semibold text-[#111C19] dark:text-[#ECF2F0]">
                  {formatCurrency(day1, settings.currencyCode, settings.numeralSystem)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#687A73] dark:text-[#7E928B]">
                  {t('day')} {formatDigits(180, settings.numeralSystem)}
                </p>
                <p className="num font-semibold text-[#111C19] dark:text-[#ECF2F0]">
                  {formatCurrency(day180, settings.currencyCode, settings.numeralSystem)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#687A73] dark:text-[#7E928B]">
                  {t('day')} {formatDigits(365, settings.numeralSystem)}
                </p>
                <p className="num font-semibold text-[#111C19] dark:text-[#ECF2F0]">
                  {formatCurrency(day365, settings.currencyCode, settings.numeralSystem)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#687A73] dark:text-[#7E928B]">{t('targetGoal')}</p>
                <p className="num font-semibold text-[#0D7A5F] dark:text-[#2CC49B]">
                  {formatCurrency(total, settings.currencyCode, settings.numeralSystem)}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Erase All Records & Start Fresh */}
        <section className="rounded-2xl bg-white dark:bg-[#121A18] border border-[#FECACA]/80 dark:border-[#7F1D1D]/70 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-[#111C19] dark:text-[#ECF2F0]">
              {t('resetAll')}
            </h2>
            <p className="text-xs text-[#556660] dark:text-[#8FA39C] mt-0.5 leading-relaxed">
              {t('resetConfirmBody')}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenReset}
            className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#FECACA] dark:border-[#7F1D1D] bg-[#FEF2F2] dark:bg-[#2A1414] hover:bg-[#FEE2E2] dark:hover:bg-[#3A1B1B] text-[#DC2626] dark:text-[#FCA5A5] text-sm font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{t('reset')}</span>
          </button>
        </section>
      </div>
    );
  }

  // --- Sub-view: Language Manager ---
  if (subView === 'language') {
    return (
      <div className="max-w-3xl space-y-5">
        <section className="rounded-2xl bg-white dark:bg-[#121A18] border border-[#E1E7E4] dark:border-[#202C29] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#EAEFEC] dark:border-[#1E2B27] flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-[#111C19] dark:text-[#ECF2F0]">
                {t('installedLanguages')}
              </h2>
              <p className="text-xs text-[#556660] dark:text-[#8FA39C] mt-0.5">
                {t('settingsLanguageDesc')}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenAddLanguage}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#0D7A5F] hover:bg-[#0A634D] dark:bg-[#2CC49B] dark:hover:bg-[#25B08B] text-white dark:text-[#0B1110] text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t('addLanguage')}</span>
            </button>
          </div>

          <ul className="divide-y divide-[#EAEFEC] dark:divide-[#1E2B27]">
            {languages.map((lang) => {
              const isSelected = lang.id === settings.activeLanguageId;
              const isLocked = Boolean(lang.isLocked || lang.id === 'en');

              return (
                <li
                  key={lang.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#F8FAF9] dark:hover:bg-[#161F1C] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onSelectLanguage(lang.id)}
                    className="flex-1 min-w-0 flex items-center gap-3.5 text-left min-h-[44px] cursor-pointer"
                  >
                    <span
                      className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-[#0D7A5F] border-[#0D7A5F] text-white dark:bg-[#2CC49B] dark:border-[#2CC49B] dark:text-[#0B1110]'
                          : 'border-[#BCCAC4] dark:border-[#394D46]'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#111C19] dark:text-[#ECF2F0] truncate">
                        {lang.nativeName}{' '}
                        <span className="font-normal text-[#556660] dark:text-[#8FA39C]">
                          · {lang.name}
                        </span>
                      </p>
                      <p className="text-xs text-[#687A73] dark:text-[#7E928B] truncate">
                        {isLocked ? t('defaultLocked') : `${lang.code.toUpperCase()} · ${lang.direction.toUpperCase()}`}
                        {isSelected ? ` · ${t('activeLanguage')}` : ''}
                      </p>
                    </div>
                  </button>

                  {isLocked ? (
                    <span
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#7A8E87] dark:text-[#6B8079]"
                      title={t('cannotDeleteLocked')}
                      aria-label={t('cannotDeleteLocked')}
                    >
                      <Lock className="w-4 h-4" />
                    </span>
                  ) : (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onOpenEditLanguage(lang.id)}
                        aria-label={`${t('edit')} ${lang.name}`}
                        title={t('edit')}
                        className="min-h-[40px] min-w-[40px] rounded-lg flex items-center justify-center text-[#556660] dark:text-[#8FA39C] hover:bg-[#EAEFEC] dark:hover:bg-[#23322E] transition-colors cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteLanguage(lang.id)}
                        aria-label={`${t('delete')} ${lang.name}`}
                        title={t('delete')}
                        className="min-h-[40px] min-w-[40px] rounded-lg flex items-center justify-center text-[#556660] dark:text-[#8FA39C] hover:text-[#DC2626] hover:bg-[#FEF2F2] dark:hover:bg-[#2B1515] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        {/* Independent Numeral Toggle */}
        <section className="rounded-2xl bg-white dark:bg-[#121A18] border border-[#E1E7E4] dark:border-[#202C29] p-5 space-y-3">
          <div>
            <h3 className="text-sm font-semibold text-[#111C19] dark:text-[#ECF2F0]">
              {t('settingsNumerals')}
            </h3>
            <p className="text-xs text-[#556660] dark:text-[#8FA39C] mt-0.5">
              {t('settingsNumeralsDesc')}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onUpdateSettings({ numeralSystem: 'en' })}
              className={`min-h-[48px] px-4 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                settings.numeralSystem === 'en'
                  ? 'bg-[#0D7A5F] border-[#0D7A5F] text-white dark:bg-[#2CC49B] dark:border-[#2CC49B] dark:text-[#0B1110]'
                  : 'bg-[#F6F8F7] border-[#E1E7E4] text-[#283733] dark:bg-[#17211E] dark:border-[#23322E] dark:text-[#CBD8D3]'
              }`}
            >
              <span className="num">{t('numeralEnglish')}</span>
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ numeralSystem: 'bn' })}
              className={`min-h-[48px] px-4 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                settings.numeralSystem === 'bn'
                  ? 'bg-[#0D7A5F] border-[#0D7A5F] text-white dark:bg-[#2CC49B] dark:border-[#2CC49B] dark:text-[#0B1110]'
                  : 'bg-[#F6F8F7] border-[#E1E7E4] text-[#283733] dark:bg-[#17211E] dark:border-[#23322E] dark:text-[#CBD8D3]'
              }`}
            >
              <span className="num">{t('numeralBengali')}</span>
            </button>
          </div>
        </section>
      </div>
    );
  }

  // --- Sub-view: Cloud Sync & Backup ---
  if (subView === 'data') {
    return (
      <div className="max-w-3xl space-y-5">
        {/* Cloud Sync Account Card */}
        <section className="rounded-2xl bg-white dark:bg-[#121A18] border border-[#E1E7E4] dark:border-[#202C29] p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-sm font-semibold text-[#111C19] dark:text-[#ECF2F0] inline-flex items-center gap-2">
                <Cloud className="w-4 h-4 text-[#0D7A5F] dark:text-[#2CC49B]" />
                <span>{t('cloudSync')}</span>
              </h2>
              <p className="text-xs text-[#556660] dark:text-[#8FA39C]">
                {user
                  ? `${t('syncedAccount')} · ${user.email ?? user.displayName ?? ''}`
                  : t('guestMode')}
              </p>
            </div>
          </div>

          {user ? (
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {localEntryCount > 0 && (
                <button
                  type="button"
                  disabled={syncing}
                  onClick={onSyncLocalToCloud}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#0D7A5F] hover:bg-[#0A634D] dark:bg-[#2CC49B] dark:text-[#0B1110] text-white text-sm font-medium inline-flex items-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>{t('syncNow')}</span>
                </button>
              )}
              <button
                type="button"
                onClick={onSignOut}
                className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#DCE4E0] dark:border-[#24342F] bg-[#F6F8F7] dark:bg-[#17211E] text-sm font-medium text-[#283733] dark:text-[#CBD8D3] inline-flex items-center gap-2 hover:bg-[#EBF0EE] dark:hover:bg-[#202E2A] cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>{t('signOut')}</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#0D7A5F] hover:bg-[#0A634D] dark:bg-[#2CC49B] dark:hover:bg-[#25B08B] text-white dark:text-[#0B1110] text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>{t('signInGoogle')}</span>
            </button>
          )}
        </section>

        {/* Export & Import Backup */}
        <section className="rounded-2xl bg-white dark:bg-[#121A18] border border-[#E1E7E4] dark:border-[#202C29] p-5 sm:p-6 space-y-4">
          <h2 className="text-sm font-semibold text-[#111C19] dark:text-[#ECF2F0]">
            {t('settingsData')}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onExportCsv}
              className="min-h-[48px] px-4 py-2.5 rounded-xl border border-[#DCE4E0] dark:border-[#24342F] bg-[#F6F8F7] dark:bg-[#17211E] hover:bg-[#EBF0EE] dark:hover:bg-[#202E2A] text-sm font-medium text-[#111C19] dark:text-[#ECF2F0] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{t('exportCsv')}</span>
            </button>
            <button
              type="button"
              onClick={onExportJson}
              className="min-h-[48px] px-4 py-2.5 rounded-xl border border-[#DCE4E0] dark:border-[#24342F] bg-[#F6F8F7] dark:bg-[#17211E] hover:bg-[#EBF0EE] dark:hover:bg-[#202E2A] text-sm font-medium text-[#111C19] dark:text-[#ECF2F0] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{t('exportJson')}</span>
            </button>
          </div>

          <div className="pt-4 border-t border-[#EAEFEC] dark:border-[#1E2B27] space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                ref={csvInputRef}
                type="file"
                accept=".csv,text/csv"
                className="hidden"
                onChange={(e) => handleFileChange(e, onImportCsv)}
              />
              <input
                ref={jsonInputRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={(e) => handleFileChange(e, onImportJson)}
              />
              <button
                type="button"
                disabled={syncing}
                onClick={() => csvInputRef.current?.click()}
                className="min-h-[48px] px-4 py-2.5 rounded-xl border border-[#15803D]/40 bg-[#16A34A]/12 hover:bg-[#16A34A]/18 dark:border-[#22C55E]/45 dark:bg-[#22C55E]/14 dark:hover:bg-[#22C55E]/20 text-sm font-medium text-[#166534] dark:text-[#6EE79A] inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>{t('importCsv')}</span>
              </button>
              <button
                type="button"
                disabled={syncing}
                onClick={() => jsonInputRef.current?.click()}
                className="min-h-[48px] px-4 py-2.5 rounded-xl border border-[#15803D]/40 bg-[#16A34A]/12 hover:bg-[#16A34A]/18 dark:border-[#22C55E]/45 dark:bg-[#22C55E]/14 dark:hover:bg-[#22C55E]/20 text-sm font-medium text-[#166534] dark:text-[#6EE79A] inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>{t('importJson')}</span>
              </button>
            </div>
            <p className="text-xs text-[#556660] dark:text-[#8FA39C] leading-relaxed">
              {t('importHint')}
            </p>
          </div>
        </section>

        {/* Reset Progress */}
        <section className="rounded-2xl bg-white dark:bg-[#121A18] border border-[#E1E7E4] dark:border-[#202C29] p-5 sm:p-6 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-[#111C19] dark:text-[#ECF2F0]">
              {t('resetAll')}
            </h2>
            <p className="text-xs text-[#556660] dark:text-[#8FA39C] mt-0.5">
              {t('resetConfirmBody')}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenReset}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#FECACA] dark:border-[#7F1D1D] bg-[#FEF2F2] dark:bg-[#2A1414] text-[#DC2626] dark:text-[#FCA5A5] text-sm font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{t('reset')}</span>
          </button>
        </section>
      </div>
    );
  }

  // --- Sub-view: Lock & Security ---
  if (subView === 'security') {
    return (
      <SecuritySettingsView
        config={appLock}
        t={t}
        onUpdateConfig={onUpdateAppLock}
        onLockNow={onLockNow}
        onNotify={onNotify}
      />
    );
  }

  // --- Main Settings Index (compact so all sections fit on a single screen) ---
  return (
    <div className="max-w-3xl space-y-2.5 sm:space-y-4">
      {/* Navigation List */}
      <section className="rounded-2xl bg-white dark:bg-[#121A18] border border-[#E1E7E4] dark:border-[#202C29] divide-y divide-[#EAEFEC] dark:divide-[#1E2B27] overflow-hidden">
        <button
          type="button"
          onClick={() => onChangeSubView('plan')}
          className="w-full px-3.5 sm:px-5 py-2.5 sm:py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F8FAF9] dark:hover:bg-[#161F1C] transition-colors cursor-pointer min-h-[52px] sm:min-h-[62px]"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-[#0D7A5F]/10 dark:bg-[#2CC49B]/12 text-[#0D7A5F] dark:text-[#2CC49B] flex items-center justify-center shrink-0">
              <SlidersHorizontal className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
            </span>
            <div className="min-w-0">
              <p className="text-[13px] sm:text-sm font-semibold text-[#111C19] dark:text-[#ECF2F0] truncate leading-tight">
                {t('settingsPlan')}
              </p>
              <p className="text-[11px] sm:text-xs text-[#556660] dark:text-[#8FA39C] truncate num mt-0.5 leading-tight">
                {settings.planMode === 'progressive' ? t('progressiveMode') : t('fixedMode')} ·{' '}
                {settings.currencyCode} ·{' '}
                {formatCurrency(getTotalGoal(settings), settings.currencyCode, settings.numeralSystem)}
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#7A8E87] shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onChangeSubView('language')}
          className="w-full px-3.5 sm:px-5 py-2.5 sm:py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F8FAF9] dark:hover:bg-[#161F1C] transition-colors cursor-pointer min-h-[52px] sm:min-h-[62px]"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-[#0D7A5F]/10 dark:bg-[#2CC49B]/12 text-[#0D7A5F] dark:text-[#2CC49B] flex items-center justify-center shrink-0">
              <Globe className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
            </span>
            <div className="min-w-0">
              <p className="text-[13px] sm:text-sm font-semibold text-[#111C19] dark:text-[#ECF2F0] truncate leading-tight">
                {t('settingsLanguage')}
              </p>
              <p className="text-[11px] sm:text-xs text-[#556660] dark:text-[#8FA39C] truncate mt-0.5 leading-tight">
                {activeLanguage.nativeName} · {t('defaultLocked')} (English)
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#7A8E87] shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onChangeSubView('data')}
          className="w-full px-3.5 sm:px-5 py-2.5 sm:py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F8FAF9] dark:hover:bg-[#161F1C] transition-colors cursor-pointer min-h-[52px] sm:min-h-[62px]"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-[#0D7A5F]/10 dark:bg-[#2CC49B]/12 text-[#0D7A5F] dark:text-[#2CC49B] flex items-center justify-center shrink-0">
              <Cloud className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
            </span>
            <div className="min-w-0">
              <p className="text-[13px] sm:text-sm font-semibold text-[#111C19] dark:text-[#ECF2F0] truncate leading-tight">
                {t('settingsData')}
              </p>
              <p className="text-[11px] sm:text-xs text-[#556660] dark:text-[#8FA39C] truncate mt-0.5 leading-tight">
                {user ? `${t('syncedAccount')} · ${user.email ?? ''}` : t('guestMode')}
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#7A8E87] shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onChangeSubView('security')}
          className="w-full px-3.5 sm:px-5 py-2.5 sm:py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F8FAF9] dark:hover:bg-[#161F1C] transition-colors cursor-pointer min-h-[52px] sm:min-h-[62px]"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-[#0D7A5F]/10 dark:bg-[#2CC49B]/12 text-[#0D7A5F] dark:text-[#2CC49B] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
            </span>
            <div className="min-w-0">
              <p className="text-[13px] sm:text-sm font-semibold text-[#111C19] dark:text-[#ECF2F0] truncate leading-tight">
                {t('settingsSecurity')}
              </p>
              <p className="text-[11px] sm:text-xs text-[#556660] dark:text-[#8FA39C] truncate mt-0.5 leading-tight">
                {appLock.enabled ? t('toggleOn') : t('toggleOff')}
                {appLock.biometricEnabled ? ` · ${t('lockFingerprintTitle')}` : ''}
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#7A8E87] shrink-0" />
        </button>
      </section>

      {/* Quick Inline Controls: Numerals, Theme, Balance Tap & Profile Status */}
      <section className="rounded-2xl bg-white dark:bg-[#121A18] border border-[#E1E7E4] dark:border-[#202C29] divide-y divide-[#EAEFEC] dark:divide-[#1E2B27]">
        {/* Numeral Style Toggle */}
        <div className="px-3.5 sm:px-5 py-2.5 sm:py-3 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-8 h-8 rounded-lg bg-[#F0F4F2] dark:bg-[#1A2522] text-[#374843] dark:text-[#C5D4CE] flex items-center justify-center shrink-0">
              <Hash className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[13px] sm:text-sm font-semibold text-[#111C19] dark:text-[#ECF2F0] truncate leading-tight">
                {t('settingsNumerals')}
              </p>
              <p className="text-[11px] text-[#556660] dark:text-[#8FA39C] num truncate leading-tight">
                {formatCurrency(66795, settings.currencyCode, settings.numeralSystem)}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 p-0.5 rounded-lg bg-[#EEF2F0] dark:bg-[#17211E] shrink-0">
            <button
              type="button"
              onClick={() => onUpdateSettings({ numeralSystem: 'en' })}
              className={`min-h-[32px] px-2.5 rounded-md text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                settings.numeralSystem === 'en'
                  ? 'bg-white dark:bg-[#23322E] text-[#0D7A5F] dark:text-[#2CC49B] shadow-xs'
                  : 'text-[#556660] dark:text-[#8FA39C]'
              }`}
            >
              <span className="num">0–9</span>
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ numeralSystem: 'bn' })}
              className={`min-h-[32px] px-2.5 rounded-md text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                settings.numeralSystem === 'bn'
                  ? 'bg-white dark:bg-[#23322E] text-[#0D7A5F] dark:text-[#2CC49B] shadow-xs'
                  : 'text-[#556660] dark:text-[#8FA39C]'
              }`}
            >
              <span className="num">০–৯</span>
            </button>
          </div>
        </div>

        {/* Light / Dark Mode Toggle */}
        <div className="px-3.5 sm:px-5 py-2.5 sm:py-3 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-8 h-8 rounded-lg bg-[#F0F4F2] dark:bg-[#1A2522] text-[#374843] dark:text-[#C5D4CE] flex items-center justify-center shrink-0">
              {settings.theme === 'dark' ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4" />
              )}
            </span>
            <p className="text-[13px] sm:text-sm font-semibold text-[#111C19] dark:text-[#ECF2F0] truncate">
              {t('settingsTheme')}
            </p>
          </div>
          <div className="grid grid-cols-2 p-0.5 rounded-lg bg-[#EEF2F0] dark:bg-[#17211E] shrink-0">
            <button
              type="button"
              onClick={() => onUpdateSettings({ theme: 'light' })}
              className={`min-h-[32px] px-2.5 rounded-md text-[11px] sm:text-xs font-medium inline-flex items-center justify-center gap-1 transition-colors whitespace-nowrap cursor-pointer ${
                settings.theme === 'light'
                  ? 'bg-white dark:bg-[#23322E] text-[#0D7A5F] dark:text-[#2CC49B] shadow-xs'
                  : 'text-[#556660] dark:text-[#8FA39C]'
              }`}
            >
              <Sun className="w-3 h-3" />
              <span>{t('lightMode')}</span>
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ theme: 'dark' })}
              className={`min-h-[32px] px-2.5 rounded-md text-[11px] sm:text-xs font-medium inline-flex items-center justify-center gap-1 transition-colors whitespace-nowrap cursor-pointer ${
                settings.theme === 'dark'
                  ? 'bg-white dark:bg-[#23322E] text-[#0D7A5F] dark:text-[#2CC49B] shadow-xs'
                  : 'text-[#556660] dark:text-[#8FA39C]'
              }`}
            >
              <Moon className="w-3 h-3" />
              <span>{t('darkMode')}</span>
            </button>
          </div>
        </div>

        {/* Home Balance Tap Button Show / Hide Toggle */}
        <div className="px-3.5 sm:px-5 py-2.5 sm:py-3 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-8 h-8 rounded-lg bg-[#F0F4F2] dark:bg-[#1A2522] text-[#374843] dark:text-[#C5D4CE] flex items-center justify-center shrink-0">
              {settings.showBalanceTap !== false ? (
                <Eye className="w-4 h-4" />
              ) : (
                <EyeOff className="w-4 h-4" />
              )}
            </span>
            <div className="min-w-0">
              <p className="text-[13px] sm:text-sm font-semibold text-[#111C19] dark:text-[#ECF2F0] truncate leading-tight">
                {t('balanceTapSetting')}
              </p>
              <p className="hidden sm:block text-xs text-[#556660] dark:text-[#8FA39C] truncate mt-0.5">
                {t('balanceTapDesc')}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 p-0.5 rounded-lg bg-[#EEF2F0] dark:bg-[#17211E] shrink-0">
            <button
              type="button"
              onClick={() => onUpdateSettings({ showBalanceTap: true })}
              className={`min-h-[32px] px-2.5 rounded-md text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                settings.showBalanceTap !== false
                  ? 'bg-white dark:bg-[#23322E] text-[#0D7A5F] dark:text-[#2CC49B] shadow-xs'
                  : 'text-[#556660] dark:text-[#8FA39C]'
              }`}
            >
              {t('toggleOn')}
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ showBalanceTap: false })}
              className={`min-h-[32px] px-2.5 rounded-md text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                settings.showBalanceTap === false
                  ? 'bg-white dark:bg-[#23322E] text-[#0D7A5F] dark:text-[#2CC49B] shadow-xs'
                  : 'text-[#556660] dark:text-[#8FA39C]'
              }`}
            >
              {t('toggleOff')}
            </button>
          </div>
        </div>

        {/* Profile Status Text Shown Below Home Red Orb */}
        <div className="px-3.5 sm:px-5 py-2.5 sm:py-3 space-y-2">
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-8 h-8 rounded-lg bg-[#F0F4F2] dark:bg-[#1A2522] text-[#374843] dark:text-[#C5D4CE] flex items-center justify-center shrink-0">
                <MessageSquareText className="w-4 h-4" />
              </span>
              <label
                htmlFor="profile-status-input"
                className="text-[13px] sm:text-sm font-semibold text-[#111C19] dark:text-[#ECF2F0] truncate"
              >
                {t('profileStatusTitle')}
              </label>
            </div>
            <span className="num text-[11px] text-[#687A73] dark:text-[#7E928B] shrink-0">
              {formatDigits((settings.profileStatus ?? '').length, settings.numeralSystem)}/
              {formatDigits(140, settings.numeralSystem)}
            </span>
          </div>

          <div className="relative">
            <input
              id="profile-status-input"
              type="text"
              maxLength={140}
              value={settings.profileStatus ?? ''}
              onChange={(e) => onUpdateSettings({ profileStatus: e.target.value })}
              placeholder={t('profileStatusPlaceholder')}
              className="w-full min-h-[38px] sm:min-h-[42px] px-3 pr-9 rounded-xl bg-[#F6F8F7] dark:bg-[#17211E] border border-[#DCE4E0] dark:border-[#24342F] text-xs sm:text-sm text-[#111C19] dark:text-[#ECF2F0] placeholder:text-[#7B8E87] outline-none focus:border-[#0D7A5F] dark:focus:border-[#2CC49B]"
            />
            {settings.profileStatus && (
              <button
                type="button"
                onClick={() => onUpdateSettings({ profileStatus: '' })}
                aria-label={t('clear')}
                title={t('clear')}
                className="absolute top-1/2 -translate-y-1/2 right-1 min-h-[30px] min-w-[30px] rounded-lg flex items-center justify-center text-[#687A73] hover:text-[#111C19] dark:hover:text-white hover:bg-[#E7EEEC] dark:hover:bg-[#23322E] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Contact / Support Card */}
      <section className="rounded-2xl bg-white dark:bg-[#121A18] border border-[#E1E7E4] dark:border-[#202C29] px-3.5 sm:px-5 py-2.5 sm:py-3.5 flex flex-wrap items-center justify-between gap-2.5">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-[#0D7A5F] dark:text-[#2CC49B] leading-tight">
            যেকোনো প্রয়োজনে
          </p>
          <p className="text-[14px] sm:text-[15px] font-medium text-[#111C19] dark:text-[#ECF2F0] leading-snug">
            খান মহিদুল ইসলাম
          </p>
        </div>

        <a
          href="tel:01748077077"
          aria-label="Call 01748077077"
          className="min-h-[38px] sm:min-h-[42px] px-3 sm:px-4 rounded-xl bg-[#0D7A5F] hover:bg-[#0A634D] dark:bg-[#2CC49B] dark:hover:bg-[#25B08B] text-white dark:text-[#0B1110] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors active:scale-[0.98]"
        >
          <Phone className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span className="num">01748077077</span>
        </a>
      </section>
    </div>
  );
};
