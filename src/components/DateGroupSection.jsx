/**
 * Groups transaction items under a date heading with an optional subtotal inside a rounded card.
 */
export default function DateGroupSection({ label, total, children, className = '' }) {
  return (
    <section className={`space-y-sm ${className}`}>
      <div className="flex items-center justify-between px-xs">
        <h2 className="text-label-lg text-on-surface">{label}</h2>
        {total !== undefined && total !== null ? (
          <span className="text-label-md tabular-nums text-secondary">{total}</span>
        ) : null}
      </div>

      <div className="divide-y divide-surface-container overflow-hidden rounded-lg bg-surface-container-lowest shadow-sm">
        {children}
      </div>
    </section>
  );
}
