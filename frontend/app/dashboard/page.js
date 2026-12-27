'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { LayoutDashboard, Megaphone, Package, ShoppingBag, Users, PanelLeft, SunMoon, LogOut, ExternalLink, MessageCircle, History, Archive as Box } from 'lucide-react';
import { api } from '../../lib/api';
import Customer from './customer';
import Products from './products';
import Owner from './owner';
import PromoManager from './promos';
import Orders from './orders';
import ArchivePage from './archive';
import Overview from './overview';
import Bell from './bell';
import Broadcast from './broadcast';
import { Notifs, Chat, Audit, Profile } from './extras';
import './dashboard.css';

const MENU = [
  ['overview', 'Overview', LayoutDashboard],
  ['ads', 'Ads and sales', Megaphone],
  ['products', 'Products', Package],
  ['orders', 'Orders', ShoppingBag],
  ['accounts', 'Accounts', Users],
  ['chat', 'Messages', MessageCircle],
  ['audit', 'Audit trail', History],
  ['archive', 'Archive', Box],
];

function Shell({ me }) {
  const [view, setView] = useState('overview');
  const [mini, setMini] = useState(false);
  const [open, setOpen] = useState(false);
  const menu = MENU;
  const [pick, setPick] = useState(null);

  useEffect(() => {
    document.body.classList.add('in-dash'); // hides the public nav and footer
    setMini(localStorage.getItem('mini') === '1');
    return () => document.body.classList.remove('in-dash');
  }, []);

  function toggle() {
    if (matchMedia('(max-width:800px)').matches) return setOpen(!open);
    setMini(!mini); localStorage.setItem('mini', mini ? '0' : '1');
  }
  function logout() { localStorage.removeItem('token'); window.location.href = '/'; }

  return (
    <div className={`shell${mini ? ' mini' : ''}${open ? ' open' : ''}`}>
      <aside className="side">
        <div className="side-brand"><img src="/logo-white.png" alt="" /><span>QuickSellZone</span></div>
        <div className="side-user"><i>{me.name[0].toUpperCase()}</i><span><b>{me.name}</b>{me.role === 'owner' ? 'Superadmin' : 'Admin'}</span></div>
        {menu.map(([id, label, Icon]) =>
          <button key={id} className={view === id ? 'on' : ''} title={label} aria-label={label} onClick={() => { setView(id); setOpen(false); }}>
            <Icon size={20} /><span>{label}</span>
          </button>)}
        <button className="out" title="Log out" aria-label="Log out" onClick={logout}><LogOut size={20} /><span>Log out</span></button>
      </aside>
      {open && <div className="shade" onClick={() => setOpen(false)} />}
      <div className="body">
        <header className="top">
          <button onClick={toggle} aria-label="Show or hide sidebar"><PanelLeft size={20} /></button>
          <b>{menu.find(m => m[0] === view)?.[1]}</b>
          <Bell go={(v, id) => { setView(v); if (id) setPick(id); }} />
          <Link href="/" title="View site" aria-label="View site"><ExternalLink size={20} /></Link>
          {/* reuses the theme switch of the hidden public nav so both stay in sync */}
          <button onClick={() => document.querySelector('body > nav .icon')?.click()} aria-label="Light or dark mode"><SunMoon size={20} /></button>
          <Profile me={me} logout={logout} />
        </header>
        <div className="content">
          {view === 'overview' && <Overview go={setView} />}
          {view === 'ads' && <PromoManager />}
          {view === 'products' && <Products />}
          {view === 'orders' && <Orders />}
          {view === 'archive' && <ArchivePage />}
          {view === 'accounts' && <Owner me={me} />}
          {view === 'chat' && <><Broadcast /><Chat me={me} pick={pick} setPick={setPick} /></>}
          {view === 'audit' && <Audit />}
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [me, setMe] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api('me').then(setMe).catch(e => { setError(e.message); window.dispatchEvent(new Event('login')); }); }, []);
  if (!me) return <p className="pad">{error ? 'Please log in to see your dashboard.' : 'Loading…'}</p>;
  if (me.role === 'customer') return <div className="pad"><h1>My dashboard</h1><p className="muted">Hello, {me.name}.</p>
    <Notifs go={() => document.getElementById('chat')?.scrollIntoView()} />
    {me.status !== 'approved' && <p className="badge">{me.status === 'rejected' ? 'Your account was not approved. Message us below.' : 'Your account is waiting for approval. You can order once approved.'}</p>}
    <Customer /><div id="chat"><h2>Messages</h2><Chat me={me} /></div></div>;
  return <Shell me={me} />;
}
