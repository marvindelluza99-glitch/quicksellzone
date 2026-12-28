'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ShoppingCart, Clock, Search, Wallet, Send, PackageCheck, Zap, ShieldCheck, Headset, ListChecks, Star, BadgeCheck, Target, Eye, Check, Gamepad2 } from 'lucide-react';
import { api } from '../lib/api';
import Promos from './promos';
import './home.css';

const FILES = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api').replace(/\/api\/?$/, '') + '/storage/';
const art = (game = '') => `/art/${[['adopt', 'pet'], ['fruit', 'fruit'], ['garden', 'garden'], ['limited', 'limited'], ['robux', 'robux']].find(([k]) => game.toLowerCase().includes(k))?.[1] || 'game'}.svg`;
const peso = n => `₱${Number(n).toLocaleString()}`;
const ABOUT_GAME = [[/robux/i, 'Game Pass packs. The price is shown before you order.'], [/limited/i, 'Accessories to make your avatar stand out.'], [/fruit/i, 'Fruits, sword packs and starter bundles.'], [/adopt/i, 'Pets, eggs and potions for your collection.'], [/garden/i, 'Seeds, plants, pets and gear for your garden.']];
const STEPS = [[Search, 'Pick your game', 'Browse by game and check price, stock and sending time.'], [ShoppingCart, 'Fill your cart', 'Add items and the total computes as you go.'], [Wallet, 'Pay your way', 'GCash, Maya, bank transfer, PayPal or Wise.'], [Send, 'We send it', 'We check your payment, then send your item.'], [PackageCheck, 'Confirm and rate', 'Confirm you got it, then leave a review.']];
const WHY = [[Zap, 'Fast sending', 'Every item shows how soon it will be sent, from 20 minutes.'], [ShieldCheck, 'No password needed', 'We only ask for your Roblox username.'], [ListChecks, 'Order tracking', 'Follow each order from payment to delivery.'], [Star, 'Real reviews', 'Only buyers with completed orders can review.'], [Wallet, 'Flexible payment', 'Choose the payment method that is easy for you.'], [Headset, 'Support', 'Email quicksellzonesupport@gmail.com with any question.']];
const FAQ = [['How do I order?', 'Open the store, add items to your cart, continue to payment, then enter your Roblox username and reference number.'], ['What payment methods are accepted?', 'GCash, Maya, bank transfer, PayPal and Wise.'], ['How long is sending?', 'Each item shows its own estimate, from 20 minutes to 3 days.'], ['Do you need my password?', 'No. Never share your Roblox password with anyone.'], ['Can I get a refund?', 'If we cannot complete your order, we return the money you paid.'], ['Can I leave a review?', 'Yes, after you confirm that you received your order.']];

const Head = ({ tag, a, b, text }) => <div className="lp-head lp-r"><span>{tag}</span><h2>{a} <em>{b}</em></h2>{text && <p>{text}</p>}</div>;

function Carousel({ items, game }) {
  const track = useRef(null);
  const [hold, setHold] = useState(false);
  const move = dir => {
    const t = track.current; if (!t?.firstChild) return;
    const end = t.scrollLeft + t.clientWidth >= t.scrollWidth - 5;
    t.scrollTo({ left: dir > 0 && end ? 0 : t.scrollLeft + dir * (t.firstChild.offsetWidth + 18), behavior: 'smooth' });
  };
  useEffect(() => {
    if (hold || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => move(1), 3500);
    return () => clearInterval(id);
  }, [hold, items.length]);
  return (
    <div className="lp-car" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onTouchStart={() => setHold(true)}>
      <button className="lp-arrow prev" aria-label="Previous items" onClick={() => move(-1)}><ChevronLeft /></button>
      <div className="lp-track" ref={track}>{items.map(p => <article key={p.id}>
        <div className="lp-img"><img src={p.image ? FILES + p.image : art(game(p))} alt={p.name} /><span>{p.stock ? `${p.stock} in stock` : 'Sold out'}</span></div>
        <small>{game(p)}</small><h3>{p.name}</h3><p><Clock size={15} /> Sent within {p.delivery_time}</p>
        <div><strong>{peso(p.price)}</strong><Link className="btn" href="/store"><ShoppingCart size={16} />Buy now</Link></div>
      </article>)}</div>
      <button className="lp-arrow next" aria-label="Next items" onClick={() => move(1)}><ChevronRight /></button>
    </div>
  );
}

