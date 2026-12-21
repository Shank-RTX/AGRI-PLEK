import { useEffect, useState } from 'react';

/* JSON-backed localStorage state so marketplace edits survive a phone reload. */
export function usePersistentState(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? initialValue : JSON.parse(raw);
    } catch (e) {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* storage disabled or full — app still works in memory */
    }
  }, [key, value]);

  return [value, setValue];
}
