# Vintage Bath & Home: link-in-bio page

A self-hosted replacement for `linktr.ee/vintagetub`, with no Linktree branding, tracking or scripts.

## Files

| Path | What it is |
|---|---|
| `src/links.json` | **Edit this.** Profile, sections, links, thumbnails, social icons. |
| `src/links.css` | Styles, all scoped under `.vtb-links`. |
| `src/links.js` | Optional carousel arrows (the carousel works without it). |
| `icons/` | SVG icons from [Tabler Icons](https://tabler.io/icons) (MIT, see `icons/LICENSE-tabler-icons.txt`). |
| `build.mjs` | Generates the two outputs below. No dependencies; Node 18+. |
| `index.html` | **Generated.** Standalone page. Deploy to any static host. |
| `cms/vintagetub-links-cms.html` | **Generated.** Snippet to paste into a Magento CMS page. |

## Updating links

1. Edit `src/links.json`.
2. Run `node build.mjs`.
3. Commit `src/links.json`, `index.html` and `cms/vintagetub-links-cms.html`.

The build prints warnings for missing thumbnails and for any `TODO_` placeholder URL. Social icons whose URL still contains `TODO_` are **left out** of the output until filled in, so no broken links ship.

### Link types

- `buttons` section: each item has `label`, `url`, and optionally `thumb` (image URL) or `icon` (a file name in `icons/`, without `.svg`).
- `carousel` section: each item has `label`, `url`, `thumb`, `thumbAlt`.

### Tracking

Links that used `utm_source=linktree` now use `utm_source=linkinbio`. Medium, campaign and content values are unchanged. Two links had a different source on Linktree and are kept as-is:

- Jewel Tone Bathroom Ideas: `utm_source=Instagram`
- Harlow Copper tub (@amelialawrencehome): `utm_source=amelialawrence&utm_medium=instagram&utm_campaign=q226`

## Deploying

**Static host** (GitHub Pages, Netlify, Cloudflare Pages, S3 and so on): serve the repo root; `index.html` is the page. Images load from `www.vintagetub.com`, and the Karla font loads from Google Fonts.

**Magento CMS page:** create a page (for example URL key `links`) with a blank or 1-column layout, and paste the contents of `cms/vintagetub-links-cms.html` into the HTML/code editor. If Page Builder or the WYSIWYG editor rewrites the markup, use an HTML Code element or turn the editor off. The snippet uses the theme's fonts, with Karla first if the theme already loads it. If the store's CSP or the editor strips `<script>`, only the carousel arrows are lost.
