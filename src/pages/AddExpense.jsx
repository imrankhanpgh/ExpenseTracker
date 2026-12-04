import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { categories } from '../data/mockData';
import { addExpense, getExpenses, updateExpense } from '../data/storage';
import AppHeader from '../components/AppHeader';
import EmptyState from '../components/EmptyState';
import { useToast } from '../components/ToastContext';
import { CategoryIcon, formatINR, parseISODate, toISODate } from '../utils/categoryMeta';
import { useToday } from '../utils/useToday';

const QUICK_AMOUNTS = [100, 500, 1000, 2000];

function BackArrowIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
      aria-hidden="true"
    >
      <path d="M19 12H5M12 19l-7-7 7-7" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

function NoteIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

function CheckCircleIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function formatReadableDate(dateStr, todayISO, yesterdayISO) {
  const parsed = parseISODate(dateStr);
  if (!parsed) return 'Select date';
  const formatted = parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  if (dateStr === todayISO) return `Today, ${formatted}`;
  if (dateStr === yesterdayISO) return `Yesterday, ${formatted}`;
  return formatted;
}

export default function AddExpense() {
  const { id: editId } = useParams();
  const isEditMode = Boolean(editId);
  const navigate = useNavigate();
  const dateInputRef = useRef(null);
  const { showToast } = useToast();

  const { todayISO, yesterdayISO } = useToday();
  const prevTodayRef = useRef(todayISO);

  const existingExpense = isEditMode
    ? getExpenses().find((item) => item.id === editId) || null
    : null;

  const [amount, setAmount] = useState(() =>
    existingExpense ? String(existingExpense.amount) : ''
  );
  const [selectedCategoryId, setSelectedCategoryId] = useState(() =>
    existingExpense ? existingExpense.categoryId : ''
  );
  const [date, setDate] = useState(() =>
    existingExpense ? existingExpense.date : todayISO
  );
  const [note, setNote] = useState(() =>
    existingExpense ? existingExpense.note || '' : ''
  );
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const freshToday = toISODate(new Date());
    if (isEditMode) {
      const match = getExpenses().find((item) => item.id === editId);
      setAmount(match ? String(match.amount) : '');
      setSelectedCategoryId(match ? match.categoryId : '');
      setDate(match ? match.date : freshToday);
      setNote(match ? match.note || '' : '');
    } else {
      setAmount('');
      setSelectedCategoryId('');
      setDate(freshToday);
      setNote('');
    }
    prevTodayRef.current = freshToday;
    setErrors({});
  }, [editId, isEditMode]);

  useEffect(() => {
    if (!isEditMode && todayISO !== prevTodayRef.current) {
      setDate((currentDate) =>
        currentDate === prevTodayRef.current ? todayISO : currentDate
      );
    }
    prevTodayRef.current = todayISO;
  }, [todayISO, isEditMode]);

  const activeDatePreset =
    date === todayISO ? 'today' : date === yesterdayISO ? 'yesterday' : 'custom';

  const handleBack = () => {
    if (window.history.state?.idx > 0) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  const handleAmountChange = (e) => {
    setAmount(e.target.value);
    if (errors.amount) {
      setErrors((prev) => ({ ...prev, amount: undefined }));
    }
  };

  const handleQuickAdd = (delta) => {
    const raw = parseFloat(amount);
    const base = Number.isFinite(raw) && raw > 0 ? raw : 0;
    const next = Math.round((base + delta) * 100) / 100;
    setAmount(String(next));
    if (errors.amount) {
      setErrors((prev) => ({ ...prev, amount: undefined }));
    }
  };

  const handleCategorySelect = (categoryId) => {
    setSelectedCategoryId((prev) => (prev === categoryId ? '' : categoryId));
    if (errors.categoryId) {
      setErrors((prev) => ({ ...prev, categoryId: undefined }));
    }
  };

  const handleDateChange = (nextDate) => {
    setDate(nextDate);
    if (errors.date) {
      setErrors((prev) => ({ ...prev, date: undefined }));
    }
  };

  const handleCustomDateClick = () => {
    if (dateInputRef.current?.showPicker) {
      try {
        dateInputRef.current.showPicker();
      } catch {
        dateInputRef.current.focus();
      }
    } else {
      dateInputRef.current?.focus();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const nextErrors = {};
    const rawAmount = Number(amount);
    const parsedAmount = Math.round(rawAmount * 100) / 100;

    if (!amount.trim() || !Number.isFinite(rawAmount) || rawAmount < 1) {
      nextErrors.amount = 'Please enter an amount of at least ₹1.';
    } else if (Math.abs(rawAmount * 100 - Math.round(rawAmount * 100)) > 1e-6) {
      nextErrors.amount = 'Please enter at most 2 decimal places.';
    }

    if (!selectedCategoryId) {
      nextErrors.categoryId = 'Please pick a category.';
    }

    if (!parseISODate(date)) {
      nextErrors.date = 'Please choose a valid date.';
    } else if (date > todayISO) {
      nextErrors.date = 'Date cannot be in the future.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    if (isEditMode) {
      updateExpense(editId, {
        amount: parsedAmount,
        categoryId: selectedCategoryId,
        date,
        note: note.trim(),
      });
    } else {
      const id =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `exp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

      addExpense({
        id,
        amount: parsedAmount,
        categoryId: selectedCategoryId,
        date,
        note: note.trim(),
        createdAt: Date.now(),
      });
    }

    setErrors({});
    showToast({ message: 'Expense saved' });
    navigate(isEditMode ? '/expenses' : '/');
  };

  const backButton = (
    <button
      type="button"
      onClick={handleBack}
      aria-label="Go back"
      className="flex h-11 w-11 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container-low active:scale-95"
    >
      <BackArrowIcon />
    </button>
  );

  const headerSaveButton = (
    <button
      type="submit"
      form="add-expense-form"
      className="rounded-full bg-primary px-4 py-2 text-label-lg text-on-primary shadow-md shadow-primary/20 transition-all hover:bg-primary-container active:scale-95"
    >
      Save
    </button>
  );

  if (isEditMode && !existingExpense) {
    return (
      <div className="flex flex-col">
        <AppHeader title="Edit Expense" leftSlot={backButton} />
        <div className="px-md pt-lg">
          <EmptyState
            title="Expense not found"
            description="This expense may have been deleted or does not exist."
            action={
              <button
                type="button"
                onClick={() => navigate('/expenses')}
                className="rounded-full bg-primary px-4 py-2 text-label-md text-on-primary shadow-sm transition-colors hover:bg-primary-container"
              >
                Back to Expenses
              </button>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <AppHeader
        title={isEditMode ? 'Edit Expense' : 'Add Expense'}
        leftSlot={backButton}
        rightSlot={headerSaveButton}
      />

      <form
        id="add-expense-form"
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-md px-md pt-md"
      >
        {/* Top Monetary Hero Section */}
        <section className="relative flex flex-col items-center justify-center overflow-hidden rounded-lg bg-surface-container-lowest px-lg py-xl shadow-sm">
          <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-primary-fixed/20 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-10 -left-10 h-28 w-28 rounded-full bg-secondary-container/40 blur-2xl" />

          <label
            htmlFor="amount-input"
            className="mb-sm text-label-md uppercase tracking-wider text-secondary"
          >
            Spent Amount
          </label>

          <div className="my-sm flex items-center justify-center gap-1">
            <span className="select-none text-[44px] font-bold leading-none text-secondary/80">
              ₹
            </span>
            <input
              id="amount-input"
              type="number"
              inputMode="decimal"
              min="1"
              step="0.01"
              placeholder="0"
              value={amount}
              onChange={handleAmountChange}
              aria-invalid={Boolean(errors.amount)}
              className="w-36 max-w-full border-0 bg-transparent p-0 text-center text-hero-amount tabular-nums text-on-surface placeholder:text-outline-variant caret-primary focus:outline-none sm:w-40"
            />
          </div>

          {errors.amount ? (
            <p
              role="alert"
              className="mt-xs rounded-full bg-error-container px-3.5 py-1 text-label-md text-on-error-container"
            >
              {errors.amount}
            </p>
          ) : (
            <div className="mt-xs inline-flex items-center gap-1.5 rounded-full bg-surface-container-low px-3 py-1 text-label-sm text-on-surface-variant">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              <span>Enter expense amount in INR</span>
            </div>
          )}

          <div className="mt-md flex w-full flex-wrap items-center justify-center gap-xs py-1 sm:gap-sm">
            {QUICK_AMOUNTS.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => handleQuickAdd(value)}
                className="shrink-0 rounded-full bg-surface-container-low px-3 py-1.5 text-label-md text-on-surface transition-all hover:bg-surface-container active:scale-95"
              >
                +{formatINR(value)}
              </button>
            ))}
          </div>
        </section>

        {/* Category Picker Grid */}
        <section className="rounded-lg bg-surface-container-lowest p-md shadow-sm">
          <div className="mb-sm flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <h2 className="text-headline-sm font-bold text-on-surface">Category</h2>
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            </div>
            {selectedCategoryId ? (
              <span className="text-label-md text-primary">
                {categories.find((c) => c.id === selectedCategoryId)?.name}
              </span>
            ) : (
              <span className="text-label-sm text-secondary">Required</span>
            )}
          </div>

          <div className="grid grid-cols-4 gap-1.5 sm:gap-sm">
            {categories.map((cat) => {
              const isSelected = selectedCategoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategorySelect(cat.id)}
                  aria-pressed={isSelected}
                  className={`group flex min-w-0 flex-col items-center justify-center rounded-2xl p-2 transition-all active:scale-95 sm:p-2.5 ${
                    isSelected
                      ? 'bg-primary-fixed/40 text-on-primary-fixed ring-1 ring-primary/30'
                      : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                  }`}
                >
                  <div
                    className={`mb-1.5 flex h-10 w-10 items-center justify-center rounded-full transition-transform group-hover:scale-105 sm:h-11 sm:w-11 ${
                      isSelected
                        ? 'bg-primary text-on-primary shadow-sm'
                        : 'bg-surface-container-highest text-secondary'
                    }`}
                  >
                    <CategoryIcon categoryId={cat.id} className="h-[22px] w-[22px]" />
                  </div>
                  <span
                    className={`w-full truncate text-center text-label-sm ${
                      isSelected ? 'font-semibold' : 'font-medium'
                    }`}
                  >
                    {cat.name}
                  </span>
                </button>
              );
            })}
          </div>

          {errors.categoryId ? (
            <p
              role="alert"
              className="mt-sm inline-block rounded-full bg-error-container px-3.5 py-1 text-label-md text-on-error-container"
            >
              {errors.categoryId}
            </p>
          ) : null}
        </section>

        {/* Date Field */}
        <section className="flex flex-col gap-2.5 rounded-lg bg-surface-container-lowest p-md shadow-sm">
          <div className="flex items-center justify-between gap-sm">
            <label htmlFor="expense-date" className="text-headline-sm font-bold text-on-surface">
              When
            </label>
            <div className="flex items-center gap-1 rounded-full bg-surface-container-low p-1">
              <button
                type="button"
                onClick={() => handleDateChange(todayISO)}
                className={`rounded-full px-2.5 py-1 text-label-sm transition-colors ${
                  activeDatePreset === 'today'
                    ? 'bg-surface-container-lowest font-semibold text-primary shadow-xs'
                    : 'font-medium text-secondary hover:text-on-surface'
                }`}
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => handleDateChange(yesterdayISO)}
                className={`rounded-full px-2.5 py-1 text-label-sm transition-colors ${
                  activeDatePreset === 'yesterday'
                    ? 'bg-surface-container-lowest font-semibold text-primary shadow-xs'
                    : 'font-medium text-secondary hover:text-on-surface'
                }`}
              >
                Yesterday
              </button>
              <button
                type="button"
                onClick={handleCustomDateClick}
                className={`rounded-full px-2.5 py-1 text-label-sm transition-colors ${
                  activeDatePreset === 'custom'
                    ? 'bg-surface-container-lowest font-semibold text-primary shadow-xs'
                    : 'font-medium text-secondary hover:text-on-surface'
                }`}
              >
                Custom
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-sm rounded-2xl bg-surface-container-low px-3.5 py-3">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-fixed/40 text-primary">
                <CalendarIcon />
              </div>
              <span className="truncate text-label-lg font-semibold text-on-surface">
                {formatReadableDate(date, todayISO, yesterdayISO)}
              </span>
            </div>
            <input
              ref={dateInputRef}
              id="expense-date"
              type="date"
              max={todayISO}
              value={date}
              onChange={(e) => handleDateChange(e.target.value)}
              aria-invalid={Boolean(errors.date)}
              className="max-w-full shrink-0 rounded-xl border border-surface-container-high bg-surface-container-lowest px-2.5 py-1 text-label-md text-on-surface focus:border-primary focus:outline-none"
            />
          </div>

          {errors.date ? (
            <p
              role="alert"
              className="inline-block self-start rounded-full bg-error-container px-3.5 py-1 text-label-md text-on-error-container"
            >
              {errors.date}
            </p>
          ) : null}
        </section>

        {/* Optional Note Field */}
        <section className="flex flex-col gap-sm rounded-lg bg-surface-container-lowest p-md shadow-sm">
          <div className="flex items-center justify-between">
            <label htmlFor="expense-note" className="text-headline-sm font-bold text-on-surface">
              Note &amp; Merchant
            </label>
            <span className="text-label-sm text-secondary">Optional</span>
          </div>
          <div className="relative flex items-center">
            <span className="pointer-events-none absolute left-3.5 text-secondary">
              <NoteIcon />
            </span>
            <input
              id="expense-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="What was this for? (e.g. Swiggy lunch, Metro)"
              className="w-full rounded-2xl border-0 bg-surface-container-low py-3 pl-11 pr-4 text-body-md text-on-surface placeholder:text-outline-variant transition-colors focus:bg-surface-container focus:outline-none"
            />
          </div>
        </section>

        {/* Save Expense CTA */}
        <div className="pt-xs">
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-sm rounded-full bg-primary px-6 py-4 text-headline-sm font-bold text-on-primary shadow-lg shadow-primary/25 transition-all hover:bg-primary-container active:scale-[0.98]"
          >
            <CheckCircleIcon />
            <span>{isEditMode ? 'Update Expense' : 'Save Expense'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
