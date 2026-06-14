import { prisma } from '@/lib/prisma'
import Link from 'next/link'

export default async function AdminDashboard() {
  const [totalSubmissions, pendingReview, accepted, totalInvoices] = await Promise.all([
    prisma.submission.count(),
    prisma.submission.count({ where: { status: 'submitted' } }),
    prisma.submission.count({ where: { status: 'accepted' } }),
    prisma.submissionInvoice.count({ where: { status: 'unpaid' } }),
  ])

  const recentSubmissions = await prisma.submission.findMany({
    take: 10,
    orderBy: { createdAt: 'desc' },
    select: { id: true, articleTitle: true, authorNames: true, status: true, submittedAt: true },
  })

  const STATUS_BADGE: Record<string, string> = {
    submitted: 'bg-blue-100 text-blue-700',
    under_review: 'bg-amber-100 text-amber-700',
    revision: 'bg-orange-100 text-orange-700',
    accepted: 'bg-emerald-100 text-emerald-700',
    rejected: 'bg-red-100 text-red-700',
    published: 'bg-purple-100 text-purple-700',
  }

  const STATUS_LABEL: Record<string, string> = {
    submitted: 'Masuk',
    under_review: 'Review',
    revision: 'Revisi',
    accepted: 'Diterima',
    rejected: 'Ditolak',
    published: 'Terbit',
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Dashboard</h1>
        <p className="text-slate-500 mt-1 font-medium">Selamat datang di Quantara Journal Admin Panel.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Naskah', value: totalSubmissions, color: 'bg-slate-900 text-white', icon: '📑' },
          { label: 'Menunggu Review', value: pendingReview, color: 'bg-amber-500 text-white', icon: '⏳' },
          { label: 'Diterima', value: accepted, color: 'bg-emerald-500 text-white', icon: '✅' },
          { label: 'Invoice Belum Bayar', value: totalInvoices, color: 'bg-red-500 text-white', icon: '💳' },
        ].map(stat => (
          <div key={stat.label} className={`${stat.color} rounded-3xl p-6 shadow-xl`}>
            <div className="text-3xl mb-2">{stat.icon}</div>
            <p className="text-4xl font-black tracking-tighter leading-none mb-2">{stat.value}</p>
            <p className="text-[11px] font-bold uppercase tracking-widest opacity-80">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-lg font-black text-slate-900">Naskah Terbaru</h2>
          <Link href="/admin/submissions" className="text-xs font-bold text-slate-400 hover:text-slate-900 uppercase tracking-widest">Lihat Semua →</Link>
        </div>
        <div className="divide-y divide-slate-50">
          {recentSubmissions.length > 0 ? recentSubmissions.map(sub => (
            <Link key={sub.id} href={`/admin/submissions/${sub.id}`} className="flex items-center gap-4 p-5 hover:bg-slate-50 transition-colors">
              <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-600 font-black text-sm shrink-0">
                #{sub.id}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-slate-900 text-sm truncate">{sub.articleTitle}</p>
                <p className="text-xs text-slate-400 truncate">{sub.authorNames}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${STATUS_BADGE[sub.status] || 'bg-slate-100 text-slate-600'}`}>
                  {STATUS_LABEL[sub.status] || sub.status}
                </span>
                <span className="text-[10px] text-slate-400 font-medium">
                  {sub.submittedAt ? new Date(sub.submittedAt).toLocaleDateString('id-ID') : '-'}
                </span>
              </div>
            </Link>
          )) : (
            <div className="p-12 text-center text-slate-400">
              <div className="text-4xl mb-3">📭</div>
              <p className="font-medium">Belum ada naskah masuk.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
