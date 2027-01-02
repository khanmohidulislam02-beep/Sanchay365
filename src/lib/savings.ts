import {
  CumulativePoint,
  EntriesMap,
  Milestone,
  MonthlyBucket,
  NumeralSystem,
  SavingsStats,
  UserSettings,
} from '../types';
import {
  MONTH_NAMES_BN,
  MONTH_NAMES_EN,
  formatDigits,
} from '../i18n/translations';

export const TOTAL_DAYS = 365;

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDefaultStartDate(): string {
  const now = new Date();
  return `${now.getFullYear()}-01-01`;
}

export function parseISODate(iso: string): Date {
  const parts = iso.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    return new Date();
  }
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

export function getDayDate(startDate: string, day: number): Date {
  const base = parseISODate(startDate);
  base.setDate(base.getDate() + (day - 1));
  return base;
}

export function formatShortDate(
  date: Date,
  locale: string,
  numeralSystem: NumeralSystem
): string {
  const monthArr = locale === 'bn' ? MONTH_NAMES_BN : MONTH_NAMES_EN;
  const month = monthArr[date.getMonth()] ?? MONTH_NAMES_EN[date.getMonth()];
  const day = formatDigits(date.getDate(), numeralSystem);
  return `${day} ${month}`;
}

export function toISODateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function dateISOToChallengeDay(startDate: string, targetISO: string): number {
  const start = parseISODate(startDate);
  const picked = parseISODate(targetISO);
  const startUtc = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
  const pickedUtc = Date.UTC(picked.getFullYear(), picked.getMonth(), picked.getDate());
  return Math.floor((pickedUtc - startUtc) / 86400000) + 1;
}

export function getPaidDateISO(
  entry: { day: number; savedAt?: string },
  startDate: string
): string {
  if (entry.savedAt && /^\d{4}-\d{2}-\d{2}$/.test(entry.savedAt)) {
    return entry.savedAt;
  }
  return toISODateString(getDayDate(startDate, entry.day));
}

export function getPaidDatesSet(entries: EntriesMap, startDate: string): Set<string> {
  const set = new Set<string>();
  for (const entry of Object.values(entries)) {
    if (entry?.saved) {
      set.add(getPaidDateISO(entry, startDate));
    }
  }
  return set;
}

export function getTodayChallengeDay(startDate: string): number {
  const diffDays = dateISOToChallengeDay(startDate, getTodayISO());
  if (diffDays < 1) return 1;
  if (diffDays > TOTAL_DAYS) return TOTAL_DAYS;
  return diffDays;
}

export function getDayTarget(day: number, settings: Pick<UserSettings, 'planMode' | 'baseAmount' | 'fixedAmount'>): number {
  const safeDay = Math.max(1, Math.min(TOTAL_DAYS, Math.floor(day)));
  if (settings.planMode === 'progressive') {
    return Math.max(1, settings.baseAmount) * safeDay;
  }
  return Math.max(1, settings.fixedAmount);
}

export function getTotalGoal(settings: Pick<UserSettings, 'planMode' | 'baseAmount' | 'fixedAmount'>): number {
  if (settings.planMode === 'progressive') {
    const sum365 = (TOTAL_DAYS * (TOTAL_DAYS + 1)) / 2; // 66,795
    return Math.max(1, settings.baseAmount) * sum365;
  }
  return Math.max(1, settings.fixedAmount) * TOTAL_DAYS;
}

export const MONTH_DAY_LENGTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export function getDayMonthIndex(day: number): number {
  let cursor = 0;
  for (let i = 0; i < MONTH_DAY_LENGTHS.length; i++) {
    cursor += MONTH_DAY_LENGTHS[i];
    if (day <= cursor) return i + 1; // 1..12
  }
  return 12;
}

