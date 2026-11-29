import { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || 'https://ilovedownload.asf.run').replace(/\/$/, '')
  const now  = new Date()

  return [
    { url: base,                            lastModified: now, changeFrequency: 'daily',   priority: 1.0 },
    { url: `${base}/youtube-downloader`,    lastModified: now, changeFrequency: 'weekly',  priority: 0.9 },
    { url: `${base}/facebook-downloader`,   lastModified: now, changeFrequency: 'weekly',  priority: 0.9 },
    { url: `${base}/tiktok-downloader`,     lastModified: now, changeFrequency: 'weekly',  priority: 0.9 },
    { url: `${base}/instagram-downloader`,  lastModified: now, changeFrequency: 'weekly',  priority: 0.9 },
    { url: `${base}/mp3-downloader`,        lastModified: now, changeFrequency: 'weekly',  priority: 0.8 },
  ]
}
