'use client';
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { toast, fail, ask } from '../../lib/ui';
const TIMES = ['20 minutes', '1 hour', '5 hours', '12 hours', '1 day', '3 days'];
const NEXT = { pending_payment: ['paid', 'cancelled'], paid: ['delivering', 'refunded'], delivering: ['delivered', 'refunded'], delivered: ['completed', 'refunded'] };

export default function Staff({ view }) {
  const [cats, setCats] = useState([]);
  const [orders, setOrders] = useState([]);
  const load = async () => { setCats((await api('shop')).categories); setOrders(await api('orders')); };
  useEffect(() => {
    load().catch(() => {});
    const t = setInterval(() => load().catch(() => {}), 5000);
    return () => clearInterval(t);
  }, []);
  async function send(path, body, msg, form) {
    try { await api(path, body); form?.reset(); await load(); toast(msg); } catch (e) { fail(e); }
  }
  const submit = (path, msg) => e => { e.preventDefault(); send(path, new FormData(e.target), msg, e.target); };
  const mark = async (o, s) => { if (await ask(`Mark order #${o.id} as ${s}?`)) send(`orders/${o.id}/status`, { status: s }, 'Order updated'); };

  if (view === 'products') return (<div className="forms">
    <form className="panel promo-form" onSubmit={submit('categories', 'Category added')}>
      <h3 className="wide">Add game category</h3>
      <label className="wide">Game name<input name="name" required /></label>
      <button className="wide">Add category</button>
    </form>
    <form className="panel promo-form" onSubmit={submit('products', 'Item posted')}>
      <h3 className="wide">Post an item</h3>
      <label>Game<select name="category_id" required>{cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      <label>Item name<input name="name" required /></label>
      <label className="wide">Description<input name="description" /></label>
      <label>Price (₱)<input name="price" type="number" step="0.01" min="1" required /></label>
      <label>Stock<input name="stock" type="number" min="0" required /></label>
      <label className="wide">Delivery time<select name="delivery_time">{TIMES.map(t => <option key={t}>{t}</option>)}</select></label>
      <label className="wide">Item image<input name="image" type="file" accept="image/*" required /></label>
      <button className="wide">Post item</button>
    </form>
  </div>);
  return (<div className="panel"><h3>Orders received</h3>
    {!orders.length ? <p className="muted">No orders yet.</p> : <div className="scroll"><table>
      <thead><tr><th>Order</th><th>Item</th><th>Customer</th><th>Roblox</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody>{orders.map(o => <tr key={o.id}><td>#{o.id}</td><td>{o.product.name}</td><td>{o.user.email}</td><td>{o.roblox_username}</td><td>₱{o.price}</td><td><span className="badge">{o.status.replace('_', ' ')}</span></td>
        <td>{(NEXT[o.status] || []).map(s => <button key={s} onClick={() => mark(o, s)}>Mark {s}</button>)}</td></tr>)}</tbody></table></div>}
  </div>);
}
