import { useState } from 'react';
import { Link } from 'react-router-dom';
import { categories } from '../data/mockData';
import SummaryCard from '../components/SummaryCard';
import EmptyState from '../components/EmptyState';
import LoadingSkeleton from '../components/LoadingSkeleton';
import CategoryDonutChart from '../components/CategoryDonutChart';
import {
  CategoryIcon,
  formatCompactINR,
  formatINR,
  formatSharePct,
  getCategoryColor,
  parseISODate,
} from '../utils/categoryMeta';
import { useExpensesData } from '../utils/useExpensesData';
import { useToday } from '../utils/useToday';

const MONTHLY_TARGET = 15000;

function ChevronLeftIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

function TrendIcon({ direction }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden="true">
      {direction === 'down' ? (
        <>
          <polyline points="22 17 13.5 8.5 8.5 13.5 2 7" />
          <polyline points="16 17 22 17 22 11" />
        </>
      ) : (
        <>
          <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
          <polyline points="16 7 22 7 22 13" />
        </>
      )}
    </svg>
  );
}

function InsightIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4M12 8h.01" />
    </svg>
  );
}

function ChartEmptyIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7" aria-hidden="true">
      <path d="M3 3v18h18" />
      <path d="M7 14v4M12 10v8M17 6v12" />
    </svg>
  );
}

function getMonthDate(baseDate, offset) {
  return new Date(baseDate.getFullYear(), baseDate.getMonth() + offset, 1);
}

function toMonthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function formatShortDay(dateStr) {
  const parsed = parseISODate(dateStr);
  if (!parsed) return 'Unknown date';
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
}

