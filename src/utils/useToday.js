import { useEffect, useState } from 'react';
import { toISODate } from './categoryMeta';

function getDaySnapshot() {
  const now = new Date();
  const todayISO = toISODate(now);
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayISO = toISODate(yesterday);
  return { now, todayISO, yesterdayISO };
}

/**
 * Tracks the current local calendar day and refreshes automatically at midnight or on tab focus/visibility change.
 */
export function useToday() {
  const [snapshot, setSnapshot] = useState(getDaySnapshot);

  useEffect(() => {
    let timerId;

    const scheduleNextMidnight = () => {
      const current = new Date();
      const nextMidnight = new Date(
        current.getFullYear(),
        current.getMonth(),
        current.getDate() + 1,
        0,
        0,
        0,
        50
      );
      const delay = Math.max(1000, nextMidnight.getTime() - current.getTime());
      timerId = setTimeout(() => {
        setSnapshot(getDaySnapshot());
        scheduleNextMidnight();
      }, delay);
    };

    const syncIfDayChanged = () => {
      const next = getDaySnapshot();
      setSnapshot((prev) => (prev.todayISO === next.todayISO ? prev : next));
    };

    scheduleNextMidnight();
    window.addEventListener('focus', syncIfDayChanged);
    document.addEventListener('visibilitychange', syncIfDayChanged);

    return () => {
      clearTimeout(timerId);
      window.removeEventListener('focus', syncIfDayChanged);
      document.removeEventListener('visibilitychange', syncIfDayChanged);
    };
  }, []);

  return snapshot;
}
