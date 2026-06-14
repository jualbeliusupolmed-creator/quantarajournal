'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'

type Submission = {
  id: number
  articleTitle: string
  authorNames: string
  institution: string
  email: string
  phoneNumber: string
  status: string
  progressStatus: string
  progressNotes: string | null
  progressPercentage: number
  adminNotes: string | null
  authorNotes: string | null
  apcAmount: number
  apcStatus: string
  uploadedFiles: string | null
  trackingToken: string
  submittedAt: string
  updatedAt: string
  reports: Array<{ id: number; reportText: string; createdAt: string }>
  messages: Array<{ id: number; sender: string; message: string; createdAt: string }>
  assets: Array<{ id: number; fileName: string; filePath: string }>
  invoices: Array<{ id: number; invoiceNumber: string; amount: number; status: string }>
}

const STATUS_OPTIONS = [
  { value: 'submitted', label: 'Submitted' },
  { value: 'under_review', label: 'Sedang Review' },
  { value: 'revision', label: 'Revisi' },
  { value: 'accepted', label: 'Diterima' },
  { value: 'rejected', label: 'Ditolak' },
  { value: 'published', label: 'Terbit' },
]

const PROGRESS_OPTIONS = [
  { value: 'belum_selesai', label: 'Belum Selesai' },
  { value: 'dalam_proses', label: 'Dalam Proses' },
  { value: 'selesai', label: 'Selesai' },
]

