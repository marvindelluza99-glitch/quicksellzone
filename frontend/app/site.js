'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Mail, MapPin, Clock, ArrowUp, ArrowRight, ShieldCheck, Zap, ListChecks, Headset, UserRound, ShoppingBag, Tag, Wallet, Send, RotateCcw, Star, Ban, Lock, Info, X } from 'lucide-react';
import './site.css';

const EMAIL = 'quicksellzonesupport@gmail.com';
const ADDRESS = '123 Sample Street, Manila, Philippines'; // replace with your real address
const LINKS = [['/', 'Home'], ['/store', 'Store'], ['/#how', 'How it works'], ['/#about', 'About us'], ['/#features', 'Features'], ['/#faq', 'FAQ'], ['/dashboard', 'My orders']];
const GAMES = ['Robux (Game Pass)', 'Limiteds', 'Blox Fruits', 'Adopt Me', 'Grow a Garden'];
const PAY = ['GCash', 'Maya', 'Bank transfer', 'PayPal', 'Wise'];
const PERKS = [[Zap, 'Clear sending times', 'Shown on every item'], [ShieldCheck, 'No password needed', 'Only your Roblox username'], [ListChecks, 'Order tracking', 'Follow every status'], [Headset, 'Email support', 'Send us your questions']];
const TERMS = [
  [UserRound, 'Your account', ['Use your own name and a working email address.', 'Keep your password private. You are responsible for orders made from your account.', 'If you are under 18, ask a parent or guardian before you buy.']],
  [ShoppingBag, 'Orders', ['Check the item, quantity, price and Roblox username before placing an order.', 'An order starts as waiting for payment until we verify it.', 'A wrong username can send the item to someone else, so type it carefully.']],
  [Tag, 'Prices and stock', ['Prices are shown in Philippine pesos.', 'Stock can run out while you are ordering. If it does, we will not be able to complete that order.', 'Prices may change, but not for an order you have already paid.']],
  [Wallet, 'Payments', ['We accept GCash, Maya, bank transfer, PayPal and Wise.', 'Send the exact total and enter the reference number from your receipt.', 'Keep your receipt until you receive your item.', 'Fake or reused reference numbers will cancel the order.']],
  [Send, 'Sending items', ['Each item shows an estimated sending time. It is an estimate, not a guarantee.', 'Sending starts after your payment is verified.', 'Confirm receipt only after the item is really in your account.']],
  [RotateCcw, 'Cancellations and refunds', ['You may ask to cancel before your payment is verified.', 'If we cannot complete a paid order, we return the amount you paid.', 'Email us with your order number if something is wrong.']],
  [Star, 'Reviews', ['Only completed orders can be reviewed, once per order.', 'Be honest and respectful. We may remove abusive content.']],
  [Ban, 'Not allowed', ['Scams, chargeback abuse or false payment claims.', 'Trying to access other accounts or disrupt the website.', 'Accounts that break these rules may be blocked.']],
  [Lock, 'Privacy', ['We keep your account and order details to process and support your orders.', 'We never ask for your Roblox password.', 'Email us to ask about or remove your information.']],
  [Info, 'Other terms', ['QuickSellZone is not affiliated with or endorsed by Roblox Corporation.', 'You must also follow the Roblox Terms of Use.', 'We may update these terms. The latest version is on this website.']],
];

