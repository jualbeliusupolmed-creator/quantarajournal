'use client'

import { useState, useEffect } from 'react'

type Issue = {
  id: number
  volume: number
  number: number
  year: number
  title: string | null
  status: string
  publishedAt: string | null
  _count: { submissions: number }
}

export default function IssuesPage() {
  const [issues, setIssues] = useState<Issue[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Issue | null>(null)
  const [form, setForm] = useState({ volume: '', number: '', year: String(new Date().getFullYear()), title: '', status: 'draft', publishedAt: '' })

  const load = async () => {
    const res = await fetch('/api/admin/issues')
    if (res.ok) setIssues((await res.json()).issues)
  }

  useEffect(() => { load() }, [])

  const submit = async () => {
    const method = editing ? 'PATCH' : 'POST'
    const url = editing ? `/api/admin/issues/${editing.id}` : '/api/admin/issues'
    await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    setShowForm(false); setEditing(null)
    setForm({ volume: '', number: '', year: String(new Date().getFullYear()), title: '', status: 'draft', publishedAt: '' })
    load()
  }

  const deleteIssue = async (id: number) => {
    if (!confirm('Hapus terbitan ini?')) return
    await fetch(`/api/admin/issues/${id}`, { method: 'DELETE' })
    load()
  }

  const startEdit = (issue: Issue) => {
    setEditing(issue)
    setForm({
      volume: String(issue.volume), number: String(issue.number), year: String(issue.year),
      title: issue.title || '', status: issue.status,
      publishedAt: issue.publishedAt ? issue.publishedAt.split('T')[0] : '',
    })
    setShowForm(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Volume &amp; Terbitan</h1>
          <p className="text-slate-500 mt-1 font-medium">{issues.length} terbitan</p>
        </div>
        <button onClick={() => { setShowForm(v => !v); setEditing(null) }} className="px-6 py-3 bg-slate-900 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-colors">
          + Terbitan Baru
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h2 className="text-[11px] font-black uppercase tracking-widest text-slate-400">{editing ? 'Edit Terbitan' : 'Terbitan Baru'}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { key: 'volume', label: 'Volume', type: 'number' },
              { key: 'number', label: 'Nomor', type: 'number' },
              { key: 'year', label: 'Tahun', type: 'number' },
            ].map(f => (
              <div key={f.key}>
                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">{f.label}</label>
                <input type={f.type} value={form[f.key as keyof typeof form]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:border-slate-900" />
              </div>
            ))}
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Status</label>
              <select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:border-slate-900">
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Judul (Opsional)</label>
              <input type="text" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="Tema terbitan..." className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:border-slate-900" />
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Tanggal Terbit</label>
              <input type="date" value={form.publishedAt} onChange={e => setForm(p => ({ ...p, publishedAt: e.target.value }))} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:border-slate-900" />
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={submit} className="px-6 py-3 bg-emerald-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-emerald-700">{editing ? 'Simpan' : 'Buat Terbitan'}</button>
            <button onClick={() => { setShowForm(false); setEditing(null) }} className="px-6 py-3 bg-slate-100 text-slate-700 rounded-2xl text-xs font-bold hover:bg-slate-200">Batal</button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {issues.length > 0 ? (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-widest text-slate-400">Volume</th>
                <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-widest text-slate-400">Judul</th>
                <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-widest text-slate-400">Naskah</th>
                <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-widest text-slate-400">Status</th>
                <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-widest text-slate-400">Terbit</th>
                <th className="px-5 py-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {issues.map(issue => (
                <tr key={issue.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-4">
                    <p className="font-black text-slate-900 text-sm">Vol. {issue.volume} No. {issue.number}</p>
                    <p className="text-[10px] text-slate-400">{issue.year}</p>
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-600 font-medium">{issue.title || '-'}</td>
                  <td className="px-5 py-4 text-xs font-bold text-slate-700">{issue._count.submissions}</td>
                  <td className="px-5 py-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${issue.status === 'published' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{issue.status}</span>
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-400">{issue.publishedAt ? new Date(issue.publishedAt).toLocaleDateString('id-ID') : '-'}</td>
                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      <button onClick={() => startEdit(issue)} className="px-3 py-2 bg-slate-100 text-slate-700 rounded-xl text-[10px] font-bold hover:bg-slate-200">Edit</button>
                      <button onClick={() => deleteIssue(issue.id)} className="px-3 py-2 bg-red-50 text-red-600 rounded-xl text-[10px] font-bold hover:bg-red-100">Hapus</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="p-12 text-center text-slate-400">
            <div className="text-4xl mb-3">📚</div>
            <p className="font-medium">Belum ada terbitan.</p>
          </div>
        )}
      </div>
    </div>
  )
}
