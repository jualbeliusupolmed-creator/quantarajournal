'use client'

import { useState, useEffect } from 'react'

type Settings = Record<string, string | number | boolean | null>

const TABS = [
  { key: 'identity', label: 'Identitas Jurnal' },
  { key: 'accreditation', label: 'Akreditasi' },
  { key: 'apc', label: 'Biaya Publikasi' },
  { key: 'company', label: 'Perusahaan' },
  { key: 'bank', label: 'Bank & Kwitansi' },
  { key: 'policy', label: 'Kebijakan' },
  { key: 'contact', label: 'Kontak' },
  { key: 'social', label: 'Media Sosial' },
  { key: 'branding', label: 'Branding' },
]

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings>({})
  const [activeTab, setActiveTab] = useState('identity')
  const [saving, setSaving] = useState(false)
  const [flash, setFlash] = useState('')

  const load = async () => {
    const res = await fetch('/api/admin/settings')
    if (res.ok) setSettings((await res.json()).settings)
  }

  useEffect(() => { load() }, [])

  const save = async () => {
    setSaving(true)
    const fd = new FormData()
    Object.entries(settings).forEach(([k, v]) => {
      if (v !== null && v !== undefined) fd.append(k, String(v))
    })
    const res = await fetch('/api/admin/settings', { method: 'PUT', body: fd })
    if (res.ok) {
      setFlash('Pengaturan berhasil disimpan!')
      setTimeout(() => setFlash(''), 3000)
    }
    setSaving(false)
  }

  const set = (key: string, value: string) => setSettings(p => ({ ...p, [key]: value }))

  const Field = ({ label, name, type = 'text', placeholder = '', textarea = false }: { label: string; name: string; type?: string; placeholder?: string; textarea?: boolean }) => (
    <div>
      <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">{label}</label>
      {textarea ? (
        <textarea value={String(settings[name] || '')} onChange={e => set(name, e.target.value)} placeholder={placeholder} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:border-slate-900 min-h-[100px] resize-none font-medium" />
      ) : (
        <input type={type} value={String(settings[name] || '')} onChange={e => set(name, e.target.value)} placeholder={placeholder} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:border-slate-900 font-medium" />
      )}
    </div>
  )

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Pengaturan Jurnal</h1>
        <p className="text-slate-500 mt-1 font-medium">Konfigurasi identitas, branding, dan kebijakan jurnal.</p>
      </div>

      {flash && <div className="bg-emerald-50 text-emerald-700 p-4 rounded-2xl text-sm font-bold border border-emerald-100">{flash}</div>}

      <div className="flex gap-2 flex-wrap">
        {TABS.map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className={`px-5 py-2.5 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all ${activeTab === tab.key ? 'bg-slate-900 text-white shadow-lg' : 'bg-white text-slate-500 border border-slate-200 hover:border-slate-400'}`}>
            {tab.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-5">
        {activeTab === 'identity' && (
          <>
            <Field label="Nama Jurnal" name="journalName" placeholder="Quantara Journal" />
            <Field label="Singkatan" name="journalAbbrev" placeholder="QJ" />
            <Field label="Tagline" name="journalTagline" placeholder="Pusat Publikasi Ilmiah..." />
            <div className="grid grid-cols-2 gap-4">
              <Field label="e-ISSN" name="issnOnline" placeholder="xxxx-xxxx" />
              <Field label="p-ISSN" name="issnPrint" placeholder="xxxx-xxxx" />
            </div>
            <Field label="Penerbit" name="publisher" placeholder="Nama penerbit" />
            <Field label="Website" name="website" placeholder="https://jurnal.ac.id" />
            <Field label="Email Redaksi" name="email" type="email" placeholder="redaksi@jurnal.ac.id" />
            <Field label="Tentang Jurnal" name="about" textarea placeholder="Deskripsi jurnal..." />
            <Field label="Ruang Lingkup" name="scope" textarea placeholder="Bidang keilmuan yang diterima..." />
          </>
        )}

        {activeTab === 'accreditation' && (
          <>
            <Field label="Peringkat Akreditasi (misal: Sinta 2)" name="accreditationRank" placeholder="Sinta 2" />
            <Field label="Nomor Akreditasi" name="accreditationNumber" placeholder="No. xxx/..." />
            <Field label="Tahun Akreditasi" name="accreditationYear" placeholder="2024" />
            <Field label="DOI Prefix" name="doiPrefix" placeholder="10.xxxxx" />
          </>
        )}

        {activeTab === 'apc' && (
          <>
            <Field label="Biaya APC (Rp)" name="apcAmount" type="number" placeholder="500000" />
            <Field label="Mata Uang" name="apcCurrency" placeholder="IDR" />
            <div className="flex items-center gap-3">
              <input type="checkbox" id="apcWaiver" checked={!!settings.apcWaiverAvailable} onChange={e => set('apcWaiverAvailable', e.target.checked ? 'true' : 'false')} className="w-5 h-5 rounded" />
              <label htmlFor="apcWaiver" className="text-sm font-bold text-slate-700">Tersedia Keringanan APC</label>
            </div>
          </>
        )}

        {activeTab === 'company' && (
          <>
            <Field label="Tagline Perusahaan" name="companyTagline" placeholder="Pusat Riset & Publikasi..." />
            <Field label="Alamat" name="companyAddress" textarea placeholder="Jl. ..." />
            <Field label="No. Telepon" name="companyPhone" placeholder="+62..." />
            <Field label="NPWP" name="companyNpwp" placeholder="xx.xxx.xxx.x-xxx.xxx" />
          </>
        )}

        {activeTab === 'bank' && (
          <>
            <Field label="Nama Bank" name="bankName" placeholder="BCA / BNI / Mandiri" />
            <Field label="Nama Rekening" name="bankAccountName" placeholder="PT. Quantara Center" />
            <Field label="Nomor Rekening" name="bankAccountNumber" placeholder="xxx-xxxx-xxxx" />
            <Field label="Catatan Kwitansi" name="invoiceNotes" textarea placeholder="Catatan pada kwitansi..." />
            <Field label="Syarat & Ketentuan" name="invoiceTerms" textarea placeholder="Pembayaran dilakukan dalam 14 hari..." />
          </>
        )}

        {activeTab === 'policy' && (
          <>
            <Field label="Maks. Ukuran File (MB)" name="submissionMaxFileMb" type="number" placeholder="10" />
            <Field label="Maks. Halaman" name="submissionMaxPages" type="number" placeholder="30" />
            <Field label="Format yang Diizinkan" name="submissionAllowedFormats" placeholder="doc,docx,pdf" />
            <div className="grid grid-cols-2 gap-4">
              <Field label="Min. Hari Review" name="reviewMinDays" type="number" placeholder="14" />
              <Field label="Maks. Hari Review" name="reviewMaxDays" type="number" placeholder="60" />
            </div>
          </>
        )}

        {activeTab === 'contact' && (
          <>
            <Field label="WhatsApp Support" name="supportWhatsapp" placeholder="+62..." />
            <Field label="Email Support" name="supportEmail" type="email" placeholder="support@jurnal.ac.id" />
            <Field label="Jam Layanan" name="officeHours" placeholder="Senin-Jumat, 08.00-17.00 WIB" />
          </>
        )}

        {activeTab === 'social' && (
          <>
            <Field label="Instagram" name="socialInstagram" placeholder="@quantarajournal" />
            <Field label="Twitter/X" name="socialTwitter" placeholder="@quantarajournal" />
            <Field label="Facebook" name="socialFacebook" placeholder="Quantara Journal" />
            <Field label="LinkedIn" name="socialLinkedin" placeholder="quantara-journal" />
            <Field label="YouTube" name="socialYoutube" placeholder="Quantara Journal" />
          </>
        )}

        {activeTab === 'branding' && (
          <>
            <Field label="Warna Primer" name="primaryColor" type="color" />
            <Field label="Catatan Footer" name="footerNote" placeholder="© 2025 Quantara Journal..." />
          </>
        )}
      </div>

      <div className="flex justify-end">
        <button onClick={save} disabled={saving} className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl disabled:opacity-60">
          {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
        </button>
      </div>
    </div>
  )
}
