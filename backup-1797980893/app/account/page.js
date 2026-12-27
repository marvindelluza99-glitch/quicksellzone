'use client';
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { toast, fail } from '../../lib/ui';

export default function Account() {
  const [orders, setOrders] = useState(null);
  const [mode, setMode] = useState('login');
  const load = () => api('orders').then(setOrders).catch(() => setOrders(null));
  useEffect(() => {
    const sync = () => localStorage.getItem('token') ? load() : setOrders(null);
    sync();
  }, []);
  const run = async fn => { try { await fn(); } catch (e) { fail(e); } };
  function auth(e) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target));
    run(async () => {
      const u = await api(mode, body);
      localStorage.setItem('token', u.token); localStorage.setItem('role', u.role);
      window.dispatchEvent(new Event('auth')); toast('Welcome!'); await load();
    });
  }
  function review(e, id) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target));
    run(async () => { await api(`orders/${id}/review`, body); toast('Review posted'); await load(); });
  }
  if (!orders) return (
    <form className="card auth" onSubmit={auth}>
      <h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
      {mode === 'register' && <input name="name" placeholder="Name" required />}
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Password (8+ characters)" required />
      <button>{mode === 'login' ? 'Log in' : 'Register'}</button>
      <button type="button" className="chip" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
        {mode === 'login' ? 'Wala pang account? Register' : 'May account na? Log in'}</button>
    </form>);
  return (<>
    <h2>My orders</h2>
    {!orders.length && <p className="muted">Wala ka pang order. Pumunta sa Store.</p>}
    {orders.map(o => (
      <div className="card row" key={o.id}>
        <b>#{o.id} {o.product.name}</b> ₱{o.price}, {o.status}, {o.delivery_time}
        {o.status === 'delivered' && <button onClick={() => run(async () => { await api(`orders/${o.id}/status`, { status: 'completed' }); toast('Confirmed'); await load(); })}>Confirm received</button>}
        {o.status === 'completed' && !o.review && (
          <form className="row" onSubmit={e => review(e, o.id)}>
            <select name="rating">{[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} ★</option>)}</select>
            <input name="comment" placeholder="Comment" /><button>Post review</button>
          </form>)}
      </div>))}
  </>);
}
