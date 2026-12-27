'use client';
import { useRouter } from 'next/navigation';
import { ShoppingCart, Clock } from 'lucide-react';
import { api } from './api';
import { Swal, fail } from './ui';

export default function ProductCard({ p, money = v => `₱${Number(v).toLocaleString()}`, onBought }) {
  const router = useRouter();
  async function buy() {
    if (!localStorage.getItem('token')) return window.dispatchEvent(new Event('login'));
    const { value } = await Swal.fire({ title: p.name, text: `${money(p.price)}, delivery ${p.delivery_time}`, input: 'text', inputPlaceholder: 'Roblox username', showCancelButton: true, confirmButtonText: 'Place order', inputValidator: v => !v.trim() && 'Enter your Roblox username' });
    if (!value) return;
    try {
      await api('orders', { product_id: p.id, roblox_username: value.trim() });
      onBought?.();
      const r = await Swal.fire({ title: 'Order placed', text: 'Track it in your dashboard.', icon: 'success', showCancelButton: true, confirmButtonText: 'View my orders', cancelButtonText: 'Keep shopping' });
      if (r.isConfirmed) router.push('/dashboard');
    } catch (e) { fail(e); }
  }
  return (
    <article className="item">
      <div className="thumb">{p.image_url ? <img src={p.image_url} alt={p.name} /> : <div className="ph">{p.name}</div>}
        <span className={p.stock ? 'tag' : 'tag out'}>{p.stock ? `${p.stock} in stock` : 'Sold out'}</span></div>
      <h3>{p.name}</h3>
      <p className="muted">{p.description}</p>
      <p className="eta"><Clock size={15} />{p.delivery_time}</p>
      <div className="foot"><strong>{money(p.price)}</strong><button disabled={!p.stock} onClick={buy}><ShoppingCart size={17} />Buy now</button></div>
    </article>);
}
