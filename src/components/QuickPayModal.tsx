import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Check,
  Search,
  X,
} from 'lucide-react';
import { formatCurrency, formatDigits, TranslationKey } from '../i18n/translations';
import {
  TOTAL_DAYS,
  formatShortDate,
  getDayDate,
  getDayTarget,
  getTodayISO,
  parseISODate,
} from '../lib/savings';
import { EntriesMap, SavingsEntry, UserSettings } from '../types';

interface QuickPayModalProps {
  open: boolean;
  entries: EntriesMap;
  settings: UserSettings;
  locale: string;
  t: (key: TranslationKey) => string;
  onPayDay: (entry: SavingsEntry) => void;
  onClose: () => void;
}

function normalizeAsciiDigits(raw: string): string {
  return raw.replace(/[০-৯]/g, (ch) => String('০১২৩৪৫৬৭৮৯'.indexOf(ch)));
}

function dateISOToChallengeDay(startDate: string, targetISO: string): number {
  const start = parseISODate(startDate);
  const picked = parseISODate(targetISO);
  const startUtc = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
  const pickedUtc = Date.UTC(picked.getFullYear(), picked.getMonth(), picked.getDate());
  return Math.floor((pickedUtc - startUtc) / 86400000) + 1;
}

function toISODateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const QuickPayModal: React.FC<QuickPayModalProps> = ({
  open,
  entries,
  settings,
  locale,
  t,
  onPayDay,
  onClose,
}) => {
  const [searchInput, setSearchInput] = useState('');
  const [dateInput, setDateInput] = useState('');
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [blockedDay, setBlockedDay] = useState<number | null>(null);
  const [outOfRange, setOutOfRange] = useState(false);

  // Reset modal inputs whenever opened
  useEffect(() => {
    if (!open) return;
    setSearchInput('');
    setDateInput('');
    setSelectedDay(null);
    setNote('');
    setBlockedDay(null);
    setOutOfRange(false);
  }, [open]);

  // Only unpaid days ever appear in the Quick Pay list
  const unpaidDays = useMemo(() => {
    const list: number[] = [];
    for (let day = 1; day <= TOTAL_DAYS; day++) {
      if (!entries[day]?.saved) {
        list.push(day);
      }
    }
    return list;
  }, [entries]);

  // Filter unpaid days by typed search number or date text
  const filteredUnpaidDays = useMemo(() => {
    const raw = searchInput.trim().toLowerCase();
    if (!raw) return unpaidDays;
    const ascii = normalizeAsciiDigits(raw);
    return unpaidDays.filter((day) => {
      const dayStr = String(day);
      if (dayStr.includes(ascii)) return true;
      const dateStr = formatShortDate(
        getDayDate(settings.startDate, day),
        locale,
        settings.numeralSystem
      ).toLowerCase();
      return dateStr.includes(raw);
    });
  }, [unpaidDays, searchInput, settings.startDate, settings.numeralSystem, locale]);

  // Valid min/max calendar range for the 365-day challenge
  const minDateISO = settings.startDate;
  const maxDateISO = useMemo(
    () => toISODateString(getDayDate(settings.startDate, TOTAL_DAYS)),
    [settings.startDate]
  );

  if (!open) return null;

  const evaluateCandidateDay = (day: number | null) => {
    setOutOfRange(false);
    setBlockedDay(null);

    if (day === null || Number.isNaN(day)) {
      setSelectedDay(null);
      return;
    }

    if (day < 1 || day > TOTAL_DAYS) {
      setOutOfRange(true);
      setSelectedDay(null);
      return;
    }

    // Paid days turn red and CANNOT be selected!
    if (entries[day]?.saved) {
      setBlockedDay(day);
      setSelectedDay(null);
      return;
    }

    setSelectedDay(day);
  };

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    setDateInput('');
    const trimmed = normalizeAsciiDigits(value.trim());
    if (!trimmed) {
      setBlockedDay(null);
      setOutOfRange(false);
      setSelectedDay(null);
      return;
    }

    if (/^\d+$/.test(trimmed)) {
      const parsedDay = Number(trimmed);
      if (parsedDay >= 1 && parsedDay <= TOTAL_DAYS) {
        if (entries[parsedDay]?.saved) {
          setBlockedDay(parsedDay);
          setOutOfRange(false);
          setSelectedDay(null);
        } else {
          setBlockedDay(null);
          setOutOfRange(false);
          setSelectedDay(parsedDay);
        }
      } else {
        setBlockedDay(null);
        setOutOfRange(true);
        setSelectedDay(null);
      }
    } else {
      setBlockedDay(null);
      setOutOfRange(false);
      setSelectedDay(null);
    }
  };

  const handleDateChange = (iso: string) => {
    setDateInput(iso);
    setSearchInput('');
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
      setBlockedDay(null);
      setOutOfRange(false);
      setSelectedDay(null);
      return;
    }
    const day = dateISOToChallengeDay(settings.startDate, iso);
    evaluateCandidateDay(day);
  };

  const handlePickTile = (day: number) => {
    if (entries[day]?.saved) {
      setBlockedDay(day);
      setSelectedDay(null);
      return;
    }
    setBlockedDay(null);
    setOutOfRange(false);
    setSelectedDay(day);
    setDateInput(toISODateString(getDayDate(settings.startDate, day)));
  };

  const handleConfirmPay = () => {
    if (selectedDay === null || entries[selectedDay]?.saved) return;
    const targetAmount = getDayTarget(selectedDay, settings);
    onPayDay({
      day: selectedDay,
      saved: true,
      amount: targetAmount,
      note: note.trim().slice(0, 240),
      savedAt: getTodayISO(),
    });
    onClose();
  };

  const isErrorState = blockedDay !== null || outOfRange;
  const selectedTarget =
    selectedDay !== null ? getDayTarget(selectedDay, settings) : 0;
  const selectedDateLabel =
    selectedDay !== null
      ? formatShortDate(
          getDayDate(settings.startDate, selectedDay),
          locale,
          settings.numeralSystem
        )
      : '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-pay-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[90vh] flex flex-col bg-white dark:bg-[#121A18] rounded-t-3xl sm:rounded-2xl border border-[#E1E7E4] dark:border-[#202C29] overflow-hidden animate-sheet-up sm:animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab bar */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0">
          <div className="w-10 h-1 rounded-full bg-[#D2DCD8] dark:bg-[#2A3B36]" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E1E7E4] dark:border-[#202C29] shrink-0">
          <button
            type="button"
            onClick={onClose}
            aria-label={t('back')}
            className="min-h-[44px] min-w-[44px] -ml-2 inline-flex items-center justify-center rounded-xl text-[#374843] dark:text-[#C5D4CE] hover:bg-[#F0F4F2] dark:hover:bg-[#1A2522] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="text-center">
            <h2
              id="quick-pay-title"
              className="text-base font-semibold text-[#111C19] dark:text-[#ECF2F0]"
            >
              {t('quickPayTitle')}
            </h2>
            <p className="text-xs text-[#556660] dark:text-[#8FA39C] num">
              {formatDigits(unpaidDays.length, settings.numeralSystem)}{' '}
              {t('quickPayAvailable')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('close')}
            className="min-h-[44px] min-w-[44px] -mr-2 inline-flex items-center justify-center rounded-xl text-[#556660] dark:text-[#8FA39C] hover:bg-[#F0F4F2] dark:hover:bg-[#1A2522] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {unpaidDays.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-[#0D7A5F]/12 text-[#0D7A5F] dark:bg-[#2CC49B]/15 dark:text-[#2CC49B] flex items-center justify-center mx-auto">
                <Check className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-[#111C19] dark:text-[#ECF2F0]">
                {t('quickPayAllPaid')}
              </p>
            </div>
          ) : (
            <>
              {/* Search Day Number & Calendar Date Picker */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="relative">
                  <Search
                    className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                      isErrorState
                        ? 'text-[#DC2626] dark:text-[#F87171]'
                        : 'text-[#687A73] dark:text-[#7E928B]'
                    }`}
                  />
                  <input
                    type="text"
                    inputMode="numeric"
                    value={searchInput}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    placeholder={t('quickPaySearchPlaceholder')}
                    aria-invalid={isErrorState}
                    className={`num w-full min-h-[46px] pl-10 pr-9 rounded-xl border text-sm outline-none transition-colors ${
                      isErrorState
                        ? 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B] placeholder:text-[#DC2626]/70 dark:bg-[#2A1414] dark:border-[#EF4444] dark:text-[#FCA5A5]'
                        : 'bg-[#F6F8F7] border-[#DCE4E0] text-[#111C19] placeholder:text-[#7B8E87] focus:border-[#0D7A5F] dark:bg-[#17211E] dark:border-[#24342F] dark:text-[#ECF2F0] dark:focus:border-[#2CC49B]'
                    }`}
                  />
                  {searchInput && (
                    <button
                      type="button"
                      onClick={() => handleSearchChange('')}
                      aria-label={t('clear')}
                      className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#687A73] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="relative">
                  <Calendar
                    className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                      isErrorState
                        ? 'text-[#DC2626] dark:text-[#F87171]'
                        : 'text-[#687A73] dark:text-[#7E928B]'
                    }`}
                  />
                  <input
                    type="date"
                    min={minDateISO}
                    max={maxDateISO}
                    value={dateInput}
                    onChange={(e) => handleDateChange(e.target.value)}
                    aria-label={t('quickPayPickDate')}
                    aria-invalid={isErrorState}
                    className={`num w-full min-h-[46px] pl-10 pr-3 rounded-xl border text-sm outline-none transition-colors ${
                      isErrorState
                        ? 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B] dark:bg-[#2A1414] dark:border-[#EF4444] dark:text-[#FCA5A5]'
                        : 'bg-[#F6F8F7] border-[#DCE4E0] text-[#111C19] focus:border-[#0D7A5F] dark:bg-[#17211E] dark:border-[#24342F] dark:text-[#ECF2F0] dark:focus:border-[#2CC49B]'
                    }`}
                  />
                </div>
              </div>

              {/* Red Alert Banner if selected/searched day is ALREADY PAID */}
              {blockedDay !== null && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#FEF2F2] border border-[#DC2626]/50 text-[#991B1B] dark:bg-[#2A1414] dark:border-[#EF4444]/60 dark:text-[#FCA5A5]"
                >
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-[#DC2626] dark:text-[#F87171]" />
                  <div className="text-xs leading-relaxed">
                    <p className="font-semibold num">
                      {t('day')} {formatDigits(blockedDay, settings.numeralSystem)} ·{' '}
                      {formatShortDate(
                        getDayDate(settings.startDate, blockedDay),
                        locale,
                        settings.numeralSystem
                      )}
                    </p>
                    <p className="mt-0.5">{t('quickPayAlreadyPaid')}</p>
                  </div>
                </div>
              )}

              {outOfRange && (
                <div
                  role="alert"
                  className="flex items-center gap-2.5 p-3.5 rounded-xl bg-[#FEF2F2] border border-[#DC2626]/50 text-[#991B1B] dark:bg-[#2A1414] dark:border-[#EF4444]/60 dark:text-[#FCA5A5] text-xs font-medium"
                >
                  <AlertCircle className="w-4.5 h-4.5 shrink-0 text-[#DC2626] dark:text-[#F87171]" />
                  <span>{t('quickPayOutOfRange')}</span>
                </div>
              )}

              {/* Selected Day Summary (only shown when unpaid day is selected) */}
              {selectedDay !== null && !entries[selectedDay]?.saved && (
                <div className="rounded-xl border border-[#0D7A5F]/40 bg-[#0D7A5F]/8 dark:border-[#2CC49B]/40 dark:bg-[#2CC49B]/10 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#0D7A5F] dark:text-[#2CC49B] font-medium">
                        {t('quickPaySelectedLabel')}
                      </p>
                      <p className="num text-base font-semibold text-[#111C19] dark:text-[#ECF2F0] mt-0.5">
                        {t('day')} {formatDigits(selectedDay, settings.numeralSystem)} ·{' '}
                        {selectedDateLabel}
                      </p>
                    </div>
                    <p className="num text-2xl font-semibold text-[#0D7A5F] dark:text-[#2CC49B]">
                      {formatCurrency(
                        selectedTarget,
                        settings.currencyCode,
                        settings.numeralSystem
                      )}
                    </p>
                  </div>

                  <input
                    type="text"
                    maxLength={240}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder={t('notePlaceholder')}
                    className="w-full min-h-[42px] px-3.5 rounded-lg bg-white dark:bg-[#121A18] border border-[#CFE0D9] dark:border-[#263C34] text-xs text-[#111C19] dark:text-[#ECF2F0] placeholder:text-[#7B8E87] outline-none focus:border-[#0D7A5F] dark:focus:border-[#2CC49B]"
                  />
                </div>
              )}

              {/* Unpaid Days Selectable Grid (Paid days NEVER appear here) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-[#556660] dark:text-[#8FA39C]">
                  <span className="font-medium">{t('quickPayAvailable')}</span>
                  <span className="num">
                    {formatDigits(filteredUnpaidDays.length, settings.numeralSystem)}
                  </span>
                </div>

                {filteredUnpaidDays.length === 0 ? (
                  <p className="text-xs text-[#556660] dark:text-[#8FA39C] py-6 text-center">
                    {blockedDay !== null ? t('quickPayAlreadyPaid') : t('noDaysMatch')}
                  </p>
                ) : (
                  <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 max-h-60 overflow-y-auto pr-0.5">
                    {filteredUnpaidDays.map((day) => {
                      const active = selectedDay === day;
                      const target = getDayTarget(day, settings);
                      const dLabel = formatShortDate(
                        getDayDate(settings.startDate, day),
                        locale,
                        settings.numeralSystem
                      );

                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => handlePickTile(day)}
                          className={`min-h-[62px] px-1.5 py-2 rounded-xl border flex flex-col items-center justify-between text-center transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#0D7A5F] border-[#0D7A5F] text-white dark:bg-[#2CC49B] dark:border-[#2CC49B] dark:text-[#0B1110]'
                              : 'bg-[#F6F8F7] border-[#E1E7E4] text-[#111C19] hover:border-[#0D7A5F]/60 dark:bg-[#17211E] dark:border-[#23322E] dark:text-[#ECF2F0] dark:hover:border-[#2CC49B]/60'
                          }`}
                        >
                          <span className="num text-xs font-semibold leading-none">
                            {formatDigits(day, settings.numeralSystem)}
                          </span>
                          <span className="num text-[10px] opacity-80 leading-tight truncate max-w-full">
                            {dLabel}
                          </span>
                          <span className="num text-[10px] font-medium leading-none truncate max-w-full">
                            {formatCurrency(
                              target,
                              settings.currencyCode,
                              settings.numeralSystem,
                              true
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Sticky Footer CTA */}
        <div className="p-4 pb-safe border-t border-[#E1E7E4] dark:border-[#202C29] bg-white dark:bg-[#121A18] flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[48px] px-4 rounded-xl text-sm font-medium bg-[#F0F4F2] dark:bg-[#1A2522] text-[#374843] dark:text-[#C5D4CE] hover:bg-[#E4ECE9] dark:hover:bg-[#23322E] transition-colors whitespace-nowrap cursor-pointer"
          >
            {t('cancel')}
          </button>
          <button
            type="button"
            disabled={selectedDay === null || blockedDay !== null || outOfRange}
            onClick={handleConfirmPay}
            className="flex-1 min-h-[48px] px-5 rounded-xl text-sm font-medium bg-[#0D7A5F] hover:bg-[#0A634D] dark:bg-[#2CC49B] dark:hover:bg-[#25B08B] text-white dark:text-[#0B1110] disabled:opacity-40 disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <Check className="w-4 h-4 stroke-[2.5]" />
            <span>
              {selectedDay !== null
                ? `${t('quickPayPayNow')} · ${formatCurrency(
                    selectedTarget,
                    settings.currencyCode,
                    settings.numeralSystem
                  )}`
                : t('quickPayPayNow')}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
