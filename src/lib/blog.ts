import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

export type BlogCategory = 'start-smart' | 'build-and-scale';

export type BlogStatus = 'published' | 'ready' | 'needs-work' | 'draft';

export type BlogPostMeta = {
  title: string;
  slug: string;
  category: BlogCategory;
  cluster?: string;
  excerpt?: string;
  date?: string;
  updated?: string;
  published?: boolean;
  heroImage?: string;
  heroImageAlt?: string;
  wordCount: number;
  status: BlogStatus;
};

export type BlogPost = BlogPostMeta & {
  content: string;
};

const CONTENT_DIR = path.join(process.cwd(), 'content');
export const CATEGORIES: BlogCategory[] = ['start-smart', 'build-and-scale'];
const MIN_WORD_COUNT = 900;

function getCategoryDir(category: BlogCategory) {
  return path.join(CONTENT_DIR, category);
}

function ensureDirExists(dirPath: string) {
  if (!fs.existsSync(dirPath)) {
    throw new Error(`Missing content directory: ${dirPath}`);
  }
}

function getAllMarkdownFilesRecursive(dirPath: string): string[] {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);

    if (entry.isDirectory()) {
      files.push(...getAllMarkdownFilesRecursive(fullPath));
    } else if (
      entry.isFile() &&
      (entry.name.endsWith('.md') || entry.name.endsWith('.mdx'))
    ) {
      files.push(fullPath);
    }
  }

  return files;
}

