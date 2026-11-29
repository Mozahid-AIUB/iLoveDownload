'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Download, LayoutGrid, Headphones, History } from 'lucide-react'
import { YouTubeIcon, FacebookIcon, TikTokIcon, InstagramIcon } from './BrandIcons'

const navLinks = [
  { href: '/',                     label: 'All Tools', renderIcon: (active: boolean) => <LayoutGrid className={`w-3.5 h-3.5 ${active ? 'text-[#4f46e5]' : 'text-[#5c5b56]'}`} strokeWidth={2} /> },
  { href: '/youtube-downloader',   label: 'YouTube',   renderIcon: () => <YouTubeIcon className="w-4 h-4 shrink-0" /> },
  { href: '/facebook-downloader',  label: 'Facebook',  renderIcon: () => <FacebookIcon className="w-4 h-4 shrink-0" /> },
  { href: '/tiktok-downloader',    label: 'TikTok',    renderIcon: () => <TikTokIcon className="w-4 h-4 shrink-0" /> },
  { href: '/instagram-downloader', label: 'Instagram', renderIcon: () => <InstagramIcon className="w-4 h-4 shrink-0" /> },
  { href: '/mp3-downloader',       label: 'MP3',       renderIcon: () => <Headphones className="w-4 h-4 text-[#059669] shrink-0" strokeWidth={2.2} /> },
  { href: '/history',              label: 'History',   renderIcon: () => <History className="w-4 h-4 text-[#4f46e5] shrink-0" strokeWidth={2.1} /> },
]

export default function Navbar() {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-50 border-b border-[#eae9e2] bg-[#fbfbfa]/90 backdrop-blur-md">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
          <div className="w-9 h-9 bg-gradient-to-br from-[#4f46e5] to-[#2563eb] rounded-xl flex items-center justify-center shadow-md shadow-indigo-500/20 text-white group-hover:scale-105 transition-transform">
            <Download className="w-4 h-4" strokeWidth={2.4} />
          </div>
          <div className="leading-tight">
            <span className="font-bold text-base tracking-tight text-[#111110]">
              iLove<span className="text-[#4f46e5]">Download</span>
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-1 overflow-x-auto no-scrollbar py-1">
          {navLinks.map(({ href, label, renderIcon }) => {
            const active = pathname === href
            return (
              <Link
                key={href}
                href={href}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg whitespace-nowrap transition-all font-medium ${
                  active
                    ? 'bg-white text-[#111110] border border-[#d3d1c7] shadow-2xs'
                    : 'text-[#5c5b56] hover:text-[#111110] hover:bg-[#f4f4f0] border border-transparent'
                }`}
              >
                {renderIcon(active)}
                <span>{label}</span>
              </Link>
            )
          })}
        </nav>
      </div>
    </header>
  )
}
