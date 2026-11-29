'use client'

import { useEffect, useState } from 'react'
import { Users, ArrowDownToLine, Activity } from 'lucide-react'
import { getStats, pingStats, SiteStats } from '@/lib/api'

function getOrCreateClientId(): string {
  const key = 'ilovedl_client_id'
  let id = localStorage.getItem(key)
  if (!id) {
    id = typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
    localStorage.setItem(key, id)
  }
  return id
}

function isBotOrPreview(): boolean {
  if (typeof window === 'undefined') return true
  if (navigator.webdriver) return true
  const ua = navigator.userAgent || ''
  if (/bot|crawl|spider|headless|lighthouse|vercel|slurp|yandex|baidu|pingdom|uptimerobot/i.test(ua)) {
    return true
  }
  // Do not count Vercel preview/branch deployments as production visitors
  if (window.location.hostname.endsWith('.vercel.app')) return true
  return false
}

export default function LiveStats() {
  const [stats, setStats] = useState<SiteStats | null>(null)

  useEffect(() => {
    const skipPing = isBotOrPreview()

    if (skipPing) {
      getStats().then(setStats).catch(() => {})
      return
    }

    const clientId = getOrCreateClientId()

    const beat = async () => {
      try {
        const data = await pingStats(clientId)
        setStats(data)
      } catch {
        // ignore transient network errors
      }
    }

    beat()
    const timer = setInterval(beat, 15000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-7">
      <div className="card-glass rounded-2xl px-4 py-3.5 flex items-center gap-3.5">
        <div className="w-10 h-10 rounded-xl bg-[#ecfdf5] border border-emerald-200/70 text-[#059669] flex items-center justify-center shrink-0">
          <Activity className="w-5 h-5" strokeWidth={2} />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#5c5b56]">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#059669]"></span>
            </span>
            Live Right Now
          </div>
          <p className="text-xl font-bold text-[#111110] tabular-nums leading-tight mt-0.5">
            {stats ? stats.live_users.toLocaleString() : '—'}
            <span className="text-xs font-normal text-[#8c8a82] ml-1.5">online</span>
          </p>
        </div>
      </div>

      <div className="card-glass rounded-2xl px-4 py-3.5 flex items-center gap-3.5">
        <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200/70 text-[#4f46e5] flex items-center justify-center shrink-0">
          <Users className="w-5 h-5" strokeWidth={2} />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-medium text-[#5c5b56]">Total Real Users</div>
          <p className="text-xl font-bold text-[#111110] tabular-nums leading-tight mt-0.5">
            {stats ? stats.total_users.toLocaleString() : '—'}
            <span className="text-xs font-normal text-[#8c8a82] ml-1.5">visitors</span>
          </p>
        </div>
      </div>

      <div className="card-glass rounded-2xl px-4 py-3.5 flex items-center gap-3.5">
        <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200/70 text-[#2563eb] flex items-center justify-center shrink-0">
          <ArrowDownToLine className="w-5 h-5" strokeWidth={2} />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-medium text-[#5c5b56]">Total Downloads</div>
          <p className="text-xl font-bold text-[#111110] tabular-nums leading-tight mt-0.5">
            {stats ? stats.total_downloads.toLocaleString() : '—'}
            <span className="text-xs font-normal text-[#8c8a82] ml-1.5">files</span>
          </p>
        </div>
      </div>
    </div>
  )
}