export function getMonthLabel(
  monthIndex: number,
  startDate: string,
  locale: string
): string {
  const start = parseISODate(startDate);
  const offset = (start.getMonth() + (monthIndex - 1)) % 12;
  const list = locale === 'bn' ? MONTH_NAMES_BN : MONTH_NAMES_EN;
  return list[offset] ?? MONTH_NAMES_EN[offset];
}

export function getMonthRange(monthIndex: number): { startDay: number; endDay: number } {
  let startDay = 1;
  for (let i = 0; i < monthIndex - 1; i++) {
    startDay += MONTH_DAY_LENGTHS[i];
  }
  const endDay = startDay + MONTH_DAY_LENGTHS[monthIndex - 1] - 1;
  return { startDay, endDay };
}

export function computeSavingsStats(
  entries: EntriesMap,
  settings: UserSettings,
  locale: string,
  numeralSystem: NumeralSystem
): SavingsStats {
  const todayDay = getTodayChallengeDay(settings.startDate);
  const totalGoal = getTotalGoal(settings);

  let totalSaved = 0;
  let completedDays = 0;
  const paidDates = getPaidDatesSet(entries, settings.startDate);

  // Best streak by actual calendar payment dates (any envelope paid on a day counts)
  let bestStreak = 0;
  let runningStreak = 0;
  for (let d = 1; d <= todayDay; d++) {
    const dayISO = toISODateString(getDayDate(settings.startDate, d));
    if (paidDates.has(dayISO)) {
      runningStreak += 1;
      if (runningStreak > bestStreak) bestStreak = runningStreak;
    } else {
      runningStreak = 0;
    }
  }

  let expectedByToday = 0;

  const monthly: MonthlyBucket[] = MONTH_DAY_LENGTHS.map((len, idx) => {
    const startDay = MONTH_DAY_LENGTHS.slice(0, idx).reduce((a, b) => a + b, 0) + 1;
    return {
      monthIndex: idx + 1,
      label: getMonthLabel(idx + 1, settings.startDate, locale),
      startDay,
      endDay: startDay + len - 1,
      target: 0,
      saved: 0,
      remaining: 0,
      savedDays: 0,
      totalDays: len,
    };
  });

  const cumulative: CumulativePoint[] = [];
  let actualCum = 0;
  let plannedCum = 0;

  for (let day = 1; day <= TOTAL_DAYS; day++) {
    const target = getDayTarget(day, settings);
    const entry = entries[day];
    const isSaved = Boolean(entry?.saved);
    const amount = isSaved ? Math.max(0, Number(entry?.amount ?? target)) : 0;

    plannedCum += target;
    if (day <= todayDay) {
      expectedByToday += target;
    }

    const mIdx = getDayMonthIndex(day) - 1;
    monthly[mIdx].target += target;

    if (isSaved) {
      totalSaved += amount;
      actualCum += amount;
      completedDays += 1;
      monthly[mIdx].saved += amount;
      monthly[mIdx].savedDays += 1;
    }

    // Sample cumulative chart at every 15th day plus day 1, todayDay, and day 365 for smooth responsive rendering
    if (day === 1 || day === TOTAL_DAYS || day === todayDay || day % 15 === 0) {
      cumulative.push({
        day,
        label: `D${formatDigits(day, numeralSystem)}`,
        actual: Math.round(actualCum),
        planned: Math.round(plannedCum),
      });
    }
  }

  for (const bucket of monthly) {
    bucket.remaining = Math.max(0, bucket.target - bucket.saved);
  }

  // Current streak ending at todayDay (or yesterday if today isn't paid yet)
  let currentStreak = 0;
  const todayISO = toISODateString(getDayDate(settings.startDate, todayDay));
  const anchorDay = paidDates.has(todayISO) ? todayDay : todayDay - 1;
  for (let d = anchorDay; d >= 1; d--) {
    const dayISO = toISODateString(getDayDate(settings.startDate, d));
    if (paidDates.has(dayISO)) {
      currentStreak += 1;
    } else {
      break;
    }
  }

  const remaining = Math.max(0, totalGoal - totalSaved);
  const percent = totalGoal > 0 ? Math.min(100, (totalSaved / totalGoal) * 100) : 0;
  const avgDailySaved = completedDays > 0 ? totalSaved / completedDays : 0;
  const aheadBehindAmount = totalSaved - expectedByToday;
  const pacePerCalendarDay = todayDay > 0 ? totalSaved / todayDay : 0;
  const projectedTotal = pacePerCalendarDay * TOTAL_DAYS;

  const milestones: Milestone[] = [
    {
      id: 'first',
      titleKey: 'msFirstTitle',
      descKey: 'msFirstDesc',
      unlocked: completedDays >= 1,
      progress: Math.min(100, completedDays * 100),
      metricText: `${formatDigits(Math.min(1, completedDays), numeralSystem)}/${formatDigits(1, numeralSystem)}`,
    },
    {
      id: 'week',
      titleKey: 'msWeekTitle',
      descKey: 'msWeekDesc',
      unlocked: bestStreak >= 7,
      progress: Math.min(100, (bestStreak / 7) * 100),
      metricText: `${formatDigits(Math.min(7, bestStreak), numeralSystem)}/${formatDigits(7, numeralSystem)}`,
    },
    {
      id: 'month',
      titleKey: 'msMonthTitle',
      descKey: 'msMonthDesc',
      unlocked: bestStreak >= 30,
      progress: Math.min(100, (bestStreak / 30) * 100),
      metricText: `${formatDigits(Math.min(30, bestStreak), numeralSystem)}/${formatDigits(30, numeralSystem)}`,
    },
    {
      id: 'quarter',
      titleKey: 'msQuarterTitle',
      descKey: 'msQuarterDesc',
      unlocked: percent >= 25,
      progress: Math.min(100, (percent / 25) * 100),
      metricText: `${formatDigits(Math.round(Math.min(25, percent)), numeralSystem)}%/${formatDigits(25, numeralSystem)}%`,
    },
    {
      id: 'hundred',
      titleKey: 'msHundredTitle',
      descKey: 'msHundredDesc',
      unlocked: completedDays >= 100,
      progress: Math.min(100, (completedDays / 100) * 100),
      metricText: `${formatDigits(Math.min(100, completedDays), numeralSystem)}/${formatDigits(100, numeralSystem)}`,
    },
    {
      id: 'half',
      titleKey: 'msHalfTitle',
      descKey: 'msHalfDesc',
      unlocked: percent >= 50,
      progress: Math.min(100, (percent / 50) * 100),
      metricText: `${formatDigits(Math.round(Math.min(50, percent)), numeralSystem)}%/${formatDigits(50, numeralSystem)}%`,
    },
    {
      id: 'three_quarter',
      titleKey: 'msThreeQuarterTitle',
      descKey: 'msThreeQuarterDesc',
      unlocked: percent >= 75,
      progress: Math.min(100, (percent / 75) * 100),
      metricText: `${formatDigits(Math.round(Math.min(75, percent)), numeralSystem)}%/${formatDigits(75, numeralSystem)}%`,
    },
    {
      id: 'champion',
      titleKey: 'msCompleteTitle',
      descKey: 'msCompleteDesc',
      unlocked: completedDays >= TOTAL_DAYS || percent >= 100,
      progress: Math.min(100, Math.max((completedDays / TOTAL_DAYS) * 100, percent)),
      metricText: `${formatDigits(completedDays, numeralSystem)}/${formatDigits(TOTAL_DAYS, numeralSystem)}`,
    },
  ];

  return {
    totalSaved,
    totalGoal,
    remaining,
    percent,
    completedDays,
    remainingDays: TOTAL_DAYS - completedDays,
    currentStreak,
    bestStreak,
    avgDailySaved,
    expectedByToday,
    aheadBehindAmount,
    projectedTotal,
    todayDay,
    monthly,
    cumulative,
    milestones,
  };
}
