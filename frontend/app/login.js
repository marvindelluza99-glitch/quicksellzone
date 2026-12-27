'use client';
import { useState } from 'react';
import { api } from '../lib/api';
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
          <div className="pass"><input name="password" type={show ? 'text' : 'password'} placeholder="Password (8+ characters)" required />
            <button type="button" className="ghost" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button></div>
          <button className="shine">{mode === 'login' ? 'Log in' : 'Create account'}</button>
        </form>
      </div>
    </div>
  );
}
