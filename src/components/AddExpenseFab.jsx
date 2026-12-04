import { Link } from 'react-router-dom';

function PlusIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-[26px] w-[26px]"
      aria-hidden="true"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

/**
 * Circular primary floating action button anchored above the bottom nav bar.
 */
export default function AddExpenseFab({
  to,
  onClick,
  ariaLabel,
  icon,
  className = '',
}) {
  const baseClassName = `fixed bottom-20 right-[max(1.5rem,calc(50%-191px))] z-40 flex h-[52px] w-[52px] items-center justify-center rounded-full bg-primary text-on-primary shadow-lg shadow-primary/35 transition-colors hover:bg-primary-container focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-fixed ${className}`;

  if (to) {
    return (
      <Link to={to} aria-label={ariaLabel} className={baseClassName}>
        {icon || <PlusIcon />}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={baseClassName}
    >
      {icon || <PlusIcon />}
    </button>
  );
}
