'use client';
import { RotateCcw } from 'lucide-react';
import { api } from '../../lib/api';
import { toast, fail, ask } from '../../lib/ui';
import { useLive, when } from '../../lib/live';
import DataTable from '../../lib/table';

export default function ArchivePage() {
  const [rows, reload] = useLive('archive');
  async function restore(r) {
    if (!(await ask(`Restore ${r.label}?`, 'Restore'))) return;
    try { await api(`archive/${r.type}/${r.ref}`, { restore: true }); toast('Restored'); reload(); } catch (e) { fail(e); }
  }
  return <DataTable rows={rows || []}
    filters={[{ label: 'Type', all: 'All types', options: ['accounts', 'orders'], test: (r, v) => r.type === v }]}
    cols={[['Type', r => <span className="cap">{r.type}</span>], ['Record', r => r.label], ['Archived', r => when(r.at)],
      ['Actions', r => <button className="act" title="Restore" aria-label="Restore" onClick={() => restore(r)}><RotateCcw size={16} /></button>]]} />;
}
