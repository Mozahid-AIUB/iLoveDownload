import type { Metadata } from 'next'
import { Geist } from 'next/font/google'
import Script from 'next/script'
import './globals.css'
import Navbar from '@/components/Navbar'
import { ShieldCheck } from 'lucide-react'

const geist = Geist({ subsets: ['latin'] })

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://ilovedownload.com').replace(/\/$/, '')

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'iLoveDownload — Free, Safe & Virus-Free URL to Video Downloader',
    template: '%s | iLoveDownload',
  },
  description:
    '100% Safe & Virus-Free URL to Video Downloader. Download HD MP4 & MP3 from YouTube, Facebook, TikTok, Instagram, Twitter & 1000+ sites. Fast, clean, no ads, no malware.',
  keywords: [
    'url to video download', 'video downloader', 'youtube downloader',
    'facebook video downloader', 'tiktok downloader', 'instagram downloader',
    'mp3 downloader', 'free video downloader', 'online video downloader',
    'safe video downloader', 'virus free video downloader', 'ilovedownload',
    'hd mp4 downloader', 'youtube to mp3', 'tiktok no watermark',
  ],
  authors: [{ name: 'Mozahid Software', url: 'https://mozahidulislam.pro.bd/' }],
  creator: 'Mozahid Software',
  publisher: 'Mozahid Software',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteUrl,
    siteName: 'iLoveDownload',
    title: 'iLoveDownload — Free, Safe & Virus-Free Video & Audio Downloader',
    description:
      'Convert any URL to HD MP4 or MP3 safely. 100% Virus-Free, no popups, no malware. Supports YouTube, Facebook, TikTok, Instagram & 1000+ sites.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'iLoveDownload — Safe & Virus-Free Video Downloader',
    description: 'Download HD MP4 & MP3 from any URL safely. Powered by Mozahid Software.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const gaId = process.env.NEXT_PUBLIC_GA_ID
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'iLoveDownload',
    url: siteUrl,
    description:
      'Free, 100% virus-free online URL to video and audio downloader supporting YouTube, Facebook, TikTok, Instagram, and 1000+ sites.',
    applicationCategory: 'MultimediaApplication',
    operatingSystem: 'All',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    creator: {
      '@type': 'Organization',
      name: 'Mozahid Software',
      url: 'https://mozahidulislam.pro.bd/',
    },
  }

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light" />
        <meta name="darkreader-lock" />
      </head>
      <body suppressHydrationWarning className={`${geist.className} bg-[#fbfbfa] text-[#111110] min-h-screen flex flex-col`}>
        {gaId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}');`}
            </Script>
          </>
        )}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        {/* Top Executive Carbon Trust Bar */}
        <div className="bg-[#111110] text-white/90 text-xs py-2 px-4 text-center">
          <span className="inline-flex items-center gap-1.5 font-medium tracking-wide">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <strong className="text-white">100% Virus-Free &amp; Safe</strong> · Auto Safety Check · Zero Popups · Zero Malware
          </span>
        </div>

        <Navbar />

        <div className="flex-1">{children}</div>

        {/* Footer */}
        <footer className="border-t border-[#eae9e2] mt-16 py-8 text-center text-[#5c5b56] text-sm bg-white">
          <div className="max-w-5xl mx-auto px-4 space-y-2">
            <p>
              © 2026 <strong className="text-[#111110] font-semibold">iLoveDownload</strong> · Powered by{' '}
              <a
                href="https://mozahidulislam.pro.bd/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#4f46e5] hover:text-[#4338ca] font-semibold underline decoration-[#4f46e5]/30 underline-offset-4 transition-colors"
              >
                Mozahid Software
              </a>
            </p>
            <p className="inline-flex items-center justify-center gap-1.5 text-xs text-[#059669] font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-[#059669]" />
              100% Virus-Free · Clean Media Streams Only · Respect copyright laws.
            </p>
          </div>
        </footer>
      </body>
    </html>
  )
}
