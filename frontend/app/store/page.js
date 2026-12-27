'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '../../lib/api';
import { Swal, fail } from '../../lib/ui';
const RATE = Number(process.env.NEXT_PUBLIC_PHP_PER_USD || 58);

export default function Shop() {
  const router = useRouter();
  const [data, setData] = useState(null);
  const [cat, setCat] = useState('');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('');
  const [usd, setUsd] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { api('shop').then(setData).catch(e => setError(e.message)); }, []);
  if (!data) return <p>{error || 'Loading…'}</p>;

  const money = p => usd ? `$${(p / RATE).toFixed(2)}` : `₱${Number(p).toLocaleString()}`;
  let list = data.products.filter(p => (!cat || p.category_id === cat) && p.name.toLowerCase().includes(q.toLowerCase()));
  if (sort) list = [...list].sort((a, b) => sort === 'low' ? a.price - b.price : b.price - a.price);
  const groups = data.categories.map(c => [c, list.filter(p => p.category_id === c.id)]).filter(g => g[1].length);

  async function buy(p) {
    const { value: roblox_username } = await Swal.fire({ title: p.name, text: `${money(p.price)}, delivery ${p.delivery_time}`, input: 'text', inputPlaceholder: 'Roblox username', showCancelButton: true, confirmButtonText: 'Place order' });
    if (!roblox_username) return;
    try { await api('orders', { product_id: p.id, roblox_username }); await Swal.fire('Order placed', 'Track it in your dashboard.', 'success'); router.push('/dashboard'); }
    catch (e) { localStorage.getItem('token') ? fail(e) : window.dispatchEvent(new Event('login')); }
  }

  const card = (p, game) => {
    const robux = game.startsWith('Robux') ? parseInt(p.name) : 0;
    return (
      <div className="card" key={p.id}>
        {p.image_url ? <img src={p.image_url} alt={p.name} /> : <div className="ph">{robux ? `R$ ${robux}` : p.name}</div>}
        <h3>{p.name}</h3>
        <p className="muted">{p.description}</p>
        {robux > 0 && <p className="muted">You receive: {robux} R$. Gamepass price: {Math.ceil(robux / 0.7)} R$.</p>}
        <h2>{money(p.price)}</h2>
        <p>Stock: {p.stock}. Delivery: {p.delivery_time}</p>
        <button disabled={!p.stock} onClick={() => buy(p)}>{p.stock ? 'Order now' : 'Sold out'}</button>
      </div>);
  };

  return (<>
    <div className="head"><h1>The <em>store</em></h1><p className="muted">Pick a category, check the delivery time, and order.</p></div>
    <div className="row">
      <input className="search" placeholder="Search items" value={q} onChange={e => setQ(e.target.value)} />
      <select value={sort} onChange={e => setSort(e.target.value)}>
        <option value="">Newest</option><option value="low">Lowest price</option><option value="high">Highest price</option>
      </select>
      <button onClick={() => setUsd(!usd)}>{usd ? 'Show ₱' : 'Show $'}</button>
    </div>
    <div className="row">
      {[{ id: '', name: 'All games' }, ...data.categories].map(c => (
        <button key={c.id} className={cat === c.id ? '' : 'chip'} onClick={() => setCat(c.id)}>{c.name}</button>))}
    </div>
    {!groups.length && <p className="muted">No items here yet.</p>}
    {groups.map(([c, items]) => (
      <section key={c.id}><h2>{c.name}</h2><div className="grid">{items.map(p => card(p, c.name))}</div></section>
    ))}
    <h2>Customer reviews: {data.total ? `${data.average} / 5 (${data.total})` : 'none yet'}</h2>
    <div className="grid">{data.reviews.map(r => (
      <div className="card" key={r.id}>{'★'.repeat(r.rating)}<p>{r.comment}</p><span className="muted">{r.name}</span></div>
    ))}</div>
  </>);
}
