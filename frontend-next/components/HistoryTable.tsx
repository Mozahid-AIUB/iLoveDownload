'use client'

import { useState, useEffect, forwardRef, useImperativeHandle } from 'react'
import { Clock, RefreshCw, Trash2, Download, X, Inbox, ChevronLeft, ChevronRight } from 'lucide-react'
import { getHistory, deleteHistory, clearHistory, getFileUrl, DownloadRecord } from '@/lib/api'

const PAGE_SIZE = 5

const HistoryTable = forwardRef<{ reload: () => void }>(function HistoryTable(_, ref) {
  const [history, setHistory] = useState<DownloadRecord[]>([])
  const [page, setPage] = useState(1)

  async function load() {
    try {
      const data = await getHistory()
      const list = Array.isArray(data) ? data : []
      setHistory(list)
      setPage(1)
    } catch {
      setHistory([])
    }
  }

  useEffect(() => { load() }, [])
  useImperativeHandle(ref, () => ({ reload: load }))

  async function handleDelete(id: number) {
    await deleteHistory(id); load()
  }

  async function handleClear() {
    if (!confirm('Clear all history?')) return
    await clearHistory(); load()
  }

  const statusCls: Record<string, string> = {
    done:        'bg-emerald-50 text-emerald-700 border-emerald-200',
    error:       'bg-red-50 text-red-700 border-red-200',
    downloading: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  }

  const totalPages = Math.max(1, Math.ceil(history.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const visibleItems = history.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  return (
    <div className="card-glass rounded-2xl p-5 sm:p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="flex items-center gap-2 text-xs font-semibold text-[#5c5b56] uppercase tracking-wider">
          <Clock className="w-3.5 h-3.5 text-[#4f46e5]" />
          <span>Recent Downloads</span>
          {history.length > 0 && (
            <span className="text-[11px] font-medium text-[#8c8a82] normal-case">
              ({history.length})
            </span>
          )}
        </h2>
        <div className="flex items-center gap-3">
          <button
            onClick={load}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#5c5b56] hover:text-[#111110] transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Refresh</span>
          </button>
          {history.length > 0 && (
            <button
              onClick={handleClear}
              className="inline-flex items-center gap-1 text-xs font-medium text-red-600/80 hover:text-red-700 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {history.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <div className="w-11 h-11 rounded-full bg-[#f4f4f0] border border-[#eae9e2] flex items-center justify-center mb-2.5">
            <Inbox className="w-5 h-5 text-[#8c8a82]" />
          </div>
          <p className="text-sm font-medium text-[#111110]">No downloads yet</p>
          <p className="text-xs text-[#8c8a82] mt-0.5">Paste any video or audio URL above to get started</p>
        </div>
      ) : (
        <>
          <div className="divide-y divide-[#eae9e2]">
            {visibleItems.map(item => (
              <div key={item.id} className="flex items-center gap-3 py-3 px-2 -mx-2 rounded-xl hover:bg-[#f4f4f0] transition-colors group">
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-[#111110] font-medium truncate">{item.title || item.url}</p>
                  <p className="text-xs text-[#8c8a82] mt-0.5">
                    {item.format_name} · {new Date(item.created_at).toLocaleString()}
                  </p>
                </div>
                <span className={`text-[11px] px-2.5 py-0.5 rounded-full border font-semibold capitalize ${statusCls[item.status] ?? 'text-[#5c5b56] border-[#eae9e2]'}`}>
                  {item.status}
                </span>
                {item.status === 'done' && (
                  <a
                    href={getFileUrl(item.id)}
                    download
                    title="Download file"
                    className="p-1.5 rounded-lg text-[#4f46e5] hover:bg-indigo-50 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                  </a>
                )}
                <button
                  onClick={() => handleDelete(item.id)}
                  title="Delete from history"
                  className="p-1.5 rounded-lg text-[#8c8a82] hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-4 pt-3 border-t border-[#eae9e2] flex items-center justify-between text-xs text-[#5c5b56]">
              <span>
                Page <strong className="text-[#111110]">{safePage}</strong> of{' '}
                <strong className="text-[#111110]">{totalPages}</strong>
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={safePage <= 1}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#eae9e2] bg-white hover:bg-[#f4f4f0] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer font-medium text-[#111110]"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Prev</span>
                </button>
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={safePage >= totalPages}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#eae9e2] bg-white hover:bg-[#f4f4f0] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer font-medium text-[#111110]"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
})

export default HistoryTable
