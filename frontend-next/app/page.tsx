import type { Metadata } from 'next'
import { ShieldCheck, Zap, Lock } from 'lucide-react'
import Downloader from '@/components/Downloader'
import LiveStats from '@/components/LiveStats'

export const metadata: Metadata = {
  title: 'iLoveDownload — Free, Safe & Virus-Free URL to Video Downloader',
  description:
    'Convert any URL to HD MP4 or MP3 free. 100% Virus-Free, auto safety verified. Download videos & audio from YouTube, Facebook, TikTok, Instagram, and 1000+ sites.',
  keywords: [
    'url to video download',
    'free video downloader',
    'youtube downloader',
    'safe virus free video downloader',
    'youtube to mp4',
    'youtube to mp3',
    'facebook video downloader',
    'tiktok video download without watermark',
  ],
  alternates: { canonical: '/' },
  openGraph: {
    title: 'iLoveDownload — Free & Virus-Free Video Downloader',
    description: 'Download HD MP4 & MP3 from YouTube, Facebook, TikTok, Instagram & 1000+ sites safely.',
  },
}

export default function HomePage() {
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'Is iLoveDownload safe and virus-free?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes. iLoveDownload only delivers clean MP4 video and MP3 audio files with zero executables, zero malware, and zero popups.',
        },
      },
      {
        '@type': 'Question',
        name: 'Which platforms are supported for URL to video download?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'iLoveDownload supports YouTube, YouTube Shorts, Facebook Videos and Reels, TikTok without watermark, Instagram Reels and Posts, Twitter/X, Vimeo, SoundCloud, Reddit, and 1000+ other sites.',
        },
      },
      {
        '@type': 'Question',
        name: 'Is iLoveDownload free to use without signup?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, iLoveDownload is 100% free with no account or signup required.',
        },
      },
    ],
  }

  return (
    <main className="max-w-3xl mx-auto px-4 py-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      {/* Hero */}
      <div className="text-center mb-6">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111110] mb-2.5">
          Free &amp; Safe{' '}
          <span className="bg-gradient-to-r from-[#4f46e5] to-[#2563eb] bg-clip-text text-transparent">
            URL to Video
          </span>{' '}
          Downloader
        </h1>
        <p className="text-[#5c5b56] text-base sm:text-lg max-w-xl mx-auto leading-relaxed">
          Download videos &amp; audio from YouTube, Facebook, TikTok, Instagram, and 1000+ platforms.
          HD quality. Virus-free. No signup required.
        </p>
      </div>

      {/* Real-time & Total User Stats */}
      <LiveStats />

      <Downloader />

      {/* Virus-Free Security & Trust Section */}
      <section className="mt-12 grid sm:grid-cols-3 gap-4">
        {[
          {
            Icon: ShieldCheck,
            bg: 'bg-[#ecfdf5] border border-emerald-200/70 text-[#059669]',
            title: '100% Virus-Free',
            desc: 'Every download is strictly verified as clean MP4/MP3 media. Zero .exe, scripts, or malware.',
          },
          {
            Icon: Zap,
            bg: 'bg-indigo-50 border border-indigo-200/70 text-[#4f46e5]',
            title: 'No Ads or Popups',
            desc: 'Clean interface with direct browser download. No shady redirects or fake download buttons.',
          },
          {
            Icon: Lock,
            bg: 'bg-blue-50 border border-blue-200/70 text-[#2563eb]',
            title: 'Private & Secure',
            desc: 'No account or login required. Your URLs and downloads stay completely private.',
          },
        ].map(({ Icon, bg, title, desc }) => (
          <div key={title} className="card-glass rounded-2xl p-5">
            <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center mb-3`}>
              <Icon className="w-5 h-5" strokeWidth={2} />
            </div>
            <h2 className="font-semibold text-[#111110] text-sm mb-1">{title}</h2>
            <p className="text-xs text-[#5c5b56] leading-relaxed">{desc}</p>
          </div>
        ))}
      </section>

      {/* SEO content + FAQ */}
      <section className="mt-12 card-glass rounded-2xl p-6 space-y-5">
        <div>
          <h2 className="text-lg font-bold text-[#111110] mb-2">How to Download Videos from URL Safely</h2>
          <ol className="text-[#5c5b56] space-y-1.5 list-decimal list-inside text-sm">
            <li>Copy the video URL from YouTube, Facebook, TikTok, Instagram, or any supported site</li>
            <li>Paste the URL in the input box above and click <strong className="text-[#111110]">Download</strong></li>
            <li>Select your preferred format (MP4 1080p, 720p, MP3 192kbps, etc.)</li>
            <li>Click <strong className="text-[#111110]">Download Now</strong> — auto safety check verifies the media file and saves automatically!</li>
          </ol>
        </div>

        <div className="pt-4 border-t border-[#eae9e2]">
          <h2 className="text-lg font-bold text-[#111110] mb-1.5">Supported Platforms (1000+ Sites)</h2>
          <p className="text-[#5c5b56] text-sm leading-relaxed">
            iLoveDownload supports <strong className="text-[#111110]">1000+ websites</strong> including
            YouTube, YouTube Shorts, Facebook Reels &amp; Watch, TikTok (with/without watermark),
            Instagram Reels &amp; Posts, Twitter/X videos, Vimeo, Dailymotion, SoundCloud, Reddit, and many more.
          </p>
        </div>
      </section>
    </main>
  )
}
