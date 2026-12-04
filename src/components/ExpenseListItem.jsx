/**
 * Transaction row displaying category badge, note, subtitle, amount, category label, and optional trailing action.
 */
export default function ExpenseListItem({
  note,
  amount,
  categoryName,
  categoryColor,
  icon,
  subtitle,
  onClick,
  rightExtra,
  className = '',
}) {
  const mainContent = (
    <>
      <div className="flex min-w-0 items-center gap-sm">
        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface-container-low text-primary"
          style={
            categoryColor
              ? {
                  backgroundColor: `${categoryColor}1A`,
                  color: categoryColor,
                }
              : undefined
          }
        >
          {icon || (
            <span className="text-label-lg font-bold">
              {(categoryName || note || '').slice(0, 1).toUpperCase()}
            </span>
          )}
        </div>

        <div className="min-w-0">
          <p className="truncate text-label-lg text-on-surface">{note}</p>
          {subtitle ? (
            <p className="truncate text-body-sm text-secondary">{subtitle}</p>
          ) : null}
        </div>
      </div>

      <div className="shrink-0 text-right">
        <p className="text-headline-sm tabular-nums text-on-surface">{amount}</p>
        {categoryName ? (
          <p
            className="text-label-sm text-secondary"
            style={categoryColor ? { color: categoryColor } : undefined}
          >
            {categoryName}
          </p>
        ) : null}
      </div>
    </>
  );

  return (
    <div
      className={`flex w-full items-center justify-between gap-sm p-md transition-colors ${
        onClick ? 'hover:bg-surface-container-low/70' : ''
      } ${className}`}
    >
      {onClick ? (
        <button
          type="button"
          onClick={onClick}
          className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-sm text-left focus:outline-none"
        >
          {mainContent}
        </button>
      ) : (
        <div className="flex min-w-0 flex-1 items-center justify-between gap-sm">
          {mainContent}
        </div>
      )}

      {rightExtra ? <div className="shrink-0">{rightExtra}</div> : null}
    </div>
  );
}
