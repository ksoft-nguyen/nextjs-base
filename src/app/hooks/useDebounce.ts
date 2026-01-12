import { useEffect, useState } from 'react';

export default function useDebounce<T extends (...args: A) => void, A extends unknown[]>(func: T, delay = 200) {
  const [timer, setTimer] = useState<number | null>(null);
  return (...args: A) => {
    clearTimeout(timer ?? 0);
    const _temp = setTimeout(() => {
      func(...args);
    }, delay) as unknown as number;
    setTimer(_temp);
  };
}
export function useDebounceValue<T>(value: T, delay = 500): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
}