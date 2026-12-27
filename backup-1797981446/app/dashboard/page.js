'use client';
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import Customer from './customer';
import Staff from './staff';
import Owner from './owner';

export default function Dashboard() {
  const [me, setMe] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api('me').then(setMe).catch(e => { setError(e.message); window.dispatchEvent(new Event('login')); }); }, []);
  if (!me) return <p className="pad">{error ? 'Please log in to see your dashboard.' : 'Loading…'}</p>;
  return (<div className="pad">
    <h1>{{ owner: 'Owner', admin: 'Admin', customer: 'My' }[me.role]} dashboard</h1><p className="muted">Hello, {me.name}.</p>
    {me.role === 'customer' ? <Customer /> : <>{me.role === 'owner' && <Owner />}<Staff /></>}
  </div>);
}
