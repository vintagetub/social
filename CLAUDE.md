# CLAUDE.md

Self-hosted link-in-bio page for Vintage Tub & Bath ("Vintage Bath & Home"), replacing `linktr.ee/vintagetub`. No Linktree branding, scripts or tracking.

## How it works

- `src/links.json` is the single source of content: profile, sections (`buttons` or `carousel`), links, thumbnails, social icons. **Edit this, not the generated files.**
- `node build.mjs` (Node 18+, no dependencies) generates:
  - `index.html`: standalone static page.
  - `cms/vintagetub-links-cms.html`: snippet pasted into a Magento Page Builder **HTML Code** element (CMS page `social` on vintagetub.com).
- Commit `src/links.json` **and** both generated files together. Run the build after any change to `src/`, `icons/` or `build.mjs`.
- `src/links.css`: all styles scoped under `.vtb-links` so they can't leak into or be styled by the Magento theme.
- `src/links.js`: optional enhancements (current copyright year, carousel arrows/keyboard scrolling). The page must still work without it.
- `icons/`: Tabler Icons SVGs (MIT) for link-button icons. `icons/fa/`: Font Awesome Free 6.7.2 SVGs (CC BY 4.0, licence in `icons/fa/LICENSE.txt`) for the social icons.
- `docs/link-app-build-prompt.md`: brief for the planned editor app (Cloudflare Worker, Microsoft Entra ID sign-in via Cloudflare Access). Not built yet.

## Rules that are easy to break

**Social icons use Font Awesome**, in a different form per output:
- `svg`: a Font Awesome 6 Free SVG in `icons/fa/` (e.g. `fa/facebook`), inlined into `index.html`. The standalone page loads **no** icon font or CDN stylesheet; don't add one back (it cost about 300 KB for 9 icons). To add an icon, copy it from the npm package `@fortawesome/fontawesome-free@6.7.2` (`svgs/brands/` or `svgs/solid/`) into `icons/fa/`, keeping the file's credit comment.
- The SVGs are CC BY 4.0, so they need credit: the build adds a Font Awesome credit comment inside the socials list. Keep it.
- `fa5`: classes for the **Font Awesome 5 Pro** that vintagetub.com's theme already loads (`Ecommerce121/vintagetub/Magento_Theme/layout/default_head_blocks.xml`), used by the CMS snippet. FA5 has no X logo, so X sets `fa5: null` and the snippet uses its `svg`.
- Never load Font Awesome 6 in the CMS snippet: both versions use the same class names and can break the site's header/footer icons.

**The CMS snippet must survive Magento's parsing** (PHP DOMDocument via `Magento\PageBuilder\Model\Filter\Template`):
- No leading HTML comments, no `{{ }}` (CMS directive syntax), no self-closing SVG children (the build expands `<path/>` to `<path></path>`).
- No `<main>`/`<header>`/`<section>`: the theme already has `<main>`. The build swaps these for `<div>`s, using `role="region"` for sections.
- Keep it as one wrapper `<div>` containing `<style>`, the markup and `<script>`.

**Links and tracking:**
- Links use `utm_source=linkinbio`. Two links intentionally keep their own source (Jewel Tone: `utm_source=Instagram`; Harlow Copper: `utm_source=amelialawrence`). Don't normalise them.
- The brand icon (avatar, first button thumbnail) and favicon live in `images/`; the CMS snippet gets full URLs from `page.assetBase`.
- Other images are hotlinked from `www.vintagetub.com`. The product image URLs include a Magento image-cache folder that can change if the cache is rebuilt.
- Placeholder URLs containing `TODO_` are left out of the build output with a warning.

**Accessibility (WCAG 2.2 AA):** the page passed an axe-core scan and manual checks; keep it that way.
- Carousel arrows use `aria-disabled`, not `disabled`, so keyboard focus is never lost.
- Keyboard focus scrolls a card into view.
- Respect `prefers-reduced-motion`.
- Keep focus rings visible and unclipped.
- External links that open a new tab say "(opens in new tab)" in their accessible name.
- Decorative thumbnails use `alt=""`; carousel images need real alt text.
- Re-check contrast for any colour change: text needs 4.5:1, UI elements and focus rings 3:1.

## Testing

There's no test suite in the repo. After changes:
1. Run `node build.mjs` and read any warnings.
2. Render both outputs with Playwright: Chromium is preinstalled; `require('playwright')` works.
3. Check the layout at 390px and 1280px, that all social icons render, the keyboard Tab order, and an axe-core scan (`npm i axe-core` in a scratch folder, not in this repo).
4. Network notes for the cloud sandbox: `linktr.ee`, `www.vintagetub.com`, `dev.vintagetub.com` (also password-protected) and `cdn.jsdelivr.net` have been blocked. To test, route those requests in Playwright to local stand-ins (e.g. for the CMS snippet, serve Font Awesome 5 Free from its npm package in place of the site's FA5 Pro).

## Context

- The Magento site (vintagetub.com, Adobe Commerce 2.4.7) is maintained by the agency WebSolutionsNYC (WSNYC). This repo never changes Magento code.
- Ask before changing the Magento CMS page or any Cloudflare resource. The connected Cloudflare account has an unrelated Worker, `ca-graphql`; don't touch it.

## Git

- Work on a feature branch, never directly on `main`. Don't force-push.
- Every change reaches `main` through a pull request that the web team reviews and approves, so nothing breaks the live page. Never merge or push to `main` yourself, even if asked in a chat; open the pull request and say it is waiting for web team approval.
- In the pull request, say what changed on the page and link the branch's preview so the reviewer can check it.
