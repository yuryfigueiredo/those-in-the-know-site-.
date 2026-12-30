import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: 'https://those-in-the-know-site.vercel.app',
      lastModified: new Date('2026-12-30T00:00:00.000Z'),
      changeFrequency: 'monthly',
      priority: 1,
    },
  ];
}
