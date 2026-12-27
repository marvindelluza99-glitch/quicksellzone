'use client';
import { useEffect, useRef, useState } from 'react';
import { Banknote, ShoppingBag, CalendarDays, Users, CircleCheck } from 'lucide-react';
import { useLive } from '../../lib/live';
import { toast } from '../../lib/ui';
import WorldMap, { country } from './worldmap';

const PAID = ['paid', 'delivering', 'delivered', 'completed'];
// One colour per status: violets for progress, amber and red only where something is wrong.
const TONE = { completed: '#7000e8', paid: '#a855f7', delivering: '#6366f1', delivered: '#c4b5fd', pending_payment: '#f59e0b', unpaid: '#f59e0b', cancelled: '#f43f5e', refunded: '#94a3b8' };
const tone = n => TONE[n] || '#94a3b8';
const LABEL = { delivering: 'sending', delivered: 'sent', completed: 'received' };
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const clock = h => `${h % 12 || 12}${h < 12 ? 'am' : 'pm'}`;
const peso = n => '₱' + Math.round(n).toLocaleString();
const sum = l => l.reduce((t, o) => t + Number(o.price), 0);
const group = (l, key, val = () => 1) => Object.entries(l.reduce((a, x) => { const k = key(x); if (k) a[k] = (a[k] || 0) + val(x); return a; }, {})).sort((a, b) => b[1] - a[1]);
const wave = p => p.reduce((d, [x, y], i) => { if (!i) return `M${x},${y}`; const [a, b] = p[i - 1], m = (a + x) / 2; return `${d}C${m},${b} ${m},${y} ${x},${y}`; }, '');

function Trend({ days, data, format }) {
  const max = Math.max(1, ...data) * 1.15, X = i => 70 + i / (data.length - 1) * 896, Y = v => 220 - v / max * 200;
  const d = wave(data.map((v, i) => [X(i), Y(v)]));
  return (<svg viewBox="0 0 1000 250" className="chart">
    <defs><linearGradient id="fade" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#7000e8" stopOpacity=".4" /><stop offset="1" stopColor="#7000e8" stopOpacity="0" /></linearGradient></defs>
    {[0, .25, .5, .75, 1].map(f => <g key={f}><line x1="70" x2="980" y1={Y(max * f)} y2={Y(max * f)} stroke="#94a3b833" /><text x="60" y={Y(max * f) + 4} textAnchor="end">{format(Math.round(max * f))}</text></g>)}
    <path d={`${d}L966,220L70,220Z`} fill="url(#fade)" /><path d={d} fill="none" stroke="#7000e8" strokeWidth="3" />
    {data.map((v, i) => <g key={i}><circle cx={X(i)} cy={Y(v)} r={data.length > 10 ? 3 : 5} fill="#fff" stroke="#7000e8" strokeWidth="2"><title>{days[i]}: {format(v)}</title></circle>
      {(data.length <= 10 || i % 5 === 0) && <text x={X(i)} y="242" textAnchor="middle">{days[i]}</text>}</g>)}
  </svg>);
}
function Donut({ rows }) {
  const total = rows.reduce((t, r) => t + r[1], 0); let at = 0;
  return (<div className="donut"><svg viewBox="0 0 42 42">
    <circle cx="21" cy="21" r="15.9" fill="none" stroke="#e2e8f0" strokeWidth="5" />
    {rows.map(([n, v], i) => { const p = v / total * 100, off = 25 - at; at += p; return <circle key={n} cx="21" cy="21" r="15.9" fill="none" stroke={tone(n)} strokeWidth="5" strokeDasharray={`${Math.max(p - .7, 0)} ${100 - Math.max(p - .7, 0)}`} strokeDashoffset={off}><title>{n}: {v}</title></circle>; })}
    <text x="21" y="23" textAnchor="middle">{total}</text></svg>
    <ul>{rows.map(([n, v], i) => <li key={n}><i style={{ background: tone(n) }} />{LABEL[n] || n.replace('_', ' ')} <b>{v}</b></li>)}</ul></div>);
}
const Card = ({ title, className = '', tools, children }) => <section className={`card2 ${className}`}><header><h3>{title}</h3>{tools}</header>{children}</section>;
const Seg = ({ value, set, options }) => <div className="seg">{options.map(([k, l]) => <button key={k} className={value === k ? 'on' : ''} onClick={() => set(k)}>{l}</button>)}</div>;

