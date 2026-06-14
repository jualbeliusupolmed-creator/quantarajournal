'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

type Submission = {
  id: number
  articleTitle: string
  authorNames: string
  institution: string
  email: string
  status: string
  apcStatus: string
  submittedAt: string
  progressStatus: string
}

const STATUS_BADGE: Record<string, string> = {
  submitted: 'bg-blue-100 text-blue-700',
  under_review: 'bg-amber-100 text-amber-700',
  revision: 'bg-orange-100 text-orange-700',
  accepted: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-red-100 text-red-700',
  published: 'bg-purple-100 text-purple-700',
}
const STATUS_LABEL: Record<string, string> = {
  submitted: 'Masuk', under_review: 'Review', revision: 'Revisi',
  accepted: 'Diterima', rejected: 'Ditolak', published: 'Terbit',
}

export default function SubmissionsPage() {
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    const params = new URLSearchParams({ page: String(page), search })
    const res = await fetch(`/api/admin/submissions?${params}`)
    if (res.ok) {
      const data = await res.json()
      setSubmissions(data.submissions)
      setPages(data.pages)
      setTotal(data.total)
    }
    setLoading(false)
  }

  useEffect(() => { load() }, [page, search])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Naskah Masuk</h1>
          <p className="text-slate-500 mt-1 font-medium">{total} total naskah terdaftar</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100">
          <input type="text" value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} placeholder="Cari judul, penulis, atau email..." className="w-full max-w-md px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:border-slate-900" />
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400 animate-pulse">Memuat...</div>
        ) : submissions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-widest text-slate-400">#</th>
                  <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-widest text-slate-400">Judul Artikel</th>
                  <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-widest text-slate-400">Penulis</th>
                  <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-widest text-slate-400">Status</th>
                  <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-widest text-slate-400">APC</th>
                  <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-widest text-slate-400">Tanggal</th>
                  <th className="px-5 py-4"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {submissions.map(sub => (
                  <tr key={sub.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-4 text-slate-400 font-mono text-xs font-bold">#{sub.id}</td>
                    <td className="px-5 py-4">
                      <p className="font-bold text-slate-900 line-clamp-1 max-w-[250px]">{sub.articleTitle}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{sub.institution}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-700 text-xs">{sub.authorNames}</p>
                      <p className="text-[10px] text-slate-400">{sub.email}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${STATUS_BADGE[sub.status] || 'bg-slate-100 text-slate-600'}`}>
                        {STATUS_LABEL[sub.status] || sub.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`text-[10px] font-black uppercase tracking-widest ${sub.apcStatus === 'paid' ? 'text-emerald-600' : 'text-amber-500'}`}>
                        {sub.apcStatus === 'paid' ? 'Lunas' : 'Belum'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-400 font-medium">
                      {sub.submittedAt ? new Date(sub.submittedAt).toLocaleDateString('id-ID') : '-'}
                    </td>
                    <td className="px-5 py-4">
                      <Link href={`/admin/submissions/${sub.id}`} className="px-4 py-2 bg-slate-900 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-slate-800 transition-colors">
                        Detail
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-slate-400">
            <div className="text-4xl mb-3">📭</div>
            <p className="font-medium">Tidak ada naskah ditemukan.</p>
          </div>
        )}

        {pages > 1 && (
          <div className="p-5 border-t border-slate-100 flex items-center justify-between">
            <p className="text-xs text-slate-400 font-medium">Halaman {page} dari {pages}</p>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-4 py-2 bg-slate-50 text-slate-700 rounded-xl text-xs font-bold disabled:opacity-40 hover:bg-slate-100 transition-colors">← Prev</button>
              <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages} className="px-4 py-2 bg-slate-50 text-slate-700 rounded-xl text-xs font-bold disabled:opacity-40 hover:bg-slate-100 transition-colors">Next →</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
