'use client'

import { useState, useEffect, useRef } from 'react'

type Submission = {
  id: number
  articleTitle: string
  authorNames: string
  email: string
  status: string
  progressStatus: string
  progressNotes: string | null
  apcAmount: number
  apcStatus: string
  uploadedFiles: string | null
  updatedAt: string
}

type Report = { id: number; reportText: string; createdAt: string }
type Message = { id: number; sender: string; message: string; createdAt: string }
type Asset = { id: number; fileName: string; filePath: string; createdAt: string }
type Invoice = { id: number; invoiceNumber: string; amount: number; status: string; dueDate: string | null }

type FullSubmission = Submission & {
  reports: Report[]
  messages: Message[]
  assets: Asset[]
  invoices: Invoice[]
}

const STATUS_COLOR: Record<string, string> = {
  selesai: 'bg-emerald-500',
  dalam_proses: 'bg-amber-500',
  belum_selesai: 'bg-slate-500',
}
const STATUS_LABEL: Record<string, string> = {
  selesai: 'Selesai',
  dalam_proses: 'Dalam Proses',
  belum_selesai: 'Belum Selesai',
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export default function TrackPage() {
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [selected, setSelected] = useState<FullSubmission | null>(null)
  const [activeTab, setActiveTab] = useState('progress')
  const [errorMessage, setErrorMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [chatMessage, setChatMessage] = useState('')
  const [sendingChat, setSendingChat] = useState(false)
  const [flashMsg, setFlashMsg] = useState('')
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const loadFull = async (sub: Submission) => {
    const res = await fetch(`/api/admin/submissions/${sub.id}`, { credentials: 'omit' })
    if (res.ok) {
      const data = await res.json()
      setSelected(data.submission)
    } else {
      setSelected({ ...sub, reports: [], messages: [], assets: [], invoices: [] })
    }
  }

  const loadSubmissionPublic = async (id: number) => {
    const res = await fetch(`/api/track/submission/${id}`)
    if (res.ok) {
      const data = await res.json()
      setSelected(data.submission)
    }
  }

  useEffect(() => {
    if (selected) {
      pollRef.current = setInterval(() => {
        loadSubmissionPublic(selected.id)
      }, 5000)
    }
    return () => { if (pollRef.current) clearInterval(pollRef.current) }
  }, [selected?.id])

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorMessage('')
    try {
      const res = await fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      })
      const data = await res.json()
      if (res.ok) {
        setSubmissions(data.submissions)
        const first = data.submissions[0]
        setSelected({ ...first, reports: [], messages: [], assets: [], invoices: [] })
        loadFull(first)
      } else {
        setErrorMessage(data.error || 'Gagal.')
      }
    } catch {
      setErrorMessage('Terjadi kesalahan koneksi.')
    } finally {
      setLoading(false)
    }
  }

  const selectSubmission = (sub: Submission) => {
    setActiveTab('progress')
    setSelected({ ...sub, reports: [], messages: [], assets: [], invoices: [] })
    loadFull(sub)
  }

  const sendMessage = async () => {
    if (!selected || !chatMessage.trim()) return
    setSendingChat(true)
    try {
      await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ submissionId: selected.id, message: chatMessage }),
      })
      setChatMessage('')
      await loadFull(selected)
    } finally {
      setSendingChat(false)
    }
  }

  const uploadFiles = async (files: File[], type: 'documents' | 'assets') => {
    if (!selected || files.length === 0) return
    const fd = new FormData()
    fd.append('submissionId', String(selected.id))
    fd.append('type', type)
    files.forEach(f => fd.append('files', f))
    const res = await fetch('/api/upload', { method: 'POST', body: fd })
    if (res.ok) {
      setFlashMsg(type === 'assets' ? 'Aset berhasil diunggah!' : 'Dokumen berhasil ditambahkan!')
      await loadFull(selected)
      setTimeout(() => setFlashMsg(''), 3000)
    }
  }

  const logout = () => {
    setSubmissions([])
    setSelected(null)
    setPassword('')
    setErrorMessage('')
    if (pollRef.current) clearInterval(pollRef.current)
  }

  if (!selected) {
    return (
      <div className="max-w-4xl mx-auto py-8 px-4">
        <div className="text-right mb-8">
          <a href="/" className="inline-flex items-center gap-2 px-4 py-2 bg-slate-200 text-slate-700 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-slate-300 transition-all">
            ← Kembali ke Beranda
          </a>
        </div>
        <div className="text-center mb-12 space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-full text-[10px] font-bold uppercase tracking-[0.2em] mb-4">
            🔒 Secure Author Dashboard
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900">Lacak Naskah Anda</h1>
          <p className="text-slate-500 font-medium max-w-xl mx-auto">Pantau proses penelaahan dan penerbitan naskah Anda secara real-time.</p>
        </div>
        <div className="bg-white rounded-[2.5rem] border border-slate-200/60 shadow-sm p-10 max-w-md mx-auto">
          {errorMessage && (
            <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-sm font-medium mb-6 border border-red-100">
              {errorMessage}
            </div>
          )}
          <form onSubmit={handleTrack} className="space-y-6">
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Email / No. HP</label>
              <input type="text" value={identifier} onChange={e => setIdentifier(e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-slate-900 font-medium text-sm text-slate-900" placeholder="Masukkan email atau no. HP" required />
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Kata Sandi</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-slate-900 font-medium text-sm text-slate-900" placeholder="Masukkan kata sandi pelacakan" required />
            </div>
            <button type="submit" disabled={loading} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-xl disabled:opacity-60">
              {loading ? 'Memuat...' : 'Akses Dashboard →'}
            </button>
          </form>
        </div>
      </div>
    )
  }

  const uploadedFilesList: string[] = selected.uploadedFiles ? JSON.parse(selected.uploadedFiles) : []

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="text-right mb-8">
        <a href="/" className="inline-flex items-center gap-2 px-4 py-2 bg-slate-200 text-slate-700 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-slate-300 transition-all">
          ← Kembali ke Beranda
        </a>
      </div>

      <div className="text-center mb-16 space-y-4">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-full text-[10px] font-bold uppercase tracking-[0.2em] mb-4">
          🔒 Secure Author Dashboard
        </div>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 line-clamp-2">{selected.articleTitle.slice(0, 50)}{selected.articleTitle.length > 50 ? '...' : ''}</h1>
        <p className="text-slate-500 font-medium max-w-xl mx-auto">Pantau progres penelaahan naskah jurnal Anda secara real-time.</p>
      </div>

      <div className="space-y-8">
        {submissions.length > 1 && (
          <div className="flex items-center gap-3 overflow-x-auto pb-2">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">Naskah Anda:</span>
            {submissions.map(sub => (
              <button key={sub.id} onClick={() => selectSubmission(sub)}
                className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all whitespace-nowrap ${selected.id === sub.id ? 'bg-emerald-600 text-white shadow-lg' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>
                #{sub.id} - {sub.articleTitle.slice(0, 20)}{sub.articleTitle.length > 20 ? '...' : ''}
              </button>
            ))}
          </div>
        )}

        <div className="bg-[#1D1D1F] text-white p-10 rounded-[2.5rem] flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-2xl">
          <div>
            <p className="text-[10px] font-bold opacity-40 uppercase tracking-[0.2em] mb-2">Naskah #{selected.id}</p>
            <h2 className="text-2xl font-bold tracking-tight leading-snug">{selected.articleTitle}</h2>
            <p className="text-slate-400 mt-3 font-medium flex items-center gap-2 text-sm">
              👤 {selected.authorNames} &bull; {selected.email}
            </p>
          </div>
          <div className="flex flex-col items-end gap-4 shrink-0">
            <div className="flex items-center gap-3">
              <button onClick={logout} className="p-3 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-all" title="Keluar">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>
              </button>
              <div className={`px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest ${STATUS_COLOR[selected.progressStatus] || 'bg-slate-500'} text-white shadow-lg`}>
                {STATUS_LABEL[selected.progressStatus] || selected.progressStatus}
              </div>
            </div>
            <p className="text-[10px] opacity-40 font-medium">Update: {formatDate(selected.updatedAt)}</p>
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {[
            { key: 'progress', label: 'Progress' },
            { key: 'aset', label: 'Aset Klien' },
            { key: 'dokumen', label: 'Dokumen' },
            { key: 'kwitansi', label: 'Kwitansi' },
            { key: 'chat', label: 'Chat' },
          ].map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold text-[11px] uppercase tracking-widest whitespace-nowrap transition-all ${activeTab === tab.key ? 'bg-slate-900 text-white shadow-xl' : 'bg-white text-slate-500 border border-slate-200 hover:border-slate-400'}`}>
              {tab.label}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-[2.5rem] border border-slate-200/60 shadow-sm p-10 space-y-8 min-h-[400px]">
          {activeTab === 'progress' && (
            <div>
              <h3 className="text-xl font-bold text-slate-900">Riwayat &amp; Progress Laporan</h3>
              <p className="text-sm text-slate-500 mt-1">Timeline perjalanan naskah Anda yang diupdate oleh tim kami.</p>
              {selected.progressNotes && (
                <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-3xl mt-6">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center text-xs">✏️</div>
                    <span className="text-[10px] font-black text-emerald-700 uppercase tracking-[0.2em]">Keterangan Progres Saat Ini</span>
                  </div>
                  <p className="text-slate-700 font-medium leading-relaxed">{selected.progressNotes}</p>
                </div>
              )}
              <div className="mt-8 space-y-6">
                {(selected.reports || []).length > 0 ? (
                  <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
                    {selected.reports.map(report => (
                      <div key={report.id} className="relative flex items-center justify-between group is-active">
                        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-emerald-600 text-white shadow shrink-0">🕐</div>
                        <div className="w-[calc(100%-4rem)] bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                          <div className="flex items-center justify-between mb-1">
                            <div className="font-bold text-slate-900 text-sm">Update Sistem</div>
                            <time className="text-xs font-medium text-amber-500">{formatDate(report.createdAt)}</time>
                          </div>
                          <div className="text-slate-500 text-sm leading-relaxed">{report.reportText}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 border border-slate-200 rounded-3xl flex flex-col items-center justify-center text-center">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mb-4 text-2xl">🕐</div>
                    <h4 className="text-sm font-bold text-slate-700">Belum ada riwayat laporan</h4>
                    <p className="text-xs text-slate-500 mt-1 max-w-sm">Tim kami belum mempublikasikan laporan progres untuk naskah ini.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'aset' && (
            <div>
              <h3 className="text-xl font-bold text-slate-900">Aset Klien</h3>
              <p className="text-sm text-slate-500 mt-1">Daftar lampiran aset tambahan yang diperlukan untuk publikasi (opsional).</p>
              <div className="mt-8 space-y-4">
                {(selected.assets || []).length > 0 ? selected.assets.map(asset => (
                  <div key={asset.id} className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center">📦</div>
                      <div>
                        <p className="text-xs font-bold text-slate-900">{asset.fileName}</p>
                        <p className="text-[10px] text-slate-400">{new Date(asset.createdAt).toLocaleDateString('id-ID')}</p>
                      </div>
                    </div>
                    <a href={asset.filePath} target="_blank" className="px-4 py-2 bg-slate-900 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-slate-800 transition-all">Buka</a>
                  </div>
                )) : (
                  <div className="p-8 border border-slate-200 rounded-3xl text-center">
                    <p className="text-sm text-slate-500 italic">Tidak ada aset tambahan.</p>
                  </div>
                )}
              </div>
              <div className="mt-8 pt-8 border-t border-slate-100">
                {flashMsg && activeTab === 'aset' && <div className="bg-emerald-50 text-emerald-600 p-4 rounded-xl text-sm mb-4">{flashMsg}</div>}
                <form onSubmit={e => { e.preventDefault(); const input = e.currentTarget.querySelector('input[type=file]') as HTMLInputElement; uploadFiles(Array.from(input?.files || []), 'assets'); input.value = '' }} className="bg-slate-50 border border-slate-200 border-dashed rounded-3xl p-6 text-center">
                  <p className="text-sm font-bold text-slate-900 mb-2">Unggah Aset Tambahan Baru</p>
                  <p className="text-xs text-slate-500 mb-4">Maks 20MB per file. Anda bisa memilih lebih dari satu file.</p>
                  <input type="file" multiple className="block w-full text-sm text-slate-500 file:mr-4 file:py-2.5 file:px-6 file:rounded-xl file:border-0 file:text-xs file:font-bold file:uppercase file:tracking-widest file:bg-slate-900 file:text-white mb-4" required />
                  <button type="submit" className="bg-emerald-500 text-white rounded-xl px-6 py-3 text-xs font-bold uppercase tracking-widest hover:bg-emerald-600 transition-colors shadow-lg">Simpan Aset Baru</button>
                </form>
              </div>
            </div>
          )}

          {activeTab === 'dokumen' && (
            <div className="space-y-6">
              <h3 className="text-xl font-bold text-slate-900">Dokumen Naskah</h3>
              <p className="text-sm text-slate-500 mt-1">Daftar dokumen utama yang telah Anda unggah ke sistem.</p>
              {uploadedFilesList.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {uploadedFilesList.map((file, idx) => (
                    <a key={idx} href={file} target="_blank" className="flex items-center justify-between p-5 bg-slate-50 hover:bg-white border border-transparent hover:border-slate-200 rounded-2xl transition-all group shadow-sm hover:shadow-lg">
                      <div className="flex items-center gap-4 overflow-hidden">
                        <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm shrink-0">📄</div>
                        <div className="truncate">
                          <p className="text-[12px] font-bold text-slate-900 truncate">File Naskah {idx + 1}</p>
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1 truncate">{file.split('/').pop()}</p>
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              ) : (
                <div className="p-8 border border-slate-200 rounded-3xl text-center">
                  <p className="text-sm text-slate-500 italic">Tidak ada dokumen naskah.</p>
                </div>
              )}
              <div className="mt-8 pt-8 border-t border-slate-100">
                {flashMsg && activeTab === 'dokumen' && <div className="bg-emerald-50 text-emerald-600 p-4 rounded-xl text-sm mb-4">{flashMsg}</div>}
                <form onSubmit={e => { e.preventDefault(); const input = e.currentTarget.querySelector('input[type=file]') as HTMLInputElement; uploadFiles(Array.from(input?.files || []), 'documents'); input.value = '' }} className="bg-slate-50 border border-slate-200 border-dashed rounded-3xl p-6 text-center">
                  <p className="text-sm font-bold text-slate-900 mb-2">Tambahkan Dokumen Revisi / Naskah Baru</p>
                  <p className="text-xs text-slate-500 mb-4">Format .doc, .docx, atau .pdf (Maks 10MB per file).</p>
                  <input type="file" multiple accept=".doc,.docx,.pdf" className="block w-full text-sm text-slate-500 file:mr-4 file:py-2.5 file:px-6 file:rounded-xl file:border-0 file:text-xs file:font-bold file:uppercase file:tracking-widest file:bg-slate-900 file:text-white mb-4" required />
                  <button type="submit" className="bg-emerald-500 text-white rounded-xl px-6 py-3 text-xs font-bold uppercase tracking-widest hover:bg-emerald-600 transition-colors shadow-lg">Unggah Dokumen</button>
                </form>
              </div>
            </div>
          )}

          {activeTab === 'kwitansi' && (
            <div>
              <h3 className="text-xl font-bold text-slate-900">Kwitansi &amp; Invoice</h3>
              <p className="text-sm text-slate-500 mt-1">Riwayat tagihan dan status pembayaran projek Anda.</p>
              <div className="bg-[#1D1D1F] text-white p-8 rounded-[2rem] mt-6">
                <p className="text-[10px] opacity-40 uppercase tracking-[0.2em] mb-2">Total Nilai Tagihan (APC)</p>
                <p className="text-4xl font-black">Rp {Number(selected.apcAmount || 0).toLocaleString('id-ID')}</p>
                <div className="flex items-center gap-2 mt-4">
                  {selected.apcStatus === 'paid' ? (
                    <><div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]"></div><p className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">Paid / Lunas</p></>
                  ) : (
                    <><div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></div><p className="text-[10px] font-bold uppercase tracking-widest text-amber-400">Unpaid / Belum Bayar</p></>
                  )}
                </div>
              </div>
              <div className="mt-8 space-y-3">
                {(selected.invoices || []).length > 0 ? selected.invoices.map(inv => (
                  <div key={inv.id} className="flex items-center justify-between p-5 bg-slate-50 hover:bg-white border border-transparent hover:border-slate-200 rounded-2xl transition-all shadow-sm hover:shadow-xl">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm">📋</div>
                      <div>
                        <p className="text-[12px] font-bold text-slate-900 uppercase">{inv.invoiceNumber}</p>
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Jatuh tempo: {inv.dueDate ? new Date(inv.dueDate).toLocaleDateString('id-ID') : '-'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className={`text-[10px] font-black uppercase tracking-widest ${inv.status === 'paid' ? 'text-emerald-500' : 'text-amber-500'}`}>{inv.status}</span>
                      <a href={`/invoice/${inv.id}`} target="_blank" className="p-2 text-slate-300 hover:text-slate-900 transition-colors">⬇</a>
                    </div>
                  </div>
                )) : (
                  <div className="p-8 border border-slate-200 rounded-3xl text-center">
                    <p className="text-sm text-slate-500 italic">Belum ada invoice/kwitansi yang diterbitkan.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'chat' && (
            <div className="flex flex-col h-full">
              <h3 className="text-xl font-bold text-slate-900">Live Chat dengan Tim Redaksi</h3>
              <p className="text-sm text-slate-500 mt-1">Gunakan fitur ini untuk berdiskusi langsung dengan tim editorial kami.</p>
              <div className="mt-6 flex-1 bg-slate-50 border border-slate-200 rounded-3xl p-6 flex flex-col min-h-[400px]">
                <div className="flex-1 overflow-y-auto space-y-4 mb-4" style={{ maxHeight: 300 }}>
                  {(selected.messages || []).length > 0 ? selected.messages.map(msg => (
                    <div key={msg.id} className={`flex ${msg.sender === 'author' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`p-4 rounded-2xl max-w-[80%] text-sm ${msg.sender === 'author' ? 'bg-slate-900 text-white rounded-br-none' : 'bg-white border border-slate-200 text-slate-800 shadow-sm rounded-bl-none'}`}>
                        {msg.message}
                        <div className="text-[9px] opacity-50 mt-1">{new Date(msg.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</div>
                      </div>
                    </div>
                  )) : (
                    <div className="h-full flex items-center justify-center text-slate-400 text-xs italic">
                      Belum ada percakapan. Mulai obrolan sekarang!
                    </div>
                  )}
                </div>
                <div className="flex gap-2">
                  <input type="text" value={chatMessage} onChange={e => setChatMessage(e.target.value)} onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()} className="flex-1 bg-white border border-slate-200 rounded-2xl px-5 py-4 text-sm outline-none focus:border-slate-900" placeholder="Ketik pesan Anda..." />
                  <button onClick={sendMessage} disabled={sendingChat} className="bg-slate-900 text-white rounded-2xl px-6 flex items-center justify-center hover:bg-slate-800 transition-colors disabled:opacity-60">
                    →
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="bg-slate-900 text-white rounded-[2.5rem] p-10 lg:p-16 space-y-10 relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/20 rounded-full blur-[100px] -mr-32 -mt-32"></div>
          <div className="grid lg:grid-cols-2 gap-12 relative z-10">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 rounded-full text-[10px] font-bold uppercase tracking-widest text-emerald-400">Feedback Loop</div>
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight leading-tight">Proses Selesai.<br />Bagaimana Pengalaman Anda?</h2>
              <p className="text-slate-400 text-lg font-medium leading-relaxed">Bagikan pendapat Anda tentang proses penerbitan kami. Testimoni Anda membantu kami terus berkembang.</p>
            </div>
            <form className="space-y-6 bg-white/5 p-8 rounded-3xl border border-white/10">
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Rating Pengalaman</label>
                <div className="flex gap-2">
                  {[1,2,3,4,5].map(i => (
                    <button key={i} type="button" className="w-12 h-12 rounded-xl flex items-center justify-center transition-all bg-emerald-500 text-white hover:scale-110">⭐</button>
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Pesan / Kesan</label>
                <textarea placeholder="Tuliskan pengalaman Anda menggunakan layanan Quantara Journal..." className="w-full p-5 bg-white/5 border border-white/10 rounded-2xl outline-none focus:border-emerald-500 text-white font-medium text-sm h-32 resize-none" />
              </div>
              <button type="submit" className="w-full py-5 bg-white text-slate-900 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-100 transition-all shadow-xl">Kirim Ulasan Sekarang</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
