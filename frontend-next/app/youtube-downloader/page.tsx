import type { Metadata } from 'next'
import { YouTubeIcon } from '@/components/BrandIcons'
import Downloader from '@/components/Downloader'
import LiveStats from '@/components/LiveStats'

export const metadata: Metadata = {
  title: 'YouTube Video Downloader — Free, Safe & Virus-Free HD MP4 & MP3',
  description:
    'Download YouTube videos in HD 1080p, 4K, 720p or MP3 audio. 100% Virus-Free YouTube downloader — no signup, no popups, no limits. Works with YouTube Shorts too.',
  keywords: ['youtube downloader', 'download youtube video', 'youtube to mp4', 'youtube to mp3', 'safe youtube downloader', 'url to video download'],
  alternates: { canonical: '/youtube-downloader' },
  openGraph: {
    title: 'Free & Virus-Free YouTube Video Downloader — HD MP4 & MP3',
    description: 'Download any YouTube video in HD, 4K or MP3 format safely. Fast, free, no signup.',
  },
}

export default function YouTubeDownloaderPage() {
  return (
    <main className="max-w-3xl mx-auto px-4 py-10">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 mb-4 px-4 py-1.5 rounded-full bg-red-50 border border-red-200/80 text-red-700 text-xs font-semibold">
          <YouTubeIcon className="w-4 h-4" />
          YouTube Downloader
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 mb-3">
          Download YouTube Videos Free
        </h1>
        <p className="text-slate-600 max-w-xl mx-auto">
          Download any YouTube video in <strong className="text-slate-900">MP4 HD, 4K, 1080p, 720p</strong> or extract <strong className="text-slate-900">MP3 audio</strong>.
          Supports YouTube Shorts, playlists and live streams.
        </p>
      </div>

      <LiveStats />
      <Downloader platform="YouTube" />

      <section className="mt-12 space-y-5">
        <h2 className="text-xl font-bold text-slate-900">YouTube Downloader Features</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { title: '4K & HD Quality', desc: 'Download in 4K, 1080p Full HD, 720p, 480p and more.' },
            { title: 'MP3 Extraction', desc: 'Extract audio as 192kbps MP3 from any YouTube video.' },
            { title: 'YouTube Shorts', desc: 'Download YouTube Shorts videos in full quality.' },
          ].map(f => (
            <div key={f.title} className="card-glass rounded-2xl p-5">
              <h3 className="font-semibold text-slate-900 text-sm mb-1">{f.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
