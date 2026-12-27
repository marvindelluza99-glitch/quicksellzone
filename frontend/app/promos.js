'use client';
import { useEffect, useState } from 'react';
import { api } from '../lib/api';

export default function Promos() {
  const [list, setList] = useState([]);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => { api('promos').then(setList).catch(() => {}); }, []);
  useEffect(() => {
    if (list.length < 2 || paused || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setI(n => (n + 1) % list.length), 6000);
    return () => clearInterval(t);
  }, [list.length, paused]);
  const p = list[i];
  if (!p) return null;
  const link = p.link || '/store';
  return (
    <aside className="promo" aria-label="Sales and announcements"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div className="promo-body">
        {p.image_url && <img src={p.image_url} alt="" />}
        <div className="promo-text">
          {p.badge && <span className="promo-badge">{p.badge}</span>}
          <h2>{p.title}</h2>
          {p.message && <p>{p.message}</p>}
          <a className="btn white" href={link}>View offer</a>
        </div>
      </div>
      {list.length > 1 && <div className="promo-dots">{list.map((x, n) =>
        <button key={x.id} className={n === i ? 'on' : ''} aria-label={`Show promo ${n + 1}`} onClick={() => setI(n)} />)}</div>}
    </aside>
  );
}
