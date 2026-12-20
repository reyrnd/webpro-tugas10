import { useEffect, useState } from 'react';

/**
 * Custom hook debouncing untuk menunda pembaruan nilai input (misal pencarian)
 * agar tidak memicu filter/render ulang pada setiap ketikan.
 */
export function useDebounce(value, delayMs = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debouncedValue;
}
