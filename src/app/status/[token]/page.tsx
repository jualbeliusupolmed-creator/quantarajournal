'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'

type Submission = {
  id: number
  articleTitle: string
  authorNames: string
  status: string
  progressStatus: string
  progressNotes: string | null
  apcStatus: string
}

const STATUS_TEXT: Record<string, string> = {
  selesai: 'Selesai',
  dalam_proses: 'Dalam Proses',
  belum_selesai: 'Belum Selesai',
}
const STATUS_DOT: Record<string, string> = {
  selesai: 'bg-emerald-500',
  dalam_proses: 'bg-amber-500',
  belum_selesai: 'bg-slate-500',
}

export default function PublicStatusPage() {
  const params = useParams()
  const token = params.token as string
  const [submission, setSubmission] = useState<Submission | null>(null)
  const [notFound, setNotFound] = useState(false)

  const load = async () => {
    const res = await fetch(`/api/status/${token}`)
    if (res.ok) {
      const data = await res.json()
      setSubmission(data.submission)
    } else {
      setNotFound(true)
    }
  }

  useEffect(() => {
    load()
    const interval = setInterval(load, 5000)
    return () => clearInterval(interval)
  }, [token])

  if (notFound) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-4 text-center">
        <p className="text-slate-500">Naskah tidak ditemukan atau token tidak valid.</p>
        <a href="/track" className="mt-4 inline-block text-sm font-bold text-slate-900 hover:underline">Pergi ke Dashboard Penulis</a>
      </div>
    )
  }

  if (!submission) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-4 text-center">
        <div className="animate-pulse text-slate-400">Memuat...</div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto py-12 px-4">
      <div className="bg-white rounded-[32px] shadow-2xl overflow-hidden border border-slate-100">
        <div className="bg-emerald-600 p-8 text-white">
          <h2 className="text-2xl font-bold">Status Naskah Publik</h2>
          <p className="opacity-80 text-sm mt-1">Informasi status naskah real-time</p>
        </div>

        <div className="p-8 space-y-8">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 rounded-2xl bg-slate-50 flex items-center justify-center text-emerald-600 text-3xl font-black shadow-inner">
              {submission.articleTitle.charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900 leading-tight">{submission.articleTitle}</h3>
              <p className="text-slate-500 text-sm mt-1">{submission.authorNames}</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Update Progres</span>
              <span className="flex items-center gap-2 text-sm font-black text-slate-900">
                <span className={`w-2 h-2 rounded-full ${STATUS_DOT[submission.progressStatus] || 'bg-slate-500'}`}></span>
                {STATUS_TEXT[submission.progressStatus] || submission.progressStatus}
              </span>
            </div>
            {submission.progressNotes && (
              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                <p className="text-slate-600 text-sm leading-relaxed">{submission.progressNotes}</p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Status Saat Ini</p>
              <p className="text-lg font-black text-slate-900 mt-1 capitalize">{submission.status.replace(/_/g, ' ')}</p>
            </div>
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Pembayaran (APC)</p>
              <p className={`text-lg font-black mt-1 uppercase ${submission.apcStatus === 'paid' ? 'text-emerald-500' : 'text-amber-500'}`}>
                {submission.apcStatus === 'paid' ? 'Lunas' : 'Belum Lunas'}
              </p>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 flex justify-center">
            <a href="/track" className="text-sm font-bold text-slate-400 hover:text-emerald-600 transition-colors flex items-center gap-2">
              🔗 Masuk ke Dashboard Penulis
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
