'use client';
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';

export default function Account() {
  const [orders, setOrders] = useState(null);
  const load = () => api('orders').then(setOrders).catch(() => setOrders(null));
  useEffect(() => { if (localStorage.getItem('token')) load(); }, []);
  const run = async fn => { try { await fn(); } catch (e) { alert(e.message); } };

  function auth(e) {
    e.preventDefault();
    const mode = e.nativeEvent.submitter.value;
    const body = Object.fromEntries(new FormData(e.target));
    run(async () => { localStorage.setItem('token', (await api(mode, body)).token); await load(); });
  }
  function review(e, id) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target));
    run(async () => { await api(`orders/${id}/review`, body); await load(); });
  }

  if (!orders) return (
    <form className="row" onSubmit={auth}>
      <input name="name" placeholder="Name (register only)" />
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Password (8+)" required />
      <button value="login">Log in</button><button value="register">Register</button>
    </form>);

  return (<>
    <button onClick={() => { localStorage.removeItem('token'); setOrders(null); }}>Log out</button>
    <h2>Orders</h2>
    {orders.map(o => (
      <div className="card row" key={o.id}>
        <b>#{o.id} {o.product.name}</b> ₱{o.price}, {o.status}, {o.delivery_time}
        {o.status === 'delivered' && <button onClick={() => run(async () => { await api(`orders/${o.id}/status`, { status: 'completed' }); await load(); })}>Confirm received</button>}
        {o.status === 'completed' && !o.review && (
          <form className="row" onSubmit={e => review(e, o.id)}>
            <select name="rating">{[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} ★</option>)}</select>
            <input name="comment" placeholder="Legit ba? Mag-comment" />
            <button>Post review</button>
          </form>)}
      </div>))}
  </>);
}
