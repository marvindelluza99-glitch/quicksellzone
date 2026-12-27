'use client';
import { useState } from 'react';
import { SquarePen, X } from 'lucide-react';
import { api } from '../../lib/api';
import { toast, fail, ask } from '../../lib/ui';
import { useLive } from '../../lib/live';
import { country } from './worldmap';

export default function Broadcast() {
  const [users] = useLive('accounts', 15000);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [land, setLand] = useState('');
  const [ids, setIds] = useState([]);
  const [busy, setBusy] = useState(false);
  const all = (users || []).filter(u => u.role === 'customer');
  const lands = [...new Set(all.map(country).filter(Boolean))].sort();
  const shown = all.filter(u => (!land || country(u) === land) && `${u.name} ${u.email} ${u.address}`.toLowerCase().includes(q.toLowerCase()));
  const every = shown.length > 0 && shown.every(u => ids.includes(u.id));
  const flip = id => setIds(ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id]);
  async function send(e) {
    e.preventDefault();
    const body = new FormData(e.target).get('body');
    if (!(await ask(`Send to ${ids.length} customer(s)?`, 'Send'))) return;
    setBusy(true);
    let done = [];
    try { for (const id of ids) { await api('chat', { customer: id, body }); done.push(id); } toast(`Sent to ${done.length} customer(s)`); setIds([]); setOpen(false); }
    catch (err) { fail(err); setIds(ids.filter(id => !done.includes(id))); }
    setBusy(false);
  }
  return (<>
    <div className="cast"><button onClick={() => setOpen(true)}><SquarePen size={16} /> New message</button></div>
    {open && <div className="overlay" onClick={() => !busy && setOpen(false)}><form className="modal picker" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()} onSubmit={send}>
      <div className="phead"><b>New message</b><button type="button" aria-label="Close" onClick={() => setOpen(false)}><X size={18} /></button></div>
      <div className="find"><input placeholder="Search name, email or address" value={q} onChange={e => setQ(e.target.value)} />
        <select aria-label="Country" value={land} onChange={e => setLand(e.target.value)}><option value="">All countries</option>{lands.map(l => <option key={l}>{l}</option>)}</select></div>
      {ids.length > 0 && <div className="chips">{all.filter(u => ids.includes(u.id)).map(u => <button type="button" key={u.id} onClick={() => flip(u.id)}>{u.name} <X size={12} /></button>)}</div>}
      <label className="row"><span>Select all shown ({shown.length})</span><input type="checkbox" checked={every} onChange={() => setIds(every ? ids.filter(i => !shown.some(u => u.id === i)) : [...new Set([...ids, ...shown.map(u => u.id)])])} /></label>
      <div className="list">{shown.map(u => <label className="row" key={u.id}><i>{u.name[0].toUpperCase()}</i><span><b>{u.name}</b><small>{country(u) || 'No country'}</small></span><input type="checkbox" checked={ids.includes(u.id)} onChange={() => flip(u.id)} /></label>)}{!shown.length && <p>No customers found.</p>}</div>
      <div className="pfoot"><input name="body" placeholder="Aa" aria-label="Message" maxLength={1000} required /><button disabled={busy || !ids.length}>{busy ? 'Sending…' : `Send (${ids.length})`}</button></div>
    </form></div>}
  </>);
}
