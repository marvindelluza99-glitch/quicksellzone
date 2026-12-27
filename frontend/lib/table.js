'use client';
import { useState } from 'react';
const SIZE = 10;
export default function DataTable({ rows, cols, filters = [], action }) {
  const [q, setQ] = useState('');
  const [pick, setPick] = useState({});
  const [page, setPage] = useState(1);
  const list = rows.filter(r => Object.values(r).join(' ').toLowerCase().includes(q.toLowerCase())
    && filters.every(f => !pick[f.label] || f.test(r, pick[f.label])));
  const pages = Math.max(1, Math.ceil(list.length / SIZE));
  const now = Math.min(page, pages), from = (now - 1) * SIZE;
  return (<div className="panel dt">
    <div className="tools">
      <input type="search" placeholder="Search..." value={q} onChange={e => { setQ(e.target.value); setPage(1); }} />
      {filters.map(f => <select key={f.label} aria-label={f.label} value={pick[f.label] || ''} onChange={e => { setPick({ ...pick, [f.label]: e.target.value }); setPage(1); }}>
        <option value="">{f.all}</option>{f.options.map(o => <option key={o}>{o}</option>)}</select>)}
      <span className="grow" />{action}
    </div>
    <div className="scroll"><table><thead><tr>{cols.map(c => <th key={c[0]}>{c[0]}</th>)}</tr></thead>
      <tbody>{list.slice(from, from + SIZE).map(r => <tr key={r.id}>{cols.map(c => <td key={c[0]}>{c[1](r)}</td>)}</tr>)}</tbody></table></div>
    <div className="pager"><span>Showing {list.length ? from + 1 : 0} to {Math.min(from + SIZE, list.length)} of {list.length} entries</span>
      <div><button disabled={now === 1} onClick={() => setPage(now - 1)}>Prev</button>
        {Array.from({ length: pages }, (_, i) => i + 1).filter(n => Math.abs(n - now) < 3).map(n => <button key={n} className={n === now ? '' : 'ghost'} onClick={() => setPage(n)}>{n}</button>)}
        <button disabled={now === pages} onClick={() => setPage(now + 1)}>Next</button></div></div>
  </div>);
}
