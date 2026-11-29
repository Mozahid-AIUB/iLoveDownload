import type { Metadata } from 'next'
import { Headphones } from 'lucide-react'
import Downloader from '@/components/Downloader'
import LiveStats from '@/components/LiveStats'

export const metadata: Metadata = {
  title: 'MP3 Downloader — Safe & Virus-Free YouTube to MP3 Converter',
  description:
    'Convert and download YouTube videos to MP3 audio. 100% Virus-Free online MP3 downloader — extract audio from any video URL in 192kbps quality.',
  keywords: ['mp3 downloader', 'youtube to mp3', 'video to mp3', 'convert youtube to mp3', 'safe mp3 downloader', 'audio downloader'],
  alternates: { canonical: '/mp3-downloader' },
  openGraph: {
    title: 'Free & Virus-Free MP3 Downloader — YouTube to MP3 Converter',
    description: 'Convert any YouTube or social media video to MP3 audio safely. Free, 192kbps quality.',
  },
}

export default function MP3DownloaderPage() {
  return (
    <main className="max-w-3xl mx-auto px-4 py-10">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 mb-4 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-xs font-semibold">
          <Headphones className="w-3.5 h-3.5 text-emerald-600" />
          MP3 Downloader
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 mb-3">
          Free MP3 Downloader &amp; Converter
        </h1>
        <p className="text-slate-600 max-w-xl mx-auto">
          Extract <strong className="text-slate-900">MP3 audio</strong> from YouTube, Facebook, TikTok, SoundCloud and more.
          High quality 192kbps audio. Free, instant, no signup.
        </p>
      </div>

      <LiveStats />
      <Downloader platform="Audio" defaultFormat="audio" />

      <section className="mt-12 space-y-5">
        <h2 className="text-xl font-bold text-slate-900">MP3 Download Features</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {[
            { title: '192kbps Quality',   desc: 'High quality MP3 audio extracted with FFmpeg.' },
            { title: 'Multiple Sources',  desc: 'YouTube, SoundCloud, Facebook, TikTok and more.' },
            { title: 'Fast Conversion',   desc: 'Audio extraction takes seconds, not minutes.' },
            { title: 'No App Needed',     desc: 'Works in any browser. No installation required.' },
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
