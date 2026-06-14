import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const invoice = await prisma.submissionInvoice.findUnique({
    where: { id: parseInt(id) },
    include: { submission: true },
  })
  if (!invoice) notFound()

  const settings = await prisma.journalSetting.findFirst()
  const submission = invoice.submission

  const companyName = settings?.publisher || 'Quantara Research Center'
  const companyTagline = settings?.companyTagline || 'Pusat Riset & Publikasi Ilmiah'
  const companyAddress = settings?.companyAddress || 'Indonesia'
  const companyPhone = settings?.companyPhone || '-'
  const companyWebsite = settings?.website || 'quantarajournal.com'
  const companyNpwp = settings?.companyNpwp
  const bankInfo = settings?.bankName || 'Bank Transfer / Sesuai Instruksi Admin'
  const accountName = settings?.bankAccountName || 'Quantara Center'
  const accountNumber = settings?.bankAccountNumber || '-'
  const invoiceNotes = settings?.invoiceNotes
  const invoiceTerms = settings?.invoiceTerms
  const qrisImage = settings?.qrisImage
  const logoImage = settings?.logo
  const footerNote = settings?.footerNote || `© ${new Date().getFullYear()} ${companyName}. All rights reserved.`
  const total = invoice.amount

  const formatRupiah = (num: number) => 'Rp ' + num.toLocaleString('id-ID', { minimumFractionDigits: 0 })

  return (
    <html lang="id">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Invoice {invoice.invoiceNumber}</title>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
        <script src="https://cdn.tailwindcss.com" async></script>
        <style>{`
          body { font-family: 'Inter', sans-serif; -webkit-font-smoothing: antialiased; }
          @media print {
            @page { size: A4; margin: 0; }
            body { background: white !important; padding: 0 !important; }
            .print-hidden { display: none !important; }
            * { -webkit-print-color-adjust: exact !important; color-adjust: exact !important; }
          }
        `}</style>
      </head>
      <body>
        <div className="min-h-screen bg-[#F5F5F7] py-12 px-4 font-sans text-[#1D1D1F] flex justify-center">
          <div className="w-full max-w-[800px] bg-white rounded-[40px] shadow-sm border border-slate-100 overflow-hidden">

            <div className="bg-slate-50 px-10 py-2 border-b border-slate-100 flex justify-between items-center">
              <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">📋 Lembar 1: Pelanggan</div>
              <div className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">Digital Verified Receipt</div>
            </div>

            <div className="p-10 md:p-16 border-b border-[#F2F2F7]">
              <div className="flex flex-col md:flex-row justify-between items-start gap-12">
                <div className="space-y-8">
                  <div className="flex items-center gap-5">
                    {logoImage ? (
                      <img src={logoImage} alt="Logo" className="w-16 h-16 rounded-2xl object-contain shadow-xl" />
                    ) : (
                      <div className="w-16 h-16 bg-black rounded-2xl flex items-center justify-center text-white text-3xl font-black shadow-xl">Q</div>
                    )}
                    <div className="space-y-1">
                      <h2 className="text-2xl font-bold tracking-tight text-[#1D1D1F]">{companyName}</h2>
                      <div className="flex items-center gap-2 text-[#0066FF] font-semibold text-[11px] uppercase tracking-[0.3em]">
                        <span className="w-1.5 h-1.5 bg-[#0066FF] rounded-full"></span>
                        {companyTagline}
                      </div>
                    </div>
                  </div>
                  <div className="grid gap-1 text-[13px] text-[#86868B] font-medium">
                    <p>🏢 {companyAddress}</p>
                    <div className="flex gap-4">
                      <p>🌐 {companyWebsite}</p>
                      <p>📞 {companyPhone}</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-start md:items-end text-left md:text-right w-full md:w-auto">
                  <div className="mb-8">
                    <h1 className="text-5xl font-black tracking-tighter text-[#1D1D1F] leading-none mb-2">Kwitansi</h1>
                    <p className="text-[#86868B] text-[10px] font-bold tracking-[0.2em] uppercase">Bukti Pelunasan Sah</p>
                  </div>
                  <div className="w-full md:min-w-[220px]">
                    <h3 className="text-lg font-bold text-[#1D1D1F] mb-4 tracking-tight font-mono">{invoice.invoiceNumber}</h3>
                    <div className="flex flex-wrap md:flex-col gap-4 md:gap-2">
                      <div className="bg-[#F5F5F7] px-3 py-2 rounded-lg inline-flex flex-col border border-slate-100">
                        <span className="text-[9px] font-bold text-[#86868B] uppercase mb-0.5 tracking-wider">Tgl. Terbit</span>
                        <span className="text-xs font-bold">{new Date(invoice.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                      </div>
                      <div className={`${invoice.status === 'paid' ? 'bg-[#E8F5E9] border-[#C8E6C9]/40' : 'bg-amber-50 border-amber-200'} px-3 py-2 rounded-lg inline-flex flex-col border`}>
                        <span className={`text-[9px] font-bold ${invoice.status === 'paid' ? 'text-[#2E7D32]' : 'text-amber-600'} uppercase mb-0.5 tracking-wider`}>Status</span>
                        <span className={`text-xs font-bold ${invoice.status === 'paid' ? 'text-[#2E7D32]' : 'text-amber-600'} flex items-center gap-1`}>
                          ✅ {invoice.status.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-10 md:px-16 md:py-12 bg-white">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
                <div className="space-y-6">
                  <h4 className="text-[11px] font-bold text-[#86868B] uppercase tracking-[0.2em]">Diterima Dari</h4>
                  <div className="space-y-2">
                    <p className="text-2xl font-bold text-[#1D1D1F] tracking-tight underline decoration-slate-100 underline-offset-4">{submission.authorNames}</p>
                    <p className="text-[#0066FF] font-bold text-sm uppercase tracking-wide">Penulis Naskah</p>
                    <div className="pt-4 text-sm text-[#86868B] font-medium leading-relaxed">
                      <p>{submission.email}</p>
                      <p>{submission.phoneNumber}</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-6">
                  <h4 className="text-[11px] font-bold text-[#86868B] uppercase tracking-[0.2em]">Detail Pembayaran</h4>
                  <div className="bg-[#F5F5F7] p-6 rounded-[24px] space-y-4 border border-slate-50 shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-[#0066FF] shadow-sm">💳</div>
                      <div>
                        <p className="text-[10px] font-bold text-[#86868B] uppercase leading-none mb-1">Metode</p>
                        <p className="text-sm font-bold text-[#1D1D1F]">{bankInfo}</p>
                      </div>
                    </div>
                    <div className="space-y-3 pt-2 border-t border-[#E8E8ED]">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-[#86868B]">A/N</span>
                        <span className="font-bold text-[#1D1D1F]">{accountName}</span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-[#86868B]">No. Rek</span>
                        <span className="font-bold text-[#1D1D1F] tracking-widest font-mono">{accountNumber}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-10 md:px-16 py-6 min-h-[180px]">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b-2 border-[#1D1D1F]">
                    <th className="pb-6 text-left text-[11px] font-bold text-[#86868B] uppercase tracking-[0.2em]">Deskripsi Item</th>
                    <th className="pb-6 px-4 text-center text-[11px] font-bold text-[#86868B] uppercase tracking-[0.2em]">Qty</th>
                    <th className="pb-6 text-right text-[11px] font-bold text-[#86868B] uppercase tracking-[0.2em]">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5F5F7]">
                  <tr>
                    <td className="py-8 pr-4">
                      <p className="font-bold text-[#1D1D1F] tracking-tight mb-1">Biaya Publikasi Jurnal (APC)</p>
                      <p className="text-[11px] text-[#86868B] font-medium opacity-70">Publikasi naskah untuk jurnal dengan ID #{submission.id}</p>
                    </td>
                    <td className="py-8 px-4 text-center font-bold text-[#86868B] tabular-nums">1</td>
                    <td className="py-8 text-right font-black text-slate-900 tabular-nums text-base">{formatRupiah(total)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="px-10 md:px-16 py-10 bg-[#F5F5F7]/40 border-t border-[#F2F2F7]">
              <div className="flex flex-col md:flex-row justify-between items-end gap-12">
                <div className="max-w-[340px] space-y-4">
                  <div className="inline-flex items-center gap-2 text-[#2E7D32]">
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em]">🔒 Sistem Terenkripsi</span>
                  </div>
                  <p className="text-[11px] text-[#86868B] leading-relaxed font-medium">
                    Kwitansi ini diterbitkan secara otomatis dan sah sebagai bukti penagihan/pelunasan digital.
                  </p>
                  {invoiceNotes && (
                    <div className="border-t border-slate-200 pt-3">
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Catatan:</p>
                      <p className="text-[11px] text-[#86868B] leading-relaxed">{invoiceNotes}</p>
                    </div>
                  )}
                  {qrisImage && (
                    <div className="border-t border-slate-200 pt-3">
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">QRIS Pembayaran:</p>
                      <img src={qrisImage} alt="QRIS" className="w-32 h-32 object-contain rounded-xl border border-slate-100" />
                    </div>
                  )}
                </div>
                <div className="w-full md:w-[280px] space-y-3">
                  <div className="flex justify-between items-center text-xs font-bold border-b border-[#E8E8ED] pb-4">
                    <span className="text-[#86868B] uppercase tracking-widest text-[10px]">Subtotal Tagihan</span>
                    <span className="text-[#1D1D1F] tabular-nums">{formatRupiah(total)}</span>
                  </div>
                  <div className="pt-4 flex flex-col items-end">
                    <p className="text-[10px] font-bold text-[#0066FF] uppercase tracking-[0.3em] mb-2">Total Keseluruhan</p>
                    <span className="text-4xl font-black text-[#1D1D1F] tracking-tighter tabular-nums leading-none">{formatRupiah(total)}</span>
                    <p className="mt-3 text-[10px] text-slate-300 font-bold uppercase tracking-widest border-t border-slate-100 pt-3">Indonesia Rupiah (IDR)</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-10 md:px-16 py-20 bg-white border-t border-[#F2F2F7]">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-12 text-center">
                <div className="space-y-4">
                  <p className="text-[10px] font-black text-[#86868B] uppercase tracking-[0.2em]">Pelanggan,</p>
                  <div className="h-32 flex flex-col justify-end">
                    <div className="border-b-2 border-slate-100 w-full mx-auto"></div>
                    <p className="text-[11px] font-black text-slate-900 mt-4 uppercase tracking-tighter">{submission.authorNames}</p>
                  </div>
                </div>
                <div className="space-y-4 hidden md:block"></div>
                <div className="space-y-4 relative">
                  <p className="text-[10px] font-black text-[#86868B] uppercase tracking-[0.2em]">Penerbit,</p>
                  <div className="h-32 flex flex-col justify-end items-center">
                    <div className="border-b-2 border-slate-100 w-full mx-auto"></div>
                    <p className="text-[11px] font-black text-slate-900 mt-4 uppercase tracking-tighter">{companyName}</p>
                  </div>
                </div>
              </div>
              {companyNpwp && (
                <div className="mt-20 flex flex-col items-center">
                  <div className="px-6 py-2.5 bg-[#F5F5F7] rounded-full inline-flex items-center gap-3 border border-slate-100 shadow-sm">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">NPWP Perusahaan: <span className="text-[#1D1D1F] ml-1">{companyNpwp}</span></span>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-[#1D1D1F] px-16 py-10 flex flex-col md:flex-row justify-between items-center gap-8">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-[#1D1D1F] font-black text-lg shadow-inner">Q</div>
                <span className="text-white font-black text-xs tracking-[0.2em] uppercase">{companyName}</span>
              </div>
              <div className="flex items-center gap-8 text-[10px] font-bold text-slate-500 tracking-widest uppercase">
                <div className="flex flex-col items-end">
                  <span className="text-white mb-1 underline decoration-blue-500">Hash ID</span>
                  <span className="text-[9px] opacity-60">QJ-{invoice.invoiceNumber}-SECURE</span>
                </div>
                <div className="w-[1px] h-10 bg-[#3A3A3C]"></div>
                <div className="flex flex-col items-end">
                  <span className="text-white mb-1">Timestamp</span>
                  <span className="text-[9px] opacity-60 uppercase">{new Date().toLocaleDateString('id-ID')} WIB</span>
                </div>
              </div>
            </div>

            {invoiceTerms && (
              <div className="px-10 md:px-16 py-8 bg-slate-50 border-t border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Syarat &amp; Ketentuan Pembayaran:</p>
                <p className="text-[11px] text-slate-500 leading-relaxed whitespace-pre-line">{invoiceTerms}</p>
              </div>
            )}
          </div>

          <div className="mt-10 text-center space-y-4 flex flex-col items-center print-hidden">
            <button onClick={() => window.print()} className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold uppercase tracking-widest text-xs hover:bg-slate-800 transition-colors shadow-xl">
              Cetak / Download PDF
            </button>
            <div className="space-y-1">
              <p className="text-[10px] text-[#86868B] font-bold uppercase tracking-[0.3em]">{footerNote}</p>
              <p className="text-[10px] text-[#D2D2D7] font-medium tracking-wide">Gunakan tombol di atas atau Ctrl + P untuk mencetak/simpan sebagai PDF.</p>
            </div>
          </div>
        </div>
        <script dangerouslySetInnerHTML={{ __html: '' }} />
      </body>
    </html>
  )
}
