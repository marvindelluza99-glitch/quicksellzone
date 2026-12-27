'use client';
import { useEffect, useRef, useState } from 'react';
import WORLD from '../../lib/world';

const ALIAS = { usa: 'United States of America', 'united states': 'United States of America', uk: 'United Kingdom', uae: 'United Arab Emirates' };
// Saved country first; older accounts fall back to a country named in the address.
export function country(u) {
  if (u.country) return u.country;
  const a = (u.address || '').toLowerCase();
  if (/metro manila|cebu|davao|catanduanes|albay|pampanga|iloilo|batangas|philippines/.test(a)) return 'Philippines';
  const alias = Object.keys(ALIAS).find(k => new RegExp(`\\b${k}\\b`).test(a));
  return alias ? ALIAS[alias] : WORLD.find(c => a.includes(c[0].toLowerCase()))?.[0];
}
const HUES = [230, 340, 22, 148, 275, 45];
const HOME = { x: 0, y: 0, w: 1000 };

export default function WorldMap({ rows, focus, pick }) {
  const [v, setV] = useState(HOME);
  const svg = useRef(null), drag = useRef(null);
  const zoom = (f, px = .5, py = .5) => setV(o => { const w = Math.min(1000, Math.max(60, o.w * f)); return { w, x: o.x + (o.w - w) * px, y: o.y + (o.w - w) * .4 * py }; });
  useEffect(() => {
    const c = WORLD.find(w => w[0] === focus);
    setV(c ? { x: c[1] - 110, y: c[2] - 44, w: 220 } : HOME);
  }, [focus]);
  useEffect(() => {
    const el = svg.current;
    const wheel = e => { e.preventDefault(); const r = el.getBoundingClientRect(); zoom(e.deltaY > 0 ? 1.2 : .83, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, []);
  const move = e => {
    if (!drag.current) return;
    if (Math.abs(e.clientX - drag.current[0]) + Math.abs(e.clientY - drag.current[1]) < 3) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const k = v.w / svg.current.clientWidth, dx = (e.clientX - drag.current[0]) * k, dy = (e.clientY - drag.current[1]) * k;
    drag.current = [e.clientX, e.clientY];
    setV(o => ({ ...o, x: o.x - dx, y: o.y - dy }));
  };
  const hit = Object.fromEntries(rows);
  const max = Math.max(1, ...rows.map(r => r[1]));
  return (<div className="world">
    <svg ref={svg} viewBox={`${v.x} ${v.y} ${v.w} ${v.w * .4}`} role="img" aria-label="World map of orders per country"
      onPointerDown={e => { drag.current = [e.clientX, e.clientY]; }} onPointerMove={move} onPointerUp={() => { drag.current = null; }}>
      {WORLD.map(([n, , , d], i) => <path key={n} d={d} className={hit[n] ? 'hit' : ''} onClick={() => pick(n)} fill={hit[n] ? `hsl(268 85% ${58 - hit[n] / max * 22}%)` : `hsl(${HUES[i % 6]} 75% 84%)`} stroke={hit[n] ? '#2e1065' : `hsl(${HUES[i % 6]} 55% 52%)`}><title>{n}{hit[n] ? `: ${hit[n]} buyer(s)` : ''}</title></path>)}
      {WORLD.filter(c => hit[c[0]]).map(([n, x, y]) => <g key={n}><circle cx={x} cy={y} r={v.w / 90} fill="#f59e0b" stroke="#fff" strokeWidth={v.w / 500} /><text x={x} y={y - v.w / 70} textAnchor="middle" fontSize={v.w / 65} fontWeight="700">{hit[n]}</text></g>)}
    </svg>
    <div className="zoom"><button onClick={() => zoom(.7)} aria-label="Zoom in">+</button><button onClick={() => zoom(1.43)} aria-label="Zoom out">−</button><button onClick={() => setV(HOME)} aria-label="Reset map">⟲</button></div>
  </div>);
}
