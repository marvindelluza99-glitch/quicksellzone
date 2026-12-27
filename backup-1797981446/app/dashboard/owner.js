'use client';
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { toast, fail } from '../../lib/ui';

export default function Owner() {
  const [d, setD] = useState(null);
  const load = () => api('owner').then(setD).catch(fail);
  useEffect(() => { load(); }, []);
  async function role(email, value) { try { await api('staff', { email, role: value }); toast('Role updated'); load(); } catch (e) { fail(e); } }
  if (!d) return null;
  return (<>
    <div className="grid"><div className="card">Total sales<h2>₱{Number(d.sales).toLocaleString()}</h2></div><div className="card">Accounts<h2>{d.users.length}</h2></div></div>
    <h2>Team and accounts</h2>
    {d.users.map(u => <div className="card row" key={u.email}><b>{u.name}</b> {u.email}, {u.role}
      {u.role !== 'owner' && <button onClick={() => role(u.email, u.role === 'admin' ? 'customer' : 'admin')}>{u.role === 'admin' ? 'Remove admin' : 'Make admin'}</button>}</div>)}
  </>);
}
