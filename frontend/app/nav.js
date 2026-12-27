'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Sun, Moon } from 'lucide-react';
import Login from './login';

export default function Nav() {
  const path = usePathname();
  const router = useRouter();
  const [token, setToken] = useState(null);
  const [theme, setTheme] = useState('light');
  const [open, setOpen] = useState(false);
  const [modal, setModal] = useState(false);
  useEffect(() => {
    const t = localStorage.getItem('theme') || 'light';
    setTheme(t); document.documentElement.dataset.theme = t;
    const show = () => setModal(true);
    window.addEventListener('login', show);
    return () => window.removeEventListener('login', show);
  }, []);
  useEffect(() => { setToken(localStorage.getItem('token')); setOpen(false); }, [path]);
  function flip() {
    const t = theme === 'light' ? 'dark' : 'light';
    setTheme(t); document.documentElement.dataset.theme = t; localStorage.setItem('theme', t);
  }
  return (<>
    <nav>
      <Link href="/" className="brand"><img className="on-light" src="/logo.png" alt="" /><img className="on-dark" src="/logo-white.png" alt="" />QuickSell<em>Zone</em></Link>
      <button className="ghost burger" onClick={() => setOpen(!open)}>Menu</button>
      <div className={open ? 'menu open' : 'menu'}>
        <Link href="/">Home</Link><Link href="/#how">How it works</Link><Link href="/#about">About us</Link><Link href="/#features">Features</Link><Link href="/#faq">FAQ</Link>
        <button className="ghost icon" onClick={flip} aria-label={theme === 'light' ? 'Light mode' : 'Dark mode'}>{theme === 'light' ? <Sun size={20} /> : <Moon size={20} />}</button>
        {token
          ? <><Link href="/dashboard">Dashboard</Link><button className="ghost" onClick={() => { localStorage.removeItem('token'); setToken(null); router.push('/'); }}>Log out</button></>
          : <button className="ghost" onClick={() => setModal(true)}>Log in</button>}
        <Link href="/store" className="btn">Shop now</Link>
      </div>
    </nav>
    {modal && <Login close={() => setModal(false)} done={() => { setModal(false); setToken(localStorage.getItem('token')); router.push('/dashboard'); }} />}
  </>);
}
