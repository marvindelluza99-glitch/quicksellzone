'use client';
import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { api } from '../lib/api';
import WORLD from '../lib/world';
import { toast, fail } from '../lib/ui';

export default function Login({ close, done }) {
  const [mode, setMode] = useState('login');
  const [show, setShow] = useState(false);
  async function submit(e) {
    e.preventDefault();
    try {
      const u = await api(mode, Object.fromEntries(new FormData(e.target)));
      localStorage.setItem('token', u.token); toast('Welcome!'); done();
    } catch (err) { fail(err); }
  }
  return (
    <div className="overlay" onClick={close}>
      <div className="modal" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
        <div className="modal-head"><button className="x" onClick={close} aria-label="Close">✕</button><img src="/logo-white.png" alt="QuickSellZone" /><h3>QuickSell<em>Zone</em></h3><p>Made to move at your speed.</p></div>
        <div className="tabs">{[['login', 'Log in'], ['register', 'New here?']].map(([m, t]) => <button key={m} className={mode === m ? '' : 'ghost'} onClick={() => setMode(m)}>{t}</button>)}</div>
        <form onSubmit={submit}>
          {mode === 'register' && <input name="name" placeholder="Full name" required />}
          <input name="email" type="email" placeholder="Email address" required />
          <div className="eye"><input name="password" type={show ? 'text' : 'password'} placeholder="Password (8+ characters)" required />
            <button type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
          {mode === 'register' && <>
            <select name="gender" required defaultValue=""><option value="" disabled>Gender</option><option>Female</option><option>Male</option><option>Prefer not to say</option></select>
            <select name="country" required defaultValue=""><option value="" disabled>Country</option>{WORLD.map(c => <option key={c[0]}>{c[0]}</option>)}</select>
            <input name="age" type="number" min="7" max="100" placeholder="Age" required />
            <input name="phone" type="tel" placeholder="Mobile number" maxLength={20} required />
            <input name="address" placeholder="Street, city, state or province, postal code" maxLength={255} required />
            <label><input name="consent" type="checkbox" value="1" required /> I agree that my details are used to verify my account. If I am under 18, my parent or guardian agrees.</label>
          </>}
          <button className="shine">{mode === 'login' ? 'Log in' : 'Create account'}</button>
        </form>
      </div>
    </div>
  );
}
