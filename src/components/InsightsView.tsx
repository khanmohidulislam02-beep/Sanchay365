import React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Award, CheckCircle2, Lock, TrendingUp } from 'lucide-react';
import { formatCurrency, formatDigits, TranslationKey } from '../i18n/translations';
import { SavingsStats, UserSettings } from '../types';

interface InsightsViewProps {
  stats: SavingsStats;
  settings: UserSettings;
  t: (key: TranslationKey) => string;
}

export const InsightsView: React.FC<InsightsViewProps> = ({
  stats,
  settings,
  t,
}) => {
  const isDark = settings.theme === 'dark';
  const accentColor = isDark ? '#2CC49B' : '#0D7A5F';
  const mutedLineColor = isDark ? '#546B63' : '#9EB0A9';
  const gridColor = isDark ? '#1E2B27' : '#EAEFEC';
  const textColor = isDark ? '#8FA39C' : '#556660';
  const tooltipBg = isDark ? '#16211E' : '#FFFFFF';
  const tooltipBorder = isDark ? '#263631' : '#DCE4E0';

  const unlockedCount = stats.milestones.filter((m) => m.unlocked).length;

  return (
    <div className="space-y-6">
      {/* Pacing Summary Strip */}
      <section className="rounded-2xl bg-white dark:bg-[#121A18] border border-[#E1E7E4] dark:border-[#202C29] grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#EAEFEC] dark:divide-[#1E2B27]">
        <div className="p-5 sm:p-6">
          <p className="text-xs text-[#556660] dark:text-[#8FA39C]">{t('avgDeposit')}</p>
          <p className="num mt-1.5 text-2xl font-semibold text-[#111C19] dark:text-[#ECF2F0]">
            {formatCurrency(Math.round(stats.avgDailySaved), settings.currencyCode, settings.numeralSystem)}
          </p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs text-[#556660] dark:text-[#8FA39C]">{t('projectedTotal')}</p>
          <p className="num mt-1.5 text-2xl font-semibold text-[#111C19] dark:text-[#ECF2F0] inline-flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#0D7A5F] dark:text-[#2CC49B]" />
            <span>
              {formatCurrency(Math.round(stats.projectedTotal), settings.currencyCode, settings.numeralSystem)}
            </span>
          </p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs text-[#556660] dark:text-[#8FA39C]">
            {stats.aheadBehindAmount > 0
              ? t('aheadBy')
              : stats.aheadBehindAmount < 0
                ? t('behindBy')
                : t('onTrack')}
          </p>
          <p
            className={`num mt-1.5 text-2xl font-semibold ${
              stats.aheadBehindAmount > 0
                ? 'text-[#0D7A5F] dark:text-[#2CC49B]'
                : stats.aheadBehindAmount < 0
                  ? 'text-[#B45309] dark:text-[#F59E0B]'
                  : 'text-[#111C19] dark:text-[#ECF2F0]'
            }`}
          >
            {formatCurrency(Math.abs(stats.aheadBehindAmount), settings.currencyCode, settings.numeralSystem)}
          </p>
        </div>
      </section>

      {/* Charts Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Cumulative Savings Area Chart */}
        <section className="rounded-2xl bg-white dark:bg-[#121A18] border border-[#E1E7E4] dark:border-[#202C29] p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-[#111C19] dark:text-[#ECF2F0]">
                {t('cumulativeTitle')}
              </h2>
              <p className="text-xs text-[#556660] dark:text-[#8FA39C]">
                {t('cumulativeSubtitle')}
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-[#556660] dark:text-[#8FA39C] shrink-0">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-sm inline-block"
                  style={{ backgroundColor: accentColor }}
                />
                {t('actual')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-sm inline-block"
                  style={{ backgroundColor: mutedLineColor }}
                />
                {t('planned')}
              </span>
            </div>
          </div>

          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.cumulative} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="actualFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={accentColor} stopOpacity={0.28} />
                    <stop offset="95%" stopColor={accentColor} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: textColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tick={{ fill: textColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={56}
                  tickFormatter={(v) =>
                    formatCurrency(Number(v), settings.currencyCode, settings.numeralSystem, true)
                  }
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    borderColor: tooltipBorder,
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                  formatter={(val, name) => [
                    formatCurrency(Number(val), settings.currencyCode, settings.numeralSystem),
                    name === 'actual' ? t('actual') : t('planned'),
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="planned"
                  stroke={mutedLineColor}
                  strokeWidth={1.8}
                  strokeDasharray="4 4"
                  fill="none"
                />
                <Area
                  type="monotone"
                  dataKey="actual"
                  stroke={accentColor}
                  strokeWidth={2.5}
                  fill="url(#actualFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Monthly Bar Chart */}
        <section className="rounded-2xl bg-white dark:bg-[#121A18] border border-[#E1E7E4] dark:border-[#202C29] p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-[#111C19] dark:text-[#ECF2F0]">
                {t('monthlyTitle')}
              </h2>
              <p className="text-xs text-[#556660] dark:text-[#8FA39C]">
                {t('monthlySubtitle')}
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-[#556660] dark:text-[#8FA39C] shrink-0">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-sm inline-block"
                  style={{ backgroundColor: accentColor }}
                />
                {t('filterSaved')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-sm inline-block"
                  style={{ backgroundColor: gridColor }}
                />
                {t('remaining')}
              </span>
            </div>
          </div>

          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.monthly} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: textColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: textColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={56}
                  tickFormatter={(v) =>
                    formatCurrency(Number(v), settings.currencyCode, settings.numeralSystem, true)
                  }
                />
                <Tooltip
                  cursor={{ fill: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)' }}
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    borderColor: tooltipBorder,
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                  formatter={(val, name) => [
                    formatCurrency(Number(val), settings.currencyCode, settings.numeralSystem),
                    name === 'saved' ? t('filterSaved') : t('remaining'),
                  ]}
                />
                <Bar dataKey="saved" stackId="m" fill={accentColor} radius={[0, 0, 4, 4]} />
                <Bar dataKey="remaining" stackId="m" fill={gridColor} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Milestone Badges */}
      <section className="rounded-2xl bg-white dark:bg-[#121A18] border border-[#E1E7E4] dark:border-[#202C29] p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-base font-semibold text-[#111C19] dark:text-[#ECF2F0] inline-flex items-center gap-2">
            <Award className="w-4.5 h-4.5 text-[#0D7A5F] dark:text-[#2CC49B]" />
            <span>{t('milestones')}</span>
          </h2>
          <span className="num text-xs text-[#556660] dark:text-[#8FA39C]">
            {formatDigits(unlockedCount, settings.numeralSystem)} /{' '}
            {formatDigits(stats.milestones.length, settings.numeralSystem)}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {stats.milestones.map((ms) => (
            <div
              key={ms.id}
              className={`rounded-xl border p-4 space-y-3 transition-colors ${
                ms.unlocked
                  ? 'bg-[#0D7A5F]/6 border-[#0D7A5F]/30 dark:bg-[#2CC49B]/10 dark:border-[#2CC49B]/35'
                  : 'bg-[#F8FAF9] border-[#E5ECE9] dark:bg-[#161F1C] dark:border-[#22302B]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-sm font-semibold text-[#111C19] dark:text-[#ECF2F0]">
                  {t(ms.titleKey as TranslationKey)}
                </span>
                {ms.unlocked ? (
                  <CheckCircle2 className="w-4.5 h-4.5 text-[#0D7A5F] dark:text-[#2CC49B] shrink-0" />
                ) : (
                  <Lock className="w-4 h-4 text-[#859690] dark:text-[#637670] shrink-0" />
                )}
              </div>

              <p className="text-xs text-[#556660] dark:text-[#8FA39C] leading-relaxed">
                {t(ms.descKey as TranslationKey)}
              </p>

              <div className="space-y-1.5">
                <div className="h-1.5 w-full rounded-full bg-[#E1E8E5] dark:bg-[#23322D] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      ms.unlocked
                        ? 'bg-[#0D7A5F] dark:bg-[#2CC49B]'
                        : 'bg-[#8AA098] dark:bg-[#496159]'
                    }`}
                    style={{ width: `${ms.progress}%` }}
                  />
                </div>
                <p className="num text-[11px] text-[#556660] dark:text-[#8FA39C] text-right">
                  {ms.metricText}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
