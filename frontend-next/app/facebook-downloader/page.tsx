import type { Metadata } from 'next'
import { FacebookIcon } from '@/components/BrandIcons'
import Downloader from '@/components/Downloader'
import LiveStats from '@/components/LiveStats'

export const metadata: Metadata = {
  title: 'Facebook Video Downloader — Safe & Virus-Free FB Videos & Reels',
  description:
    'Download Facebook videos, Reels and Watch videos in HD. 100% Virus-Free Facebook video downloader — paste URL and download instantly.',
  keywords: ['facebook video downloader', 'fb video download', 'facebook reels downloader', 'download facebook video', 'safe fb downloader'],
  alternates: { canonical: '/facebook-downloader' },
  openGraph: {
    title: 'Free & Virus-Free Facebook Video Downloader — HD & Reels',
    description: 'Download Facebook videos and Reels instantly. HD quality, safe, free, no signup.',
  },
}

export default function FacebookDownloaderPage() {
  return (
    <main className="max-w-3xl mx-auto px-4 py-10">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 mb-4 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 text-xs font-semibold">
          <FacebookIcon className="w-4 h-4" />
          Facebook Downloader
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 mb-3">
          Download Facebook Videos Free
        </h1>
        <p className="text-slate-600 max-w-xl mx-auto">
          Download <strong className="text-slate-900">Facebook videos, Reels, and Watch</strong> content in HD quality.
          Paste any public Facebook video URL and download instantly.
        </p>
      </div>

      <LiveStats />
      <Downloader platform="Facebook" />

      <section className="mt-12 card-glass rounded-2xl p-6 space-y-3">
        <h2 className="text-lg font-bold text-slate-900">How to Download Facebook Videos</h2>
        <ol className="text-slate-600 space-y-1.5 list-decimal list-inside text-sm">
          <li>Open Facebook and find the video you want to download</li>
          <li>Click the 3-dot menu → <strong className="text-slate-900">Copy link</strong></li>
          <li>Paste the link above and click <strong className="text-slate-900">Download</strong></li>
          <li>Select MP4 quality and click <strong className="text-slate-900">Download Now</strong></li>
        </ol>
        <p className="text-xs text-slate-500 pt-2">Note: Only public Facebook videos can be downloaded. Private videos require login.</p>
      </section>
    </main>
  )
}
