'use client';
import { useState } from 'react';
import { Gamepad2, Plus, X } from 'lucide-react';
import { api } from '../../lib/api';
import { toast, fail } from '../../lib/ui';
import { useLive } from '../../lib/live';

const TIMES = ['20 minutes', '1 hour', '5 hours', '12 hours', '1 day', '3 days'];
const FILES = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api').replace(/\/api\/?$/, '') + '/storage/';
const Pic = ({ src }) => src ? <img className="pic" src={src} alt="" /> : <span className="pic"><Gamepad2 size={42} /></span>;
const Item = ({ src, name, game, text, price, note }) => <article className="pcard"><Pic src={src} /><div><h4>{name}</h4><small>{game}</small><p>{text}</p><strong>₱{Number(price || 0).toLocaleString()}</strong><br /><small>{note}</small></div></article>;

export default function Products() {
  const [shop, reload] = useLive('shop', 15000);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState(0);
  const [modal, setModal] = useState(null); // 'item' | 'game'
  const [f, setF] = useState({});
  const [preview, setPreview] = useState('');
  if (!shop) return <p className="muted">Loading products…</p>;
  const { categories, products } = shop;
  const list = products.filter(p => (!cat || p.category_id === cat) && p.name.toLowerCase().includes(q.toLowerCase()));
  const close = () => { setModal(null); setF({}); setPreview(''); };
  async function save(e) {
    e.preventDefault();
    const data = new FormData(e.target);
    try {
      await api(modal === 'game' ? 'categories' : 'products', modal === 'game' ? Object.fromEntries(data) : data);
      toast(modal === 'game' ? 'Game added' : 'Item posted'); close(); reload();
    } catch (err) { fail(err); }
  }
  const stats = [['Total items', products.length], ['Games', categories.length], ['In stock', products.filter(p => p.stock > 0).length], ['Sold out', products.filter(p => !p.stock).length]];

  return (<>
    <div className="board">{stats.map(([t, v], i) => <div className={`stat s${i}`} style={{ gridColumn: 'span 15', paddingBottom: 14 }} key={t}><header>{t}</header><strong>{v}</strong></div>)}</div>
    <div className="pbar" style={{ marginTop: 14 }}><input placeholder="Search item" value={q} onChange={e => setQ(e.target.value)} />
      <button className="chip" onClick={() => setModal('game')}><Plus size={14} /> Add game</button>
      <button onClick={() => setModal('item')} disabled={!categories.length}><Plus size={14} /> Add new item</button></div>
    <div className="pbar">{[{ id: 0, name: 'All items' }, ...categories].map(c => <button key={c.id} className={`chip${cat === c.id ? ' on' : ''}`} onClick={() => setCat(c.id)}>{c.name}</button>)}</div>
    {!list.length && <p className="muted">No items here yet. Use “Add new item” to post one.</p>}
    <div className="pgrid">{list.map(p => <Item key={p.id} src={p.image && FILES + p.image} name={p.name} game={p.category?.name} price={p.price} note={p.stock ? `${p.stock} in stock, ${p.delivery_time}` : 'Sold out'} />)}</div>

    {modal && <div className="overlay" onClick={close}><div className="modal wide-modal" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
      <header><h3>{modal === 'game' ? 'Add game category' : 'Add new item'}</h3><button className="act" title="Close" aria-label="Close" onClick={close}><X size={16} /></button></header>
      {modal === 'game' ? <div className="split" style={{ display: 'block' }}><form onSubmit={save} style={{ display: 'grid', gap: 10, padding: 20 }}><label>Game name<input name="name" maxLength={60} placeholder="e.g. Blox Fruits" required /></label><button>Add game</button></form></div>
        : <div className="split">
          <form onSubmit={save} onChange={e => e.target.type !== 'file' ? setF({ ...f, [e.target.name]: e.target.value }) : setPreview(e.target.files[0] ? URL.createObjectURL(e.target.files[0]) : '')}>
            <div className="two"><label>Item name<input name="name" maxLength={120} placeholder="e.g. Dragon Fruit" required /></label>
              <label>Game<select name="category_id">{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label></div>
            <label>Description<textarea name="description" rows={2} maxLength={1000} /></label>
            <div className="two"><label>Price (₱)<input name="price" type="number" min="1" step="0.01" required /></label><label>Stock<input name="stock" type="number" min="0" required /></label></div>
            <label>Delivery time<select name="delivery_time">{TIMES.map(t => <option key={t}>{t}</option>)}</select></label>
            <label>Item image (max 4 MB)<input name="image" type="file" accept="image/*" required /></label>
            <button>Post item</button>
          </form>
          <aside><b>What buyers see</b><Item src={preview} name={f.name || 'Item name'} game={categories.find(c => String(c.id) === f.category_id)?.name || categories[0]?.name} text={f.description || 'Your description will appear here.'} price={f.price} note={`Delivery: ${f.delivery_time || TIMES[0]}`} /></aside>
        </div>}
    </div></div>}
  </>);
}
