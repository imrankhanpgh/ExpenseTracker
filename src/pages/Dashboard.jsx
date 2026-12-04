import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { categories } from '../data/mockData';
import { getBudget, setBudget } from '../data/storage';
import SummaryCard from '../components/SummaryCard';
import ExpenseListItem from '../components/ExpenseListItem';
import EmptyState from '../components/EmptyState';
import LoadingSkeleton from '../components/LoadingSkeleton';
import CategoryDonutChart from '../components/CategoryDonutChart';
import { useToast } from '../components/ToastContext';
import {
  CategoryIcon,
  formatExpenseSubtitle,
  formatINR,
  formatSharePct,
  getCategoryColor,
} from '../utils/categoryMeta';
import { useExpensesData } from '../utils/useExpensesData';
import { useToday } from '../utils/useToday';

function CalendarIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-3.5 w-3.5"
      aria-hidden="true"
    >
      <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-3.5 w-3.5"
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-3.5 w-3.5"
      aria-hidden="true"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { now, todayISO } = useToday();
  const { expenses, isLoading } = useExpensesData();
  const { showToast } = useToast();

  const [monthlyBudget, setMonthlyBudget] = useState(() => getBudget());
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [budgetInput, setBudgetInput] = useState('');
  const [budgetError, setBudgetError] = useState('');

  useEffect(() => {
    const syncBudget = () => setMonthlyBudget(getBudget());
    window.addEventListener('storage', syncBudget);
    return () => window.removeEventListener('storage', syncBudget);
  }, []);

  if (isLoading) {
    return <LoadingSkeleton variant="dashboard" />;
  }

  const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const monthLabel = now.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });

  const categoryMap = Object.fromEntries(categories.map((cat) => [cat.id, cat.name]));

  const monthExpenses = expenses.filter((exp) => exp.date.startsWith(currentMonthKey));
  const monthTotal = monthExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  const percentUsed = monthlyBudget > 0 ? (monthTotal / monthlyBudget) * 100 : 0;
  const isOverBudget = monthTotal > monthlyBudget;
  const isNearLimit = percentUsed >= 80 && !isOverBudget;
  const progressTone = isOverBudget ? 'red' : isNearLimit ? 'amber' : 'green';
  const remainingAmount = Math.abs(monthlyBudget - monthTotal);
  const budgetStatusText = isOverBudget
    ? `${formatINR(remainingAmount)} over budget`
    : `${formatINR(remainingAmount)} left`;
  const dailyPace = monthTotal / Math.max(1, now.getDate());

  const handleOpenBudgetEditor = () => {
    setBudgetInput(String(monthlyBudget));
    setBudgetError('');
    setIsEditingBudget(true);
  };

  const handleBudgetSubmit = (e) => {
    e.preventDefault();
    const raw = Number(budgetInput);
    if (!budgetInput.trim() || !Number.isFinite(raw) || raw <= 0) {
      setBudgetError('Please enter a budget greater than ₹0.');
      return;
    }

    const savedBudget = setBudget(raw);
    if (!savedBudget) {
      setBudgetError('Please enter a budget greater than ₹0.');
      return;
    }

    setMonthlyBudget(savedBudget);
    setBudgetError('');
    setIsEditingBudget(false);
    showToast({ message: 'Monthly budget updated' });
  };

  const totalsByCategory = monthExpenses.reduce((acc, exp) => {
    acc[exp.categoryId] = (acc[exp.categoryId] || 0) + exp.amount;
    return acc;
  }, {});

  const categoryBreakdown = Object.entries(totalsByCategory)
    .map(([categoryId, amount]) => ({
      categoryId,
      name: categoryMap[categoryId] || 'Other',
      color: getCategoryColor(categoryId),
      amount,
      percentage: monthTotal > 0 ? (amount / monthTotal) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  const recentExpenses = expenses
    .filter((exp) => exp.date <= todayISO)
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt)
    .slice(0, 3);

  const monthBadge = (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/15 px-2.5 py-1 text-label-sm font-semibold text-on-primary backdrop-blur-md">
      <CalendarIcon />
      {monthLabel}
    </span>
  );

  const budgetFooter = isEditingBudget ? (
    <form
      onSubmit={handleBudgetSubmit}
      noValidate
      className="flex flex-col gap-sm rounded-xl bg-white/12 p-3 backdrop-blur-md"
    >
      <label
        htmlFor="monthly-budget-input"
        className="text-label-sm font-semibold uppercase tracking-wider text-on-primary/90"
      >
        Monthly Budget (₹)
      </label>

      <div className="flex flex-wrap items-center gap-sm">
        <input
          id="monthly-budget-input"
          type="number"
          inputMode="decimal"
          min="1"
          step="any"
          value={budgetInput}
          onChange={(e) => {
            setBudgetInput(e.target.value);
            if (budgetError) setBudgetError('');
          }}
          placeholder="20000"
          aria-invalid={Boolean(budgetError)}
          className="min-w-0 flex-1 rounded-xl border border-white/25 bg-white px-3 py-2 text-body-md font-semibold tabular-nums text-on-surface placeholder:text-outline-variant focus:border-primary-fixed focus:outline-none"
        />
        <div className="flex shrink-0 items-center gap-xs">
          <button
            type="submit"
            className="rounded-full bg-white px-3.5 py-2 text-label-md font-bold text-primary shadow-sm transition-opacity hover:opacity-90"
          >
            Save
          </button>
          <button
            type="button"
            onClick={() => {
              setIsEditingBudget(false);
              setBudgetError('');
            }}
            className="rounded-full px-2.5 py-2 text-label-md text-on-primary/85 transition-colors hover:bg-white/10"
          >
            Cancel
          </button>
        </div>
      </div>

      {budgetError ? (
        <p
          role="alert"
          className="inline-block self-start rounded-full bg-error-container px-3 py-1 text-label-sm font-semibold text-on-error-container"
        >
          {budgetError}
        </p>
      ) : null}
    </form>
  ) : (
    <div className="flex justify-end">
      <button
        type="button"
        onClick={handleOpenBudgetEditor}
        className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-label-sm font-semibold text-on-primary backdrop-blur-md transition-colors hover:bg-white/25"
      >
        <EditIcon />
        Set Monthly Budget
      </button>
    </div>
  );

  return (
    <div className="flex flex-col gap-lg">
      {/* Greeting & Status */}
      <section className="flex flex-col gap-xs">
        <div className="flex items-baseline justify-between gap-sm">
          <h1 className="text-headline-lg text-on-surface">Hi Imran 👋</h1>
          <span
            className={`rounded-full px-2.5 py-0.5 text-label-md ${
              isOverBudget
                ? 'bg-error-container text-on-error-container'
                : isNearLimit
                  ? 'bg-amber-100 text-amber-900'
                  : 'bg-emerald-100 text-emerald-900'
            }`}
          >
            {isOverBudget ? 'Over Budget' : isNearLimit ? 'Near Limit' : 'On Track'}
          </span>
        </div>
        <p className="text-body-sm font-medium text-secondary">
          {monthLabel} • Monthly Spending Overview
        </p>
      </section>

      {/* Hero Budget Summary Card */}
      <SummaryCard
        variant="hero"
        eyebrow="Monthly Spending Limit"
        badge={monthBadge}
        value={formatINR(monthTotal)}
        subValue={`/ ${formatINR(monthlyBudget)}`}
        progress={percentUsed}
        progressTone={progressTone}
        progressLabel={`${percentUsed.toFixed(1)}% spent`}
        progressValue={budgetStatusText}
        isOverBudget={isOverBudget}
        metrics={[
          {
            label: isOverBudget ? 'Over Budget' : 'Remaining',
            value: budgetStatusText,
          },
          {
            label: 'Daily Pace',
            value: `${formatINR(Math.round(dailyPace))}/d`,
          },
        ]}
        footer={budgetFooter}
      />

      {/* Category Donut & Legend */}
      <section className="flex flex-col gap-md rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-gutter shadow-sm">
        <div className="flex items-center justify-between gap-sm">
          <div>
            <h2 className="text-headline-sm text-on-surface">Spending by Category</h2>
            <p className="text-label-md font-medium text-secondary">
              {categoryBreakdown.length}{' '}
              {categoryBreakdown.length === 1 ? 'active category' : 'active categories'}
            </p>
          </div>
          <Link
            to="/expenses"
            className="inline-flex items-center gap-1 text-label-md text-primary hover:underline"
          >
            View All
            <ArrowRightIcon />
          </Link>
        </div>

        <div className="flex flex-col items-center gap-md">
          <CategoryDonutChart breakdown={categoryBreakdown} total={monthTotal} />

          {categoryBreakdown.length > 0 ? (
            <div className="grid w-full grid-cols-2 gap-sm">
              {categoryBreakdown.map((item, idx) => {
                const spanFull =
                  categoryBreakdown.length > 2 &&
                  categoryBreakdown.length % 2 === 1 &&
                  idx === categoryBreakdown.length - 1;

                return (
                  <div
                    key={item.categoryId}
                    className={`flex flex-col rounded-xl border border-surface-container-high/40 bg-surface-container-low/50 p-2.5 ${
                      spanFull ? 'col-span-2' : ''
                    }`}
                  >
                    <div className="mb-1.5 flex items-center justify-between gap-1">
                      <div className="flex min-w-0 items-center gap-1.5">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="truncate text-label-md text-on-surface">
                          {item.name}
                        </span>
                      </div>
                      <span className="text-label-sm font-bold tabular-nums text-secondary">
                        {formatSharePct(item.percentage)}
                      </span>
                    </div>
                    <span className="text-label-lg tabular-nums text-on-surface">
                      {formatINR(item.amount)}
                    </span>
                    <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-surface-container-highest/60">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(2, item.percentage)}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-sm text-center">
              <p className="text-body-sm text-secondary">
                No spending recorded for {monthLabel}.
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
      </section>

      {/* Recent Activity */}
      <section className="flex flex-col gap-sm">
        <div className="flex items-center justify-between px-xs">
          <h2 className="text-headline-sm text-on-surface">Recent Activity</h2>
          <Link to="/expenses" className="text-label-md text-primary hover:underline">
            View all
          </Link>
        </div>

        {recentExpenses.length > 0 ? (
          <div className="divide-y divide-surface-container overflow-hidden rounded-2xl border border-surface-container-high/50 bg-surface-container-lowest shadow-sm">
            {recentExpenses.map((expense) => {
              const catName = categoryMap[expense.categoryId] || 'Other';
              const catColor = getCategoryColor(expense.categoryId);

              return (
                <ExpenseListItem
                  key={expense.id}
                  note={expense.note || catName}
                  subtitle={formatExpenseSubtitle(expense.date, expense.createdAt, now)}
                  amount={`-${formatINR(expense.amount)}`}
                  categoryName={catName}
                  categoryColor={catColor}
                  icon={<CategoryIcon categoryId={expense.categoryId} />}
                  onClick={() => navigate(`/expenses/edit/${expense.id}`)}
                />
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="No expenses yet"
            description="Start tracking by adding your first expense."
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
      </section>
    </div>
  );
}
