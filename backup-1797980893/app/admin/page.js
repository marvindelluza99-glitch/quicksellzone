'use client';
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { toast, fail } from '../../lib/ui';
const TIMES = ['20 minutes', '1 hour', '5 hours', '12 hours', '1 day', '3 days'];
const NEXT = { pending_payment: ['paid', 'cancelled'], paid: ['delivering', 'refunded'], delivering: ['delivered', 'refunded'], delivered: ['completed', 'refunded'] };

export default function Admin() {
  const [cats, setCats] = useState([]);
  const [orders, setOrders] = useState([]);
  const load = async () => { setCats((await api('shop')).categories); setOrders(await api('orders')); };
  useEffect(() => {
    load().catch(() => {});
    const timer = setInterval(() => load().catch(() => {}), 15000);
    return () => clearInterval(timer);
  }, []);

  async function send(path, body, form) {
    try { await api(path, body); form?.reset(); await load(); toast('Saved'); }
    catch (e) { fail(e); }
  }
  const submit = path => e => { e.preventDefault(); send(path, new FormData(e.target), e.target); };

  return (<>
    <h2>Add game category</h2>
    <form className="row" onSubmit={submit('categories')}>
      <input name="name" placeholder="Game name" required /><button>Add category</button>
    </form>
    <h2>Post an item</h2>
    <form className="row" onSubmit={submit('products')}>
      <select name="category_id" required>{cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      <input name="name" placeholder="Item name" required />
      <input name="description" placeholder="Description" />
      <input name="price" type="number" step="0.01" placeholder="Price ₱" required />
      <input name="stock" type="number" placeholder="Stock" required />
      <select name="delivery_time">{TIMES.map(t => <option key={t}>{t}</option>)}</select>
      <input name="image" type="file" accept="image/*" required />
      <button>Post item</button>
    </form>
    <h2>Orders received</h2>
    {orders.map(o => (
      <div className="card row" key={o.id}>
        <b>#{o.id} {o.product.name}</b> {o.user.email}, Roblox: {o.roblox_username}, ₱{o.price}, {o.status}
        {(NEXT[o.status] || []).map(s => <button key={s} onClick={() => send(`orders/${o.id}/status`, { status: s })}>Mark {s}</button>)}
      </div>))}
  </>);
}
