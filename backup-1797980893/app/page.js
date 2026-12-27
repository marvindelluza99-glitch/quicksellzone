'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '../lib/api';

const STEPS = [['Gumawa ng account', 'Mag-register gamit ang email at password.'], ['Pumili sa Store', 'Makikita ang presyo, stock at delivery time bago mag-order.'], ['Magbayad at maghintay', 'Iche-check ng owner ang bayad, saka ide-deliver.'], ['I-confirm at i-rate', 'Kumpirmahing natanggap mo, tapos mag-iwan ng review.']];

export default function Home() {
  const [data, setData] = useState(null);
  useEffect(() => { api('shop').then(setData).catch(() => {}); }, []);
  useEffect(() => {
    const io = new IntersectionObserver(list => list.forEach(e => e.isIntersecting && e.target.classList.add('in')), { threshold: 0.15 });
    document.querySelectorAll('.reveal').forEach(el => io.observe(el));
    return () => io.disconnect();
  }, [data]);
  return (<>
    <section className="hero">
      <img className="banner" src="/banner.png" alt="QuickSellZone: made to move at your speed" />
      <h1>Roblox essentials, without the long wait</h1>
      <p className="muted">Browse items, see the delivery time up front, and track your order.</p>
      <Link href="/store" className="btn">Visit the store</Link>
    </section>
    <section id="how" className="reveal"><h2>How it works</h2>
      <ol className="grid">{STEPS.map(([t, d]) => <li className="card" key={t}><h3>{t}</h3><p className="muted">{d}</p></li>)}</ol>
    </section>
    <section id="about" className="reveal"><h2>About us</h2>
      <p>Ang QuickSellZone ay isang marketplace para sa Roblox essentials. Ang owner mismo ang nagpo-post ng items at nag-aasikaso ng bawat order.</p>
    </section>
    <section className="reveal"><h2>Customer reviews</h2>
      <p className="muted">{data?.total ? `${data.average} / 5 mula sa ${data.total} review` : 'Wala pang reviews.'}</p>
      <div className="grid">{data?.reviews.slice(0, 6).map(r => <div className="card" key={r.id}>{'★'.repeat(r.rating)}<p>{r.comment}</p><span className="muted">{r.name}</span></div>)}</div>
    </section>
  </>);
}
