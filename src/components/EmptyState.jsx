/**
 * Centered empty-state card with optional icon, heading, description, and action slot.
 */
export default function EmptyState({
  icon,
  title,
  description,
  action,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl bg-surface-container-lowest px-gutter py-xl text-center shadow-sm ${className}`}
    >
      {icon ? (
        <div className="mb-md flex h-14 w-14 items-center justify-center rounded-full bg-surface-container-low text-primary">
          {icon}
        </div>
      ) : null}

      {title ? <h2 className="text-headline-sm text-on-surface">{title}</h2> : null}

      {description ? (
        <p className="mt-xs max-w-xs text-body-md text-secondary">{description}</p>
      ) : null}

      {action ? <div className="mt-md">{action}</div> : null}
    </div>
  );
}
