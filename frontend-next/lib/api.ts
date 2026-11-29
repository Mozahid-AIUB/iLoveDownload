// API base — Next.js rewrites /api/* → FastAPI localhost:8000/api/*
export const API_BASE = '/api'

const CLIENT_ID_KEY = 'ilovedl_client_id'

export function getOrCreateClientId(): string {
  if (typeof window === 'undefined') return ''
  try {
    let id = localStorage.getItem(CLIENT_ID_KEY)
    if (!id) {
      id = typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
      localStorage.setItem(CLIENT_ID_KEY, id)
    }
    return id
  } catch {
    return ''
  }
}

function clientHeaders(extra?: Record<string, string>): Record<string, string> {
  const cid = getOrCreateClientId()
  return cid ? { ...extra, 'X-Client-Id': cid } : { ...extra }
}

export interface FormatInfo {
  format_id: string
  format_name: string
  ext: string
  resolution?: string
  filesize?: number
  note?: string
}

export interface VideoInfo {
  title: string
  thumbnail?: string
  duration?: number
  uploader?: string
  platform?: string
  formats: FormatInfo[]
}

export interface DownloadRecord {
  id: number
  url: string
  title?: string
  thumbnail?: string
  format_name?: string
  file_path?: string
  status: string
  progress: number
  error_message?: string
  created_at: string
  completed_at?: string
}

export interface ProgressInfo {
  id: number
  status: string
  progress: number
  speed?: string
  eta?: string
  filename?: string
  error?: string
}

export interface SiteStats {
  live_users: number
  total_users: number
  total_downloads: number
}

export async function getStats(): Promise<SiteStats> {
  const res = await fetch(`${API_BASE}/stats`)
  if (!res.ok) return { live_users: 0, total_users: 0, total_downloads: 0 }
  return res.json()
}

export async function pingStats(clientId: string): Promise<SiteStats> {
  const res = await fetch(`${API_BASE}/stats/ping`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ client_id: clientId }),
  })
  if (!res.ok) return { live_users: 1, total_users: 1, total_downloads: 0 }
  return res.json()
}

export async function fetchVideoInfo(url: string): Promise<VideoInfo> {
  const res = await fetch(`${API_BASE}/download/info`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.detail || `Failed to fetch info (${res.status})`)
  }
  return res.json()
}

export async function startDownload(
  url: string,
  format_id: string,
  format_name: string,
  title?: string,
  thumbnail?: string
): Promise<DownloadRecord> {
  const res = await fetch(`${API_BASE}/download/start`, {
    method: 'POST',
    headers: clientHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ url, format_id, format_name, title, thumbnail }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.detail || `Failed to start download (${res.status})`)
  }
  return res.json()
}

export async function getProgress(id: number): Promise<ProgressInfo> {
  const res = await fetch(`${API_BASE}/download/status/${id}`)
  return res.json()
}

export async function getHistory(): Promise<DownloadRecord[]> {
  const res = await fetch(`${API_BASE}/history`, {
    headers: clientHeaders(),
  })
  if (!res.ok) return []
  const data = await res.json().catch(() => [])
  return Array.isArray(data) ? data : []
}

export async function deleteHistory(id: number): Promise<void> {
  await fetch(`${API_BASE}/history/${id}`, {
    method: 'DELETE',
    headers: clientHeaders(),
  })
}

export async function clearHistory(): Promise<void> {
  await fetch(`${API_BASE}/history`, {
    method: 'DELETE',
    headers: clientHeaders(),
  })
}

export function getFileUrl(id: number): string {
  const cid = getOrCreateClientId()
  const qs = cid ? `?client_id=${encodeURIComponent(cid)}` : ''
  // In production, stream files directly from Hugging Face Spaces to bypass Vercel's proxy size/timeout limits
  if (typeof window !== 'undefined') {
    const host = window.location.hostname
    if (host !== 'localhost' && host !== '127.0.0.1') {
      const directBackend = (
        process.env.NEXT_PUBLIC_BACKEND_URL || 'https://mozahid343-ilovedownload-api.hf.space'
      ).replace(/\/$/, '')
      return `${directBackend}/api/download/file/${id}${qs}`
    }
  }
  return `${API_BASE}/download/file/${id}${qs}`
}

export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  if (h) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  return `${m}:${String(s).padStart(2, '0')}`
}

