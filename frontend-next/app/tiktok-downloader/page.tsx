import type { Metadata } from 'next'
import { TikTokIcon } from '@/components/BrandIcons'
import Downloader from '@/components/Downloader'
import LiveStats from '@/components/LiveStats'

export const metadata: Metadata = {
  title: 'TikTok Video Downloader — Safe & Virus-Free Without Watermark',
  description:
    'Download TikTok videos without watermark in HD. 100% Virus-Free TikTok downloader — paste URL and save TikTok videos to your device instantly.',
  keywords: ['tiktok downloader', 'tiktok video download', 'download tiktok without watermark', 'tiktok to mp4', 'safe tiktok downloader'],
  alternates: { canonical: '/tiktok-downloader' },
  openGraph: {
    title: 'TikTok Video Downloader — No Watermark, Safe & Free',
    description: 'Download TikTok videos without watermark safely. HD quality, instant, free.',
  },
}

export default function TikTokDownloaderPage() {
  return (
    <main className="max-w-3xl mx-auto px-4 py-10">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 mb-4 px-4 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-slate-800 text-xs font-semibold">
          <TikTokIcon className="w-4 h-4" />
          TikTok Downloader
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 mb-3">
          Download TikTok Videos Without Watermark
        </h1>
        <p className="text-slate-600 max-w-xl mx-auto">
          Save <strong className="text-slate-900">TikTok videos</strong> to your device in HD quality.
          Download with or without watermark. Fast, free, no app needed.
        </p>
      </div>

      <LiveStats />
      <Downloader platform="TikTok" />

      <section className="mt-12 space-y-4">
        <h2 className="text-xl font-bold text-slate-900">TikTok Downloader FAQ</h2>
        {[
          { q: 'Can I download TikTok videos without watermark?', a: 'Yes! Our downloader uses yt-dlp which can download TikTok videos in the best available quality.' },
          { q: 'Is it free to download TikTok videos?', a: 'Completely free. No signup, no limits, no ads.' },
          { q: 'What formats are supported?', a: 'MP4 video and MP3 audio extraction.' },
        ].map(item => (
          <div key={item.q} className="card-glass rounded-2xl p-5">
            <h3 className="font-semibold text-slate-900 text-sm mb-1">{item.q}</h3>
            <p className="text-xs text-slate-600 leading-relaxed">{item.a}</p>
          </div>
        ))}
      </section>
    </main>
  )
}
