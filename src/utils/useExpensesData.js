import { useEffect, useState } from 'react';
import { getExpenses } from '../data/storage';

const LOAD_DELAY_MS = 220;

/**
 * Reads expenses from localStorage with a short skeleton state and refreshes on undo/storage updates.
 */
export function useExpensesData() {
  const [expenses, setExpenses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timerId = setTimeout(() => {
      setExpenses(getExpenses());
      setIsLoading(false);
    }, LOAD_DELAY_MS);

    const handleSync = () => {
      setExpenses(getExpenses());
    };

    window.addEventListener('expenses-updated', handleSync);
    window.addEventListener('storage', handleSync);

    return () => {
      clearTimeout(timerId);
      window.removeEventListener('expenses-updated', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  return { expenses, setExpenses, isLoading };
}
