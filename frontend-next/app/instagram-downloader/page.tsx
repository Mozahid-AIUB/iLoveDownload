import type { Metadata } from 'next'
import { InstagramIcon } from '@/components/BrandIcons'
import Downloader from '@/components/Downloader'
import LiveStats from '@/components/LiveStats'

export const metadata: Metadata = {
  title: 'Instagram Video Downloader — Safe & Virus-Free Reels & Posts',
  description:
    'Download Instagram Reels, videos and posts in HD. 100% Virus-Free Instagram downloader — save IG videos instantly without login.',
  keywords: ['instagram downloader', 'instagram reels downloader', 'download instagram video', 'ig video download', 'safe instagram downloader'],
  alternates: { canonical: '/instagram-downloader' },
  openGraph: {
    title: 'Instagram Video & Reels Downloader — Safe Free HD',
    description: 'Download Instagram Reels, videos and posts in HD safely. Fast, free, no login.',
  },
}

export default function InstagramDownloaderPage() {
  return (
    <main className="max-w-3xl mx-auto px-4 py-10">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 mb-4 px-4 py-1.5 rounded-full bg-pink-50 border border-pink-200/80 text-pink-700 text-xs font-semibold">
          <InstagramIcon className="w-4 h-4" />
          Instagram Downloader
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 mb-3">
          Download Instagram Reels &amp; Videos
        </h1>
        <p className="text-slate-600 max-w-xl mx-auto">
          Save <strong className="text-slate-900">Instagram Reels, videos and posts</strong> to your device.
          Paste any public Instagram URL and download in HD quality instantly.
        </p>
      </div>

      <LiveStats />
      <Downloader platform="Instagram" />

      <section className="mt-12 space-y-4">
        <h2 className="text-xl font-bold text-slate-900">What You Can Download</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { title: 'Instagram Reels', desc: 'Download any public Instagram Reel in HD quality.' },
            { title: 'Video Posts',     desc: 'Save Instagram video posts to your device.' },
            { title: 'IGTV Videos',     desc: 'Download long-form IGTV content easily.' },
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
