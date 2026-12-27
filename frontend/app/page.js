'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Zap, ShieldCheck, Layers, UserPlus, ShoppingCart, CreditCard, Star } from 'lucide-react';
import { api } from '../lib/api';
import Promos from './promos';
import ProductCard from '../lib/product';

const STEPS = [[UserPlus, 'Create an account', 'Sign up with your email in under a minute.'], [ShoppingCart, 'Choose your item', 'See price, stock and delivery time first.'], [CreditCard, 'Pay and relax', 'We verify your payment, then deliver.'], [Star, 'Confirm and rate', 'Confirm receipt and share your experience.']];
const FEATURES = [[Zap, 'Fast', 'Delivery estimates from 20 minutes, shown on every listing.'], [ShieldCheck, 'Transparent', 'Track each order status, with reviews only from completed orders.'], [Layers, 'Complete', 'Robux, items and limiteds in one place.']];
const FAQ = [['How do I order?', 'Log in, open the store, choose an item and enter your Roblox username.'], ['How long is delivery?', 'Each listing shows its estimate, from 20 minutes to 3 days.'], ['Can I leave a review?', 'Yes, once your order is completed.']];
const Cards = ({ list }) => <div className="grid">{list.map(([Icon, t, d]) => <div className="card" key={t}><span className="ico"><Icon size={26} /></span><h3>{t}</h3><p className="muted">{d}</p></div>)}</div>;

export default function Home() {
  const [data, setData] = useState(null);
  useEffect(() => { api('shop').then(setData).catch(() => {}); }, []);
  useEffect(() => {
    const io = new IntersectionObserver(l => l.forEach(e => e.isIntersecting && e.target.classList.add('in')), { threshold: 0.1 });
    document.querySelectorAll('.reveal').forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);
  return (<>
    <Promos />
    <header className="hero">
      <span className="pill">Your Roblox marketplace</span>
      <h1>Buy Robux, items and limiteds <em>at your speed.</em></h1>
      <p>A convenient marketplace for your Roblox essentials, with prices and delivery times shown up front.</p>
      <div className="row"><Link href="/store" className="btn">Shop now</Link><Link href="/#how" className="btn outline">How it works</Link></div>
      <img className="hero-mark" src="/logo-white.png" alt="" />
    </header>
    <div className="marquee"><div>{[0, 1, 2, 3].flatMap(n => (data?.categories || []).map(c => <span key={n + '-' + c.id}>◆ {c.name}</span>))}</div></div>
    {data?.products.length > 0 && <section><h2>Latest items</h2><div className="items">{data.products.slice(0, 4).map(p => <ProductCard key={p.id} p={p} />)}</div></section>}
    <section id="how" className="reveal"><h2>How it <em>works</em></h2><Cards list={STEPS} /></section>
    <section id="features" className="reveal soft"><h2>Why <em>QuickSellZone</em></h2><Cards list={FEATURES} /></section>
    <section id="about" className="reveal"><h2>About <em>us</em></h2><p className="lead">QuickSellZone is a Roblox digital marketplace built around speed and clarity. Our team posts and fulfills the items, and you can follow every order from your dashboard.</p></section>
    {data?.reviews.length > 0 && <section><h2>Customer <em>reviews</em></h2><div className="grid">{data.reviews.slice(0, 6).map(r => <div className="card" key={r.id}><span className="stars">{'★'.repeat(r.rating)}</span><p>{r.comment}</p><span className="muted">{r.name}</span></div>)}</div></section>}
    <section id="faq" className="reveal soft"><h2>Frequently asked <em>questions</em></h2>{FAQ.map(([q, a]) => <details className="card" key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>
    <section className="cta reveal"><h2>Ready to get your items?</h2><p>Made to move at your speed.</p><Link href="/store" className="btn white">Visit the store</Link></section>
  </>);
}
