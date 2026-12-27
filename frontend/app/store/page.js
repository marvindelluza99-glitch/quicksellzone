'use client';
import { useState } from 'react';
import { ShoppingBag, Plus, Minus, X, Smartphone, Wallet, Landmark, CreditCard, Globe, Lock } from 'lucide-react';
import GameArt from '../game-art';
import { api } from '../../lib/api';
import { toast, fail } from '../../lib/ui';
import { useLive } from '../../lib/live';
import './store.css';

// Put your real account details here. An empty one tells the buyer to ask you in Messages.
const PAY = { GCash: '', Maya: '', 'Bank transfer': '', PayPal: '', Wise: '' };
const LOOK = { GCash: [Smartphone, '#0066d6'], Maya: [Wallet, '#047857'], 'Bank transfer': [Landmark, '#92400e'], PayPal: [CreditCard, '#003087'], Wise: [Globe, '#3f6212'] };
const FILES = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api').replace(/\/api\/?$/, '') + '/storage/';
const peso = n => `₱${Number(n).toLocaleString()}`;

export default function Store() {
  const [shop, reload] = useLive('shop', 15000);
  const [cat, setCat] = useState(0);
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('new');
  const [cart, setCart] = useState({});
  const [pay, setPay] = useState(false);
  const [method, setMethod] = useState('GCash');
  const [busy, setBusy] = useState(false);
  if (!shop) return <p className="pad">Loading store…</p>;
  const { categories, products } = shop;
  const list = products.filter(p => (!cat || p.category_id === cat) && p.name.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => sort === 'low' ? a.price - b.price : sort === 'high' ? b.price - a.price : b.id - a.id);
  const lines = products.filter(p => cart[p.id]).map(p => ({ ...p, qty: cart[p.id] }));
  const total = lines.reduce((t, l) => t + l.price * l.qty, 0);
  const set = (p, n) => setCart(c => { const next = { ...c, [p.id]: Math.max(0, Math.min(n, p.stock, 10)) }; if (!next[p.id]) delete next[p.id]; return next; });
  const checkout = () => localStorage.getItem('token') ? setPay(true) : window.dispatchEvent(new Event('login'));
  async function submit(e) {
    e.preventDefault(); setBusy(true);
    try {
      await api('checkout', { ...Object.fromEntries(new FormData(e.target)), payment_method: method, items: lines.map(l => ({ id: l.id, qty: l.qty })) });
      toast('Order placed. We will verify your payment.'); setCart({}); setPay(false); reload();
    } catch (err) { fail(err); }
    setBusy(false);
  }
  const Qty = ({ p }) => <span className="qty"><button aria-label="Less" onClick={() => set(p, (cart[p.id] || 0) - 1)}><Minus size={14} /></button><b>{cart[p.id] || 0}</b><button aria-label="More" onClick={() => set(p, (cart[p.id] || 0) + 1)}><Plus size={14} /></button></span>;

  return (<div className="pos">
    <div className="store-head"><h1>The store</h1><p>Pick a game, add your items, then pay. {products.length} items in {categories.length} games.</p></div>
    <div className="pos-tools">
      {[{ id: 0, name: 'All games' }, ...categories].map(c => <button key={c.id} className={cat === c.id ? 'on' : ''} onClick={() => setCat(c.id)}>{c.name}</button>)}
      <input placeholder="Search items" value={q} onChange={e => setQ(e.target.value)} />
      <select aria-label="Sort" value={sort} onChange={e => setSort(e.target.value)}><option value="new">Newest</option><option value="low">Lowest price</option><option value="high">Highest price</option></select>
    </div>
    <div className={`pos-wrap${lines.length ? ' has' : ''}`}>
      <div className="items">{list.map((p, i) => <article className={`item${cart[p.id] ? ' picked' : ''}`} key={p.id} style={{ animationDelay: `${Math.min(i, 12) * 40}ms` }}>
        <div className="thumb">{p.image ? <img src={FILES + p.image} alt={p.name} /> : <GameArt game={p.category?.name} />}<span className={`tag${p.stock ? '' : ' out'}`}>{p.stock ? `${p.stock} in stock` : 'Sold out'}</span></div>
        <h3>{p.name}</h3><p>{p.category?.name}. {p.description}</p><p className="eta">Sent within {p.delivery_time}</p>
        <div className="foot"><strong>{peso(p.price)}</strong>{cart[p.id] ? <Qty p={p} /> : <button disabled={!p.stock} onClick={() => set(p, 1)}><Plus size={16} /> Add</button>}</div>
      </article>)}{!list.length && <p>No items found.</p>}</div>
      {lines.length > 0 && <aside className="cart"><h2><ShoppingBag size={18} /> Your order<span className="count">{lines.reduce((n, l) => n + l.qty, 0)}</span></h2>
        <div className="lines">{lines.map(l => <div key={l.id}><i><GameArt game={l.category?.name} size={18} /></i><span><b>{l.name}</b><small>{peso(l.price)} each</small></span><Qty p={l} /><b>{peso(l.price * l.qty)}</b></div>)}</div>
        <p><span>Total</span><strong>{peso(total)}</strong></p><button onClick={checkout}>Continue to payment</button><button className="ghost" onClick={() => setCart({})}>Clear cart</button></aside>}
    </div>
    {pay && lines.length > 0 && <div className="overlay" onClick={() => !busy && setPay(false)}><form className="modal paybox" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()} onSubmit={submit}>
      <div className="payhead"><img src="/logo-white.png" alt="" /><b>QuickSellZone<small>Checkout</small></b><button type="button" aria-label="Close" onClick={() => setPay(false)}><X size={16} /></button></div>
      <div className="receipt">{lines.map(l => <p key={l.id}><span>{l.name}<small>{l.qty} × {peso(l.price)}</small></span><b>{peso(l.price * l.qty)}</b></p>)}
        <p className="sum"><span>Total to pay<small>{lines.reduce((n, l) => n + l.qty, 0)} item(s)</small></span><strong>{peso(total)}</strong></p></div>
      <div className="methods" role="group" aria-label="Payment method">{Object.keys(PAY).map(m => { const [Icon, color] = LOOK[m]; return <button type="button" key={m} style={{ '--c': color }} className={method === m ? 'on' : ''} aria-pressed={method === m} onClick={() => setMethod(m)}><i><Icon size={20} /></i>{m}</button>; })}</div>
      <ol><li>Send exactly <b>{peso(total)}</b> by {method} to: <b>{PAY[method] || 'ask us in Messages for the account'}</b></li><li>Copy the reference number from your receipt.</li><li>Enter it below. We check the payment, send your item, then you confirm that you received it.</li></ol>
      <input name="roblox_username" placeholder="Your Roblox username" maxLength={40} required /><input name="reference_no" placeholder="Reference number" maxLength={60} required />
      <button disabled={busy}><Lock size={16} />{busy ? 'Placing order…' : `Place order, ${peso(total)}`}</button></form></div>}
  </div>);
}
