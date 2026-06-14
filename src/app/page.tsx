'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'

type FormErrors = Partial<Record<string, string>>

export default function SubmissionFormPage() {
  const router = useRouter()
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<FormErrors>({})
  const [hasError, setHasError] = useState(false)

  const [articleTitle, setArticleTitle] = useState('')
  const [authorNames, setAuthorNames] = useState('')
  const [institution, setInstitution] = useState('')
  const [email, setEmail] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [password, setPassword] = useState('')
  const [adminRequest, setAdminRequest] = useState('')
  const [signatureData, setSignatureData] = useState('')
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([])

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const placeholderRef = useRef<HTMLDivElement>(null)
  const drawingRef = useRef(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const initCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const rect = canvas.getBoundingClientRect()
    canvas.width = rect.width
    canvas.height = rect.height
    ctx.strokeStyle = '#064e3b'
    ctx.lineWidth = 1.8
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
  }, [])

  useEffect(() => {
    const timer = setTimeout(initCanvas, 50)
    window.addEventListener('resize', initCanvas)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('resize', initCanvas)
    }
  }, [initCanvas])

  const getPos = (e: MouseEvent | TouchEvent, canvas: HTMLCanvasElement) => {
    const r = canvas.getBoundingClientRect()
    if ('touches' in e && e.touches.length > 0) {
      return { x: e.touches[0].clientX - r.left, y: e.touches[0].clientY - r.top }
    }
    if ('offsetX' in e) return { x: e.offsetX, y: e.offsetY }
    return { x: 0, y: 0 }
  }

  const saveSig = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    setSignatureData(canvas.toDataURL('image/png'))
  }

  const clearSig = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height)
    if (placeholderRef.current) placeholderRef.current.style.opacity = '1'
    setSignatureData('')
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const onMouseDown = (e: MouseEvent) => {
      drawingRef.current = true
      const p = getPos(e, canvas)
      ctx.beginPath(); ctx.moveTo(p.x, p.y)
      if (placeholderRef.current) placeholderRef.current.style.opacity = '0'
    }
    const onMouseMove = (e: MouseEvent) => {
      if (!drawingRef.current) return
      const p = getPos(e, canvas)
      ctx.lineTo(p.x, p.y); ctx.stroke()
    }
    const onMouseUp = () => { drawingRef.current = false; saveSig() }
    const onMouseLeave = () => { drawingRef.current = false }

    const onTouchStart = (e: TouchEvent) => {
      e.preventDefault()
      drawingRef.current = true
      const p = getPos(e, canvas)
      ctx.beginPath(); ctx.moveTo(p.x, p.y)
      if (placeholderRef.current) placeholderRef.current.style.opacity = '0'
    }
    const onTouchMove = (e: TouchEvent) => {
      e.preventDefault()
      if (!drawingRef.current) return
      const p = getPos(e, canvas)
      ctx.lineTo(p.x, p.y); ctx.stroke()
    }
    const onTouchEnd = () => { drawingRef.current = false; saveSig() }

    canvas.addEventListener('mousedown', onMouseDown)
    canvas.addEventListener('mousemove', onMouseMove)
    canvas.addEventListener('mouseup', onMouseUp)
    canvas.addEventListener('mouseleave', onMouseLeave)
    canvas.addEventListener('touchstart', onTouchStart, { passive: false })
    canvas.addEventListener('touchmove', onTouchMove, { passive: false })
    canvas.addEventListener('touchend', onTouchEnd)

    return () => {
      canvas.removeEventListener('mousedown', onMouseDown)
      canvas.removeEventListener('mousemove', onMouseMove)
      canvas.removeEventListener('mouseup', onMouseUp)
      canvas.removeEventListener('mouseleave', onMouseLeave)
      canvas.removeEventListener('touchstart', onTouchStart)
      canvas.removeEventListener('touchmove', onTouchMove)
      canvas.removeEventListener('touchend', onTouchEnd)
    }
  }, [])

  const validate = (): FormErrors => {
    const errs: FormErrors = {}
    if (!articleTitle.trim()) errs.articleTitle = 'Judul artikel wajib diisi.'
    if (!authorNames.trim()) errs.authorNames = 'Nama penulis wajib diisi.'
    if (!institution.trim()) errs.institution = 'Asal institusi wajib diisi.'
    if (!email.trim()) errs.email = 'Email wajib diisi.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = 'Format email tidak valid.'
    if (!phoneNumber.trim()) errs.phoneNumber = 'Nomor HP wajib diisi.'
    if (!password) errs.password = 'Kata sandi pelacakan wajib diisi.'
    else if (password.length < 6) errs.password = 'Kata sandi minimal 6 karakter.'
    if (!signatureData) errs.signatureData = 'Tanda tangan wajib dibubuhkan.'
    return errs
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      setHasError(true)
      return
    }
    setErrors({})
    setHasError(false)
    setLoading(true)

    const formData = new FormData()
    formData.append('articleTitle', articleTitle)
    formData.append('authorNames', authorNames)
    formData.append('institution', institution)
    formData.append('email', email)
    formData.append('phoneNumber', phoneNumber)
    formData.append('password', password)
    formData.append('adminRequest', adminRequest)
    formData.append('signatureData', signatureData)
    uploadedFiles.forEach(f => formData.append('uploadedFiles', f))

    try {
      const res = await fetch('/api/submissions', { method: 'POST', body: formData })
      const data = await res.json()
      if (res.ok) {
        setSubmitted(true)
        if (data.waUrl) {
          window.location.href = data.waUrl
        }
      } else {
        setHasError(true)
        setErrors({ general: data.error || 'Terjadi kesalahan.' })
      }
    } catch {
      setHasError(true)
      setErrors({ general: 'Terjadi kesalahan koneksi.' })
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div className="wrap">
        <div className="card success-overlay">
          <div className="success-icon">✅</div>
          <h2>Artikel Berhasil Dikirim!</h2>
          <p>Data artikel Anda telah kami terima dan akan segera diproses oleh tim editorial Quantara Journal. Silakan gunakan fitur pelacakan untuk memantau statusnya.</p>
          <div style={{ marginTop: '1rem', display: 'flex', gap: '10px', justifyContent: 'center' }}>
            <button onClick={() => { setSubmitted(false); setArticleTitle(''); setAuthorNames(''); setInstitution(''); setEmail(''); setPhoneNumber(''); setPassword(''); setAdminRequest(''); setSignatureData(''); setUploadedFiles([]) }} className="btn-submit" style={{ margin: 0 }}>
              ✏️ Kirim Artikel Lain
            </button>
            <a href="/track" className="btn-submit" style={{ textDecoration: 'none', background: 'linear-gradient(135deg,#3b82f6,#2563eb)' }}>
              🔍 Lacak Sekarang
            </a>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="wrap">
      <div style={{ textAlign: 'right', marginBottom: '1rem' }}>
        <a href="/track" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#e2e8f0', color: '#475569', padding: '6px 12px', borderRadius: '6px', textDecoration: 'none', fontSize: '12px', fontWeight: 600 }}>
          🔍 Lacak Status Artikel
        </a>
      </div>

      <div className="hero">
        <div className="brand">
          <div className="brand-icon">📖</div>
          <div>
            <div className="brand-name">Quantara Journal</div>
            <div className="brand-sub">Research &amp; Publication Center</div>
          </div>
        </div>
        <h1>Pengiriman Artikel Jurnal</h1>
        <p>Lengkapi data artikel dan identitas penulis, unggah file sesuai ketentuan, lalu tandatangani sebagai bentuk persetujuan sebelum data dikirim.</p>
        <span className="badge">Form Pengiriman Artikel · {new Date().getFullYear()}</span>
      </div>

      {hasError && (
        <div className="alert-err">
          ⚠️ Terdapat kesalahan pengisian. Silakan periksa kembali form Anda.
          {errors.general && <p style={{ marginTop: 4 }}>{errors.general}</p>}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="card">
          <div className="section-label">Data Artikel &amp; Penulis</div>
          <div className="field">
            <label className="lbl" htmlFor="articleTitle">Judul artikel<span className="tag-required">*</span></label>
            <textarea id="articleTitle" value={articleTitle} onChange={e => setArticleTitle(e.target.value)} className="form-textarea" placeholder="Tuliskan judul artikel secara lengkap dan tepat" style={{ minHeight: 72 }} />
            {errors.articleTitle && <div className="error-msg">{errors.articleTitle}</div>}
          </div>
          <div className="field">
            <label className="lbl" htmlFor="authorNames">Nama penulis<span className="tag-required">*</span></label>
            <input id="authorNames" type="text" value={authorNames} onChange={e => setAuthorNames(e.target.value)} className="form-input" placeholder="Contoh: Acep Roni, Iqbal Ramadhan" />
            {errors.authorNames && <div className="error-msg">{errors.authorNames}</div>}
          </div>
          <div className="grid2">
            <div className="field">
              <label className="lbl" htmlFor="institution">Asal institusi<span className="tag-required">*</span></label>
              <input id="institution" type="text" value={institution} onChange={e => setInstitution(e.target.value)} className="form-input" placeholder="Nama institusi penulis" />
              {errors.institution && <div className="error-msg">{errors.institution}</div>}
            </div>
            <div className="field">
              <label className="lbl" htmlFor="phoneNumber">Nomor HP / WA<span className="tag-required">*</span></label>
              <input id="phoneNumber" type="text" value={phoneNumber} onChange={e => setPhoneNumber(e.target.value)} className="form-input" placeholder="Digunakan untuk login pelacakan" />
              {errors.phoneNumber && <div className="error-msg">{errors.phoneNumber}</div>}
            </div>
          </div>
          <div className="grid2">
            <div className="field">
              <label className="lbl" htmlFor="email">Email<span className="tag-required">*</span></label>
              <input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} className="form-input" placeholder="Digunakan untuk login pelacakan" />
              {errors.email && <div className="error-msg">{errors.email}</div>}
            </div>
            <div className="field">
              <label className="lbl" htmlFor="password">Kata Sandi (Untuk Pelacakan)<span className="tag-required">*</span></label>
              <input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} className="form-input" placeholder="Buat sandi min. 6 karakter" />
              {errors.password && <div className="error-msg">{errors.password}</div>}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="section-label">Unggah File (Bisa lebih dari 1)</div>
          <div className="file-area">
            <span style={{ fontSize: 22, color: '#047857' }}>📄</span>
            <div style={{ flexGrow: 1 }}>
              <label htmlFor="uploadedFiles" style={{ cursor: 'pointer' }}>Pilih file .doc / .docx / .pdf</label>
              <input
                ref={fileInputRef}
                id="uploadedFiles"
                type="file"
                accept=".doc,.docx,.pdf"
                multiple
                style={{ display: 'none' }}
                onChange={e => setUploadedFiles(Array.from(e.target.files || []))}
              />
              <p className="file-hint">Format: .doc / .docx / .pdf · Maks 10 MB per file</p>
              {uploadedFiles.map((f, i) => (
                <p key={i} className="file-name">✓ {f.name}</p>
              ))}
            </div>
          </div>
        </div>

        <div className="request-card">
          <span className="request-tag">📢 Pesan ke Admin</span>
          <div className="section-label">Kotak Permintaan</div>
          <div className="field">
            <label className="lbl" htmlFor="reqMsg">Pesan / detail permintaan (Opsional)</label>
            <textarea
              id="reqMsg"
              value={adminRequest}
              onChange={e => setAdminRequest(e.target.value)}
              className="form-textarea"
              placeholder="Tuliskan permintaan atau pertanyaan Anda secara jelas..."
              style={{ minHeight: 90 }}
              maxLength={500}
            />
            <div className="char-count"><span>{adminRequest.length}</span> / 500 karakter</div>
          </div>
        </div>

        <div className="card">
          <div className="section-label">Tanda Tangan Persetujuan</div>
          <div className="sig-area" id="sigArea">
            <canvas ref={canvasRef} />
            <div ref={placeholderRef} className="sig-placeholder">
              <span style={{ fontSize: 20 }}>✍️</span>
              Tanda tangani di sini
            </div>
          </div>
          <div className="sig-actions">
            <button type="button" className="btn-clear" onClick={clearSig}>Ulangi tanda tangan</button>
          </div>
          {errors.signatureData && <div className="error-msg">{errors.signatureData}</div>}
        </div>

        <div className="submit-row">
          <div className="submit-hint">
            Periksa kembali seluruh data sebelum mengirim.<br />
            Pastikan email dan kata sandi Anda ingat untuk melacak artikel.
          </div>
          <button type="submit" className="btn-submit" disabled={loading} style={{ opacity: loading ? 0.6 : 1 }}>
            {loading ? '⏳' : '✉️'}
            <span>{loading ? 'Mengirim...' : 'Setuju, simpan, dan kirim'}</span>
          </button>
        </div>
      </form>
    </div>
  )
}