export default function Site() {
  const path = usePathname();
  const [terms, setTerms] = useState(false);
  const [tab, setTab] = useState(0);
  const [read, setRead] = useState(false);
  const [scroll, setScroll] = useState(0);
  const open = n => { setTab(n); setTerms(true); };

  useEffect(() => {
    if (localStorage.getItem('terms2') || path.startsWith('/dashboard')) return;
    const t = setTimeout(() => setTerms(true), 2800);
    return () => clearTimeout(t);
  }, [path]);
  useEffect(() => {
    const on = () => {
      setScroll(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight));
      const id = path === '/' && ['how', 'about', 'features', 'faq'].find(i => { const r = document.getElementById(i)?.getBoundingClientRect(); return r && r.top < 160 && r.bottom > 160; });
      const now = id ? `/#${id}` : path;
      document.querySelectorAll('body > nav a').forEach(a => a.getAttribute('href') === now ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    };
    const t = setTimeout(on, 100);
    addEventListener('scroll', on, { passive: true });
    return () => { clearTimeout(t); removeEventListener('scroll', on); };
  }, [path]);

  if (path.startsWith('/dashboard')) return null;
  const accept = () => { localStorage.setItem('terms2', '1'); setTerms(false); };
  const [Icon, title, points] = TERMS[tab];
  return (<>
    <div className="qbar" style={{ transform: `scaleX(${scroll})` }} />
    {scroll > 0.15 && <button className="qtop" aria-label="Back to top" onClick={() => scrollTo({ top: 0, behavior: 'smooth' })}><ArrowUp size={20} /></button>}
    <footer className="qfoot">
      <div className="qperks">{PERKS.map(([I, t, d]) => <div key={t}><i><I size={22} /></i><span><b>{t}</b>{d}</span></div>)}</div>
      <div className="qcols">
        <div className="qabout"><h3><img src="/logo-white.png" alt="" />QuickSellZone</h3><p>A Roblox marketplace for Robux, items and limiteds. Our team posts the listings, checks each payment and sends the items.</p><Link href="/store" className="qcta">Start shopping <ArrowRight size={16} /></Link></div>
        <div><h4>Quick links</h4>{LINKS.map(([h, l]) => <Link key={h} href={h}>{l}</Link>)}</div>
        <div><h4>Shop by game</h4>{GAMES.map(g => <Link key={g} href="/store">{g}</Link>)}</div>
        <div><h4>Help and legal</h4>{[['Terms and conditions', 0], ['How to pay', 3], ['Refund policy', 5], ['Privacy policy', 8]].map(([l, n]) => <button key={l} onClick={() => open(n)}>{l}</button>)}</div>
        <div><h4>Contact us</h4><a href={`mailto:${EMAIL}`}><Mail size={16} />{EMAIL}</a><span><MapPin size={16} />{ADDRESS}</span><span><Clock size={16} />Include your order number so we can help faster</span>
          <h4>We accept</h4><p className="qpay">{PAY.map(p => <em key={p}>{p}</em>)}</p></div>
      </div>
      <div className="qsafe"><ShieldCheck size={18} />Stay safe: never share your Roblox password or one-time codes with anyone, including us.</div>
      <p className="qlegal">© 2026 QuickSellZone. All rights reserved. Not affiliated with or endorsed by Roblox Corporation.</p>
    </footer>
    {terms && <div className="qover"><div className="qterms" role="dialog" aria-modal="true" aria-label="Terms and conditions">
      <header><img src="/logo-white.png" alt="" /><div><h2>Terms and conditions</h2><p>Please read before you shop.</p></div><button aria-label="Close" onClick={() => setTerms(false)}><X size={18} /></button></header>
      <div className="qbody">
        <ul>{TERMS.map(([I, t], n) => <li key={t}><button className={n === tab ? 'on' : ''} onClick={() => setTab(n)}><I size={16} />{t}</button></li>)}</ul>
        <article key={tab}><i><Icon size={28} /></i><small>Section {tab + 1} of {TERMS.length}</small><h3>{title}</h3>{points.map(p => <p key={p}><ShieldCheck size={16} />{p}</p>)}
          {tab < TERMS.length - 1 && <button className="qnext" onClick={() => setTab(tab + 1)}>Next section <ArrowRight size={16} /></button>}</article>
      </div>
      <div className="qagree"><label><input type="checkbox" checked={read} onChange={e => setRead(e.target.checked)} />I have read and agree to these terms.</label><button disabled={!read} onClick={accept}>I agree, start shopping</button></div>
    </div></div>}
  </>);
}
