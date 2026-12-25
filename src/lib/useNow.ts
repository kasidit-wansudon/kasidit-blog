import { useEffect, useState } from 'react';

/**
 * The time to count years and months from. Pages are built once and read for months, so the first
 * render uses the time of the build (what the HTML says) and the visitor's own clock takes over after it.
 */
export function useNow(builtAt: number): Date {
  const [now, setNow] = useState(builtAt);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setNow(Date.now()), []);
  return new Date(now);
}
