/**
 * Link-preview (OG) images — a 1200×630 PNG for the site and for each blog post,
 * made at build time using Satori (SVG → resvg → PNG).
 *
 * Generated URLs:
 *   /og/home.png              (site-wide default, `site.og.image`)
 *   /og/blog/<post-id>.png    (linked from Post.astro og:image)
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { site } from '@config/site';
import { Resvg } from '@resvg/resvg-js';
import { getBoolField, parseBibtex } from '@utils/bibtex';
import type { APIContext, GetStaticPathsResult } from 'astro';
import { getCollection } from 'astro:content';
import React from 'react';
import satori from 'satori';
import sharp from 'sharp';

import bibRaw from '../../data/papers.bib?raw';

// Load fonts once at module level (build-time only — never runs in the browser)
const fontRoot = resolve('node_modules/@fontsource/roboto/files');
const fontRegular = readFileSync(resolve(fontRoot, 'roboto-latin-400-normal.woff'));
const fontBold = readFileSync(resolve(fontRoot, 'roboto-latin-700-normal.woff'));

const FONTS = [
  {
    name: 'Roboto',
    data: fontRegular,
    weight: 400 as const,
    style: 'normal' as const,
  },
  {
    name: 'Roboto',
    data: fontBold,
    weight: 700 as const,
    style: 'normal' as const,
  },
];

const W = 1200;
const H = 630;
const ACCENT = '#4e76a0'; // default accent; overridden below if theme.color is set

function accentColor(): string {
  const c = site.theme?.color?.light;
  return c && c !== 'auto' ? c : ACCENT;
}

/** Build a satori element tree for the OG card */
function ogCard(title: string, description: string | undefined, type: string) {
  const accent = accentColor();
  const authorLine = `${site.author.name}${type === 'post' ? ' · Blog' : ''}`;
  const desc = description
    ? description.length > 140
      ? description.slice(0, 137) + '…'
      : description
    : '';
  const hostname = site.url.replace(/^https?:\/\//, '');

  return React.createElement(
    'div',
    {
      style: {
        display: 'flex',
        flexDirection: 'column',
        width: W,
        height: H,
        backgroundColor: '#ffffff',
        fontFamily: 'Roboto',
        position: 'relative',
        padding: '0',
      },
    },
    // Left accent bar
    React.createElement('div', {
      style: {
        position: 'absolute',
        left: 0,
        top: 0,
        bottom: 0,
        width: 12,
        backgroundColor: accent,
      },
    }),
    // Top stripe
    React.createElement('div', {
      style: {
        width: W,
        height: 8,
        backgroundColor: accent,
        flexShrink: 0,
      },
    }),
    // Main content
    React.createElement(
      'div',
      {
        style: {
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          padding: '52px 72px 44px 84px',
          justifyContent: 'space-between',
        },
      },
      // Author / section label
      React.createElement(
        'div',
        {
          style: {
            fontSize: 22,
            color: '#888888',
            fontWeight: 400,
            letterSpacing: '0.01em',
          },
        },
        authorLine,
      ),
      // Title block
      React.createElement(
        'div',
        { style: { display: 'flex', flexDirection: 'column', gap: 20 } },
        React.createElement(
          'div',
          {
            style: {
              fontSize: title.length > 60 ? 46 : title.length > 40 ? 52 : 60,
              fontWeight: 700,
              color: '#1a1a1a',
              lineHeight: 1.15,
            },
          },
          title,
        ),
        desc &&
          React.createElement(
            'div',
            {
              style: {
                fontSize: 26,
                color: '#555555',
                fontWeight: 400,
                lineHeight: 1.45,
              },
            },
            desc,
          ),
      ),
      // Footer
      React.createElement(
        'div',
        {
          style: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          },
        },
        React.createElement(
          'div',
          { style: { fontSize: 20, color: '#aaaaaa', fontWeight: 400 } },
          hostname,
        ),
        React.createElement(
          'div',
          {
            style: {
              fontSize: 16,
              color: accent,
              fontWeight: 700,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
            },
          },
          site.title,
        ),
      ),
    ),
  );
}

/** Figures of the newest selected papers, as PNG data URIs (Satori can't read WebP). */
async function selectedFigures(limit: number): Promise<string[]> {
  const files = parseBibtex(bibRaw)
    .filter((e) => getBoolField(e, 'selected'))
    .map((e) => e.fields.thumbnail ?? e.fields.preview)
    .filter((f): f is string => Boolean(f))
    .slice(0, limit);
  return Promise.all(
    files.map(async (file) => {
      const png = await sharp(resolve(`public${site.publications.previewDir}${file}`))
        .resize(320, 190, { fit: 'contain', background: '#ffffff' })
        .png()
        .toBuffer();
      return `data:image/png;base64,${png.toString('base64')}`;
    }),
  );
}

/** Site-wide card: name, role and a row of paper figures. */
async function homeCard() {
  const h = React.createElement;
  const figures = await selectedFigures(3);
  return h(
    'div',
    {
      style: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: W,
        height: H,
        backgroundColor: '#ffffff',
        borderTop: `12px solid ${accentColor()}`,
        fontFamily: 'Roboto',
        padding: '56px 72px',
      },
    },
    h(
      'div',
      { style: { display: 'flex', flexDirection: 'column' } },
      h('div', { style: { fontSize: 76, fontWeight: 700, color: '#1a1a1a' } }, site.author.name),
      h(
        'div',
        { style: { fontSize: 34, color: '#555555', marginTop: 10 } },
        'Multimodal computer vision and world models',
      ),
      h(
        'div',
        { style: { fontSize: 28, color: accentColor(), marginTop: 14 } },
        'Senior Applied Scientist, Zillow',
      ),
    ),
    h(
      'div',
      { style: { display: 'flex', justifyContent: 'space-between' } },
      ...figures.map((src, i) =>
        h(
          'div',
          {
            key: i,
            style: {
              display: 'flex',
              padding: 8,
              border: '1px solid #dddddd',
              borderRadius: 8,
            },
          },
          h('img', { src, width: 320, height: 190 }),
        ),
      ),
    ),
  );
}

export async function getStaticPaths(): Promise<GetStaticPathsResult> {
  const posts = await getCollection('posts', (p) => !p.data.hidden && !p.data.draft);

  return [
    { params: { path: 'home' }, props: { title: site.title, type: 'home' } },
    ...posts.map((post) => ({
      params: { path: `blog/${post.id}` },
      props: {
        title: post.data.title,
        description: post.data.description,
        type: 'post',
      },
    })),
  ];
}

export async function GET({ props }: APIContext) {
  const { title, description, type } = props as {
    title: string;
    description?: string;
    type: string;
  };

  const svg = await satori(type === 'home' ? await homeCard() : ogCard(title, description, type), {
    width: W,
    height: H,
    fonts: FONTS,
  });

  const resvg = new Resvg(svg, { fitTo: { mode: 'width', value: W } });
  const pngData = resvg.render().asPng();

  return new Response(new Uint8Array(pngData), {
    headers: { 'Content-Type': 'image/png' },
  });
}
