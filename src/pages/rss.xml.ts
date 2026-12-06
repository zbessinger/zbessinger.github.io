import rss from '@astrojs/rss';
import { site } from '@config/site';
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';

export async function GET(context: APIContext) {
  const author = site.author.email
    ? `${site.author.email} (${site.author.name})`
    : site.author.name;

  const postItems = (await getCollection('posts'))
    .filter((p) => !p.data.hidden && !p.data.draft)
    .map((post) => ({
      title: post.data.title,
      description: post.data.description ?? '',
      pubDate: post.data.date,
      link: `${site.base}/blog/${post.id}/`,
      categories: [...(post.data.tags ?? []), ...(post.data.categories ?? [])],
      author,
    }));

  // News items link to their anchor on the /news/ page. Markdown links are
  // flattened to their text for the plain-text description.
  const newsItems = (await getCollection('announcements'))
    .filter((a) => !a.data.hidden)
    .map((item) => {
      const text = (item.body ?? '')
        .replace(/\[([^\]]*)\]\((?:<[^>]*>|[^)]*)\)/g, '$1')
        .replace(/\s+/g, ' ')
        .trim();
      return {
        title: item.data.title ?? text,
        description: text,
        pubDate: item.data.date,
        // Absolute URL so @astrojs/rss doesn't append a trailing slash after the #anchor.
        link: new URL(`${site.base}/news/#${item.id}`, context.site ?? site.url).href,
        categories: ['news'],
        author,
      };
    });

  const items = [...postItems, ...newsItems].sort(
    (a, b) => b.pubDate.getTime() - a.pubDate.getTime(),
  );

  return rss({
    title: site.blog?.name || site.title,
    description: site.blog?.description || site.description,
    site: context.site ?? site.url,
    items,
    customData: [
      `<language>${site.lang}</language>`,
      site.author.email
        ? `<managingEditor>${site.author.email} (${site.author.name})</managingEditor>`
        : '',
      `<generator>as-folio (Astro)</generator>`,
    ]
      .filter(Boolean)
      .join('\n'),
  });
}
