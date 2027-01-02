import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, Trash2 } from 'lucide-react';
import { formatCurrency, formatDigits, TranslationKey } from '../i18n/translations';
import {
  formatShortDate,
  getDayDate,
  getDayTarget,
  getPaidDateISO,
  getTodayISO,
  parseISODate,
} from '../lib/savings';
import { EntriesMap, SavingsEntry, UserSettings, getCurrencySymbol } from '../types';

interface DayEditModalProps {
  day: number | null;
  todayDay: number;
  entries: EntriesMap;
  settings: UserSettings;
  locale: string;
  t: (key: TranslationKey) => string;
  onSave: (entry: SavingsEntry) => void;
  onClose: () => void;
}

export const DayEditModal: React.FC<DayEditModalProps> = ({
  day,
  todayDay,
  entries,
  settings,
  locale,
  t,
  onSave,
  onClose,
}) => {
  const [saved, setSaved] = useState(false);
  const [amountInput, setAmountInput] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (day === null) return;
    const target = getDayTarget(day, settings);
    const existing = entries[day];
    if (existing) {
      setSaved(existing.saved);
      setAmountInput(existing.amount > 0 ? String(existing.amount) : String(target));
      setNote(existing.note ?? '');
    } else {
      setSaved(false);
      setAmountInput(String(target));
      setNote('');
    }
  }, [day, entries, settings]);

  if (day === null) return null;

  const target = getDayTarget(day, settings);
  const dateObj = getDayDate(settings.startDate, day);
  const dateLabel = formatShortDate(dateObj, locale, settings.numeralSystem);
  const symbol = getCurrencySymbol(settings.currencyCode);
  const isToday = day === todayDay;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Math.max(0, Math.min(100000000, Number(amountInput) || 0));
    const effectiveSaved = saved;
    const finalAmount = effectiveSaved ? (numeric > 0 ? numeric : target) : numeric;
    const existing = entries[day];
    onSave({
      day,
      saved: effectiveSaved,
      amount: effectiveSaved ? finalAmount : 0,
      note: note.trim().slice(0, 240),
      savedAt: effectiveSaved ? existing?.savedAt || getTodayISO() : '',
      ...(effectiveSaved
        ? { paidAtMs: existing?.saved && existing.paidAtMs ? existing.paidAtMs : Date.now() }
        : {}),
    });
    onClose();
  };

  const applyPreset = (val: number) => {
    setAmountInput(String(val));
    setSaved(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="day-edit-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-white dark:bg-[#121A18] rounded-t-3xl sm:rounded-2xl border border-[#E1E7E4] dark:border-[#202C29] overflow-hidden animate-sheet-up sm:animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab bar */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1">
          <div className="w-10 h-1 rounded-full bg-[#D2DCD8] dark:bg-[#2A3B36]" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E1E7E4] dark:border-[#202C29]">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] -ml-2 inline-flex items-center justify-center rounded-xl text-[#374843] dark:text-[#C5D4CE] hover:bg-[#F0F4F2] dark:hover:bg-[#1A2522] transition-colors cursor-pointer"
            aria-label={t('back')}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="text-center min-w-0">
            <h2
              id="day-edit-title"
              className="text-base font-semibold text-[#111C19] dark:text-[#ECF2F0] num"
            >
              {t('day')} {formatDigits(day, settings.numeralSystem)}
            </h2>
            <p className="text-xs text-[#556660] dark:text-[#8FA39C] num">
              {dateLabel}
              {isToday ? ` · ${t('today')}` : ''}
              {entries[day]?.saved && (
                <>
                  {' '}· {t('paidOnLabel')}:{' '}
                  {formatShortDate(
                    parseISODate(getPaidDateISO(entries[day], settings.startDate)),
                    locale,
                    settings.numeralSystem
                  )}
                </>
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setSaved(false);
              setAmountInput(String(target));
              setNote('');
            }}
            className="min-h-[44px] min-w-[44px] -mr-2 inline-flex items-center justify-center rounded-xl text-[#556660] dark:text-[#8FA39C] hover:text-[#DC2626] hover:bg-[#FEF2F2] dark:hover:bg-[#2B1515] transition-colors cursor-pointer"
            aria-label={t('clear')}
            title={t('clear')}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 pb-safe space-y-5">
          {/* Status Toggle */}
          <button
            type="button"
            onClick={() => {
              const next = !saved;
              setSaved(next);
              if (next && (!amountInput || Number(amountInput) <= 0)) {
                setAmountInput(String(target));
              }
            }}
            className={`w-full min-h-[52px] px-4 py-3 rounded-xl border flex items-center justify-between transition-colors cursor-pointer ${
              saved
                ? 'bg-[#0D7A5F]/10 border-[#0D7A5F]/40 text-[#0D7A5F] dark:bg-[#2CC49B]/12 dark:border-[#2CC49B]/40 dark:text-[#2CC49B]'
                : 'bg-[#F6F8F7] dark:bg-[#17211E] border-[#E1E7E4] dark:border-[#253530] text-[#374843] dark:text-[#C5D4CE]'
            }`}
          >
            <span className="text-sm font-semibold">
              {saved ? t('markedSaved') : t('markSaved')}
            </span>
            <span
              className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
                saved
                  ? 'bg-[#0D7A5F] text-white dark:bg-[#2CC49B] dark:text-[#0B1110]'
                  : 'border border-[#B7C6C0] dark:border-[#3A4D47]'
              }`}
            >
              {saved && <Check className="w-4 h-4 stroke-[2.5]" />}
            </span>
          </button>

          {/* Amount Input */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-[#556660] dark:text-[#8FA39C]">
              <label htmlFor="day-amount-input" className="font-medium">
                {t('savedAmount')}
              </label>
              <span className="num">
                {t('targetAmount')}: {formatCurrency(target, settings.currencyCode, settings.numeralSystem)}
              </span>
            </div>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-medium text-[#556660] dark:text-[#8FA39C]">
                {symbol}
              </span>
              <input
                id="day-amount-input"
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                value={amountInput}
                onChange={(e) => {
                  setAmountInput(e.target.value);
                  if (Number(e.target.value) > 0 && !saved) {
                    setSaved(true);
                  }
                }}
                className="num w-full min-h-[50px] pl-10 pr-4 rounded-xl bg-[#F6F8F7] dark:bg-[#17211E] border border-[#D8E1DD] dark:border-[#263631] text-lg font-semibold text-[#111C19] dark:text-[#ECF2F0] focus:border-[#0D7A5F] dark:focus:border-[#2CC49B] outline-none"
              />
            </div>

            {/* Quick Presets */}
            <div className="grid grid-cols-3 gap-2 pt-1">
              <button
                type="button"
                onClick={() => applyPreset(Math.max(1, Math.round(target / 2)))}
                className="min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium bg-[#F0F4F2] dark:bg-[#1A2522] text-[#374843] dark:text-[#C5D4CE] hover:bg-[#E4ECE9] dark:hover:bg-[#23322E] transition-colors whitespace-nowrap cursor-pointer"
              >
                {t('half')}
              </button>
              <button
                type="button"
                onClick={() => applyPreset(target)}
                className="min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium bg-[#F0F4F2] dark:bg-[#1A2522] text-[#0D7A5F] dark:text-[#2CC49B] hover:bg-[#E4ECE9] dark:hover:bg-[#23322E] transition-colors whitespace-nowrap cursor-pointer"
              >
                {t('targetAmount')}
              </button>
              <button
                type="button"
                onClick={() => applyPreset(target * 2)}
                className="min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium bg-[#F0F4F2] dark:bg-[#1A2522] text-[#374843] dark:text-[#C5D4CE] hover:bg-[#E4ECE9] dark:hover:bg-[#23322E] transition-colors whitespace-nowrap cursor-pointer"
              >
                {t('double')}
              </button>
            </div>
          </div>

          {/* Note Input */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[#556660] dark:text-[#8FA39C]">
              <label htmlFor="day-note-input" className="font-medium">
                {t('addNote')}
              </label>
              <span className="num">
                {formatDigits(note.length, settings.numeralSystem)}/{formatDigits(240, settings.numeralSystem)}
              </span>
            </div>
            <textarea
              id="day-note-input"
              rows={2}
              maxLength={240}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t('notePlaceholder')}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F8F7] dark:bg-[#17211E] border border-[#D8E1DD] dark:border-[#263631] text-sm text-[#111C19] dark:text-[#ECF2F0] placeholder:text-[#859690] focus:border-[#0D7A5F] dark:focus:border-[#2CC49B] outline-none resize-none"
            />
          </div>

          {/* Actions */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[48px] rounded-xl text-sm font-medium bg-[#F0F4F2] dark:bg-[#1A2522] text-[#374843] dark:text-[#C5D4CE] hover:bg-[#E4ECE9] dark:hover:bg-[#23322E] transition-colors whitespace-nowrap cursor-pointer"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              className="min-h-[48px] rounded-xl text-sm font-medium bg-[#0D7A5F] hover:bg-[#0A634D] dark:bg-[#2CC49B] dark:hover:bg-[#25B08B] text-white dark:text-[#0B1110] transition-colors whitespace-nowrap cursor-pointer"
            >
              {t('save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
