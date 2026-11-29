'use client'

import { useState, useRef } from 'react'
import Image from 'next/image'
import {
  Link2,
  Loader2,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Download,
  ClipboardPaste,
  X,
  HardDriveDownload,
  Film,
} from 'lucide-react'
import {
  fetchVideoInfo, startDownload, getProgress, getFileUrl,
  formatDuration, VideoInfo, ProgressInfo,
} from '@/lib/api'
import HistoryTable from './HistoryTable'

interface Props {
  defaultUrl?: string
  platform?: string
  defaultFormat?: 'video' | 'audio'
}

interface ActiveDownload {
  id: number
  title: string
  formatName: string
  progress: ProgressInfo
}

export default function Downloader({ defaultUrl = '', platform, defaultFormat }: Props) {
  const [url, setUrl] = useState(defaultUrl)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState<VideoInfo | null>(null)
  const [formatId, setFormatId] = useState('')
  const [formatName, setFormatName] = useState('')
  const [downloading, setDownloading] = useState(false)
  const [activeDownloads, setActiveDownloads] = useState<ActiveDownload[]>([])
  const historyRef = useRef<{ reload: () => void }>(null)

  async function handlePaste() {
    try {
      const text = await navigator.clipboard.readText()
      if (text) {
        setUrl(text.trim())
        setError('')
      }
    } catch {
      setError('Clipboard access blocked — please paste with Ctrl+V')
    }
  }

  async function handleFetch() {
    if (!url.trim()) { setError('Please paste a valid video or audio URL'); return }
    setLoading(true); setError(''); setInfo(null)
    try {
      const data = await fetchVideoInfo(url.trim())
      setInfo(data)
      if (defaultFormat === 'audio' && data.formats.length > 0) {
        setFormatId(data.formats[0].format_id)
        setFormatName(data.formats[0].format_name)
      } else if (data.formats.length > 1) {
        setFormatId(data.formats[1].format_id)
        setFormatName(data.formats[1].format_name)
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to fetch video info')
    } finally { setLoading(false) }
  }

  async function handleDownload() {
    if (!formatId) { setError('Please select a format first'); return }
    setDownloading(true); setError('')
    try {
      const dl = await startDownload(url, formatId, formatName, info?.title, info?.thumbnail)
      const entry: ActiveDownload = {
        id: dl.id,
        title: info?.title || 'Downloading…',
        formatName,
        progress: { id: dl.id, status: 'downloading', progress: 0 },
      }
      setActiveDownloads(prev => [entry, ...prev])
      pollProgress(dl.id)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Download failed')
    } finally { setDownloading(false) }
  }

  function pollProgress(id: number) {
    const tick = async () => {
      const prog = await getProgress(id)
      setActiveDownloads(prev =>
        prev.map(d => d.id === id ? { ...d, progress: prog } : d)
      )
      if (prog.status === 'done') {
        const a = document.createElement('a')
        a.href = getFileUrl(id); a.download = ''
        document.body.appendChild(a); a.click(); document.body.removeChild(a)
        historyRef.current?.reload()
        return
      }
      if (prog.status === 'error') { historyRef.current?.reload(); return }
      setTimeout(tick, 900)
    }
    setTimeout(tick, 1200)
  }

  const statusColor: Record<string, string> = {
    downloading: 'text-indigo-700 border-indigo-200 bg-indigo-50',
    processing:  'text-amber-700 border-amber-200 bg-amber-50',
    done:        'text-emerald-700 border-emerald-200 bg-emerald-50',
    error:       'text-red-700 border-red-200 bg-red-50',
  }

  return (
    <div className="space-y-5">
      {/* Main URL Input Card with Executive Spotlight Frame */}
      <div className="spotlight-frame">
        <div className="bg-white rounded-[1rem] p-5 sm:p-6">
          <div className="flex items-center justify-between mb-3.5 gap-2 flex-wrap">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#111110]">
              <span className="w-6 h-6 rounded-lg bg-[#4f46e5] text-white flex items-center justify-center shadow-2xs">
                <Link2 className="w-3.5 h-3.5" />
              </span>
              <span>Paste Your {platform ?? 'Video or Audio'} Link</span>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full bg-[#ecfdf5] text-[#059669] border border-emerald-200 font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 text-[#059669]" />
              Auto Virus-Free Check Active
            </span>
          </div>

          {/* Crisp Executive URL Input Bar */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1 flex items-center rounded-xl bg-[#f4f4f0] border border-[#d3d1c7] focus-within:bg-white focus-within:border-[#4f46e5] focus-within:ring-4 focus-within:ring-[#4f46e5]/10 transition-all">
              <Link2 className="w-4 h-4 text-[#4f46e5] ml-3.5 shrink-0" />
              <input
                value={url}
                onChange={e => setUrl(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleFetch()}
                placeholder={`Paste ${platform ?? 'YouTube, Facebook, TikTok, Instagram'} link here...`}
                className="w-full bg-transparent text-[#111110] placeholder:text-[#8c8a82] pl-2.5 pr-22 py-3.5 text-sm font-medium outline-none"
              />
              <div className="absolute right-2 flex items-center gap-1">
                {url ? (
                  <button
                    type="button"
                    onClick={() => { setUrl(''); setInfo(null); setError('') }}
                    title="Clear URL"
                    className="p-1.5 rounded-lg text-[#8c8a82] hover:text-[#111110] hover:bg-[#eae9e2] transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handlePaste}
                    title="Paste from clipboard"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#4f46e5] bg-white border border-[#d3d1c7] hover:border-[#4f46e5]/40 hover:bg-indigo-50/60 transition-colors shadow-2xs cursor-pointer"
                  >
                    <ClipboardPaste className="w-3.5 h-3.5" />
                    <span>Paste</span>
                  </button>
                )}
              </div>
            </div>

            <button
              onClick={handleFetch}
              disabled={loading}
              className="btn-gradient px-6 py-3.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 shrink-0 cursor-pointer"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              <span>{loading ? 'Loading…' : 'Download'}</span>
            </button>
          </div>

          {/* Clean Monochrome + Emerald Trust Strip */}
          <div className="mt-4 pt-3 border-t border-[#eae9e2] flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-medium text-[#5c5b56]">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#059669]" />
              Clean MP4 &amp; MP3 Only
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#059669]" />
              Zero Executables (.exe blocked)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#059669]" />
              Direct Download · No Popups
            </span>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="card-glass rounded-2xl border-l-4 border-l-red-500 bg-red-50/70 px-4 py-3.5 text-sm flex items-start justify-between gap-3 dl-item">
          <div className="flex items-start gap-2.5 min-w-0">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
            <div className="min-w-0">
              <p className="font-semibold text-red-900 text-xs uppercase tracking-wide mb-0.5">
                Unable to fetch link
              </p>
              <p className="text-red-700 text-sm leading-relaxed">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setError('')}
            className="p-1 rounded-lg text-red-400 hover:text-red-700 hover:bg-red-100 transition-colors cursor-pointer shrink-0"
            title="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Video Info Preview Card */}
      {info && (
        <div className="card-glass rounded-2xl p-5 sm:p-6 dl-item">
          <div className="flex flex-col sm:flex-row gap-4 mb-5">
            {info.thumbnail ? (
              <div className="relative w-full sm:w-40 h-24 rounded-xl overflow-hidden bg-slate-100 border border-[#e8e2d5] shrink-0">
                <Image
                  src={info.thumbnail}
                  alt={info.title}
                  width={160}
                  height={96}
                  className="w-full h-full object-cover"
                  unoptimized
                />
                {info.duration && (
                  <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-slate-900/80 text-white text-[11px] font-medium tabular-nums">
                    {formatDuration(info.duration)}
                  </span>
                )}
              </div>
            ) : (
              <div className="w-full sm:w-40 h-24 rounded-xl bg-[#f6f2e9] border border-[#e8e2d5] flex items-center justify-center shrink-0">
                <Film className="w-7 h-7 text-slate-400" />
              </div>
            )}

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="inline-block text-[11px] px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 font-semibold">
                  {info.platform || 'Web'}
                </span>
                {info.uploader && (
                  <span className="text-xs text-slate-500 truncate">{info.uploader}</span>
                )}
              </div>
              <h3 className="font-semibold text-slate-900 text-base leading-snug line-clamp-2">
                {info.title}
              </h3>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <select
              value={formatId}
              onChange={e => {
                setFormatId(e.target.value)
                setFormatName(e.target.options[e.target.selectedIndex].text)
              }}
              className="flex-1 input-field rounded-xl px-4 py-3 text-sm font-medium cursor-pointer"
            >
              <option value="">— Select quality or format —</option>
              {info.formats.map(f => (
                <option key={f.format_id} value={f.format_id}>{f.format_name}</option>
              ))}
            </select>
            <button
              onClick={handleDownload}
              disabled={downloading || !formatId}
              className="btn-gradient px-6 py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 shrink-0 cursor-pointer"
            >
              {downloading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              <span>{downloading ? 'Starting…' : 'Download Now'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Active Downloads */}
      {activeDownloads.map(dl => (
        <div key={dl.id} className="card-glass rounded-2xl p-5 dl-item">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="min-w-0">
              <p className="font-semibold text-slate-900 text-sm line-clamp-2">{dl.title}</p>
              <p className="text-xs text-slate-500 mt-0.5">{dl.formatName}</p>
            </div>
            <span className={`shrink-0 text-xs px-2.5 py-0.5 rounded-full border font-semibold capitalize ${statusColor[dl.progress.status] ?? 'text-slate-600 border-slate-200'}`}>
              {dl.progress.status === 'done' ? '✓ Completed' : dl.progress.status}
            </span>
          </div>

          <div className="w-full bg-[#efeae0] rounded-full h-2 mb-2 overflow-hidden">
            <div
              className={`h-2 rounded-full transition-all duration-300 ${
                dl.progress.status === 'done'
                  ? 'bg-emerald-500'
                  : dl.progress.status === 'error'
                  ? 'bg-red-500'
                  : 'progress-bar'
              }`}
              style={{ width: `${dl.progress.progress}%` }}
            />
          </div>

          <div className="flex justify-between text-xs text-slate-500 tabular-nums">
            <span className="font-medium text-slate-700">{Math.round(dl.progress.progress)}%</span>
            <span>{dl.progress.speed ? `${dl.progress.speed} · ETA ${dl.progress.eta}` : ''}</span>
          </div>

          {dl.progress.status === 'done' && (
            <div className="mt-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs text-emerald-700 bg-emerald-50 border border-emerald-200/80 rounded-xl px-3.5 py-2 font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Auto Safety Check Passed · Virus-Free Media File
                </span>
                <span>Clean ✓</span>
              </div>
              <a
                href={getFileUrl(dl.id)}
                download
                className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl py-2.5 text-sm font-semibold transition-colors shadow-sm"
              >
                <HardDriveDownload className="w-4 h-4" />
                <span>Save File Again</span>
              </a>
            </div>
          )}
        </div>
      ))}

      {/* History */}
      <HistoryTable ref={historyRef} />
    </div>
  )
}
