'use client';
import { useEffect, useState } from 'react';
import { api } from './api';
// Re-fetches every few seconds so screens stay current.
export function useLive(path, ms = 4000) {
  const [data, setData] = useState(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let on = true;
    const load = () => api(path).then(d => on && setData(d)).catch(() => {});
    load(); const t = setInterval(load, ms);
    return () => { on = false; clearInterval(t); };
  }, [path, ms, tick]);
  return [data, () => setTick(n => n + 1)];
}
export const when = s => new Date(s.includes('Z') ? s : s.replace(' ', 'T') + 'Z').toLocaleString();