export default function Overview({ go }) {
  const [orders] = useLive('orders', 5000);
  const [shop] = useLive('shop', 15000);
  const [users] = useLive('accounts', 10000);
  const [metric, setMetric] = useState('sales');
  const [range, setRange] = useState(7);
  const [all, setAll] = useState(false);
  const [land, setLand] = useState('');
  const last = useRef(null);
  useEffect(() => {
    if (!orders) return;
    const top = Math.max(0, ...orders.map(o => o.id));
    if (last.current !== null && top > last.current) toast('New order received');
    last.current = top;
  }, [orders]);
  if (!orders || !shop || !users) return <p className="muted">Loading overview…</p>;

  const dates = n => Array.from({ length: n }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - n + 1 + i); return d; });
  const daily = (list, n = 14, val = l => l.length) => dates(n).map(d => val(list.filter(x => new Date(x.created_at).toDateString() === d.toDateString())));
  const paid = orders.filter(o => PAID.includes(o.status));
  const customers = users.filter(u => u.role === 'customer');
  const now = new Date();
  const month = paid.filter(o => { const d = new Date(o.created_at); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); });
  const done = orders.length ? Math.round(orders.filter(o => o.status === 'completed').length / orders.length * 100) : 0;
  const cards = [['Revenue today', peso(daily(paid, 1, sum)[0]), daily(paid, 14, sum), Banknote], ['Orders today', daily(orders, 1)[0], daily(orders), ShoppingBag],
    ['This month', peso(sum(month)), daily(paid, 30, sum), CalendarDays], ['Customers', customers.length, daily(customers), Users]];
  const open = st => orders.filter(o => o.status === st);
  const todo = [
    ...customers.filter(u => u.status === 'pending').map(u => [u.name, 'Account waiting for approval', 'accounts', '#9315f5']),
    ...open('paid').map(o => [o.user.name, `Send ${o.product?.name || 'order #' + o.id}`, 'orders', '#f4367a']),
    ...open('pending_payment').map(o => [o.user.name, `Awaiting payment, order #${o.id}`, 'orders', '#f9733f']),
    ...shop.products.filter(p => !p.stock).map(p => [p.name, 'Sold out', 'products', '#64748b'])];
  const from = Object.fromEntries(users.map(u => [u.id, country(u)]));
  const buyers = [...new Set(orders.filter(o => PAID.includes(o.status)).map(o => o.user.id))].map(id => users.find(u => u.id === id)).filter(Boolean);
  const places = group(buyers, u => from[u.id]);
  const inLand = buyers.filter(u => !land || from[u.id] === land);
  const towns = group(inLand, u => u.address?.split(',').pop().trim());
  const hours = Array.from({ length: 24 }, (_, h) => orders.filter(o => new Date(o.created_at).getHours() === h).length);
  const week = DAYS.map((d, i) => [d, orders.filter(o => new Date(o.created_at).getDay() === i).length]);
  const top = hours.indexOf(Math.max(...hours)), best = [...week].sort((a, b) => b[1] - a[1])[0];
  const category = Object.fromEntries(shop.products.map(p => [p.id, p.category?.name]));
  const games = group(paid, o => category[o.product_id], o => Number(o.price));
  const data = metric === 'sales' ? daily(paid, range, sum) : daily(orders, range);

  return (<div className="board">
    {cards.map(([t, v, d, Icon], i) => <div className={`stat s${i}`} key={t}><header><i><Icon size={17} /></i>{t}</header><strong>{v}</strong>
      <svg viewBox="0 0 100 30" preserveAspectRatio="none"><polyline points={d.map((x, n) => `${n / (d.length - 1) * 100},${29 - x / Math.max(1, ...d) * 26}`).join(' ')} /></svg></div>)}
    <div className="stat s4"><header><i><CircleCheck size={17} /></i>Completion rate</header><strong>{done}%</strong><div className="bar"><em style={{ width: `${done}%` }} /></div></div>
    <Card title="Performance" className="w8" tools={<div className="segs"><Seg value={metric} set={setMetric} options={[['sales', 'Sales'], ['orders', 'Orders']]} /><Seg value={range} set={setRange} options={[[7, '7 days'], [30, '30 days']]} /></div>}>
      <Trend data={data} days={dates(range).map(d => d.toLocaleDateString('en', { month: 'short', day: 'numeric' }))} format={metric === 'sales' ? peso : v => v} /></Card>
    <Card title={`Needs your attention (${todo.length})`} className="w4">{!todo.length && <p className="muted">Nothing needs action right now.</p>}
      {todo.slice(0, all ? 20 : 5).map(([name, text, view, color], i) => <button key={i} className="alert" onClick={() => go(view)}><i style={{ background: color }} /><span>{name}<small>{text}</small></span></button>)}
      {todo.length > 5 && <button className="more" onClick={() => setAll(!all)}>{all ? 'View less' : 'View more'}</button>}</Card>
    <Card title="Buyers around the world" className="w8" tools={<select className="land" aria-label="Filter by country" value={land} onChange={e => setLand(e.target.value)}><option value="">All countries</option>{places.map(([n]) => <option key={n}>{n}</option>)}</select>}><WorldMap rows={places} focus={land} pick={setLand} /></Card>
    <Card title={land || 'Top countries'} className="w4 lands"><p className="muted">{inLand.length} buyer(s){land ? ` in ${land}` : ' in total'}</p>
      {!land && places.slice(0, 6).map(([n, v]) => <button className="rank" key={n} onClick={() => setLand(n)}><span>{n}<b>{v}</b></span><i><em style={{ width: `${v / places[0][1] * 100}%`, background: '#9333ea' }} /></i></button>)}
      <h4>Places</h4><div className="towns">{towns.slice(0, 8).map(([n, v]) => <div className="rank" key={n}><span>{n}<b>{v}</b></span><i><em style={{ width: `${v / towns[0][1] * 100}%`, background: '#8b5cf6' }} /></i></div>)}</div>{!towns.length && <p className="muted">No addresses yet.</p>}</Card>
    <Card title="Order status" className="w4"><Donut rows={group(orders, o => o.status)} /></Card>
    <Card title="Payment status" className="w4"><Donut rows={group(orders, o => o.status === 'pending_payment' ? 'unpaid' : PAID.includes(o.status) ? 'paid' : o.status)} /></Card>
    <Card title="Top games by sales" className="w4">{games.map(([n, v], i) => <div className="rank" key={n}><span>{n}<b>{peso(v)}</b></span><i><em style={{ width: `${v / games[0][1] * 100}%`, background: '#7000e8' }} /></i></div>)}</Card>
    <Card title="When buyers order" className="w8 when">{orders.length > 0 && <div className="facts">{[['Busiest hour', clock(top)], ['Orders in that hour', `${hours[top]} of ${orders.length}`], ['Busiest day', best[0]]].map(([k, v]) => <div key={k}><small>{k}</small><b>{v}</b></div>)}</div>}<div className="hours">{hours.map((n, h) => <div key={h} title={`${h}:00, ${n} order(s)`}><b>{n || ''}</b><p><i style={{ height: `${n / Math.max(1, ...hours) * 100}%` }} className={n && n === Math.max(...hours) ? 'peak' : ''} /></p><span>{h % 3 === 0 ? `${h % 12 || 12}${h < 12 ? 'am' : 'pm'}` : ''}</span></div>)}</div></Card>
    <Card title="Orders by day" className="w4">{week.map(([d, n]) => <div className="rank" key={d}><span>{d}<b>{n}</b></span><i><em style={{ width: `${n / Math.max(1, best[1]) * 100}%`, background: '#8b5cf6' }} /></i></div>)}</Card>
  </div>);
}
