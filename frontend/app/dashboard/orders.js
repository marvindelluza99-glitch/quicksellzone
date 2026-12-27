'use client';
import { useState } from 'react';
import { ArrowLeft, Eye, Archive, User, Package, Wallet, Receipt, CalendarDays, Gamepad2, Hash, ArrowLeftRight, Mail, Phone, MapPin, ShoppingBag, CircleCheck, Send, PackageCheck } from 'lucide-react';
import { api } from '../../lib/api';
import { toast, fail, ask } from '../../lib/ui';
import { useLive, when } from '../../lib/live';
import DataTable from '../../lib/table';
import { Panel, Tile } from './payment';

const LABEL = { pending_payment: 'Waiting for payment', paid: 'Paid, to be sent', delivering: 'Sending', delivered: 'Sent to customer', completed: 'Received by customer', cancelled: 'Cancelled', refunded: 'Refunded' };
const STEPS = [['Ordered', ShoppingBag], ['Paid', CircleCheck], ['Sent', Send], ['Received', PackageCheck]];
const STEP = { pending_payment: 1, paid: 2, delivering: 2, delivered: 3, completed: 4 };
const FILES = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api').replace(/\/api\/?$/, '') + '/storage/';
const payState = s => s === 'pending_payment' ? 'unpaid' : s === 'cancelled' || s === 'refunded' ? s : 'paid';
export default function Orders() {
  const [orders, reload] = useLive('orders', 5000);
  const [users] = useLive('accounts', 15000);
  const [id, setId] = useState(null);
  const [shop] = useLive('shop', 30000);
  const [broken, setBroken] = useState('');
  async function update(o, body, question) {
    if (question && !(await ask(question))) return;
    try { await api(`order-update/${o.id}`, body); toast('Order updated'); reload(); } catch (e) { fail(e); reload(); }
  }
  const o = (orders || []).find(x => x.id === id);

  if (!o) return <DataTable rows={orders || []}
    filters={[{ label: 'Status', all: 'All statuses', options: Object.keys(LABEL), test: (r, v) => r.status === v }]}
    cols={[['Order', r => `#${r.id}`], ['Customer', r => r.user.name], ['Item', r => r.product?.name], ['Price', r => `₱${Number(r.price).toLocaleString()}`],
      ['Payment', r => <span className={`pill ${payState(r.status)}`}>{payState(r.status)}</span>], ['Status', r => LABEL[r.status]],
      ['Actions', r => <div className="acts"><button className="act" title="View order" aria-label="View order" onClick={() => setId(r.id)}><Eye size={16} /></button>
        {['cancelled', 'refunded'].includes(r.status) && <button className="act no" title="Archive" aria-label="Archive" onClick={async () => { if (!(await ask(`Archive order #${r.id}?`, 'Archive'))) return; try { await api(`archive/orders/${r.id}`, {}); toast('Moved to Archive'); reload(); } catch (e) { fail(e); } }}><Archive size={16} /></button>}</div>]]} />;

  const u = (users || []).find(x => x.id === o.user.id) || o.user;
  const step = STEP[o.status] || 0;
  const money = `₱${Number(o.price).toLocaleString()}`;
  const game = shop?.categories.find(c => c.id === o.product?.category_id)?.name;
  const image = o.product?.image && o.product.image !== broken ? FILES + o.product.image : null;
  const count = orders.filter(x => x.user.id === o.user.id).length;
  return (<div className="order">
    <div className="ohead">
      <div className="orow"><i><Receipt size={20} /></i><h2>Order #{o.id}</h2><em>{LABEL[o.status]}</em><button onClick={() => setId(null)}><ArrowLeft size={16} /> Back to orders</button></div>
      <div className="orow chips"><span><ShoppingBag size={14} /> {o.product?.name}</span><span><CalendarDays size={14} /> {when(o.created_at)}</span><span><User size={14} /> {u.name}</span></div>
      {step > 0 && <ol className="steps">{STEPS.map(([name, Icon], i) => <li key={name} className={i < step ? 'done' : ''}><i><Icon size={16} /></i>{name}</li>)}</ol>}
    </div>

    <Panel title="Order item" icon={Gamepad2} tone="amber">
      <table><thead><tr><th>Item</th><th>Game</th><th>Qty</th><th>Price</th></tr></thead>
        <tbody><tr><td><b>{o.product?.name}</b><small>{o.product?.description}</small></td><td>{game || '-'}</td><td>1</td><td><b>{money}</b></td></tr></tbody></table>
      <div className="summary">
        <div className="gameimg">{image ? <img src={image} alt={o.product?.name} onError={() => setBroken(o.product.image)} /> : <span><Gamepad2 size={48} />No image</span>}</div>
        <div className="totals">
          <p><span>Roblox username</span><b>{o.roblox_username}</b></p><p><span>Sending time</span><b>{o.delivery_time}</b></p><p><span>Subtotal</span><b>{money}</b></p>
          <div className={`total ${payState(o.status)}`}><span>{payState(o.status) === 'paid' ? 'Total paid' : payState(o.status) === 'unpaid' ? 'Amount due' : `Total, ${o.status}`}</span><strong>{money}</strong></div>
        </div>
      </div>
    </Panel>

    <Panel title="Payment details" icon={Wallet} tone="green">
      <div className="tiles">
        <Tile label="Payment method" icon={Wallet} tone="blue">{o.payment_method}</Tile>
        <Tile label="Reference no." icon={Hash}>{o.reference_no}</Tile>
        <Tile label="Payment status" icon={CircleCheck} tone="amber"><span className={`pill ${payState(o.status)}`}>{payState(o.status)}</span></Tile>
        <Tile label="Paid at" icon={CalendarDays} tone="green">{o.paid_at && when(o.paid_at)}</Tile>
        {o.status === 'refunded' && <Tile label="Refund reason" icon={ArrowLeftRight} tone="amber">{o.refund_reason}</Tile>}
      </div>
    </Panel>

    <div className="pair">
      <Panel title="Update status" icon={ArrowLeftRight} tone="blue"><div className="next">
          {o.status === 'pending_payment' && <form key={o.id} onSubmit={e => { e.preventDefault(); update(o, { status: 'paid', ...Object.fromEntries(new FormData(e.target)) }, `Confirm payment for order #${o.id}?`); }}>
            <select name="payment_method" aria-label="Payment method" required defaultValue={o.payment_method || ''}><option value="" disabled>Payment method</option>{['GCash', 'Maya', 'Bank transfer', 'PayPal', 'Wise'].map(m => <option key={m}>{m}</option>)}</select>
            <input name="reference_no" defaultValue={o.reference_no || ''} placeholder="Reference number" maxLength={60} required /><button>Confirm payment</button>
            <button type="button" className="ghost" onClick={() => update(o, { status: 'cancelled' }, 'Cancel this order?')}>Cancel order</button></form>}
          {['paid', 'delivering'].includes(o.status) && <><p>Send the item to the customer, then mark it as sent.</p><button onClick={() => update(o, { status: 'delivered' }, 'Mark as sent to the customer?')}>Mark as sent</button></>}
          {o.status === 'delivered' && <p>Waiting for the customer to confirm that they received it.</p>}
          {o.status === 'completed' && <p>The customer confirmed they received it.</p>}
          {['cancelled', 'refunded'].includes(o.status) && <p>This order is closed.</p>}
          {['paid', 'delivering', 'delivered'].includes(o.status) && <details key={`r${o.id}`}><summary>Refund this order (optional)</summary>
            <form onSubmit={e => { e.preventDefault(); update(o, { status: 'refunded', ...Object.fromEntries(new FormData(e.target)) }, `Refund ₱${Number(o.price).toLocaleString()} for order #${o.id}?`); }}>
              <p>Use this only if the order cannot be completed. Send the money back first, then record it here.</p>
              <input name="refund_reason" placeholder="Reason, for example: item out of stock" maxLength={255} required /><button className="ghost">Record refund</button></form></details>}
      </div></Panel>
      <Panel title="Customer" icon={User} tone="green"><div className="tiles">
        <Tile label="Customer" icon={User} tone="blue">{u.name}<em>Ordered {count} time(s)</em></Tile>
        <Tile label="Email" icon={Mail}>{u.email}</Tile>
        <Tile label="Mobile" icon={Phone} tone="green">{u.phone}</Tile>
        <Tile label="Address" icon={MapPin} tone="amber">{u.address}</Tile>
      </div></Panel>
    </div>
  </div>);
}
