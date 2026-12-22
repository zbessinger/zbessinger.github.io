# zachbessinger.com

Source for Zach Bessinger's personal academic site, served at
[zachbessinger.com](https://zachbessinger.com). Built with [Astro](https://astro.build)
using the [as-folio](https://github.com/dadangnh/as-folio) theme.

## Local development

Requires Node 24 and Yarn 4 (via Corepack: `corepack enable`).

```bash
yarn install   # install dependencies
yarn dev       # dev server at http://localhost:4321
yarn build     # production build into dist/ (plus Pagefind search index)
yarn preview   # serve the built dist/
```

## Where content lives

| What                                                     | Where                            |
| -------------------------------------------------------- | -------------------------------- |
| Site settings (name, nav, social links, feature toggles) | `src/config/site.ts`             |
| About / home page text                                   | `src/data/about.mdx`             |
| Publications (BibTeX)                                    | `src/data/papers.bib`            |
| News items                                               | `src/content/announcements/`     |
| Images, CV PDF, favicons                                 | `public/assets/` (and `public/`) |

Citation counts in `src/data/citations.yml` are not fetched during builds. Run
`yarn citations:update` (calls the OpenAlex API) to refresh them, then commit the file.

## Deploying

Pushing to the `source` branch runs `.github/workflows/deploy.yml`, which runs the checks, builds the
site with GitHub Actions and publishes `dist/` to GitHub Pages. You can also start it
by hand from the Actions tab ("Deploy to GitHub Pages" → Run workflow).

One-time repository setting (Settings → Pages):

- **Source:** GitHub Actions
- **Custom domain:** `zachbessinger.com` (keep it as it is today; `public/CNAME` matches)

Old Jekyll URLs for news posts (e.g. `/One-paper-accepted-to-CVPR-2017/`) redirect to
`/news/`, and `/feed.xml` is published as a copy of `/rss.xml`.

### Rollback

The previous Jekyll-built site is still on the `master` branch. To restore it, set
Settings → Pages → Source back to **Deploy from a branch**, branch `master`, folder `/ (root)`.

## Credits

Theme: [as-folio](https://github.com/dadangnh/as-folio) by Dadang NH, MIT licensed. See
[`LICENSE-as-folio`](LICENSE-as-folio). This repository: see [`LICENSE`](LICENSE).
