'use client';
import { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import { FaFacebookMessenger } from 'react-icons/fa6';
import { useLive, when } from '../../lib/live';

export default function Notifications({ go }) {
  const [list] = useLive('notifications', 5000);
  const [read, setRead] = useState([]);
  const [open, setOpen] = useState(false);
  useEffect(() => { try { setRead(JSON.parse(localStorage.getItem('read') || '[]')); } catch {} }, []);
  const id = n => `${n.key}|${n.at}`;
  const mark = items => setRead(old => { const next = [...new Set([...old, ...items.map(id)])].slice(-500); localStorage.setItem('read', JSON.stringify(next)); return next; });
  const unread = (list || []).filter(n => !read.includes(id(n)));
  const chats = unread.filter(n => n.view === 'chat').reduce((t, n) => t + n.n, 0);
  const show = n => { mark([n]); setOpen(false); go(n.view, n.view === 'chat' ? Number(n.key.slice(1)) : null); };
  return (<div className="notif">
    <button className="ib" aria-label="Messages" onClick={() => go('chat')}><FaFacebookMessenger size={22} />{chats > 0 && <sup>{chats}</sup>}</button>
    <div className="pop"><button className="ib" aria-label="Notifications" onClick={() => setOpen(!open)}><Bell size={22} fill="currentColor" />{unread.length > 0 && <sup>{unread.length}</sup>}</button>
      {open && <><div className="veil" onClick={() => setOpen(false)} /><div className="drop">
        <header>Notifications<small>{unread.length} unread</small></header>
        <div className="drop-list">{!list?.length && <p>No notifications.</p>}
          {list?.map(n => <button key={id(n)} className={read.includes(id(n)) ? 'read' : 'new'} onClick={() => show(n)}><span>{n.text}<small>{when(n.at)}</small></span></button>)}</div>
        {unread.length > 0 && <button className="more" onClick={() => mark(unread)}>Mark all as read</button>}
      </div></>}
    </div>
  </div>);
}
