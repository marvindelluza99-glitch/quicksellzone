'use client';
import { useState, useEffect, useRef } from 'react';
import { Bell, Send, MessageCircle, ChevronDown, LogOut } from 'lucide-react';
import { api } from '../../lib/api';
import { fail, ask } from '../../lib/ui';
import { useLive, when } from '../../lib/live';
import { ChatIcon, BellIcon } from './icons';
import DataTable from '../../lib/table';

const Face = ({ name }) => <i className="face">{name[0].toUpperCase()}</i>;
const Veil = ({ close }) => <div className="veil" onClick={close} />;

export function Notifs({ go }) {
  const [data] = useLive('notifications');
  const [convos] = useLive('conversations');
  const [open, setOpen] = useState('');
  const [all, setAll] = useState(false);
  const list = data || [], chats = convos || [];
  const total = list.reduce((t, x) => t + x.n, 0), unread = chats.reduce((t, c) => t + c.unread, 0);
  const toggle = name => { setOpen(open === name ? '' : name); setAll(false); };
  const pick = (view, id) => { setOpen(''); go(view, id); };
  return (<div className="notif">
    {open && <Veil close={() => setOpen('')} />}
    <div className="pop">
      <button className="ib" onClick={() => toggle('chat')} aria-label="Messages" title="Messages"><ChatIcon />{unread > 0 && <sup>{unread}</sup>}</button>
      {open === 'chat' && <div className="drop"><header>Messages</header>
        <div className="drop-list">{!chats.length && <p>No messages yet.</p>}
          {chats.slice(0, 5).map(c => <button key={c.id} className={c.unread ? 'new' : ''} onClick={() => pick('chat', c.id)}><Face name={c.name} /><span><b>{c.name}</b><small>{c.last}</small><small>{when(c.at)}</small></span>{c.unread > 0 && <em>{c.unread}</em>}</button>)}</div>
        <button className="more" onClick={() => pick('chat')}>View more in Messages</button>
      </div>}
    </div>
    <div className="pop">
      <button className="ib" onClick={() => toggle('bell')} aria-label="Notifications" title="Notifications"><BellIcon />{total > 0 && <sup>{total}</sup>}</button>
      {open === 'bell' && <div className="drop"><header>Notifications</header>
        <div className="drop-list">{!list.length && <p>No new notifications.</p>}
          {(all ? list : list.slice(0, 5)).map(x => <button key={x.key} className="new" onClick={() => pick(x.view, x.view === 'chat' ? Number(x.key.slice(1)) : null)}><span><b>{x.text}</b><small>{when(x.at)}</small></span></button>)}</div>
        {list.length > 5 && <button className="more" onClick={() => setAll(!all)}>{all ? 'Show less' : `View more (${list.length - 5})`}</button>}
      </div>}
    </div>
  </div>);
}

export function Profile({ me, logout }) {
  const [open, setOpen] = useState(false);
  const role = me.role === 'owner' ? 'Superadmin' : 'Admin';
  return (<div className="pop">
    {open && <Veil close={() => setOpen(false)} />}
    <button className="profile" onClick={() => setOpen(!open)} aria-expanded={open}><Face name={me.name} /><span>{me.name}<small>{role}</small></span><ChevronDown size={16} /></button>
    {open && <div className="drop small"><header>{me.name}<small>{role}</small></header>
      <button className="danger" onClick={async () => { setOpen(false); if (await ask('Log out of your account?', 'Log out')) logout(); }}><LogOut size={16} />Log out</button></div>}
  </div>);
}

function Thread({ me, customer, name }) {
  const [msgs, reload] = useLive(`chat?customer=${customer || ''}`, 3000);
  const box = useRef(null);
  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight; }, [msgs?.length]);
  async function send(e) {
    e.preventDefault(); const form = e.target;
    try { await api('chat', { body: form.body.value, ...(customer && { customer }) }); form.reset(); reload(); } catch (err) { fail(err); }
  }
  return (<div className="thread">
    <header><Face name={name} /><b>{name}</b></header>
    <div className="msgs" ref={box}>{msgs?.length === 0 && <p className="muted">No messages yet. Say hello.</p>}
      {msgs?.map(m => <div key={m.id} className={m.sender_id === me.id ? 'msg mine' : 'msg'}>{m.body}<small>{m.name}, {when(m.created_at)}</small></div>)}</div>
    <form onSubmit={send}><input name="body" placeholder="Type a message" maxLength={1000} autoComplete="off" required /><button aria-label="Send"><Send size={18} /></button></form>
  </div>);
}
export function Chat({ me, pick, setPick }) {
  if (me.role === 'customer') return <div className="messenger solo"><Thread me={me} name="QuickSellZone support" /></div>;
  return <StaffChat me={me} pick={pick} setPick={setPick} />;
}
function StaffChat({ me, pick, setPick }) {
  const [users] = useLive('accounts', 8000);
  const [convos] = useLive('conversations', 4000);
  const [q, setQ] = useState('');
  const last = Object.fromEntries((convos || []).map(c => [c.id, c]));
  const people = (users || []).filter(u => u.role === 'customer' && u.name.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (last[b.id]?.at || '').localeCompare(last[a.id]?.at || ''));
  const current = users?.find(u => u.id === pick);
  return (<div className="messenger">
    <div className="people"><input placeholder="Search customer" value={q} onChange={e => setQ(e.target.value)} />
      <div>{!people.length && <p>No customers yet.</p>}{people.map(u => <button key={u.id} className={u.id === pick ? 'on' : ''} onClick={() => setPick(u.id)}><Face name={u.name} /><span><b>{u.name}</b><small>{last[u.id]?.last || 'Start a conversation'}</small></span>{last[u.id]?.unread > 0 && <em>{last[u.id].unread}</em>}</button>)}</div></div>
    {current ? <Thread key={pick} me={me} customer={pick} name={current.name} /> : <div className="empty"><MessageCircle size={56} /><h3>Select a conversation</h3></div>}
  </div>);
}

export function Audit() {
  const [rows] = useLive('audit', 5000);
  return <DataTable rows={rows || []} cols={[['Date', r => when(r.created_at)], ['User', r => r.who], ['Action', r => r.action], ['Details', r => r.details], ['IP', r => r.ip]]} />;
}