export default function Home() {
  const [data, setData] = useState(null);
  useEffect(() => { api('shop').then(setData).catch(() => {}); }, []);
  useEffect(() => {
    const io = new IntersectionObserver(l => l.forEach(e => e.isIntersecting && e.target.classList.add('in')), { threshold: 0.1 });
    document.querySelectorAll('.lp-r:not(.in)').forEach(el => io.observe(el));
    return () => io.disconnect();
  }, [data]);
  const { categories = [], products = [], reviews = [] } = data || {};
  const game = p => categories.find(c => c.id === p.category_id)?.name || '';
  const latest = [...products].sort((a, b) => b.id - a.id).slice(0, 12);

  return (<div className="lp">
    <Promos />
    <header className="hero">
      <span className="pill">Your Roblox marketplace</span>
      <h1>Buy Robux, items and limiteds <em>at your speed.</em></h1>
      <p>Level up your game with clear prices, visible stock and sending times shown before you pay.</p>
      <div className="row"><Link href="/store" className="btn">Shop now</Link><Link href="/#how" className="btn outline">How it works</Link></div>
      <div className="lp-float">{['robux', 'pet', 'limited', 'fruit', 'garden'].map((n, i) => <img key={n} src={`/art/${n}.svg`} alt="" style={{ animationDelay: `${i * -0.7}s` }} />)}</div>
    </header>
    <div className="marquee"><div>{[0, 1, 2, 3].flatMap(n => categories.map(c => <span key={`${n}-${c.id}`}>◆ {c.name}</span>))}</div></div>

    {latest.length > 0 && <section><Head tag="Fresh drops" a="Latest" b="items" text="Swipe or use the arrows to see what was just posted." /><Carousel items={latest} game={game} /></section>}

    <section className="lp-tint"><Head tag="Games" a="Choose your" b="game" text="Everything is sorted by game so you find it fast." />
      <div className="lp-games">{categories.map(c => { const l = products.filter(p => p.category_id === c.id); return <Link href="/store" className="lp-r" key={c.id}>
        <img src={art(c.name)} alt="" /><div><h3>{c.name}</h3><p>{ABOUT_GAME.find(a => a[0].test(c.name))?.[1] || 'Browse the items for this game.'}</p><b>{l.length} items{l.length ? `, from ${peso(Math.min(...l.map(p => Number(p.price))))}` : ''} →</b></div></Link>; })}</div>
    </section>

    <section id="how"><Head tag="How it works" a="Order in" b="5 easy steps" text="From cart to your inventory, simple and clear." />
      <ol className="lp-steps">{STEPS.map(([Icon, t, d], i) => <li className="lp-r" key={t} style={{ transitionDelay: `${i * 0.1}s` }}><i><Icon size={28} /><b>{i + 1}</b></i><h3>{t}</h3><p>{d}</p></li>)}</ol>
    </section>

    <section id="about" className="lp-tint"><div className="lp-about">
      <div className="lp-show lp-r"><Gamepad2 size={72} /><h3>Game items, delivered</h3><span><BadgeCheck size={20} />Every payment is checked before sending</span></div>
      <div className="lp-r"><div className="lp-head left"><span>About us</span><h2>We are <em>QuickSellZone.</em></h2></div>
        <p>QuickSellZone is a Roblox digital marketplace built around speed and clarity. Our team posts the listings, checks each payment and sends the items.</p>
        <p>Whether you want Robux, a new pet or a rare limited, you see the price, stock and sending time before you order.</p>
        <ul>{['Items sorted by game', 'Order status you can follow', 'GCash, Maya, bank, PayPal and Wise', 'Reviews from completed orders only'].map(t => <li key={t}><Check size={14} />{t}</li>)}</ul>
        <div className="lp-mv"><div><Target /><h4>Our mission</h4><p>Make buying game items clear, quick and safe.</p></div><div><Eye /><h4>Our vision</h4><p>To be a marketplace players trust and return to.</p></div></div>
      </div></div>
    </section>

    <section id="features"><Head tag="Features" a="Why players choose" b="QuickSellZone" /><div className="lp-why">{WHY.map(([Icon, t, d]) => <div className="lp-r" key={t}><i><Icon size={24} /></i><h3>{t}</h3><p>{d}</p></div>)}</div></section>

    {reviews.length > 0 && <section className="lp-tint"><Head tag="Reviews" a="What buyers" b="say" /><div className="lp-why">{reviews.slice(0, 6).map(r => <div className="lp-r" key={r.id}><b className="stars">{'★'.repeat(r.rating)}</b><p>{r.comment || 'No comment'}</p><p>{r.name}</p></div>)}</div></section>}

    <section id="faq" className="lp-tint"><Head tag="FAQ" a="Frequently asked" b="questions" /><div className="lp-faq">{FAQ.map(([q, a]) => <details className="lp-r" key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section>

    <section className="cta lp-r"><h2>Ready to level up?</h2><p>Pick your game and grab your next item today.</p><Link href="/store" className="btn white">Visit the store</Link></section>
  </div>);
}
