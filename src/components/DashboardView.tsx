import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Check, Clock, Eye, Plus } from 'lucide-react';
import { formatCurrency, formatDigits, TranslationKey } from '../i18n/translations';
import { formatShortDate, getDayDate } from '../lib/savings';
import { EntriesMap, SavingsStats, UserSettings, getCurrencySymbol } from '../types';

interface DashboardViewProps {
  stats: SavingsStats;
  entries: EntriesMap;
  settings: UserSettings;
  locale: string;
  t: (key: TranslationKey) => string;
  onOpenQuickPay: () => void;
  onOpenDaysPopup: (mode: 'saved' | 'remaining') => void;
  onEditDay: (day: number) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  stats,
  entries,
  settings,
  locale,
  t,
  onOpenQuickPay,
  onOpenDaysPopup,
  onEditDay,
}) => {
  const [balanceVisible, setBalanceVisible] = useState(false);
  const balanceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (balanceTimerRef.current) window.clearTimeout(balanceTimerRef.current);
    };
  }, []);

  const handleToggleBalance = () => {
    if (balanceTimerRef.current) {
      window.clearTimeout(balanceTimerRef.current);
      balanceTimerRef.current = null;
    }
    setBalanceVisible((prev) => {
      const next = !prev;
      if (next) {
        balanceTimerRef.current = window.setTimeout(() => {
          setBalanceVisible(false);
          balanceTimerRef.current = null;
        }, 4000);
      }
      return next;
    });
  };

  const currencySymbol = getCurrencySymbol(settings.currencyCode);
  const showBalanceTap = settings.showBalanceTap !== false;

  // Find all past challenge days (strictly before today) that haven't been paid yet
  const missedDays = useMemo(() => {
    const list: number[] = [];
    for (let day = 1; day < stats.todayDay; day++) {
      if (!entries[day]?.saved) {
        list.push(day);
      }
    }
    return list;
  }, [entries, stats.todayDay]);

  const visibleMissed = missedDays.slice(-3); // show most recent up to 3 dates inline
  const extraMissedCount = Math.max(0, missedDays.length - visibleMissed.length);

  // Filled Red Percentage Orb (using the donut chart's #E53935 red & #B91C1C border)
  const clampedPct = Math.max(0, Math.min(100, stats.percent));
  const savedPctLabel =
    clampedPct <= 0
      ? '0'
      : clampedPct < 1
        ? clampedPct.toFixed(1)
        : clampedPct >= 100
          ? '100'
          : clampedPct.toFixed(1).replace(/\.0$/, '');

  const isAllGreen = clampedPct >= 100;
  // Keep very small non-zero deposits visibly filled near the bottom
  const visualFillPct =
    clampedPct <= 0 ? 0 : isAllGreen ? 100 : Math.max(6, clampedPct);
  const liquidSurfaceY = 224 - (visualFillPct / 100) * 220;

  return (
    <div className="space-y-3.5 sm:space-y-4">
      {/* 0. Red Missed Payment Alert Line (directly beneath header whenever past day is unpaid) */}
      {missedDays.length > 0 && (
        <div
          role="alert"
          className="rounded-xl border border-[#DC2626]/35 bg-[#FEF2F2] dark:border-[#EF4444]/45 dark:bg-[#2A1414] px-3.5 py-2.5 flex items-center gap-2.5 text-xs sm:text-[13px] text-[#991B1B] dark:text-[#FCA5A5]"
        >
          <AlertCircle className="w-4 h-4 shrink-0 text-[#DC2626] dark:text-[#F87171]" />
          <div className="flex-1 min-w-0 flex flex-wrap items-center gap-x-1.5 gap-y-1 leading-snug">
            <span className="font-semibold shrink-0">{t('missedAlertPrefix')}</span>
            {visibleMissed.map((day, idx) => {
              const dateLabel = formatShortDate(
                getDayDate(settings.startDate, day),
                locale,
                settings.numeralSystem
              );
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => onEditDay(day)}
                  className="num font-semibold underline decoration-[#DC2626]/60 dark:decoration-[#F87171]/60 underline-offset-2 hover:text-[#7F1D1D] dark:hover:text-white cursor-pointer"
                >
                  {dateLabel}
                  {idx < visibleMissed.length - 1 ? ',' : ''}
                </button>
              );
            })}
            {extraMissedCount > 0 && (
              <button
                type="button"
                onClick={() => onOpenDaysPopup('remaining')}
                className="num font-medium underline underline-offset-2 cursor-pointer"
              >
                (+{formatDigits(extraMissedCount, settings.numeralSystem)} {t('missedMoreDays')})
              </button>
            )}
            <span className="opacity-85 hidden sm:inline">{t('missedAlertSuffix')}</span>
          </div>
        </div>
      )}

      {/* 1. Saved Days & Remaining Days popup triggers (directly below header) */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={() => onOpenDaysPopup('saved')}
          className="min-h-[46px] px-3 sm:px-4 py-2 rounded-2xl border border-[#16A34A]/30 bg-[#16A34A]/8 hover:bg-[#16A34A]/14 dark:border-[#22C55E]/35 dark:bg-[#22C55E]/10 dark:hover:bg-[#22C55E]/16 text-[#15803D] dark:text-[#4ADE80] flex items-center justify-center gap-2 text-[13px] sm:text-sm font-semibold transition-colors cursor-pointer active:scale-[0.98] min-w-0"
        >
          <Check className="w-4 h-4 stroke-[2.5] shrink-0" />
          <span className="num truncate whitespace-nowrap">
            {t('filterSaved')} {formatDigits(stats.completedDays, settings.numeralSystem)}{' '}
            {t('days')}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onOpenDaysPopup('remaining')}
          className="min-h-[46px] px-3 sm:px-4 py-2 rounded-2xl border border-[#DC2626]/25 bg-[#DC2626]/6 hover:bg-[#DC2626]/12 dark:border-[#EF4444]/35 dark:bg-[#EF4444]/10 dark:hover:bg-[#EF4444]/16 text-[#B91C1C] dark:text-[#F87171] flex items-center justify-center gap-2 text-[13px] sm:text-sm font-semibold transition-colors cursor-pointer active:scale-[0.98] min-w-0"
        >
          <Clock className="w-4 h-4 shrink-0" />
          <span className="num truncate whitespace-nowrap">
            {t('filterRemaining')} {formatDigits(stats.remainingDays, settings.numeralSystem)}{' '}
            {t('days')}
          </span>
        </button>
      </div>

      {/* 2. Aligned same-row controls: Tap for Balance + Deposit Money */}
      <div
        className={`grid gap-2.5 sm:gap-3 ${
          showBalanceTap ? 'grid-cols-2' : 'grid-cols-1'
        }`}
      >
        {showBalanceTap && (
          <button
            type="button"
            onClick={handleToggleBalance}
            aria-label={balanceVisible ? t('totalSaved') : t('tapForBalance')}
            aria-pressed={balanceVisible}
            className={`min-h-[54px] px-2.5 sm:px-3.5 py-2 rounded-2xl border flex items-center justify-start gap-2 sm:gap-2.5 text-[13px] sm:text-sm font-medium transition-colors cursor-pointer active:scale-[0.98] min-w-0 ${
              balanceVisible
                ? 'bg-[#0D7A5F]/10 border-[#0D7A5F]/40 text-[#0D7A5F] dark:bg-[#2CC49B]/14 dark:border-[#2CC49B]/45 dark:text-[#2CC49B]'
                : 'bg-white border-[#DCE4E0] text-[#111C19] hover:border-[#0D7A5F]/50 dark:bg-[#121A18] dark:border-[#24342F] dark:text-[#ECF2F0] dark:hover:border-[#2CC49B]/50'
            }`}
          >
            <span className="w-8 h-8 rounded-xl bg-[#0D7A5F] dark:bg-[#2CC49B] text-white dark:text-[#0B1110] inline-flex items-center justify-center text-sm font-semibold shrink-0">
              {balanceVisible ? <Eye className="w-4 h-4" /> : currencySymbol}
            </span>
            <span className="num truncate whitespace-nowrap">
              {balanceVisible
                ? formatCurrency(stats.totalSaved, settings.currencyCode, settings.numeralSystem)
                : t('tapForBalance')}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenQuickPay}
          className="min-h-[54px] px-2.5 sm:px-3.5 py-2 rounded-2xl bg-white dark:bg-[#121A18] border border-[#DCE4E0] dark:border-[#24342F] hover:border-[#0D7A5F] dark:hover:border-[#2CC49B] flex items-center justify-start gap-2 sm:gap-2.5 text-[13px] sm:text-sm font-medium text-[#111C19] dark:text-[#ECF2F0] transition-colors cursor-pointer active:scale-[0.98] group min-w-0"
        >
          <span className="w-8 h-8 rounded-xl bg-[#0D7A5F] group-hover:bg-[#0A634D] dark:bg-[#2CC49B] dark:group-hover:bg-[#25B08B] text-white dark:text-[#0B1110] inline-flex items-center justify-center shrink-0 transition-colors">
            <Plus className="w-4.5 h-4.5 stroke-[2.2]" />
          </span>
          <span className="truncate whitespace-nowrap">
            {t('quickPayBar')}
          </span>
        </button>
      </div>

      {/* 3. Filled Red Percentage Orb (using the donut chart's #E53935 red & #B91C1C border) */}
      <div className="pt-8 sm:pt-11 flex flex-col items-center justify-center">
        <div
          className="relative w-[228px] h-[228px] rounded-full overflow-hidden border-[3px] border-white/95 bg-[#E53935] shadow-[0_0_20px_4px_rgba(255,255,255,0.9)] dark:shadow-[0_0_22px_3px_rgba(255,255,255,0.45)] inline-flex items-center justify-center shrink-0"
          role="progressbar"
          aria-valuenow={Math.round(clampedPct)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={t('totalSaved')}
        >
          {/* Rising green wave fill inside the circular orb */}
          <svg
            viewBox="0 0 228 228"
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            <rect x="0" y="0" width="228" height="228" fill={isAllGreen ? '#18C154' : '#E53935'} />

            {visualFillPct > 0 && !isAllGreen && (
              <g transform={`translate(0, ${liquidSurfaceY.toFixed(2)})`}>
                {/* Back wave */}
                <path
                  d="M 0 3 Q 57 12 114 3 T 228 3 T 342 3 T 456 3 L 456 260 L 0 260 Z"
                  fill="#15803D"
                  fillOpacity="0.65"
                >
                  <animateTransform
                    attributeName="transform"
                    type="translate"
                    from="0 0"
                    to="-228 0"
                    dur="7.5s"
                    repeatCount="indefinite"
                  />
                </path>

                {/* Front wave */}
                <path
                  d="M 0 0 Q 57 -10 114 0 T 228 0 T 342 0 T 456 0 L 456 260 L 0 260 Z"
                  fill="#18C154"
                >
                  <animateTransform
                    attributeName="transform"
                    type="translate"
                    from="0 0"
                    to="-228 0"
                    dur="5.5s"
                    repeatCount="indefinite"
                  />
                </path>
              </g>
            )}
          </svg>

          {/* Centered Percent (+ optional balance amount gated by showBalanceTap) */}
          <div className="relative z-10 flex flex-col items-center justify-center text-center px-6 select-none">
            <span className="num text-[44px] sm:text-[48px] font-bold tracking-tight leading-none text-white [text-shadow:0_2px_6px_rgba(0,0,0,0.28)]">
              {formatDigits(savedPctLabel, settings.numeralSystem)}%
            </span>
            {showBalanceTap && (
              <span className="num mt-2 text-xs sm:text-[13px] font-semibold text-white/95 [text-shadow:0_1px_4px_rgba(0,0,0,0.3)] leading-tight">
                {formatCurrency(stats.totalSaved, settings.currencyCode, settings.numeralSystem, true)} /{' '}
                {formatCurrency(stats.totalGoal, settings.currencyCode, settings.numeralSystem, true)}
              </span>
            )}
          </div>
        </div>

        {/* User Profile Status displayed cleanly below the chart */}
        {settings.profileStatus?.trim() && (
          <p className="mt-12 sm:mt-14 max-w-md text-center text-base sm:text-lg font-medium text-[#2A3B36] dark:text-[#D5E2DC] leading-relaxed [text-wrap:balance] break-words px-2">
            {settings.profileStatus.trim()}
          </p>
        )}
      </div>
    </div>
  );
};
