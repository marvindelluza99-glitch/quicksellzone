'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Swal } from '../lib/ui';

export default function Nav() {
  const path = usePathname();
  const router = useRouter();
  const [user, setUser] = useState({});
  const [open, setOpen] = useState(false);
  useEffect(() => { document.documentElement.dataset.theme = localStorage.getItem('theme') || 'dark'; }, []);
  useEffect(() => {
    const read = () => setUser({ token: localStorage.getItem('token'), role: localStorage.getItem('role') });
    read(); setOpen(false);
    window.addEventListener('auth', read);
    return () => window.removeEventListener('auth', read);
  }, [path]);
  function theme() {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    localStorage.setItem('theme', next);
  }
  async function logout() {
    const r = await Swal.fire({ title: 'Mag-log out?', icon: 'question', showCancelButton: true, confirmButtonText: 'Log out' });
    if (!r.isConfirmed) return;
    localStorage.removeItem('token'); localStorage.removeItem('role');
    setUser({}); router.push('/');
  }
  return (
    <nav>
      <Link href="/" className="brand"><img src="/logo.png" alt="" onError={e => e.target.style.display = 'none'} />QuickSellZone</Link>
      <button className="chip burger" onClick={() => setOpen(!open)}>Menu</button>
      <div className={open ? 'menu open' : 'menu'}>
        <Link href="/">Home</Link><Link href="/store">Store</Link><Link href="/#how">How it works</Link><Link href="/#about">About us</Link>
        <button className="chip" onClick={theme} aria-label="Switch light or dark mode">☀ / ☾</button>
        {user.role === 'admin' && <Link href="/admin">Admin</Link>}
        {user.token
          ? <><Link href="/account">My orders</Link><button className="chip" onClick={logout}>Log out</button></>
          : <Link href="/account" className="btn">Log in</Link>}
      </div>
    </nav>
  );
}
