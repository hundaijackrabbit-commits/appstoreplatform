import { MetadataRoute } from 'next';
import { PRODUCTS } from '@/data/products';
import { getAllPosts } from '@/lib/blog';

const BASE_URL = 'https://startova.space';

function safeBlogPostRoutes(): MetadataRoute.Sitemap {
  try {
    return getAllPosts().filter(post => post.status === 'published').map(({ category, slug, updated }) => ({
      lastModified: updated,
      url: `${BASE_URL}/blog/${category}/${slug}`,
      changeFrequency: 'monthly',
      priority: 0.7,
    }));
  } catch (error) {
    console.error('Sitemap blog route error:', error);
    return [];
  }
}

export default function sitemap(): MetadataRoute.Sitemap {

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${BASE_URL}/blog`,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/blog/start-smart`,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/blog/build-and-scale`,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
  ];

  const productPages: MetadataRoute.Sitemap = PRODUCTS.map((product) => ({
    url: `${BASE_URL}/product/${product.id}`,
    changeFrequency: 'monthly',
    priority: 0.85,
  }));

  return [...staticPages, ...productPages, ...safeBlogPostRoutes()];
}
