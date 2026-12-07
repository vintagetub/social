# Vintage Bath & Home: link-in-bio page

A self-hosted replacement for `linktr.ee/vintagetub`, with no Linktree branding, tracking or scripts.

## Files

| Path | What it is |
|---|---|
| `src/links.json` | **Edit this.** Profile, sections, links, thumbnails, social icons. |
| `src/links.css` | Styles, all scoped under `.vtb-links`. |
| `src/links.js` | Optional carousel arrows (the carousel works without it). |
| `icons/` | SVG icons from [Tabler Icons](https://tabler.io/icons) (MIT, see `icons/LICENSE-tabler-icons.txt`) for the link buttons. `icons/fa/` holds the social icons from [Font Awesome Free](https://fontawesome.com) 6.7.2 (CC BY 4.0, see `icons/fa/LICENSE.txt`). |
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

### Social icons

Social icons come from [Font Awesome](https://fontawesome.com), set per entry in `src/links.json`:

- `svg`: a Font Awesome 6 Free SVG in `icons/fa/`, without `.svg` (for example `fa/facebook`). `index.html` inlines these, so the standalone page downloads no icon font. The icons are CC BY 4.0; the build adds a credit comment next to them.
- `fa5`: Font Awesome 5 classes, used by the CMS snippet. vintagetub.com's theme already loads Font Awesome 5 Pro on every page, so the snippet adds no icon download. Don't load Font Awesome 6 on the Magento page: both versions use the same class names and can break the site's own icons. Font Awesome 5 has no X logo, so X sets `fa5` to `null` and the snippet uses its `svg` instead.

To add a platform: copy its SVG from the npm package `@fortawesome/fontawesome-free@6.7.2` (`svgs/brands/` or `svgs/solid/`) into `icons/fa/`, check the icon also exists in Font Awesome 5, add an entry to `socials`, and rebuild.

### Tracking

Links that used `utm_source=linktree` now use `utm_source=linkinbio`. Medium, campaign and content values are unchanged. Two links had a different source on Linktree and are kept as-is:

- Jewel Tone Bathroom Ideas: `utm_source=Instagram`
- Harlow Copper tub (@amelialawrencehome): `utm_source=amelialawrence&utm_medium=instagram&utm_campaign=q226`

## Making changes

1. Ask Claude for the change (for example, "add the Holiday Sale to Current Deals"). Claude edits `src/links.json` on a new branch and runs the build.
2. Check the change on the branch's Vercel preview link (Vercel builds one for every branch).
3. Claude opens a pull request to `main`. The web team reviews and approves it; only then is it merged and published.

## Deploying

**Vercel (current host):** the page is live at https://vtb-links.vercel.app/, deployed from `main`. Every other branch gets its own Vercel preview link. The planned production address is `links.vintagetub.com`.

**Any other static host** (Netlify, Cloudflare Pages, S3 and so on): serve the repo root; `index.html` is the page. Product and blog images load from `www.vintagetub.com`; the brand icon and favicon are in `images/`. The Karla font loads from Google Fonts.

The CMS snippet can't use relative paths, so the build turns `images/...` into full URLs using `page.assetBase` in `src/links.json`. It is set to `https://vtb-links.vercel.app/`; change it to `https://links.vintagetub.com/` once that subdomain is live.

**Magento CMS page:** create a page (for example URL key `links`) with a blank or 1-column layout, and paste the contents of `cms/vintagetub-links-cms.html` into the HTML/code editor. If Page Builder or the WYSIWYG editor rewrites the markup, use an HTML Code element or turn the editor off. The snippet uses the theme's fonts, with Karla first if the theme already loads it. If the store's CSP or the editor strips `<script>`, only the carousel arrows are lost.
