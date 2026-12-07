# Prompt: build the self-hosted link-in-bio app with Microsoft sign-in

Copy everything below the line into a new session on the `vintagetub/social` repository.

---

Build a small web app that replaces our Linktree (`linktr.ee/vintagetub`). It has a public link-in-bio page plus an admin area where our social team signs in with Microsoft and edits the links themselves. Work on a new branch; don't commit to `main` or the existing `claude/sweet-keller-92ckgu` branch.

## Background: what already exists in this repo

- `src/links.json` holds every section and link on the current page (profile, buttons, a "#MyVTB - Shop the Look" carousel, social icons). **Use it as the seed data.**
- `src/links.css` and `src/links.js` hold the approved design: dark `#363a43` square buttons, Karla font, a 580px column, and a swipeable carousel. Keep this look.
- `build.mjs` generates a static `index.html` and a Magento CMS snippet (`cms/vintagetub-links-cms.html`) from the JSON. Leave these working; the new app replaces them later, and the team decides when.
- `icons/` holds Tabler Icons SVGs (MIT license) for the link buttons. Reuse them.
- Social icons use **Font Awesome 6 Free** class names (the `fa` field of each entry in `src/links.json`, e.g. `fa-brands fa-tiktok`). Keep this in the app so editors pick a social icon by Font Awesome name rather than uploading SVGs. The app is separate from Magento, so load Font Awesome 6 Free itself (CDN with an integrity hash, or self-hosted). Ignore the `fa5`/`svg` fields; those exist only for the Magento CMS snippet.
- `README.md` explains the current setup.

Known facts about the current content:
- Links use `utm_source=linkinbio`. Two links deliberately keep their own UTM source (Jewel Tone: `utm_source=Instagram`; Harlow Copper tub: `utm_source=amelialawrence`). Keep them unchanged.
- All nine social icons have real URLs, in the same order as on Linktree: Facebook, Instagram, TikTok, YouTube, LinkedIn, Pinterest, Amazon, Email (`customerservice@vintagetub.com`), X.
- Images are hotlinked from `www.vintagetub.com` (product and blog images). The "Jewel Tone Bathroom Ideas for 2027" link has no thumbnail.

## Requirements (decided)

1. **Separate from Magento.** Don't touch the Magento site or its code. Build and deploy the app separately, on a subdomain (proposed: `links.vintagetub.com`; confirm with me).
2. **Microsoft sign-in for editors.** Only approved staff can reach the admin area, signing in with their Microsoft 365 / Entra ID accounts.
3. **Edits go live immediately.** No approval step.
4. **Admin features:** add, edit, delete and reorder sections and links (drag to reorder); show/hide a link; upload images for thumbnails and carousel cards; edit the profile (name, tagline, avatar) and the social icons; preview before saving.
5. **Tracking (nice to have):** an admin view of clicks per link over the last 7 and 30 days. If that adds too much, GA4 alone is acceptable; links already carry UTM tags.

## Proposed architecture (confirm the open questions below first)

- **Cloudflare Workers** app (TypeScript) on the subdomain:
  - `GET /`: public page rendered on the server from the database, same markup and CSS as today. Cache it at the edge and clear the cache when anything is saved.
  - `GET /go/:id`: counts the click, then redirects (302) to the link URL, keeping its UTM tags.
  - `/admin` and `/api/*`: the editor UI and its JSON API.
- **Cloudflare D1** for sections, links, settings, a change log, and click counts. Store daily totals rather than one row per click.
- **Cloudflare R2** for uploaded images.
- **Cloudflare Access** (Zero Trust) in front of `/admin` and `/api/*`, with **Microsoft Entra ID** as the sign-in provider. The Worker must also verify the `Cf-Access-Jwt-Assertion` token (signature, audience, issuer) on every admin/API request, so the admin stays protected if Access is ever misconfigured. Record the signed-in email in the change log.
- Optional scheduled start/end dates on links, so deal links turn on and off by themselves (ask me whether to include it in the first version).
- Optional GA4 tag on the public page (ask me for the Measurement ID; never guess it).
- A seed script/migration that loads `src/links.json` into D1.
- Deploy with `wrangler`, plus a GitHub Actions workflow that deploys on push to `main`. The workflow reads the Cloudflare API token from a GitHub secret; never commit it.

If Cloudflare turns out to be unsuitable, the fallback is Azure Static Web Apps with its built-in Entra ID login. Tell me why before switching.

## Open questions: ask me these before writing code

1. Is `vintagetub.com` DNS managed in Cloudflare, and is it the same Cloudflare account connected to this session? That account has one existing Worker, `ca-graphql`. **Don't modify, redeploy or delete `ca-graphql` or any other existing Cloudflare resource.**
2. Who can register an app in Microsoft Entra ID, and should access be limited to a specific security group (e.g. "Social Team")?
3. Confirm the subdomain name.
4. Include scheduled start/end dates on links in the first version?
5. GA4 Measurement ID, if a GA4 tag should be on the page.

## How to work

- Build and test locally first (`wrangler dev` with local D1/R2). Write tests for the API, the Access JWT check (valid, expired, wrong audience, missing), and the click redirect. Show me screenshots of the public page and admin screens before deploying anything.
- Keep dependencies minimal and widely used, and explain each one you add. Check the current Cloudflare and `wrangler` docs for exact syntax rather than relying on memory, and tell me if you're unsure an API exists.
- Accessibility: keyboard-usable admin (including a keyboard alternative to drag-to-reorder), labelled form fields, visible focus, alt text required for carousel images.
- Validate admin input on the server: URLs must be `https:` or `mailto:`; escape all user-entered text on output; limit image uploads to JPEG/PNG/WebP and a sensible size cap.
- **Secrets:** never ask me to paste tokens or passwords into chat. Use the credential request tool for the Cloudflare API token, and keep IDs/secrets out of the repo.
- **Network notes for this sandbox:** direct requests to `linktr.ee` and `www.vintagetub.com` were blocked by the session's network policy in an earlier session. Don't depend on downloading from them. If you need a host allowed, use the environment tools to request it rather than working around the proxy.
- Microsoft setup is done by our IT admin, not by you. Write `docs/microsoft-sso-setup.md` with step-by-step instructions for them: register the app in Entra ID, add it as a login method in Cloudflare Zero Trust, create the Access application and its policy (allowed group/emails) for `/admin` and `/api/*`, and which values to send back to me (team domain, Access audience/AUD tag). Mark any step whose exact menu names you can't verify.
- Update `README.md`: architecture, local development, deployment, how editors use the admin area, and how to roll back.

## Done means

- Public page at the subdomain matches the current design and content (seeded from `src/links.json`), with no Linktree branding.
- Signed-in editors can add, edit, reorder, hide and delete links and sections, upload images, and see changes live within seconds. Signed-out visitors get no access to `/admin` or `/api/*`.
- Click counts per link are visible in the admin area (or, if we agreed to drop them, GA4 is wired up).
- Tests pass; deployment runs from GitHub Actions; IT has the Microsoft setup doc.
- Report back plainly what's done, what was tested and how, what's untested, and anything that still needs someone on our side.
