/**
 * Reusable summary card supporting gradient hero and white tonal surface variants.
 */
export default function SummaryCard({
  variant = 'surface',
  eyebrow,
  title,
  value,
  subValue,
  badge,
  progress,
  progressLabel,
  progressValue,
  progressTone = 'default',
  isOverBudget = false,
  metrics = [],
  footer,
  children,
  className = '',
}) {
  const isHero = variant === 'hero';
  const clampedProgress =
    typeof progress === 'number' ? Math.max(0, Math.min(progress, 100)) : null;

  const containerStyle = isHero
    ? 'bg-gradient-to-br from-primary via-primary-container to-tertiary text-on-primary shadow-lg shadow-primary/25'
    : 'bg-surface-container-lowest text-on-surface shadow-sm';

  const trackStyle = isHero ? 'bg-black/25' : 'bg-surface-container-highest';
  const fillStyle =
    progressTone === 'green'
      ? 'bg-emerald-400'
      : progressTone === 'amber'
        ? 'bg-amber-400'
        : progressTone === 'red'
          ? 'bg-red-500'
          : isOverBudget
            ? 'bg-error'
            : isHero
              ? 'bg-primary-fixed'
              : 'bg-primary';

  return (
    <section className={`rounded-2xl px-gutter py-lg ${containerStyle} ${className}`}>
      {(eyebrow || badge) && (
        <div className="mb-sm flex items-center justify-between gap-sm">
          {eyebrow ? (
            <span
              className={`inline-flex items-center rounded-full px-3 py-1 text-label-sm uppercase tracking-wider ${isHero
                  ? 'bg-white/15 text-on-primary'
                  : 'bg-surface-container-low text-secondary'
                }`}
            >
              {eyebrow}
            </span>
          ) : (
            <span />
          )}
          {badge ? <div>{badge}</div> : null}
        </div>
      )}

      {title ? (
        <p
          className={`text-body-sm ${isHero ? 'text-on-primary/80' : 'text-secondary'
            }`}
        >
          {title}
        </p>
      ) : null}

      {(value !== undefined || subValue) && (
        <div className="mt-xs flex flex-wrap items-baseline gap-sm">
          {value !== undefined ? (
            <span className="text-currency-stat tabular-nums">{value}</span>
          ) : null}
          {subValue ? (
            <span
              className={`text-body-md tabular-nums ${isHero ? 'text-on-primary/80' : 'text-secondary'
                }`}
            >
              {subValue}
            </span>
          ) : null}
        </div>
      )}

      {clampedProgress !== null ? (
        <div className="mt-md space-y-xs">
          {(progressLabel || progressValue) && (
            <div className="flex items-center justify-between text-label-md">
              <span className={isHero ? 'text-on-primary/80 font-medium' : 'text-secondary'}>
                {progressLabel}
              </span>
              <span className={isHero ? 'text-primary-fixed font-bold' : 'text-primary font-bold'}>
                {progressValue}
              </span>
            </div>
          )}
          <div
            className={`h-2.5 w-full overflow-hidden rounded-full ${trackStyle}`}
            role="progressbar"
            aria-valuenow={Math.round(clampedProgress)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className={`h-full rounded-full transition-all duration-500 ${fillStyle}`}
              style={{ width: `${clampedProgress}%` }}
            />
          </div>
        </div>
      ) : null}

      {metrics.length > 0 ? (
        <div className="mt-md grid grid-cols-2 gap-sm">
          {metrics.map((metric, idx) => (
            <div
              key={metric.label ?? idx}
              className={`rounded-xl p-3 ${isHero
                  ? 'bg-white/10 backdrop-blur-md'
                  : 'bg-surface-container-low'
                }`}
            >
              <p
                className={`text-label-sm ${isHero ? 'text-on-primary/75' : 'text-secondary'
                  }`}
              >
                {metric.label}
              </p>
              <p className="mt-xs text-label-lg tabular-nums">{metric.value}</p>
            </div>
          ))}
        </div>
      ) : null}

      {children ? <div className="mt-md">{children}</div> : null}
      {footer ? <div className="mt-md">{footer}</div> : null}
    </section>
  );
}
