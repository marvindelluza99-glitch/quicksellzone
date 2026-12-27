'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '../lib/api';

const STEPS = [['Create an account', 'Sign up with your email in under a minute.'], ['Pick your item', 'See price, stock and delivery time before ordering.'], ['Pay and wait', 'We verify your payment, then deliver to your Roblox account.'], ['Confirm and review', 'Confirm you received it and rate your order.']];
const FEATURES = [['⚡', 'Clear delivery times', 'Every listing shows its estimate.'], ['📦', 'Order tracking', 'Follow your order status from your dashboard.'], ['⭐', 'Verified reviews', 'Only completed orders can be reviewed.']];
const FAQ = [['How do I order?', 'Log in, open the store, choose an item and enter your Roblox username.'], ['How long is delivery?', 'It depends on the item, from 20 minutes to 3 days.'], ['Can I leave a review?', 'Yes, after your order is completed.']];

export default function Home() {
  const [data, setData] = useState(null);
  useEffect(() => { api('shop').then(setData).catch(() => {}); }, []);
  useEffect(() => {
    const io = new IntersectionObserver(l => l.forEach(e => e.isIntersecting && e.target.classList.add('in')), { threshold: 0.1 });
    document.querySelectorAll('.reveal').forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);
  const games = data?.categories || [];
  return (<>
    <header className="hero">
      <div>
        <span className="pill">Your Roblox marketplace</span>
        <h1>QuickSell<em>Zone</em></h1>
        <h2>Made to move at your <em>speed.</em></h2>
        <p>Get your Roblox essentials with the price and delivery time shown up front.</p>
        <div className="row"><Link href="/store" className="btn lime shine">Shop now</Link><Link href="/#how" className="white">▶ How it works</Link></div>
        <div className="stats">{[[data?.products.length, 'Items listed'], [games.length, 'Categories'], [data?.total, 'Reviews']].map(([n, t]) => <div key={t}><b>{n ?? 0}</b>{t}</div>)}</div>
      </div>
      <div className="phone">
        <strong>QuickSellZone</strong>
        {(data?.products || []).slice(0, 3).map(p => <div className="item" key={p.id}><b>{p.name}</b><small>₱{p.price}, {p.delivery_time}</small></div>)}
        <div className="track">Sample order: on the way<i /></div>
      </div>
    </header>
    <div className="marquee"><div>{[...games, ...games, ...games, ...games].map((c, i) => <span key={i}>★ {c.name}</span>)}</div></div>
    <section id="how" className="reveal"><h2>Order in <em>4 easy steps</em></h2>
      <div className="grid">{STEPS.map(([t, d], i) => <div className="card center" key={t}><span className="num">{i + 1}</span><h3>{t}</h3><p className="muted">{d}</p></div>)}</div></section>
    <section id="about" className="reveal center"><h2>About <em>QuickSellZone</em></h2>
      <p>QuickSellZone is an online marketplace for Roblox essentials. Items are posted and fulfilled by our own team, and you can track every order from your dashboard.</p></section>
    <section id="features" className="reveal"><h2>Why <em>choose us</em></h2>
      <div className="grid">{FEATURES.map(([i, t, d]) => <div className="card" key={t}><span className="num">{i}</span><h3>{t}</h3><p className="muted">{d}</p></div>)}</div></section>
    {data?.reviews.length > 0 && <section><h2>Customer <em>reviews</em></h2>
      <div className="grid">{data.reviews.slice(0, 6).map(r => <div className="card" key={r.id}>{'★'.repeat(r.rating)}<p>{r.comment}</p><span className="muted">{r.name}</span></div>)}</div></section>}
    <section id="faq" className="reveal"><h2>Frequently asked <em>questions</em></h2>
      {FAQ.map(([q, a]) => <details className="card" key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>
    <section className="cta reveal"><h2>Ready to get your items?</h2><Link href="/store" className="btn lime shine">Visit the store</Link></section>
  </>);
}