export default function SubmissionDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  const [submission, setSubmission] = useState<Submission | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [flash, setFlash] = useState('')

  const [status, setStatus] = useState('')
  const [adminNotes, setAdminNotes] = useState('')
  const [apcAmount, setApcAmount] = useState('')
  const [apcStatus, setApcStatus] = useState('')
  const [progressStatus, setProgressStatus] = useState('')
  const [progressNotes, setProgressNotes] = useState('')
  const [progressPercentage, setProgressPercentage] = useState('')
  const [reportText, setReportText] = useState('')
  const [adminMessage, setAdminMessage] = useState('')
  const [invoiceAmount, setInvoiceAmount] = useState('')

  const load = async () => {
    const res = await fetch(`/api/admin/submissions/${id}`)
    if (res.ok) {
      const data = await res.json()
      const s = data.submission
      setSubmission(s)
      setStatus(s.status)
      setAdminNotes(s.adminNotes || '')
      setApcAmount(String(s.apcAmount || 0))
      setApcStatus(s.apcStatus)
      setProgressStatus(s.progressStatus)
      setProgressNotes(s.progressNotes || '')
      setProgressPercentage(String(s.progressPercentage || 0))
    }
    setLoading(false)
  }

  useEffect(() => { load() }, [id])

  const save = async (extra: Record<string, string> = {}) => {
    setSaving(true)
    const res = await fetch(`/api/admin/submissions/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, adminNotes, apcAmount, apcStatus, progressStatus, progressNotes, progressPercentage, ...extra }),
    })
    if (res.ok) {
      setFlash('Berhasil disimpan!')
      setReportText('')
      setAdminMessage('')
      setInvoiceAmount('')
      await load()
      setTimeout(() => setFlash(''), 3000)
    }
    setSaving(false)
  }

  const deleteSubmission = async () => {
    if (!confirm('Hapus naskah ini? Tindakan tidak dapat dibatalkan.')) return
    await fetch(`/api/admin/submissions/${id}`, { method: 'DELETE' })
    router.push('/admin/submissions')
  }

  if (loading) return <div className="animate-pulse text-slate-400 p-8">Memuat...</div>
  if (!submission) return <div className="p-8 text-red-500">Naskah tidak ditemukan.</div>

  const uploadedFiles: string[] = submission.uploadedFiles ? JSON.parse(submission.uploadedFiles) : []

  return (
    <div className="space-y-8 max-w-5xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/admin/submissions" className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400 hover:text-slate-900">←</Link>
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight line-clamp-1">{submission.articleTitle}</h1>
            <p className="text-sm text-slate-500 mt-0.5">Naskah #{submission.id} · {submission.authorNames}</p>
          </div>
        </div>
        <button onClick={deleteSubmission} className="px-4 py-2 bg-red-50 text-red-600 border border-red-100 rounded-2xl text-xs font-bold uppercase tracking-widest hover:bg-red-100 transition-colors">Hapus</button>
      </div>

      {flash && <div className="bg-emerald-50 text-emerald-700 p-4 rounded-2xl text-sm font-bold border border-emerald-100">{flash}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-5">
            <h2 className="text-[11px] font-black uppercase tracking-widest text-slate-400">Identitas Naskah</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Penulis</span>
                <span className="font-bold text-slate-900">{submission.authorNames}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Institusi</span>
                <span className="font-bold text-slate-900">{submission.institution}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Email</span>
                <span className="font-bold text-slate-900">{submission.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">No. HP</span>
                <span className="font-bold text-slate-900">{submission.phoneNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Tracking Token</span>
                <a href={`/status/${submission.trackingToken}`} target="_blank" className="font-mono text-xs text-blue-600 hover:underline">{submission.trackingToken.slice(0, 16)}…</a>
              </div>
            </div>
            {submission.authorNotes && (
              <div className="bg-slate-50 rounded-2xl p-4 mt-4">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Pesan dari Penulis</p>
                <p className="text-sm text-slate-700">{submission.authorNotes}</p>
              </div>
            )}
          </div>

          {uploadedFiles.length > 0 && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
              <h2 className="text-[11px] font-black uppercase tracking-widest text-slate-400 mb-4">File Naskah</h2>
              <div className="space-y-2">
                {uploadedFiles.map((f, i) => (
                  <a key={i} href={f} target="_blank" className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-colors group">
                    <span className="text-lg">📄</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">File {i + 1}</p>
                      <p className="text-[10px] text-slate-400 truncate">{f.split('/').pop()}</p>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400 group-hover:text-slate-900">Buka ↗</span>
                  </a>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
            <h2 className="text-[11px] font-black uppercase tracking-widest text-slate-400">Tambah Laporan Progress</h2>
            <textarea value={reportText} onChange={e => setReportText(e.target.value)} placeholder="Tulis laporan atau update progress untuk penulis..." className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:border-slate-900 min-h-[100px] resize-none" />
            <button onClick={() => save({ reportText })} disabled={!reportText.trim() || saving} className="px-6 py-3 bg-slate-900 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-slate-800 disabled:opacity-40 transition-colors">
              Tambah Laporan
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
            <h2 className="text-[11px] font-black uppercase tracking-widest text-slate-400">Kirim Pesan ke Penulis</h2>
            {submission.messages.map(msg => (
              <div key={msg.id} className={`flex ${msg.sender === 'admin' ? 'justify-end' : 'justify-start'}`}>
                <div className={`p-3 rounded-2xl max-w-[80%] text-xs ${msg.sender === 'admin' ? 'bg-slate-900 text-white rounded-br-none' : 'bg-slate-100 text-slate-800 rounded-bl-none'}`}>
                  {msg.message}
                  <div className="text-[9px] opacity-50 mt-1">{new Date(msg.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</div>
                </div>
              </div>
            ))}
            <div className="flex gap-2 mt-4">
              <input type="text" value={adminMessage} onChange={e => setAdminMessage(e.target.value)} placeholder="Ketik pesan..." className="flex-1 p-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:border-slate-900" />
              <button onClick={() => save({ adminMessage })} disabled={!adminMessage.trim() || saving} className="px-5 py-3 bg-slate-900 text-white rounded-2xl text-xs font-bold disabled:opacity-40">Kirim</button>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
            <h2 className="text-[11px] font-black uppercase tracking-widest text-slate-400">Buat Invoice</h2>
            <div className="flex gap-3">
              <input type="number" value={invoiceAmount} onChange={e => setInvoiceAmount(e.target.value)} placeholder="Jumlah (Rp)" className="flex-1 p-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:border-slate-900" />
              <button onClick={() => save({ invoiceAmount })} disabled={!invoiceAmount || saving} className="px-6 py-3 bg-emerald-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-emerald-700 disabled:opacity-40 transition-colors">
                Buat Invoice
              </button>
            </div>
            {submission.invoices.map(inv => (
              <div key={inv.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl text-xs">
                <span className="font-bold text-slate-900">{inv.invoiceNumber}</span>
                <span className="font-bold text-slate-700">Rp {Number(inv.amount).toLocaleString('id-ID')}</span>
                <span className={`font-black uppercase ${inv.status === 'paid' ? 'text-emerald-600' : 'text-amber-500'}`}>{inv.status}</span>
                <a href={`/invoice/${inv.id}`} target="_blank" className="text-blue-600 hover:underline">Lihat ↗</a>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-5">
            <h2 className="text-[11px] font-black uppercase tracking-widest text-slate-400">Pengelolaan</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Status Naskah</label>
                <select value={status} onChange={e => setStatus(e.target.value)} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:border-slate-900 font-medium">
                  {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Progress</label>
                <select value={progressStatus} onChange={e => setProgressStatus(e.target.value)} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:border-slate-900 font-medium">
                  {PROGRESS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Keterangan Progress</label>
                <textarea value={progressNotes} onChange={e => setProgressNotes(e.target.value)} placeholder="Tulis keterangan progress..." className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:border-slate-900 resize-none min-h-[80px]" />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">APC (Rp)</label>
                <input type="number" value={apcAmount} onChange={e => setApcAmount(e.target.value)} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:border-slate-900" />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Status APC</label>
                <select value={apcStatus} onChange={e => setApcStatus(e.target.value)} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:border-slate-900 font-medium">
                  <option value="unpaid">Belum Bayar</option>
                  <option value="paid">Lunas</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Catatan Admin</label>
                <textarea value={adminNotes} onChange={e => setAdminNotes(e.target.value)} placeholder="Catatan internal admin..." className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:border-slate-900 resize-none min-h-[80px]" />
              </div>
            </div>
            <button onClick={() => save()} disabled={saving} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-800 transition-all disabled:opacity-60">
              {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-3">
            <h2 className="text-[11px] font-black uppercase tracking-widest text-slate-400 mb-4">Riwayat Progress</h2>
            {submission.reports.length > 0 ? submission.reports.map(r => (
              <div key={r.id} className="p-3 bg-slate-50 rounded-2xl text-xs">
                <p className="text-slate-700 font-medium">{r.reportText}</p>
                <p className="text-slate-400 mt-1">{new Date(r.createdAt).toLocaleString('id-ID')}</p>
              </div>
            )) : <p className="text-xs text-slate-400 italic">Belum ada laporan.</p>}
          </div>
        </div>
      </div>
    </div>
  )
}
