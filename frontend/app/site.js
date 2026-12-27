'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Mail, MapPin, Clock, ScrollText } from 'lucide-react';
import './site.css';

const EMAIL = 'quicksellzonesupport@gmail.com';
const ADDRESS = '123 Sample Street, Manila, Philippines'; // replace with your real address
const LINKS = [['/', 'Home'], ['/store', 'Store'], ['/#how', 'How it works'], ['/#about', 'About us'], ['/#features', 'Features'], ['/#faq', 'FAQ']];
const TERMS = [
  ['Orders', 'Check the item, price and Roblox username before you order. We send items after we verify your payment.'],
  ['Payments', 'Send the exact amount and keep your receipt. Wrong or fake reference numbers cancel the order.'],
  ['Refunds', 'If we cannot complete an order, we return the money you paid. Confirm receipt only after you get the item.'],
  ['Privacy', 'We keep your account and order details to process orders. We never ask for your Roblox password.'],
  ['Affiliation', 'QuickSellZone is not affiliated with or endorsed by Roblox Corporation.'],
];

export default function Site() {
  const path = usePathname();
  const [terms, setTerms] = useState(false);

  useEffect(() => { // show the terms once, after the intro animation
    if (localStorage.getItem('terms') || path.startsWith('/dashboard')) return;
    const t = setTimeout(() => setTerms(true), 2800);
    return () => clearTimeout(t);
  }, [path]);

  useEffect(() => { // underline the menu link of the page or section in view
    const mark = () => {
      const id = path === '/' && ['how', 'features', 'about', 'faq'].map(i => document.getElementById(i))
        .filter(el => el && el.getBoundingClientRect().top < 160 && el.getBoundingClientRect().bottom > 160)[0]?.id;
      const now = id ? `/#${id}` : path;
      document.querySelectorAll('body > nav a').forEach(a => a.getAttribute('href') === now ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    };
    const t = setTimeout(mark, 100);
    addEventListener('scroll', mark, { passive: true });
    return () => { clearTimeout(t); removeEventListener('scroll', mark); };
  }, [path]);

  if (path.startsWith('/dashboard')) return null;
  const accept = () => { localStorage.setItem('terms', '1'); setTerms(false); };
  return (<>
    <footer className="qfoot">
      <div className="qcols">
        <div><h3><img src="/logo-white.png" alt="" />QuickSellZone</h3><p>Robux, items and limiteds, with prices and delivery times shown up front.</p></div>
        <div><h4>Quick links</h4>{LINKS.map(([h, l]) => <Link key={h} href={h}>{l}</Link>)}</div>
        <div><h4>Contact us</h4><a href={`mailto:${EMAIL}`}><Mail size={16} />{EMAIL}</a><span><MapPin size={16} />{ADDRESS}</span><span><Clock size={16} />We reply as soon as we can</span></div>
        <div><h4>Legal</h4><button onClick={() => setTerms(true)}><ScrollText size={16} />Terms and conditions</button></div>
      </div>
      <p className="qlegal">© 2026 QuickSellZone. Not affiliated with or endorsed by Roblox Corporation.</p>
    </footer>
    {terms && <div className="qover"><div className="qterms" role="dialog" aria-modal="true" aria-label="Terms and conditions">
      <header><img src="/logo-white.png" alt="" /><h2>Terms and conditions</h2></header>
      <div>{TERMS.map(([t, d]) => <section key={t}><h4>{t}</h4><p>{d}</p></section>)}</div>
      <button onClick={accept}>I agree</button>
    </div></div>}
  </>);
}
