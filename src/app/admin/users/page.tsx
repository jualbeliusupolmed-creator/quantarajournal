'use client'

import { useState, useEffect } from 'react'

type User = { id: number; name: string; email: string; role: string; createdAt: string }

const ROLE_BADGE: Record<string, string> = {
  admin: 'bg-slate-900 text-white',
  editor: 'bg-blue-100 text-blue-700',
  reviewer: 'bg-amber-100 text-amber-700',
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'admin' })
  const [error, setError] = useState('')

  const load = async () => {
    const res = await fetch('/api/admin/users')
    if (res.ok) setUsers((await res.json()).users)
  }

  useEffect(() => { load() }, [])

  const createUser = async () => {
    setError('')
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    if (res.ok) {
      setShowForm(false)
      setForm({ name: '', email: '', password: '', role: 'admin' })
      load()
    } else {
      const data = await res.json()
      setError(data.error || 'Gagal membuat pengguna.')
    }
  }

  const deleteUser = async (id: number) => {
    if (!confirm('Hapus pengguna ini?')) return
    await fetch(`/api/admin/users/${id}`, { method: 'DELETE' })
    load()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Manajemen Pengguna</h1>
          <p className="text-slate-500 mt-1 font-medium">{users.length} pengguna terdaftar</p>
        </div>
        <button onClick={() => setShowForm(v => !v)} className="px-6 py-3 bg-slate-900 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-colors">
          + Pengguna Baru
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h2 className="text-[11px] font-black uppercase tracking-widest text-slate-400">Tambah Pengguna</h2>
          {error && <div className="bg-red-50 text-red-600 p-3 rounded-2xl text-sm font-medium border border-red-100">{error}</div>}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { key: 'name', label: 'Nama', type: 'text', placeholder: 'Nama lengkap' },
              { key: 'email', label: 'Email', type: 'email', placeholder: 'email@domain.com' },
              { key: 'password', label: 'Password', type: 'password', placeholder: 'Min. 8 karakter' },
            ].map(f => (
              <div key={f.key}>
                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">{f.label}</label>
                <input type={f.type} value={form[f.key as keyof typeof form]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} placeholder={f.placeholder} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:border-slate-900" />
              </div>
            ))}
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Peran</label>
              <select value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value }))} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:border-slate-900 font-medium">
                <option value="admin">Admin</option>
                <option value="editor">Editor</option>
                <option value="reviewer">Reviewer</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={createUser} className="px-6 py-3 bg-emerald-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-emerald-700">Buat Pengguna</button>
            <button onClick={() => setShowForm(false)} className="px-6 py-3 bg-slate-100 text-slate-700 rounded-2xl text-xs font-bold hover:bg-slate-200">Batal</button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {users.length > 0 ? (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-widest text-slate-400">Nama</th>
                <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-widest text-slate-400">Email</th>
                <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-widest text-slate-400">Peran</th>
                <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-widest text-slate-400">Bergabung</th>
                <th className="px-5 py-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {users.map(user => (
                <tr key={user.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-slate-900 rounded-xl flex items-center justify-center text-white font-black text-xs">{user.name.charAt(0).toUpperCase()}</div>
                      <p className="font-bold text-slate-900">{user.name}</p>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-slate-500 text-xs">{user.email}</td>
                  <td className="px-5 py-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${ROLE_BADGE[user.role] || 'bg-slate-100 text-slate-600'}`}>{user.role}</span>
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-400">{new Date(user.createdAt).toLocaleDateString('id-ID')}</td>
                  <td className="px-5 py-4">
                    <button onClick={() => deleteUser(user.id)} className="px-3 py-2 bg-red-50 text-red-600 rounded-xl text-[10px] font-bold hover:bg-red-100">Hapus</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="p-12 text-center text-slate-400">
            <div className="text-4xl mb-3">👥</div>
            <p className="font-medium">Belum ada pengguna.</p>
          </div>
        )}
      </div>
    </div>
  )
}
