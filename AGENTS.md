# AGENTS.md — zachbessinger.com

Guide for AI coding agents (Claude Code, Codex, etc.) working in this repo.

This is **Zach Bessinger's personal academic website**, served at
<https://zachbessinger.com>. It is built with Astro 7, TypeScript and Tailwind CSS v4 on top of the
[as-folio](https://github.com/dadangnh/as-folio) template (MIT, license kept in
`LICENSE-as-folio`; forked from upstream commit `6a30d3e`, 2026-08-02).

All content is real: the papers, news, bio and links are Zach's. Nothing here is demo data, so do
not delete or "reset" content, and do not reintroduce template demo content.

---

## Branches and deployment

| Branch   | Role                                                                                                                                                                     |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `source` | Default branch. A push here runs `.github/workflows/deploy.yml`: checks, then GitHub Pages.                                                                              |
| `master` | Built output of the **old Jekyll site**. Not used by the Astro deploy. Never commit to it; it is kept as a rollback (switch Pages back to "Deploy from branch: master"). |

- Deploys need GitHub **Settings → Pages → Source: GitHub Actions**, with the custom domain
  `zachbessinger.com` (also in `public/CNAME`). `site` in `astro.config.mjs` is
  `https://zachbessinger.com`; `base` is empty.
- Rollback is `git revert` on `source` and push; the workflow rebuilds that version.
- Ask before committing. Never push, merge to `source`, or change GitHub settings without Zach's
  explicit go-ahead.

---

## Commands

Always use **yarn** (Yarn 4 via corepack). Never npm or npx. Node 24.

```bash
yarn dev            # preview at http://localhost:4321 (hot reload)
yarn build          # astro build + Pagefind search index → dist/  (no network access)
yarn astro check    # TypeScript / Astro diagnostics
yarn lint:ci        # ESLint + Prettier check (CI)  ·  yarn lint fixes
yarn test           # Vitest unit tests
```

Done means: `yarn build` exits 0, `yarn astro check` reports 0 errors, `yarn lint:ci` passes,
`yarn test` passes, and `dist/pagefind/` exists. For any visual change, also look at the
page in a browser at phone (~390px), tablet (~768px) and desktop widths, in light and dark mode.
Playwright can drive the installed Chrome: `chromium.launch({ channel: 'chrome' })`.

---

## Where things live

| What                                                    | Where                                                                                     |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Site settings: name, socials, nav, publications options | `src/config/site.ts`                                                                      |
| About-page bio                                          | `src/data/about.mdx`                                                                      |
| Publications                                            | `src/data/papers.bib` (see below)                                                         |
| Extra content on one paper's page                       | `src/components/publications/extras/<bibkey>.astro` (rendered automatically if it exists) |
| News items                                              | `src/content/announcements/YYYY-MM-DD-slug.md` (`date`, optional `title`)                 |
| Blog posts                                              | `src/content/posts/<slug>.md` → `/blog/<slug>/`                                           |
| Co-author links                                         | `src/data/coauthors.yml` (`First Last: { url }`, see below)                               |
| PDFs, posters, figures, CV, photo                       | `public/assets/...`                                                                       |
| Redirects for old Jekyll URLs                           | `redirects` in `astro.config.mjs`                                                         |

Content collections are only `posts` and `announcements` (`src/content.config.ts`). The template's
projects, people, teaching, books, repositories and CV-page features were removed on purpose.

### Bio and current work

Zach's role and research focus appear in three places. Update them together:

- `src/data/about.mdx`: the bio and research interests
- `src/config/site.ts`: `author.subtitle`, `description` and `blog.description`
- `src/pages/og/[...path].png.ts`: the text on the link-preview image (`homeCard`)

The wording follows Zach's LinkedIn profile. Ask Zach before adding details about work at Zillow, and
never infer them from the publications, which lag behind the current research.

### `public/assets/` paths are permanent

Papers, posters and figures keep the exact URLs of the old site (e.g. `/assets/papers/<key>.pdf`),
because other sites link to them. Never rename or move files under `public/assets/`.

### Publications (`src/data/papers.bib`)

Parsed at build time by the custom parser in `src/utils/bibtex.ts` (never fetch BibTeX at runtime).
Keep the existing citation keys: they are the paper-page URLs (`/publications/<key>/`) and news items
link to them. Fields this site uses:

| Field                                                  | Meaning                                                                                                                                            |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `abbr`                                                 | Venue badge, e.g. `WACV`                                                                                                                           |
| `pdf`, `supp`, `poster`                                | URL, or a path relative to `/assets/` (e.g. `papers/<key>.pdf`, `posters/<key>.pdf`)                                                               |
| `preview`                                              | Thumbnail/teaser file name in `/assets/images/` (e.g. `<key>.jpg`)                                                                                 |
| `thumbnail`                                            | Small WebP of the teaser for the publications list and front page (`thumbs/<key>.webp`, max 720px wide, white background); falls back to `preview` |
| `arxiv`, `website`, `html`, `code`, `dataset`, `video` | Link buttons (only shown when present)                                                                                                             |
| `keywords`                                             | **Topics**, comma-separated (see below)                                                                                                            |
| `selected={true}`                                      | Listed under "selected publications" on the About page                                                                                             |
| `bibtex_show={true}`                                   | Show the BibTeX button                                                                                                                             |
| `abstract`                                             | Shown on the paper page; write `%` as `\%` (bare `%` starts a comment)                                                                             |