export default function Reports() {
  const [monthOffset, setMonthOffset] = useState(0);
  const { now } = useToday();
  const { expenses, isLoading } = useExpensesData();

  if (isLoading) {
    return <LoadingSkeleton variant="reports" />;
  }

  const isCurrentMonth = monthOffset === 0;
  const selectedDate = getMonthDate(now, monthOffset);
  const selectedKey = toMonthKey(selectedDate);
  const selectedMonthLabel = selectedDate.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });

  const prevMonthDate = getMonthDate(now, monthOffset - 1);
  const prevMonthKey = toMonthKey(prevMonthDate);
  const prevMonthName = prevMonthDate.toLocaleDateString('en-IN', { month: 'long' });

  const categoryMap = Object.fromEntries(categories.map((cat) => [cat.id, cat.name]));

  // Totals by month key
  let earliestMonthKey = null;
  const totalsByMonth = expenses.reduce((acc, exp) => {
    const key = exp.date.slice(0, 7);
    acc[key] = (acc[key] || 0) + exp.amount;
    if (!earliestMonthKey || key < earliestMonthKey) {
      earliestMonthKey = key;
    }
    return acc;
  }, {});

  const selectedExpenses = expenses.filter((exp) => exp.date.startsWith(selectedKey));
  const selectedTotal = selectedExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  const prevMonthTotal = totalsByMonth[prevMonthKey] || 0;
  const monthDiff = selectedTotal - prevMonthTotal;
  const momPercentage =
    prevMonthTotal > 0 ? Math.abs((monthDiff / prevMonthTotal) * 100) : 0;

  // 4 quick-pick month pills anchored around the selected window (capped at current month)
  const pillWindowEnd = Math.max(0, monthOffset);
  const pillWindowStart = Math.min(-3, monthOffset);
  const pillOffsets =
    monthOffset < -3
      ? [monthOffset, monthOffset + 1, monthOffset + 2, monthOffset + 3]
      : [pillWindowStart, pillWindowStart + 1, pillWindowStart + 2, pillWindowEnd];

  const monthPills = pillOffsets.map((offset) => {
    const d = getMonthDate(now, offset);
    return {
      offset,
      key: toMonthKey(d),
      label:
        offset === monthOffset
          ? d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
          : d.toLocaleDateString('en-IN', { month: 'short' }),
    };
  });

  // 6-month trend ending on selectedMonth
  const sixMonthData = Array.from({ length: 6 }, (_, index) => {
    const offset = monthOffset - (5 - index);
    const d = getMonthDate(now, offset);
    const key = toMonthKey(d);
    return {
      offset,
      key,
      shortLabel: d.toLocaleDateString('en-IN', { month: 'short' }),
      total: totalsByMonth[key] || 0,
      isSelected: offset === monthOffset,
    };
  });

  const trackedMonths = earliestMonthKey
    ? sixMonthData.filter((m) => m.key >= earliestMonthKey)
    : [];
  const trackedSum = trackedMonths.reduce((sum, m) => sum + m.total, 0);
  const sixMonthAvg = trackedMonths.length > 0 ? trackedSum / trackedMonths.length : 0;
  const avgLabel =
    trackedMonths.length > 0 && trackedMonths.length < 6
      ? `${trackedMonths.length}-Mo Avg`
      : '6-Mo Avg';
  const peakMonth =
    trackedMonths.length > 0
      ? trackedMonths.reduce((best, m) => (m.total > best.total ? m : best), trackedMonths[0])
      : null;
  const lowMonth =
    trackedMonths.length > 0
      ? trackedMonths.reduce((best, m) => (m.total < best.total ? m : best), trackedMonths[0])
      : null;

  const chartMax = Math.max(
    MONTHLY_TARGET * 1.15,
    ...sixMonthData.map((m) => m.total),
    1
  );
  const targetLineBottomPct = (MONTHLY_TARGET / chartMax) * 100;

  // Category breakdown for selected month
  const categoryStatsMap = selectedExpenses.reduce((acc, exp) => {
    if (!acc[exp.categoryId]) {
      acc[exp.categoryId] = {
        categoryId: exp.categoryId,
        name: categoryMap[exp.categoryId] || 'Other',
        color: getCategoryColor(exp.categoryId),
        amount: 0,
        count: 0,
        peakExpense: exp,
      };
    }
    const entry = acc[exp.categoryId];
    entry.amount += exp.amount;
    entry.count += 1;
    if (exp.amount > entry.peakExpense.amount) {
      entry.peakExpense = exp;
    }
    return acc;
  }, {});

  const categoryBreakdown = Object.values(categoryStatsMap)
    .map((entry) => ({
      ...entry,
      percentage: selectedTotal > 0 ? (entry.amount / selectedTotal) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  const topCategory = categoryBreakdown[0] || null;

  const momBadge =
    prevMonthTotal > 0 ? (
      <span
        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-label-sm font-semibold ${
          monthDiff <= 0
            ? 'bg-primary-fixed/50 text-on-primary-fixed-variant'
            : 'bg-error-container text-on-error-container'
        }`}
      >
        <TrendIcon direction={monthDiff <= 0 ? 'down' : 'up'} />
        {momPercentage.toFixed(1)}%
      </span>
    ) : null;

  const comparisonBanner = (
    <div className="flex items-center justify-between gap-sm rounded-xl bg-surface-container-low/80 px-md py-2.5">
      <span className="text-body-sm font-medium text-on-surface-variant">
        {prevMonthTotal === 0
          ? `No expenses logged in ${prevMonthName}`
          : monthDiff < 0
            ? `Saved ${formatINR(Math.abs(monthDiff))} vs ${prevMonthName}`
            : monthDiff > 0
              ? `Spent ${formatINR(monthDiff)} more than ${prevMonthName}`
              : `Same spend as ${prevMonthName}`}
      </span>
      <span className="shrink-0 text-label-sm tabular-nums text-secondary">
        {trackedMonths.length > 0 ? `Avg ${formatCompactINR(sixMonthAvg)}/mo` : 'No trend data'}
      </span>
    </div>
  );

  return (
    <div className="flex flex-col gap-lg pb-4">
      {/* Header */}
      <div className="flex flex-col">
        <h1 className="text-headline-lg text-on-surface">Spending Reports</h1>
        <p className="text-body-sm text-secondary">
          Analytics &amp; Cashflow Insights • {selectedMonthLabel}
        </p>
      </div>

      {/* Month Selector (Previous / Pills / Next) */}
      <div className="flex items-center justify-between gap-xs rounded-full bg-surface-container-lowest p-xs shadow-sm">
        <button
          type="button"
          onClick={() => setMonthOffset((prev) => prev - 1)}
          aria-label="Previous month"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-secondary transition-all hover:bg-surface-container-low hover:text-on-surface active:scale-90"
        >
          <ChevronLeftIcon />
        </button>

        <div className="no-scrollbar flex min-w-0 flex-1 items-center justify-center gap-1 overflow-x-auto px-1 py-0.5">
          {monthPills.map((pill) => {
            const isSelected = pill.offset === monthOffset;
            return (
              <button
                key={pill.key}
                type="button"
                onClick={() => setMonthOffset(pill.offset)}
                className={`shrink-0 rounded-full px-3 py-1 text-label-md transition-all ${
                  isSelected
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'text-secondary hover:text-on-surface'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setMonthOffset((prev) => Math.min(0, prev + 1))}
          disabled={isCurrentMonth}
          aria-label="Next month"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-secondary transition-all hover:bg-surface-container-low hover:text-on-surface active:scale-90 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-secondary"
        >
          <ChevronRightIcon />
        </button>
      </div>

      {/* Monthly Total Spend Hero Card */}
      <SummaryCard
        variant="surface"
        title={`Total Spend (${selectedMonthLabel})`}
        value={formatINR(selectedTotal)}
        badge={momBadge}
        footer={comparisonBanner}
      />

      {/* Top Spending Category Card */}
      {topCategory ? (
        <section className="flex flex-col gap-sm rounded-3xl bg-surface-container-low p-lg shadow-sm">
          <div className="flex items-center justify-between gap-sm">
            <span className="rounded-full bg-primary-fixed px-2.5 py-0.5 text-label-sm uppercase tracking-wide text-on-primary-fixed">
              Top Spending Category
            </span>
            <span className="text-label-md font-bold tabular-nums text-primary">
              {topCategory.percentage.toFixed(1)}% share
            </span>
          </div>

          <div className="flex items-center gap-md pt-xs">
            <div className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full bg-primary text-on-primary shadow-md shadow-primary/20">
              <CategoryIcon categoryId={topCategory.categoryId} className="h-6 w-6" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-sm">
                <h2 className="truncate text-headline-sm text-on-surface">
                  {topCategory.name}
                </h2>
                <span className="text-headline-sm font-bold tabular-nums text-on-surface">
                  {formatINR(topCategory.amount)}
                </span>
              </div>
              <p className="text-body-sm text-secondary">
                {topCategory.count}{' '}
                {topCategory.count === 1 ? 'transaction' : 'transactions'} logged
              </p>
            </div>
          </div>

          <div className="mt-xs flex items-start gap-sm rounded-xl bg-surface-container-lowest/80 p-2.5">
            <InsightIcon />
            <p className="text-body-sm leading-snug text-on-surface-variant">
              Peak spend on{' '}
              <span className="font-semibold text-on-surface">
                {formatShortDay(topCategory.peakExpense.date)}
              </span>{' '}
              — {topCategory.peakExpense.note || topCategory.name} (
              {formatINR(topCategory.peakExpense.amount)}).
            </p>
          </div>
        </section>
      ) : (
        <EmptyState
          icon={<ChartEmptyIcon />}
          title={
            expenses.length === 0
              ? 'No expenses yet'
              : `No spending in ${selectedMonthLabel}`
          }
          description={
            expenses.length === 0
              ? 'Log your first expense to see monthly spending insights.'
              : 'Add an expense or use the month selector above to inspect logged spending.'
          }
          action={
            <Link
              to="/expenses/new"
              className="inline-block rounded-full bg-primary px-4 py-2 text-label-md text-on-primary shadow-sm transition-colors hover:bg-primary-container"
            >
              Add Expense
            </Link>
          }
        />
      )}

      {/* 6-Month Bar Chart */}
      <section className="flex flex-col gap-md rounded-3xl bg-surface-container-lowest p-lg shadow-sm">
        <div className="flex items-start justify-between gap-sm">
          <div className="flex flex-col gap-0.5">
            <h2 className="text-headline-sm text-on-surface">6-Month Trend</h2>
            <span className="text-body-sm text-secondary">
              {sixMonthData[0].shortLabel} – {sixMonthData[5].shortLabel}
            </span>
          </div>

          <div className="flex items-center gap-1.5 rounded-full bg-surface-container-low px-2.5 py-1">
            <span className="w-3 border-t-2 border-dashed border-outline" />
            <span className="text-label-sm font-semibold text-on-surface-variant">
              Target: {formatCompactINR(MONTHLY_TARGET)}
            </span>
          </div>
        </div>

        <div className="pt-sm">
          <div className="relative h-44 w-full">
            {/* Subtle Horizontal Gridlines */}
            <div className="pointer-events-none absolute bottom-[33%] left-0 right-0 h-px bg-surface-container-high/50" />
            <div className="pointer-events-none absolute bottom-[66%] left-0 right-0 h-px bg-surface-container-high/50" />

            {/* Target Dashed Reference Line */}
            <div
              className="pointer-events-none absolute left-0 right-0 z-0 border-t border-dashed border-outline/60"
              style={{ bottom: `${targetLineBottomPct}%` }}
            />

            {/* 6 Columns */}
            <div
              className="relative z-10 grid h-full grid-cols-6 items-end gap-1.5 sm:gap-2.5 border-b border-outline-variant/60 px-1"
              role="img"
              aria-label="6-month spending bar chart"
            >
              {sixMonthData.map((bar) => {
                const heightPct =
                  bar.total > 0 ? Math.max(4, (bar.total / chartMax) * 100) : 0;
                const isOverTarget = bar.total > MONTHLY_TARGET;

                return (
                  <button
                    key={bar.key}
                    type="button"
                    onClick={() => setMonthOffset(bar.offset)}
                    className="group flex h-full min-w-0 flex-col items-center justify-end focus:outline-none"
                    title={`${bar.shortLabel}: ${formatINR(bar.total)}`}
                  >
                    <span
                      className={`mb-1 max-w-full truncate whitespace-nowrap px-0.5 text-[9px] sm:text-[10px] tabular-nums ${
                        bar.isSelected
                          ? 'rounded-full bg-on-surface px-1.5 py-0.5 font-bold text-surface shadow-sm'
                          : isOverTarget
                            ? 'font-semibold text-error'
                            : 'font-medium text-secondary'
                      }`}
                    >
                      {formatCompactINR(bar.total)}
                    </span>

                    <div
                      className={`w-full transition-all duration-300 ${
                        bar.total === 0
                          ? 'h-0.5 bg-outline-variant/50'
                          : bar.isSelected
                            ? 'border-t-[3px] border-primary-fixed bg-gradient-to-b from-primary to-primary/20 shadow-sm shadow-primary/20'
                            : isOverTarget
                              ? 'border-t-2 border-error bg-gradient-to-b from-error-container/85 to-error-container/20'
                              : 'border-t-2 border-secondary bg-gradient-to-b from-secondary-fixed-dim/75 to-surface-container-low/30 group-hover:from-secondary-fixed-dim'
                      }`}
                      style={bar.total > 0 ? { height: `${heightPct}%` } : undefined}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* X-Axis Labels */}
          <div className="grid grid-cols-6 gap-1.5 sm:gap-2.5 px-1 pt-2 text-center">
            {sixMonthData.map((bar) => (
              <span
                key={bar.key}
                className={`text-label-sm ${
                  bar.isSelected ? 'font-bold text-primary' : 'text-secondary'
                }`}
              >
                {bar.shortLabel}
              </span>
            ))}
          </div>
        </div>

        {/* 3-Metric Summary Strip */}
        <div className="grid grid-cols-3 gap-1.5 sm:gap-sm pt-xs">
          <div className="flex min-w-0 flex-col rounded-xl bg-surface-container-low/70 px-2 py-2 sm:px-2.5">
            <span className="truncate text-label-sm text-secondary">{avgLabel}</span>
            <span className="truncate text-label-md font-bold tabular-nums text-on-surface">
              {trackedMonths.length > 0 ? formatCompactINR(sixMonthAvg) : '—'}
            </span>
          </div>
          <div className="flex min-w-0 flex-col rounded-xl bg-surface-container-low/70 px-2 py-2 sm:px-2.5">
            <span className="truncate text-label-sm text-secondary">
              {peakMonth ? `Peak (${peakMonth.shortLabel})` : 'Peak'}
            </span>
            <span className="truncate text-label-md font-bold tabular-nums text-error">
              {peakMonth ? formatCompactINR(peakMonth.total) : '—'}
            </span>
          </div>
          <div className="flex min-w-0 flex-col rounded-xl bg-surface-container-low/70 px-2 py-2 sm:px-2.5">
            <span className="truncate text-label-sm text-secondary">
              {lowMonth ? `Low (${lowMonth.shortLabel})` : 'Low'}
            </span>
            <span className="truncate text-label-md font-bold tabular-nums text-primary">
              {lowMonth ? formatCompactINR(lowMonth.total) : '—'}
            </span>
          </div>
        </div>
      </section>

      {/* Category Breakdown Chart & List */}
      <section className="flex flex-col gap-sm">
        <div className="flex items-center justify-between px-xs">
          <div className="flex items-center gap-sm">
            <h2 className="text-headline-sm text-on-surface">Category Breakdown</h2>
            <span className="rounded-full bg-surface-container-high px-2 py-0.5 text-label-sm text-on-surface-variant">
              {categoryBreakdown.length} total
            </span>
          </div>
          <Link to="/expenses" className="text-label-md text-primary hover:underline">
            See All
          </Link>
        </div>

        {/* Plain SVG Category Donut Chart */}
        <div className="flex flex-col items-center gap-md rounded-3xl bg-surface-container-lowest p-lg shadow-sm">
          <div className="flex w-full items-center justify-between gap-sm">
            <span className="text-label-lg text-on-surface">Spending Share</span>
            <span className="text-label-sm text-secondary">{selectedMonthLabel}</span>
          </div>

          <CategoryDonutChart breakdown={categoryBreakdown} total={selectedTotal} />

          {categoryBreakdown.length > 0 ? (
            <div className="flex w-full flex-wrap items-center justify-center gap-xs">
              {categoryBreakdown.map((item) => (
                <div
                  key={item.categoryId}
                  className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-low px-2.5 py-1 text-label-sm text-on-surface"
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span>{item.name}</span>
                  <span className="font-bold tabular-nums text-secondary">
                    {formatSharePct(item.percentage)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-sm text-center">
              <p className="text-body-sm text-secondary">
                No category spending recorded for {selectedMonthLabel}.
              </p>
              <Link
                to="/expenses/new"
                className="rounded-full bg-primary px-4 py-2 text-label-md text-on-primary shadow-sm transition-colors hover:bg-primary-container"
              >
                Add Expense
              </Link>
            </div>
          )}
        </div>

        {categoryBreakdown.length > 0 ? (
          <div className="flex flex-col gap-2.5">
            {categoryBreakdown.map((item) => (
              <div
                key={item.categoryId}
                className="flex flex-col gap-sm rounded-2xl bg-surface-container-lowest p-md shadow-sm"
              >
                <div className="flex items-center justify-between gap-sm">
                  <div className="flex min-w-0 items-center gap-sm">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                      style={{
                        backgroundColor: `${item.color}1A`,
                        color: item.color,
                      }}
                    >
                      <CategoryIcon categoryId={item.categoryId} className="h-5 w-5" />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-label-lg text-on-surface">{item.name}</p>
                      <p className="text-body-sm text-secondary">
                        {item.count}{' '}
                        {item.count === 1 ? 'transaction' : 'transactions'}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="text-label-lg font-bold tabular-nums text-on-surface">
                      {formatINR(item.amount)}
                    </p>
                    <p
                      className="text-label-sm font-semibold tabular-nums"
                      style={{ color: item.color }}
                    >
                      {formatSharePct(item.percentage)}
                    </p>
                  </div>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-surface-container-low">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.max(2, item.percentage)}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </section>
    </div>
  );
}
