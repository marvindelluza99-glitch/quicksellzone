'use client';
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Swal, toast, fail } from '../../lib/ui';

export default function PromoManager() {
  const [list, setList] = useState(null);
  const [edit, setEdit] = useState(null);
  const [busy, setBusy] = useState(false);
  const load = () => api('promos/all').then(setList).catch(fail);
  useEffect(() => { load(); }, []);

  async function save(e) {
    e.preventDefault();
    const form = e.target;
    const body = new FormData(form);
    body.set('is_active', body.has('is_active') ? '1' : '0');
    if (!body.get('image')?.size) body.delete('image');
    setBusy(true);
    try {
      await api(edit ? `promos/${edit.id}` : 'promos', body);
      form.reset(); setEdit(null); await load(); toast('Promo saved');
    } catch (err) { fail(err); }
    setBusy(false);
  }
  async function remove(p) {
    const { isConfirmed } = await Swal.fire({ title: `Delete "${p.title}"?`, icon: 'warning', showCancelButton: true, confirmButtonText: 'Delete' });
    if (!isConfirmed) return;
    try { await api(`promos/${p.id}/delete`, {}); if (edit?.id === p.id) setEdit(null); await load(); toast('Promo deleted'); }
    catch (err) { fail(err); }
  }

  return (<>
    <h2>Ads and sales banners</h2>
    <form className="promo-form" key={edit?.id || 'new'} onSubmit={save}>
      <label>Title<input name="title" maxLength={80} defaultValue={edit?.title || ''} placeholder="Holiday sale" required /></label>
      <label>Badge<input name="badge" maxLength={20} defaultValue={edit?.badge || ''} placeholder="20% OFF" /></label>
      <label className="wide">Message<input name="message" maxLength={160} defaultValue={edit?.message || ''} placeholder="On selected limiteds this week" /></label>
      <label className="wide">Link<input name="link" defaultValue={edit?.link || '/store'} placeholder="/store" /></label>
      <label>Start date<input name="starts_on" type="date" defaultValue={edit?.starts_on || ''} /></label>
      <label>End date<input name="ends_on" type="date" defaultValue={edit?.ends_on || ''} /></label>
      <label className="wide">{edit?.image ? 'Replace image (optional, max 2 MB)' : 'Image (optional, max 2 MB)'}<input name="image" type="file" accept="image/*" /></label>
      <label className="wide check"><input name="is_active" type="checkbox" defaultChecked={edit ? edit.is_active : true} />Show on the home page</label>
      <div className="row wide">
        <button disabled={busy}>{busy ? 'Saving…' : edit ? 'Save changes' : 'Add promo'}</button>
        {edit && <button type="button" className="ghost" onClick={() => setEdit(null)}>Cancel</button>}
      </div>
    </form>
    {list === null && <p className="muted">Loading promos…</p>}
    {list?.length === 0 && <p className="muted">No promos yet. Add one above and it will appear on the home page.</p>}
    {list?.map(p => <div className="card row" key={p.id}>
      <b>{p.title}</b><span className="muted">{p.is_active ? 'On' : 'Hidden'}{p.starts_on && `, from ${p.starts_on}`}{p.ends_on && `, until ${p.ends_on}`}</span>
      <button onClick={() => setEdit(p)}>Edit</button><button className="ghost" onClick={() => remove(p)}>Delete</button>
    </div>)}
  </>);
}