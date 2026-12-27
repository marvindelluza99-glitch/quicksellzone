'use client';
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { toast, fail } from '../../lib/ui';

export default function Customer() {
  const [orders, setOrders] = useState([]);
  const load = () => api('orders').then(setOrders).catch(fail);
  useEffect(() => { load(); }, []);
  const send = async (path, body, msg) => { try { await api(path, body); toast(msg); load(); } catch (e) { fail(e); } };
  return (<>
    <div className="grid">{[['Total orders', orders.length], ['Completed', orders.filter(o => o.status === 'completed').length]].map(([t, n]) => <div className="card" key={t}>{t}<h2>{n}</h2></div>)}</div>
    <h2>My orders</h2>
    {!orders.length && <p className="muted">No orders yet. Visit the store to get started.</p>}
    {orders.map(o => (
      <div className="card row" key={o.id}>
        <b>#{o.id} {o.product.name}</b> ₱{o.price}, {o.status}, {o.delivery_time}
        {o.status === 'delivered' && <button onClick={() => send(`orders/${o.id}/status`, { status: 'completed' }, 'Confirmed')}>Confirm received</button>}
        {o.status === 'completed' && !o.review && (
          <form className="row" onSubmit={e => { e.preventDefault(); send(`orders/${o.id}/review`, Object.fromEntries(new FormData(e.target)), 'Review posted'); }}>
            <select name="rating">{[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} ★</option>)}</select>
            <input name="comment" placeholder="Your comment" /><button>Post review</button>
          </form>)}
      </div>))}
  </>);
}
