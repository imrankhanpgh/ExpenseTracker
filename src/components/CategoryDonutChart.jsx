import { formatCompactINR, formatINR } from '../utils/categoryMeta';

const DONUT_RADIUS = 45;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

function buildDonutSegments(breakdown, total) {
  if (total <= 0 || breakdown.length === 0) return [];

  if (breakdown.length === 1) {
    return [
      {
        ...breakdown[0],
        dashArray: `${DONUT_CIRCUMFERENCE.toFixed(2)} ${DONUT_CIRCUMFERENCE.toFixed(2)}`,
        dashOffset: 0,
      },
    ];
  }

  const gap = Math.min(2, DONUT_CIRCUMFERENCE / (breakdown.length * 4));
  const usableCircumference = DONUT_CIRCUMFERENCE - gap * breakdown.length;
  const minArc = Math.min(2, usableCircumference / breakdown.length);

  const rawArcs = breakdown.map((item) => (item.amount / total) * usableCircumference);
  let lockedTotal = 0;
  let unlockedAmountSum = 0;

  breakdown.forEach((item, index) => {
    if (rawArcs[index] < minArc) {
      lockedTotal += minArc;
    } else {
      unlockedAmountSum += item.amount;
    }
  });

  const remainingArc = Math.max(0, usableCircumference - lockedTotal);
  let offset = 0;

  return breakdown.map((item, index) => {
    const arcLength =
      rawArcs[index] < minArc
        ? minArc
        : unlockedAmountSum > 0
          ? (item.amount / unlockedAmountSum) * remainingArc
          : usableCircumference / breakdown.length;

    const segment = {
      ...item,
      dashArray: `${arcLength.toFixed(2)} ${DONUT_CIRCUMFERENCE.toFixed(2)}`,
      dashOffset: -offset,
    };
    offset += arcLength + gap;
    return segment;
  });
}

/**
 * Plain SVG multi-segment category donut chart with centered total overlay.
 */
export default function CategoryDonutChart({
  breakdown = [],
  total = 0,
  centerLabel = 'Total',
  className = '',
}) {
  const segments = buildDonutSegments(breakdown, total);

  return (
    <div className={`relative my-xs flex h-36 w-36 items-center justify-center ${className}`}>
      <svg
        className="h-full w-full -rotate-90"
        viewBox="0 0 120 120"
        role="img"
        aria-label={`Category spending donut totaling ${formatINR(total)}`}
      >
        <circle
          cx="60"
          cy="60"
          r={DONUT_RADIUS}
          fill="none"
          stroke="var(--color-surface-container-highest)"
          strokeWidth="12"
        />
        {segments.map((segment) => (
          <circle
            key={segment.categoryId}
            cx="60"
            cy="60"
            r={DONUT_RADIUS}
            fill="none"
            stroke={segment.color}
            strokeWidth="12"
            strokeLinecap="butt"
            strokeDasharray={segment.dashArray}
            strokeDashoffset={segment.dashOffset}
          />
        ))}
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-[10px] font-bold uppercase tracking-wider text-secondary">
          {centerLabel}
        </span>
        <span className="text-headline-sm font-bold tabular-nums text-on-surface">
          {formatCompactINR(total)}
        </span>
      </div>
    </div>
  );
}
