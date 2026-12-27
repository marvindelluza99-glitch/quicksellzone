'use client';
import { useEffect, useState } from 'react';
import { useLive } from '../lib/live';
import './promo.css';

// Edit these. Only announce a sale when the prices in your store are really lowered.
const AD = { title: 'New items just arrived', text: 'Robux, pets and limiteds, ready when you are.', button: 'Shop now', link: '/' };
const DELAY = 3000; // milliseconds: set this to the length of your intro
const FILES = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api').replace(/\/api\/?$/, '') + '/storage/';

export default function PromoPopup() {
  const [shop] = useLive('shop', 60000);
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (sessionStorage.getItem('ad-seen')) return;
    const t = setTimeout(() => setShow(true), DELAY);
    return () => clearTimeout(t);
  }, []);
  if (!show) return null;
  const close = () => { sessionStorage.setItem('ad-seen', '1'); setShow(false); };
  return (<div className="ad" onClick={close}><div className="ad-box" role="dialog" aria-modal="true" aria-label={AD.title} onClick={e => e.stopPropagation()}>
    <button className="ad-x" aria-label="Close" onClick={close}>✕</button>
    <h2>{AD.title}</h2><p>{AD.text}</p>
    <div className="ad-items">{(shop?.products || []).filter(p => p.stock > 0).slice(0, 3).map(p => <div key={p.id}>{p.image && <img src={FILES + p.image} alt="" onError={e => e.currentTarget.remove()} />}<b>{p.name}</b>₱{Number(p.price).toLocaleString()}</div>)}</div>
    <a href={AD.link} onClick={close}>{AD.button}</a>
  </div></div>);
}
