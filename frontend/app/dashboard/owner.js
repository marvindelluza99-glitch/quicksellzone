'use client';
import { useState } from 'react';
import { UserPlus, Eye, Check, X, ShieldPlus, ShieldMinus, Archive, EyeOff } from 'lucide-react';
import { api } from '../../lib/api';
import { toast, fail, ask } from '../../lib/ui';
import { useLive, when } from '../../lib/live';
import WORLD from '../../lib/world';
import DataTable from '../../lib/table';

const AGES = { 'Under 18': [0, 17], '18 to 24': [18, 24], '25 to 34': [25, 34], '35 and up': [35, 200] };
const Act = ({ icon: Icon, label, tone = '', ...p }) => <button className={`act ${tone}`} title={label} aria-label={label} {...p}><Icon size={16} /></button>;
const Modal = ({ title, close, children }) => <div className="overlay" onClick={close}><div className="modal wide-modal" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
  <header><h3>{title}</h3><Act icon={X} label="Close" onClick={close} /></header>{children}</div></div>;

export default function Accounts({ me }) {
  const [users, reload] = useLive('accounts');
  const [view, setView] = useState(null);
  const [role, setRole] = useState(null); // null = add form closed
  const [orders] = useLive('orders');
  const [show, setShow] = useState(false);
  const mine = u => (orders || []).filter(o => o.user.id === u.id);
  const spent = u => mine(u).filter(o => ['paid', 'delivering', 'delivered', 'completed'].includes(o.status)).reduce((t, o) => t + Number(o.price), 0);
  async function run(path, body, msg) { try { await api(path, body); toast(msg); reload(); return true; } catch (e) { fail(e); reload(); } }
  const decide = async (u, status) => (await ask(`Set ${u.name} as ${status}?`)) && run(`accounts/${u.id}`, { status }, `Account ${status}`);
  const change = async (u, value) => (await ask(`Change ${u.name} to ${value}?`)) && run('staff', { email: u.email, role: value }, 'Role updated');
  async function add(e) {
    e.preventDefault();
    if (await run('accounts', Object.fromEntries(new FormData(e.target)), 'Account created')) setRole(null);
  }
  const status = u => u.role === 'customer' ? <span className={`pill ${u.status}`}>{u.status}</span> : '-';
  return (<>
    <DataTable rows={users || []}
      filters={[{ label: 'Role', all: 'All roles', options: ['customer', 'admin', 'owner'], test: (u, v) => u.role === v },
        { label: 'Status', all: 'All statuses', options: ['pending', 'approved', 'rejected'], test: (u, v) => u.status === v },
        { label: 'Gender', all: 'All genders', options: ['Female', 'Male', 'Prefer not to say'], test: (u, v) => u.gender === v },
        { label: 'Age', all: 'All ages', options: Object.keys(AGES), test: (u, v) => u.age != null && u.age >= AGES[v][0] && u.age <= AGES[v][1] }]}
      action={me.role === 'owner' && <button onClick={() => setRole('customer')}><UserPlus size={16} />Add account</button>}
      cols={[['Name', u => <div className="user"><i>{u.name[0].toUpperCase()}</i><div><b>{u.name}</b><small>{u.email}</small></div></div>],
        ['Role', u => <span className="cap">{u.role}</span>], ['Status', status], ['Registered', u => u.created_at ? new Date(u.created_at).toLocaleDateString() : '-'],
        ['Orders', u => u.role === 'customer' ? <b>{mine(u).length}</b> : '-'], ['Total spent', u => u.role === 'customer' ? `₱${spent(u).toLocaleString()}` : '-'],
        ['Actions', u => <div className="acts">
          <Act icon={Eye} label="View full details" onClick={() => setView(u)} />
          {u.role === 'customer' && u.status === 'pending' && <><Act icon={Check} tone="ok" label="Approve" onClick={() => decide(u, 'approved')} /><Act icon={X} tone="no" label="Reject" onClick={() => decide(u, 'rejected')} /></>}
          {me.role === 'owner' && u.role !== 'owner' && <Act icon={u.role === 'admin' ? ShieldMinus : ShieldPlus} label={u.role === 'admin' ? 'Remove admin' : 'Make admin'} onClick={() => change(u, u.role === 'admin' ? 'customer' : 'admin')} />}
          {u.role !== 'owner' && <Act icon={Archive} tone="no" label="Archive" onClick={async () => (await ask(`Archive ${u.name}?`, 'Archive')) && run(`archive/accounts/${u.id}`, {}, 'Moved to Archive')} />}
        </div>]]} />
    {view && <Modal title="Account details" close={() => setView(null)}>
      <dl>{[['Full name', view.name], ['Email', view.email], ['Role', view.role], ['Status', status(view)], ['Gender', view.gender], ['Age', view.age], ['Mobile number', view.phone], ['Country', view.country], ['Complete address', view.address], ['Registered', view.created_at && when(view.created_at)]]
        .map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v || '-'}</dd></div>)}</dl>
    </Modal>}
    {role && <Modal title="Add account" close={() => setRole(null)}>
      <form className="grid2" onSubmit={add}>
        <select name="role" value={role} onChange={e => setRole(e.target.value)}><option value="customer">Customer</option><option value="admin">Admin</option></select>
        <input name="name" placeholder="Full name" required /><input name="email" type="email" placeholder="Email" required />
        <div className="eye"><input name="password" type={show ? 'text' : 'password'} placeholder="Password (8+ characters)" minLength={8} autoComplete="new-password" required /><button type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
        {role === 'customer' && <>
          <select name="gender" required defaultValue=""><option value="" disabled>Gender</option><option>Female</option><option>Male</option><option>Prefer not to say</option></select>
          <select name="country" required defaultValue=""><option value="" disabled>Country</option>{WORLD.map(c => <option key={c[0]}>{c[0]}</option>)}</select>
          <input name="age" type="number" min="7" max="100" placeholder="Age" required />
          <input name="phone" type="tel" placeholder="Mobile number" maxLength={20} required />
          <input name="address" className="full" placeholder="Complete address" maxLength={255} required />
        </>}
        <div className="full actions"><button type="button" className="ghost" onClick={() => setRole(null)}>Cancel</button><button>Create account</button></div>
      </form>
    </Modal>}
  </>);
}
