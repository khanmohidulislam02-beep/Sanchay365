import React, { useMemo, useState } from 'react';
import { ArrowLeft, Check, Clock, Search, X } from 'lucide-react';
import { formatCurrency, formatDigits, TranslationKey } from '../i18n/translations';
import {
  TOTAL_DAYS,
  dateISOToChallengeDay,
  formatShortDate,
  getDayDate,
  getDayTarget,
  getPaidDateISO,
  parseISODate,
} from '../lib/savings';
import { EntriesMap, UserSettings } from '../types';

interface DaysListModalProps {
  mode: 'saved' | 'remaining' | null;
  entries: EntriesMap;
  settings: UserSettings;
  locale: string;
  t: (key: TranslationKey) => string;
  onSelectDay: (day: number) => void;
  onClose: () => void;
}

function normalizeAsciiDigits(raw: string): string {
  return raw.replace(/[০-৯]/g, (ch) => String('০১২৩৪৫৬৭৮৯'.indexOf(ch)));
}

export const DaysListModal: React.FC<DaysListModalProps> = ({
  mode,
  entries,
  settings,
  locale,
  t,
  onSelectDay,
  onClose,
}) => {
  const [search, setSearch] = useState('');

  const days = useMemo(() => {
    if (!mode) return [];
    const list: number[] = [];
    for (let day = 1; day <= TOTAL_DAYS; day++) {
      const isSaved = Boolean(entries[day]?.saved);
      if (mode === 'saved' && isSaved) list.push(day);
      if (mode === 'remaining' && !isSaved) list.push(day);
    }
    if (mode === 'saved') {
      // Order saved deposits chronologically by actual payment date (installment order)
      list.sort((a, b) => {
        const dateA = getPaidDateISO(entries[a], settings.startDate);
        const dateB = getPaidDateISO(entries[b], settings.startDate);
        if (dateA !== dateB) return dateA.localeCompare(dateB);
        return a - b;
      });
    }
    return list;
  }, [mode, entries, settings.startDate]);

  const filteredDays = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return days;
    const ascii = normalizeAsciiDigits(q);
    return days.filter((day) => {
      if (String(day).includes(ascii)) return true;
      const entry = entries[day];
      if (mode === 'saved' && entry?.saved) {
        const paidISO = getPaidDateISO(entry, settings.startDate);
        const paidChallengeDay = dateISOToChallengeDay(settings.startDate, paidISO);
        if (String(paidChallengeDay).includes(ascii)) return true;
        const paidDateStr = formatShortDate(
          parseISODate(paidISO),
          locale,
          settings.numeralSystem
        ).toLowerCase();
        if (paidDateStr.includes(q)) return true;
      } else {
        const dateStr = formatShortDate(
          getDayDate(settings.startDate, day),
          locale,
          settings.numeralSystem
        ).toLowerCase();
        if (dateStr.includes(q)) return true;
      }
      const noteStr = (entry?.note ?? '').toLowerCase();
      return noteStr.includes(q);
    });
  }, [days, search, mode, settings.startDate, settings.numeralSystem, locale, entries]);

  if (!mode) return null;

  const isSavedMode = mode === 'saved';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="days-popup-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md max-h-[85vh] flex flex-col bg-white dark:bg-[#121A18] rounded-t-3xl sm:rounded-2xl border border-[#E1E7E4] dark:border-[#202C29] overflow-hidden animate-sheet-up sm:animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0">
          <div className="w-10 h-1 rounded-full bg-[#D2DCD8] dark:bg-[#2A3B36]" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E1E7E4] dark:border-[#202C29] shrink-0">
          <button
            type="button"
            onClick={onClose}
            aria-label={t('back')}
            className="min-h-[44px] min-w-[44px] -ml-2 inline-flex items-center justify-center rounded-xl text-[#374843] dark:text-[#C5D4CE] hover:bg-[#F0F4F2] dark:hover:bg-[#1A2522] cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="text-center min-w-0">
            <h2
              id="days-popup-title"
              className="text-base font-semibold text-[#111C19] dark:text-[#ECF2F0] truncate"
            >
              {isSavedMode ? t('savedDaysListTitle') : t('remainingDaysListTitle')}
            </h2>
            <p className="text-xs text-[#556660] dark:text-[#8FA39C] num">
              {formatDigits(days.length, settings.numeralSystem)} {t('days')}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('close')}
            className="min-h-[44px] min-w-[44px] -mr-2 inline-flex items-center justify-center rounded-xl text-[#556660] dark:text-[#8FA39C] hover:bg-[#F0F4F2] dark:hover:bg-[#1A2522] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Optional Search Bar when there are items */}
        {days.length > 0 && (
          <div className="px-4 pt-3 pb-2 shrink-0">
            <div className="relative">
              <Search className="w-4 h-4 text-[#687A73] dark:text-[#7E928B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('searchPlaceholder')}
                className="w-full min-h-[42px] pl-10 pr-9 rounded-xl bg-[#F6F8F7] dark:bg-[#17211E] border border-[#DCE4E0] dark:border-[#24342F] text-sm text-[#111C19] dark:text-[#ECF2F0] placeholder:text-[#7B8E87] outline-none focus:border-[#0D7A5F] dark:focus:border-[#2CC49B]"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label={t('clear')}
                  className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[#687A73] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* List Body */}
        <div className="flex-1 overflow-y-auto px-4 py-2 pb-safe">
          {days.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="text-sm text-[#556660] dark:text-[#8FA39C]">
                {isSavedMode ? t('noSavedDaysYet') : t('quickPayAllPaid')}
              </p>
            </div>
          ) : filteredDays.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-[#556660] dark:text-[#8FA39C]">
                {t('noDaysMatch')}
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#EAEFEC] dark:divide-[#1E2B27]">
              {filteredDays.map((day) => {
                const entry = entries[day];
                const target = getDayTarget(day, settings);
                const amount = isSavedMode ? entry?.amount ?? target : target;
                const paidISO =
                  isSavedMode && entry ? getPaidDateISO(entry, settings.startDate) : '';
                const paidDayNum =
                  isSavedMode && paidISO
                    ? Math.max(1, dateISOToChallengeDay(settings.startDate, paidISO))
                    : day;
                const dateLabel = formatShortDate(
                  isSavedMode && paidISO
                    ? parseISODate(paidISO)
                    : getDayDate(settings.startDate, day),
                  locale,
                  settings.numeralSystem
                );

                return (
                  <li key={day}>
                    <button
                      type="button"
                      onClick={() => onSelectDay(day)}
                      className="w-full py-3 px-2 min-h-[56px] flex items-center justify-between gap-3 text-left hover:bg-[#F6F8F7] dark:hover:bg-[#17211E] rounded-xl transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                            isSavedMode
                              ? 'bg-[#16A34A]/12 text-[#16A34A] dark:bg-[#22C55E]/15 dark:text-[#4ADE80]'
                              : 'bg-[#DC2626]/10 text-[#DC2626] dark:bg-[#EF4444]/15 dark:text-[#F87171]'
                          }`}
                        >
                          {isSavedMode ? (
                            <Check className="w-4 h-4 stroke-[2.5]" />
                          ) : (
                            <Clock className="w-4 h-4" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="num text-sm font-semibold text-[#111C19] dark:text-[#ECF2F0] truncate">
                            {t('day')} {formatDigits(paidDayNum, settings.numeralSystem)} · {dateLabel}
                          </p>
                          {isSavedMode ? (
                            <p className="num text-xs text-[#556660] dark:text-[#8FA39C] truncate">
                              {t('slotLabel')}
                              {formatDigits(day, settings.numeralSystem)}
                              {entry?.note ? ` · ${entry.note}` : ''}
                            </p>
                          ) : entry?.note ? (
                            <p className="text-xs text-[#556660] dark:text-[#8FA39C] truncate">
                              {entry.note}
                            </p>
                          ) : (
                            <p className="text-xs text-[#7A8E87] dark:text-[#6C8079]">
                              {t('tapToEdit')}
                            </p>
                          )}
                        </div>
                      </div>

                      <span
                        className={`num text-sm font-semibold shrink-0 ${
                          isSavedMode
                            ? 'text-[#0D7A5F] dark:text-[#2CC49B]'
                            : 'text-[#111C19] dark:text-[#ECF2F0]'
                        }`}
                      >
                        {formatCurrency(amount, settings.currencyCode, settings.numeralSystem)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
