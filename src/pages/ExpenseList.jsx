import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { categories } from '../data/mockData';
import { addExpense, deleteExpense, getExpenses } from '../data/storage';
import DateGroupSection from '../components/DateGroupSection';
import ExpenseListItem from '../components/ExpenseListItem';
import EmptyState from '../components/EmptyState';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { useToast } from '../components/ToastContext';
import {
  CategoryIcon,
  formatINR,
  getCategoryColor,
  parseISODate,
} from '../utils/categoryMeta';
import { buildExpensesCsv, downloadCsvFile } from '../utils/exportCsv';
import { useExpensesData } from '../utils/useExpensesData';
import { useToday } from '../utils/useToday';

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5 shrink-0 text-secondary"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-[18px] w-[18px]"
      aria-hidden="true"
    >
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

function ReceiptIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-7 w-7"
      aria-hidden="true"
    >
      <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z" />
      <path d="M8 7h8M8 11h8M8 15h5" />
    </svg>
  );
}

function TrashIcon({ className = 'h-[18px] w-[18px]' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3 6h18" />
      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
      <line x1="10" y1="11" x2="10" y2="17" />
      <line x1="14" y1="11" x2="14" y2="17" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

function getDateGroupLabel(dateStr, todayISO, yesterdayISO) {
  if (dateStr === todayISO) return 'Today';
  if (dateStr === yesterdayISO) return 'Yesterday';

  const parsed = parseISODate(dateStr);
  if (!parsed) return 'Unknown date';

  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatTimeOfDay(createdAt) {
  return new Date(createdAt).toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default function ExpenseList() {
  const navigate = useNavigate();
  const searchInputRef = useRef(null);
  const { expenses, setExpenses, isLoading } = useExpensesData();
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('ALL');
  const [pendingDelete, setPendingDelete] = useState(null);

  useEffect(() => {
    if (!pendingDelete) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setPendingDelete(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pendingDelete]);

  const { todayISO, yesterdayISO } = useToday();

  const categoryMap = Object.fromEntries(categories.map((cat) => [cat.id, cat.name]));

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredExpenses = expenses
    .filter((expense) => {
      const matchesCategory =
        selectedCategoryId === 'ALL' || expense.categoryId === selectedCategoryId;
      const matchesNote =
        !normalizedQuery || (expense.note || '').toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesNote;
    })
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);

  const filteredTotal = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);

  const groupedList = [];
  const groupIndexByDate = new Map();

  for (const expense of filteredExpenses) {
    let groupIndex = groupIndexByDate.get(expense.date);
    if (groupIndex === undefined) {
      groupIndex = groupedList.length;
      groupIndexByDate.set(expense.date, groupIndex);
      groupedList.push({
        date: expense.date,
        label: getDateGroupLabel(expense.date, todayISO, yesterdayISO),
        total: 0,
        items: [],
      });
    }
    const group = groupedList[groupIndex];
    group.total += expense.amount;
    group.items.push(expense);
  }

  const hasActiveFilters = Boolean(normalizedQuery) || selectedCategoryId !== 'ALL';

  const handleClearSearch = () => {
    setSearchQuery('');
    searchInputRef.current?.focus();
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategoryId('ALL');
  };

  const handleExportCsv = () => {
    const storedExpenses = getExpenses();
    if (storedExpenses.length === 0) return;
    const csvContent = buildExpensesCsv(storedExpenses, categoryMap);
    downloadCsvFile(csvContent, 'expenses.csv');
    showToast({ message: 'Exported expenses.csv' });
  };

  const handleConfirmDelete = () => {
    if (!pendingDelete) return;
    const deletedExpense = expenses.find((item) => item.id === pendingDelete.id);
    deleteExpense(pendingDelete.id);
    setExpenses((prev) => prev.filter((item) => item.id !== pendingDelete.id));
    setPendingDelete(null);

    showToast({
      message: 'Expense deleted',
      actionLabel: deletedExpense ? 'Undo' : undefined,
      onAction: deletedExpense
        ? () => {
            addExpense(deletedExpense);
            window.dispatchEvent(new Event('expenses-updated'));
          }
        : undefined,
    });
  };

  if (isLoading) {
    return <LoadingSkeleton variant="list" />;
  }

  return (
    <div className="flex flex-col pb-4">
      {/* Page Title, Total Pill & Export CSV */}
      <div className="mb-md flex flex-wrap items-center justify-between gap-sm">
        <div className="flex flex-col">
          <span className="text-label-sm uppercase tracking-wider text-secondary">
            Overview
          </span>
          <h1 className="text-headline-lg font-extrabold text-on-surface">
            All Expenses
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-xs">
          <div className="flex shrink-0 items-center gap-1.5 rounded-full bg-surface-container-high px-3 py-1.5 text-on-surface shadow-sm">
            <span className="h-2 w-2 rounded-full bg-primary" />
            <span className="text-label-md font-bold tabular-nums">
              {formatINR(filteredTotal)} Total
            </span>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={expenses.length === 0}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-surface-container-lowest px-3 py-1.5 text-label-md text-primary shadow-sm transition-colors hover:bg-primary-fixed/40 active:scale-95 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-surface-container-lowest"
          >
            <DownloadIcon />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Search Box */}
      <div className="mb-md">
        <div className="flex w-full items-center gap-sm rounded-full bg-surface-container-lowest px-md py-2.5 shadow-sm">
          <SearchIcon />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search expenses by note..."
            aria-label="Search expenses by note"
            className="w-full border-0 bg-transparent p-0 text-body-md text-on-surface placeholder:text-secondary focus:outline-none focus:ring-0"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={handleClearSearch}
              aria-label="Clear search"
              className="rounded-full p-1 text-secondary transition-colors hover:bg-surface-container-low hover:text-on-surface"
            >
              <CloseIcon />
            </button>
          ) : null}
        </div>
      </div>

      {/* Horizontal Category Filter Chips */}
      <div className="no-scrollbar -mx-md mb-lg flex items-center gap-sm overflow-x-auto px-md pb-xs">
        <button
          type="button"
          onClick={() => setSelectedCategoryId('ALL')}
          aria-pressed={selectedCategoryId === 'ALL'}
          className={`shrink-0 rounded-full px-4 py-2 text-label-md transition-all ${
            selectedCategoryId === 'ALL'
              ? 'bg-primary text-on-primary shadow-sm shadow-primary/20'
              : 'bg-surface-container-lowest text-secondary shadow-sm hover:text-on-surface'
          }`}
        >
          All
        </button>

        {categories.map((cat) => {
          const isActive = selectedCategoryId === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategoryId(cat.id)}
              aria-pressed={isActive}
              className={`shrink-0 rounded-full px-4 py-2 text-label-md transition-all ${
                isActive
                  ? 'bg-primary text-on-primary shadow-sm shadow-primary/20'
                  : 'bg-surface-container-lowest text-secondary shadow-sm hover:text-on-surface'
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>

      {/* Grouped Expense Feed or Empty State */}
      {groupedList.length > 0 ? (
        <div className="flex flex-col gap-lg">
          {groupedList.map((group) => (
            <DateGroupSection
              key={group.date}
              label={group.label}
              total={formatINR(group.total)}
            >
              {group.items.map((expense) => {
                const categoryName = categoryMap[expense.categoryId] || 'Other';
                const categoryColor = getCategoryColor(expense.categoryId);

                return (
                  <ExpenseListItem
                    key={expense.id}
                    note={expense.note || categoryName}
                    subtitle={formatTimeOfDay(expense.createdAt)}
                    amount={`-${formatINR(expense.amount)}`}
                    categoryName={categoryName}
                    categoryColor={categoryColor}
                    icon={<CategoryIcon categoryId={expense.categoryId} className="h-[22px] w-[22px]" />}
                    onClick={() => navigate(`/expenses/edit/${expense.id}`)}
                    rightExtra={
                      <button
                        type="button"
                        onClick={() =>
                          setPendingDelete({
                            id: expense.id,
                            note: expense.note || categoryName,
                            amount: expense.amount,
                          })
                        }
                        aria-label={`Delete ${expense.note || categoryName}`}
                        className="flex h-9 w-9 items-center justify-center rounded-full text-secondary transition-colors hover:bg-error-container hover:text-error active:scale-95"
                      >
                        <TrashIcon />
                      </button>
                    }
                  />
                );
              })}
            </DateGroupSection>
          ))}
        </div>
      ) : expenses.length === 0 ? (
        <EmptyState
          icon={<ReceiptIcon />}
          title="No expenses yet"
          description="Tap Add Expense to log your first transaction."
          action={
            <button
              type="button"
              onClick={() => navigate('/expenses/new')}
              className="rounded-full bg-primary px-4 py-2 text-label-md text-on-primary shadow-sm transition-colors hover:bg-primary-container"
            >
              Add Expense
            </button>
          }
        />
      ) : (
        <EmptyState
          icon={<ReceiptIcon />}
          title="No expenses found"
          description="Try adjusting your filters or search keywords."
          action={
            <div className="flex flex-wrap items-center justify-center gap-sm">
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="rounded-full bg-surface-container-low px-4 py-2 text-label-md text-on-surface transition-colors hover:bg-surface-container"
                >
                  Reset filters
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => navigate('/expenses/new')}
                className="rounded-full bg-primary px-4 py-2 text-label-md text-on-primary shadow-sm transition-colors hover:bg-primary-container"
              >
                Add Expense
              </button>
            </div>
          }
        />
      )}

      {/* Delete Confirmation Modal */}
      {pendingDelete ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 px-md backdrop-blur-xs"
          onClick={() => setPendingDelete(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[380px] rounded-2xl bg-surface-container-lowest p-lg shadow-xl"
          >
            <div className="mb-md flex h-12 w-12 items-center justify-center rounded-full bg-error-container text-error">
              <TrashIcon className="h-6 w-6" />
            </div>

            <h2 id="delete-modal-title" className="text-headline-sm text-on-surface">
              Delete Expense?
            </h2>
            <p className="mt-xs text-body-md text-secondary">
              Remove{' '}
              <span className="font-semibold text-on-surface">
                {pendingDelete.note}
              </span>{' '}
              (
              <span className="font-semibold tabular-nums text-on-surface">
                {formatINR(pendingDelete.amount)}
              </span>
              )? This cannot be undone.
            </p>

            <div className="mt-lg grid grid-cols-2 gap-sm">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="rounded-full bg-surface-container-low px-4 py-2.5 text-label-lg text-on-surface transition-colors hover:bg-surface-container"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="rounded-full bg-error px-4 py-2.5 text-label-lg text-on-primary shadow-sm transition-opacity hover:opacity-90"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
