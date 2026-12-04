/**
 * Sticky top navigation bar displaying a title and optional left/right slots.
 */
export default function AppHeader({ title, subtitle, leftSlot, rightSlot, className = '' }) {
  return (
    <header
      className={`sticky top-0 z-30 flex items-center justify-between gap-sm border-b border-surface-container bg-surface/90 px-md py-sm backdrop-blur-md ${className}`}
    >
      <div className="flex min-w-0 items-center gap-sm">
        {leftSlot ? <div className="shrink-0">{leftSlot}</div> : null}
        <div className="min-w-0">
          {subtitle ? (
            <p className="truncate text-label-sm text-secondary">{subtitle}</p>
          ) : null}
          {title ? (
            <h1 className="truncate text-headline-sm text-on-surface">{title}</h1>
          ) : null}
        </div>
      </div>
      {rightSlot ? <div className="shrink-0">{rightSlot}</div> : null}
    </header>
  );
}
