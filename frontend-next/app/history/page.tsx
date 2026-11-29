import type { Metadata } from 'next'
import { History } from 'lucide-react'
import HistoryTable from '@/components/HistoryTable'

export const metadata: Metadata = {
  title: 'Download History',
  description: 'View and manage your download history.',
  robots: { index: false, follow: false },
}

export default function HistoryPage() {
  return (
    <main className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex items-center gap-2.5 mb-6">
        <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-200/80 flex items-center justify-center">
          <History className="w-4.5 h-4.5 text-indigo-600" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Download History</h1>
      </div>
      <HistoryTable />
    </main>
  )
}
