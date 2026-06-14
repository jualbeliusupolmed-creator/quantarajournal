'use client'

import { useState, useEffect } from 'react'

type Review = {
  id: number
  status: string
  recommendation: string | null
  dueDate: string | null
  submission: { id: number; articleTitle: string }
  reviewer: { id: number; name: string; email: string }
}

type User = { id: number; name: string; email: string; role: string }
type Submission = { id: number; articleTitle: string }

const STATUS_BADGE: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700',
  accepted: 'bg-emerald-100 text-emerald-700',
  declined: 'bg-red-100 text-red-700',
  completed: 'bg-blue-100 text-blue-700',
}

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [showForm, setShowForm] = useState(false)
  const [selectedSubmission, setSelectedSubmission] = useState('')
  const [selectedReviewer, setSelectedReviewer] = useState('')
  const [dueDate, setDueDate] = useState('')

  const load = async () => {
    const [rRes, uRes, sRes] = await Promise.all([
      fetch('/api/admin/reviews'),
      fetch('/api/admin/users'),
      fetch('/api/admin/submissions?page=1&limit=100'),
    ])
    if (rRes.ok) setReviews((await rRes.json()).reviews)
    if (uRes.ok) setUsers((await uRes.json()).users)
    if (sRes.ok) setSubmissions((await sRes.json()).submissions)
  }

  useEffect(() => { load() }, [])

  const createReview = async () => {
    if (!selectedSubmission || !selectedReviewer) return
    await fetch('/api/admin/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ submissionId: selectedSubmission, reviewerId: selectedReviewer, dueDate }),
    })
    setShowForm(false)
    setSelectedSubmission(''); setSelectedReviewer(''); setDueDate('')
    load()
  }

  const updateStatus = async (id: number, status: string) => {
    await fetch(`/api/admin/reviews/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    load()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Penugasan Reviewer</h1>
          <p className="text-slate-500 mt-1 font-medium">{reviews.length} penugasan review</p>
        </div>
        <button onClick={() => setShowForm(v => !v)} className="px-6 py-3 bg-slate-900 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-colors">
          + Tugaskan Reviewer
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h2 className="text-[11px] font-black uppercase tracking-widest text-slate-400">Form Penugasan</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Naskah</label>
              <select value={selectedSubmission} onChange={e => setSelectedSubmission(e.target.value)} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:border-slate-900">
                <option value="">Pilih Naskah</option>
                {submissions.map(s => <option key={s.id} value={s.id}>#{s.id} - {s.articleTitle.slice(0, 40)}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Reviewer</label>
              <select value={selectedReviewer} onChange={e => setSelectedReviewer(e.target.value)} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:border-slate-900">
                <option value="">Pilih Reviewer</option>
                {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Tenggat Waktu</label>
              <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:border-slate-900" />
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={createReview} className="px-6 py-3 bg-emerald-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-emerald-700 transition-colors">Tugaskan</button>
            <button onClick={() => setShowForm(false)} className="px-6 py-3 bg-slate-100 text-slate-700 rounded-2xl text-xs font-bold uppercase tracking-widest hover:bg-slate-200 transition-colors">Batal</button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {reviews.length > 0 ? (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-widest text-slate-400">Naskah</th>
                <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-widest text-slate-400">Reviewer</th>
                <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-widest text-slate-400">Status</th>
                <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-widest text-slate-400">Rekomendasi</th>
                <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-widest text-slate-400">Tenggat</th>
                <th className="px-5 py-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {reviews.map(r => (
                <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-4">
                    <p className="font-bold text-slate-900 text-xs line-clamp-1 max-w-[200px]">#{r.submission.id} {r.submission.articleTitle}</p>
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-medium text-slate-700 text-xs">{r.reviewer.name}</p>
                    <p className="text-[10px] text-slate-400">{r.reviewer.email}</p>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${STATUS_BADGE[r.status] || 'bg-slate-100 text-slate-600'}`}>{r.status}</span>
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-500">{r.recommendation || '-'}</td>
                  <td className="px-5 py-4 text-xs text-slate-400">{r.dueDate ? new Date(r.dueDate).toLocaleDateString('id-ID') : '-'}</td>
                  <td className="px-5 py-4">
                    <select value={r.status} onChange={e => updateStatus(r.id, e.target.value)} className="p-2 bg-slate-50 border border-slate-200 rounded-xl text-[10px] font-bold outline-none">
                      <option value="pending">Pending</option>
                      <option value="accepted">Accepted</option>
                      <option value="declined">Declined</option>
                      <option value="completed">Completed</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="p-12 text-center text-slate-400">
            <div className="text-4xl mb-3">🔍</div>
            <p className="font-medium">Belum ada penugasan reviewer.</p>
          </div>
        )}
      </div>
    </div>
  )
}
