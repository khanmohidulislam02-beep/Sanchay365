import React, { useMemo } from 'react';
import { Check, Search, X } from 'lucide-react';
import { formatCurrency, formatDigits, TranslationKey } from '../i18n/translations';
import {
  getDayMonthIndex,
  getDayTarget,
  getMonthLabel,
  TOTAL_DAYS,
} from '../lib/savings';
import {
  EntriesMap,
  GridStatusFilter,
  UserSettings,
} from '../types';

interface GridViewProps {
  entries: EntriesMap;
  settings: UserSettings;
  todayDay: number;
  monthFilter: number;
  statusFilter: GridStatusFilter;
  searchQuery: string;
  locale: string;
  t: (key: TranslationKey) => string;
  onMonthChange: (month: number) => void;
  onStatusChange: (status: GridStatusFilter) => void;
  onSearchChange: (q: string) => void;
  onClearFilters: () => void;
  onSelectDay: (day: number) => void;
}

export const GridView: React.FC<GridViewProps> = ({
  entries,
  settings,
  todayDay,
  monthFilter,
  statusFilter,
  searchQuery,
  locale,
  t,
  onMonthChange,
  onStatusChange,
  onSearchChange,
  onClearFilters,
  onSelectDay,
}) => {
  const normalizedSearch = searchQuery.trim().toLowerCase();

  // Also allow searching using Bengali digits by normalizing them to ASCII
  const searchAscii = normalizedSearch.replace(/[০-৯]/g, (ch) =>
    String('০১২৩৪৫৬৭৮৯'.indexOf(ch))
  );

  const months = useMemo(
    () =>
      Array.from({ length: 12 }, (_, idx) => ({
        index: idx + 1,
        label: getMonthLabel(idx + 1, settings.startDate, locale),
      })),
    [settings.startDate, locale]
  );

  const filteredDays = useMemo(() => {
    const out: number[] = [];
    for (let day = 1; day <= TOTAL_DAYS; day++) {
      if (monthFilter > 0 && getDayMonthIndex(day) !== monthFilter) {
        continue;
      }

      const entry = entries[day];
      const isSaved = Boolean(entry?.saved);
      const isToday = day === todayDay;

      if (statusFilter === 'saved' && !isSaved) continue;
      if (statusFilter === 'remaining' && isSaved) continue;
      if (statusFilter === 'today' && !isToday) continue;

      if (normalizedSearch.length > 0) {
        const dayStr = String(day);
        const noteStr = (entry?.note ?? '').toLowerCase();
        const matchesDay = dayStr.includes(searchAscii);
        const matchesNote = noteStr.includes(normalizedSearch);
        if (!matchesDay && !matchesNote) continue;
      }

      out.push(day);
    }
    return out;
  }, [entries, monthFilter, statusFilter, todayDay, normalizedSearch, searchAscii]);

  const totalSavedCount = useMemo(
    () => Object.values(entries).filter((e) => e.saved).length,
    [entries]
  );

  const savedInView = useMemo(
    () => filteredDays.filter((d) => entries[d]?.saved).length,
    [filteredDays, entries]
  );

  const statusTabs: { key: GridStatusFilter; label: string }[] = [
    { key: 'remaining', label: t('filterRemaining') },
    { key: 'saved', label: t('filterSaved') },
    { key: 'all', label: t('filterAll') },
    { key: 'today', label: t('filterToday') },
  ];

  return (
    <div className="space-y-5">
      {/* Controls Bar */}
      <section className="rounded-2xl bg-white dark:bg-[#121A18] border border-[#E1E7E4] dark:border-[#202C29] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          {/* Search Input */}
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="w-4 h-4 text-[#687A73] dark:text-[#7E928B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t('searchPlaceholder')}
              aria-label={t('searchPlaceholder')}
              className="w-full min-h-[44px] pl-10 pr-10 rounded-xl bg-[#F6F8F7] dark:bg-[#17211E] border border-[#DCE4E0] dark:border-[#24342F] text-sm text-[#111C19] dark:text-[#ECF2F0] placeholder:text-[#7B8E87] focus:border-[#0D7A5F] dark:focus:border-[#2CC49B] outline-none"
            />
            {searchQuery.length > 0 && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label={t('clear')}
                className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#687A73] hover:text-[#111C19] dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Interactive Status Segmented Tabs */}
          <div
            className="grid grid-cols-4 sm:inline-flex items-center gap-1 p-1 rounded-xl bg-[#EEF2F0] dark:bg-[#17211E]"
            role="tablist"
          >
            {statusTabs.map((tab) => {
              const active = statusFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onStatusChange(tab.key)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-[#23322E] text-[#0D7A5F] dark:text-[#2CC49B] shadow-xs'
                      : 'text-[#556660] dark:text-[#8FA39C] hover:text-[#111C19] dark:hover:text-[#ECF2F0]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Horizontal Month Scroller */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => onMonthChange(0)}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              monthFilter === 0
                ? 'bg-[#0D7A5F] text-white dark:bg-[#2CC49B] dark:text-[#0B1110]'
                : 'bg-[#F3F6F4] dark:bg-[#17211E] text-[#4C5E58] dark:text-[#98ACA5] hover:bg-[#E7EEEC] dark:hover:bg-[#1F2D29]'
            }`}
          >
            {t('allMonths')}
          </button>
          {months.map((m) => {
            const active = monthFilter === m.index;
            return (
              <button
                key={m.index}
                type="button"
                onClick={() => onMonthChange(m.index)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#0D7A5F] text-white dark:bg-[#2CC49B] dark:text-[#0B1110]'
                    : 'bg-[#F3F6F4] dark:bg-[#17211E] text-[#4C5E58] dark:text-[#98ACA5] hover:bg-[#E7EEEC] dark:hover:bg-[#1F2D29]'
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        {/* Quiet Inline Count Summary (Zero-Pill) */}
        <div className="flex items-center justify-between gap-2 text-xs text-[#556660] dark:text-[#8FA39C] pt-1 border-t border-[#EAEFEC] dark:border-[#1E2B27]">
          <span className="num">
            {formatDigits(filteredDays.length, settings.numeralSystem)}{' '}
            {statusFilter === 'remaining' ? t('filterRemaining') : t('days')} ·{' '}
            {formatDigits(
              statusFilter === 'remaining' ? totalSavedCount : savedInView,
              settings.numeralSystem
            )}{' '}
            {t('filterSaved')}
          </span>
          {(monthFilter !== 0 || statusFilter !== 'remaining' || searchQuery.length > 0) && (
            <button
              type="button"
              onClick={onClearFilters}
              className="text-xs font-medium text-[#0D7A5F] dark:text-[#2CC49B] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t('clearFilters')}
            </button>
          )}
        </div>
      </section>

      {/* 365-Day Grid Tiles */}
      {filteredDays.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#121A18] border border-[#E1E7E4] dark:border-[#202C29] p-12 text-center space-y-4">
          <p className="text-sm text-[#556660] dark:text-[#8FA39C]">{t('noDaysMatch')}</p>
          <button
            type="button"
            onClick={onClearFilters}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0D7A5F] text-white dark:bg-[#2CC49B] dark:text-[#0B1110] text-sm font-medium hover:bg-[#0A634D] transition-colors cursor-pointer"
          >
            {t('clearFilters')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-5 sm:grid-cols-7 md:grid-cols-9 lg:grid-cols-10 xl:grid-cols-12 gap-2">
          {filteredDays.map((day) => {
            const target = getDayTarget(day, settings);
            const entry = entries[day];
            const isSaved = Boolean(entry?.saved);
            const isToday = day === todayDay;
            const displayAmount = isSaved ? entry?.amount ?? target : target;
            const hasNote = Boolean(entry?.note?.trim());

            return (
              <button
                key={day}
                type="button"
                onClick={() => onSelectDay(day)}
                aria-label={`${t('day')} ${day}, ${formatCurrency(displayAmount, settings.currencyCode, 'en')}${isSaved ? ', saved' : ''}${isToday ? ', today' : ''}`}
                className={`relative min-h-[60px] p-2 rounded-xl border flex flex-col items-center justify-between text-center transition-colors cursor-pointer active:scale-[0.97] ${
                  isSaved
                    ? 'bg-[#0D7A5F] border-[#0D7A5F] text-white hover:bg-[#0A634D] dark:bg-[#2CC49B] dark:border-[#2CC49B] dark:text-[#0B1110] dark:hover:bg-[#25B08B]'
                    : isToday
                      ? 'bg-[#FEF3C7]/70 border-[#D97706] text-[#92400E] hover:bg-[#FEF3C7] dark:bg-[#F59E0B]/15 dark:border-[#F59E0B] dark:text-[#FCD34D]'
                      : 'bg-white border-[#E1E7E4] text-[#111C19] hover:border-[#0D7A5F]/50 hover:bg-[#F7FAF8] dark:bg-[#121A18] dark:border-[#202C29] dark:text-[#ECF2F0] dark:hover:border-[#2CC49B]/50'
                }`}
              >
                <div className="w-full flex items-center justify-between gap-0.5 leading-none">
                  <span className="num text-[11px] font-semibold">
                    {formatDigits(day, settings.numeralSystem)}
                  </span>
                  {isSaved ? (
                    <Check className="w-3 h-3 stroke-[2.6] shrink-0" />
                  ) : isToday ? (
                    <span className="text-[9px] font-semibold leading-none">*</span>
                  ) : null}
                </div>

                <span
                  className={`num text-[10px] font-medium truncate max-w-full leading-tight ${
                    isSaved
                      ? 'opacity-95'
                      : isToday
                        ? 'opacity-90'
                        : 'text-[#556660] dark:text-[#8FA39C]'
                  }`}
                >
                  {formatCurrency(displayAmount, settings.currencyCode, settings.numeralSystem, true)}
                </span>

                {hasNote && (
                  <span
                    className={`absolute bottom-1 right-1 w-1 h-1 rounded-full ${
                      isSaved
                        ? 'bg-white/80 dark:bg-[#0B1110]/70'
                        : 'bg-[#0D7A5F] dark:bg-[#2CC49B]'
                    }`}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
