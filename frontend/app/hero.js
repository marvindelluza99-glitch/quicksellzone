'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Rocket, Play, CircleCheck, Send, Coins, Crown, Cherry, PawPrint, Sprout, Gamepad2 } from 'lucide-react';
import './hero.css';

const GAMES = [
  [/robux/i, 'robux', '#2e1065,#7000e8', 'Power up your wallet', 'Robux through Game Pass, with the price shown before you order.'],
  [/limited/i, 'limited', '#451a03,#b45309', 'Wear something rare', 'Limited accessories that make your avatar stand out.'],
  [/fruit/i, 'fruit', '#450a0a,#c2410c', 'Rule the seas', 'Fruit bundles, sword packs and starter packs.'],
  [/adopt/i, 'pet', '#500724,#be185d', 'Find your new best friend', 'Pets, eggs and potions for your collection.'],
  [/garden/i, 'garden', '#022c22,#047857', 'Grow something amazing', 'Seeds, rare plants, garden pets and gear.'],
];
const look = name => GAMES.find(g => g[0].test(name)) || [null, 'game', '#1e1b4b,#1d4ed8', 'Level up your game', 'Browse the items for this game.'];
const FLOAT = [Coins, Crown, Cherry, PawPrint, Sprout, Gamepad2];
const peso = n => `₱${Number(n).toLocaleString()}`;

export default function Hero({ categories = [], products = [] }) {
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  const touch = useRef(0);
  const count = categories.length + 1;
  const go = n => setI((n + count) % count);
  useEffect(() => {
    if (hold || count < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => setI((i + 1) % count), 6000);
    return () => clearTimeout(t);
  }, [i, hold, count]);
  const latest = [...products].sort((a, b) => b.id - a.id).slice(0, 3);
  const slideClass = n => `hs-slide${n === i ? ' on' : ''}`;

  return (
    <header className="hs" aria-roledescription="carousel" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}
      onTouchStart={e => { touch.current = e.touches[0].clientX; }}
      onTouchEnd={e => { const d = e.changedTouches[0].clientX - touch.current; if (Math.abs(d) > 50) go(i + (d < 0 ? 1 : -1)); }}>
      {FLOAT.map((Icon, n) => <Icon key={n} className={`hs-fl f${n}`} aria-hidden="true" />)}
      <div className="hs-stage">
        <div className={slideClass(0)} inert={i !== 0}>
          <div className="hs-text">
            <span className="hs-pill"><Rocket size={16} />Your Roblox marketplace</span>
            <div className="hs-logo"><img src="/logo-white.png" alt="" /><b>QuickSell<em>Zone</em></b></div>
            <h1>Game items at <em>your speed.</em></h1>
            <p>Robux, limiteds, pets, fruits and garden items. See the price, stock and sending time before you pay.</p>
            <div className="hs-btns"><Link href="/store" className="hs-go">Shop now <Rocket size={18} /></Link><Link href="/#how" className="hs-how"><i><Play size={16} /></i>How it works</Link></div>
            <div className="hs-stats">{[[products.length || '…', 'Items listed'], [categories.length || '…', 'Games'], [5, 'Ways to pay']].map(([n, l]) => <div key={l}><b>{n}</b><span>{l}</span></div>)}</div>
          </div>
          <div className="hs-phone" aria-hidden="true">
            <span className="hs-toast t1"><CircleCheck size={16} />Payment verified</span>
            <div><header><b>QuickSellZone</b><small>Latest drops</small></header>
              {latest.map(p => { const name = categories.find(c => c.id === p.category_id)?.name || ''; return <p key={p.id}><img src={`/art/${look(name)[1]}.svg`} alt="" /><span><b>{p.name}</b><small>{peso(p.price)} · {p.delivery_time}</small></span></p>; })}
              <footer><small>Your order</small><b>Getting your item ready…</b><i /></footer></div>
            <span className="hs-toast t2"><Send size={16} />Item sent</span>
          </div>
        </div>
        {categories.map((c, n) => { const [, art, colors, title, text] = look(c.name); const list = products.filter(p => p.category_id === c.id); return (
          <div className={slideClass(n + 1)} inert={i !== n + 1} key={c.id}>
            <div className="hs-bg" style={{ background: `linear-gradient(110deg,${colors})` }} />
            <div className="hs-text">
              <span className="hs-badge">{c.name}</span>
              <h2>{title}</h2>
              <p>{text}</p>
              <p className="hs-price">{list.length} items{list.length ? `, from ${peso(Math.min(...list.map(p => Number(p.price))))}` : ''}</p>
              <div className="hs-btns"><Link href="/store" className="hs-go">Shop {c.name}</Link></div>
            </div>
            <img className="hs-art" src={`/art/${art}.svg`} alt="" />
          </div>); })}
      </div>
      {count > 1 && <>
        <button className="hs-arrow prev" aria-label="Previous slide" onClick={() => go(i - 1)}><ChevronLeft /></button>
        <button className="hs-arrow next" aria-label="Next slide" onClick={() => go(i + 1)}><ChevronRight /></button>
        <div className="hs-tabs">{[{ id: 0, name: 'Home' }, ...categories].map((c, n) => <button key={c.id} className={n === i ? 'on' : ''} aria-current={n === i} onClick={() => go(n)}>
          <img src={n ? `/art/${look(c.name)[1]}.svg` : '/logo-white.png'} alt="" /><span>{c.name}</span></button>)}</div>
      </>}
      <svg className="hs-wave" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30C240 70 480 0 720 25s480 45 720-5v40H0z" /></svg>
    </header>
  );
}
