import type { NavItem } from '@config/site';
import { site } from '@config/site';
import { getCollection } from 'astro:content';

/** Navigation items, leaving out the blog link until there is a published post. */
export async function getNavItems(): Promise<NavItem[]> {
  const posts = await getCollection('posts', (p) => !p.data.hidden && !p.data.draft);
  if (posts.length > 0 || site.blog.externalSources.length > 0) return site.navbar.items;
  return site.navbar.items.filter((item) => !('href' in item && item.href === '/blog/'));
}