`website` is only for a real project page about the paper (usually the first author's). When it is
set, the paper's title on the front page and publications list, its "Project Page" button and site
search all go there instead of `/publications/<key>/` (that page still builds, so old links keep
working). Author homepages go in `coauthors.yml`, not `website`.

Topics use a fixed vocabulary. Reuse these rather than inventing near-duplicates:
**Real Estate, Geospatial, Faces, Segmentation, Biomedical Imaging, Vision-Language,
Localization & Layout.**
A new topic should cover at least two papers. Display-only fields must be listed in
`BIBTEX_INTERNAL_FIELDS` (`src/utils/bibtex.ts`) so they stay out of the copyable citation.

Settled choices, so don't change them unless Zach asks:

- "PDF" is always the official published paper (CVF Open Access or a local copy), never arXiv.
  "arXiv" always opens the abstract page.
- Buttons keep one fixed order, shared by the list (`BibSearch.tsx`) and paper pages (`[key].astro`).
- Abstracts are the official text, word for word.
- Selected papers are TFM², ZInD-Tell, LASER, A Generative Model of Worldwide Facial Appearance, and
  Predicting Ground-Level Scene Layout.
- LASER's "Oral (top 4.2%)" comes from the CVPR 2022 chairs' report: 344 orals of 8,161 submissions.
- Only Sky Segmentation has a project page (`website`). The other papers were checked.
- Dead links were removed on purpose: the Google Drive datasets for Who Goes There and Curb Appeal,
  the old Crossview page at UKY, and geolookbook. The Who Goes There page keeps its map video, with a
  note that the live map is offline.

### Co-author links (`src/data/coauthors.yml`)

Keys are full names exactly as they appear in the bib, written `First Last` (e.g. `Sing Bing Kang`),
because several co-authors share a last name (Li, Wang). A bare last-name key still matches as a
fallback, so use one only for a name no other co-author has. Link each person's own homepage
first, then a lab or company profile, then Google Scholar. Leave a person out rather than guess.
Eric Penner links to LinkedIn at Zach's request.

### Blog posts

Front matter: `title`, `date`, `description`, `tags`, `categories`, optional `draft: true`.
Drafts render only under `yarn dev` and are excluded from the production build, listings, the front
page, RSS, sitemap and search. Any new place that lists posts must filter out
`p.data.hidden || p.data.draft`. The blog link in the navbar and search appears automatically once a
post is published (`src/utils/nav.ts`).

---

## Conventions

- **Theming:** CSS custom properties from `src/styles/_colors.css`. Dark mode is
  `[data-theme='dark']` on `<html>`. Never use Tailwind's `dark:` variant.
- **Astro 7:** `const { Content } = await render(entry)`, not `entry.render()`.
- **Icons:** `import IconGithub from '~icons/fa6-brands/github'` (also `fa-solid`, `fa-regular`,
  `academicons`). An unknown icon name fails the build.
- **Schemas:** use `z.coerce.string()` for values YAML may parse as numbers.
- **Security:** no `innerHTML` / `set:html` with untrusted content; use `textContent`.
- **Scripts in `.astro` files:** vanilla JS only; `is:inline` only for pre-hydration needs.
- Delete unused code outright; no commented-out leftovers.

---

## Known pitfalls (each has bitten this repo)

| Symptom                                                                                  | Cause / fix                                                                                                                                                                                                                           |
| ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Publications list empty in `yarn dev`, console says `jsxDEV is not a function`           | Vite re-optimized dependencies mid-session. Add any new client-side dependency to `vite.optimizeDeps.include` in `astro.config.mjs`, then stop the server, delete `node_modules/.vite` and restart. Production builds are unaffected. |
| Two class names glued together (`topic-chipactive`)                                      | The Tailwind Prettier plugin trims leading spaces inside class strings, so `' active'` loses its space. Build class lists as arrays (see `chipClass` in `BibSearch.tsx`).                                                             |
| Site search (⌘K) finds a match but shows nothing                                         | ninja-keys re-filters results by `title` + `keywords`. Every search action must carry `keywords` (see `SearchTrigger.astro`).                                                                                                         |
| A draft post appears publicly                                                            | A listing or route is missing the `draft` filter (see "Blog posts").                                                                                                                                                                  |
| Author hidden behind "N more authors"                                                    | `site.publications.maxAuthorLimit` is 10 on purpose; don't lower it.                                                                                                                                                                  |
| A dev server is still running after an agent finishes, and `yarn dev` moves to 4322      | Astro 7 runs `astro dev` in the background when an AI agent starts it. Stop it with `yarn astro dev stop` before finishing.                                                                                                           |
| A stray space before a comma, or a missing space, in an author list or other inline text | Astro 7 handles line breaks between inline elements differently, and no test catches it. Keep text and its punctuation in one expression (see the author list in `src/pages/index.astro`).                                            |
| Old links break                                                                          | Keep the `redirects` map and the `feed.xml` copy step in `astro.config.mjs`, and the `public/assets/` paths.                                                                                                                          |

---

## Citation counts

The template's automatic citation fetching (OpenAlex) is **disabled**: no `prebuild` step and no
scheduled workflow, so builds never touch the network. `yarn citations:update`
(`scripts/update-citations.ts`) still exists for a manual run. Don't re-enable it automatically.

---

## Don't

- Edit `yarn.lock` by hand, or commit `dist/`, `.astro/`, `node_modules/` or `test-results/`.
- Commit, push or deploy without being asked, and never commit to `master`.
- Move or rename anything under `public/assets/`, or change bib citation keys.
- Remove `LICENSE-as-folio` (required by the template's MIT license).

---

## Reference docs

- `README.md`: short overview and deploy steps.
- [as-folio](https://github.com/dadangnh/as-folio): the upstream template's docs. They also cover features
  removed from this site, so trust this file and the code over them.
