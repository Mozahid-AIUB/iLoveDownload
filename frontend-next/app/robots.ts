import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || 'https://ilovedownload.asf.run').replace(/\/$/, '')
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/api/', '/history'] },
      { userAgent: 'OAI-SearchBot', allow: '/', disallow: ['/api/', '/history'] },
      { userAgent: 'GPTBot', allow: '/', disallow: ['/api/', '/history'] },
      { userAgent: 'PerplexityBot', allow: '/', disallow: ['/api/', '/history'] },
      { userAgent: 'Google-Extended', allow: '/', disallow: ['/api/', '/history'] },
    ],
    sitemap: `${base}/sitemap.xml`,
  }
}