function formatTitleFromSlug(slug: string) {
  return slug
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function getClusterFromPath(categoryDir: string, filePath: string): string | undefined {
  const relativePath = path.relative(categoryDir, filePath);
  const parts = relativePath.split(path.sep);
  return parts.length > 1 ? parts[0] : undefined;
}

function countWords(text: string) {
  return text
    .replace(/[#>*`\-\[\]\(\)_]/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
}

function getStatus(published: boolean, wordCount: number): BlogStatus {
  if (published && wordCount >= MIN_WORD_COUNT) return 'published';
  if (!published && wordCount >= MIN_WORD_COUNT) return 'ready';
  if (!published && wordCount < MIN_WORD_COUNT) return 'draft';
  return 'needs-work';
}

function safeParseMatter(raw: string, filePath: string) {
  try {
    return matter(raw);
  } catch (error) {
    console.error(`Frontmatter parse error in: ${filePath}`);
    console.error(error);
    return null;
  }
}

function buildMetaFromFile(filePath: string, category: BlogCategory): BlogPostMeta | null {
  const raw = fs.readFileSync(filePath, 'utf8');
  const parsed = safeParseMatter(raw, filePath);
  if (!parsed) return null;

  const { data, content } = parsed;
  const categoryDir = getCategoryDir(category);
  const slugFromFile = path.basename(filePath).replace(/\.mdx?$/, '');
  const slug = (data.slug as string) || slugFromFile;
  const title = (data.title as string) || formatTitleFromSlug(slugFromFile);
  const excerpt =
    (data.excerpt as string) ||
    content.trim().replace(/\s+/g, ' ').slice(0, 180);

  const wordCount = countWords(content);
  const published = Boolean(data.published);
  const cluster = getClusterFromPath(categoryDir, filePath);

  return {
    title,
    slug,
    category,
    ...(cluster ? { cluster } : {}),
    excerpt,
    date: (data.date as string) || '',
    updated: typeof data.updated === 'string' ? data.updated : undefined,
    published,
    heroImage: (data.heroImage as string) || '',
    heroImageAlt: (data.heroImageAlt as string) || title,
    wordCount,
    status: getStatus(published, wordCount),
  };
}

export function getPostsByCategory(category: BlogCategory): BlogPostMeta[] {
  const categoryDir = getCategoryDir(category);
  ensureDirExists(categoryDir);

  const files = getAllMarkdownFilesRecursive(categoryDir);

  const posts: BlogPostMeta[] = files
    .map((filePath) => buildMetaFromFile(filePath, category))
    .filter((post): post is NonNullable<typeof post> => post !== null);

  return posts.sort((a, b) => {
    if (!a.date && !b.date) return a.title.localeCompare(b.title);
    if (!a.date) return 1;
    if (!b.date) return -1;
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });
}

export function getAllPosts(): BlogPostMeta[] {
  return CATEGORIES.flatMap((category) => getPostsByCategory(category));
}

export function getPublishedPostsByCategory(category: BlogCategory): BlogPostMeta[] {
  return getPostsByCategory(category).filter((post) => post.status === 'published');
}

export function getPostByCategoryAndSlug(
  category: BlogCategory,
  slug: string
): BlogPost | null {
  const categoryDir = getCategoryDir(category);
  if (!fs.existsSync(categoryDir)) return null;

  const files = getAllMarkdownFilesRecursive(categoryDir);

  for (const filePath of files) {
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = safeParseMatter(raw, filePath);
    if (!parsed) continue;

    const { data, content } = parsed;
    const slugFromFile = path.basename(filePath).replace(/\.mdx?$/, '');
    const resolvedSlug = (data.slug as string) || slugFromFile;

    if (resolvedSlug !== slug) continue;

    const published = Boolean(data.published);
    const wordCount = countWords(content);

    if (!(published && wordCount >= MIN_WORD_COUNT)) {
      return null;
    }

    const cluster = getClusterFromPath(categoryDir, filePath);

    return {
      title: (data.title as string) || formatTitleFromSlug(slugFromFile),
      slug: resolvedSlug,
      category,
      ...(cluster ? { cluster } : {}),
      excerpt: (data.excerpt as string) || '',
      date: (data.date as string) || '',
      updated: typeof data.updated === 'string' ? data.updated : undefined,
      published,
      heroImage: (data.heroImage as string) || '',
      heroImageAlt: (data.heroImageAlt as string) || ((data.title as string) || formatTitleFromSlug(slugFromFile)),
      wordCount,
      status: getStatus(published, wordCount),
      content,
    };
  }

  return null;
}

export function getAllCategorySlugPairs(): Array<{
  category: BlogCategory;
  slug: string;
}> {
  return CATEGORIES.flatMap((category) =>
    getPublishedPostsByCategory(category).map((post) => ({
      category,
      slug: post.slug,
    }))
  );
}

export function getRelatedPosts(
  category: BlogCategory,
  slug: string,
  limit = 4
): BlogPostMeta[] {
  const publishedPosts = getPublishedPostsByCategory(category);
  const currentPost = publishedPosts.find((post) => post.slug === slug);

  if (!currentPost) return [];

  const sameCluster = publishedPosts.filter(
    (post) =>
      post.slug !== slug &&
      Boolean(post.cluster) &&
      Boolean(currentPost.cluster) &&
      post.cluster === currentPost.cluster
  );

  const sameCategory = publishedPosts.filter(
    (post) =>
      post.slug !== slug &&
      !sameCluster.some((clusterPost) => clusterPost.slug === post.slug)
  );

  return [...sameCluster, ...sameCategory].slice(0, limit);
}


export function getCategoryLabel(category: BlogCategory) {
  return category === 'start-smart' ? 'Start Smart' : 'Build & Scale';
}

export function getCategoryDescription(category: BlogCategory) {
  return category === 'start-smart'
    ? 'Beginner-friendly guides about starting online, understanding website ownership, and avoiding platform lock-in.'
    : 'Practical guides for small businesses that want better visibility, trust, leads, and stronger digital ownership.';
}

export function getCrossCategoryPosts(category: BlogCategory, limit = 3): BlogPostMeta[] {
  const oppositeCategory: BlogCategory = category === 'start-smart' ? 'build-and-scale' : 'start-smart';
  return getPublishedPostsByCategory(oppositeCategory).slice(0, limit);
}

export function getTopicClusterPosts(category: BlogCategory, cluster: string | undefined, limit = 6): BlogPostMeta[] {
  const posts = getPublishedPostsByCategory(category);

  if (!cluster) return posts.slice(0, limit);

  const clusterPosts = posts.filter((post) => post.cluster === cluster);
  const fallbackPosts = posts.filter((post) => post.cluster !== cluster);

  return [...clusterPosts, ...fallbackPosts].slice(0, limit);
}

export function getFeaturedPublishedPosts(limit = 6): BlogPostMeta[] {
  return getAllPosts()
    .filter((post) => post.status === 'published')
    .sort((a, b) => {
      if (!a.date && !b.date) return a.title.localeCompare(b.title);
      if (!a.date) return 1;
      if (!b.date) return -1;
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    })
    .slice(0, limit);
}
