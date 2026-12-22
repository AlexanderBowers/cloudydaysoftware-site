# cloudydaysoftware.com

The website for Cloudy Day Software LLC and its game brand, Cloudy Day Games: the home page (games,
automated workflows, apps, then websites), the Critical Count privacy policy, terms, account deletion page, and `app-ads.txt` for AdMob.

Hosted free on **Cloudflare Pages**. Every push to `main` rebuilds and deploys the site.

## Layout

| Path | What it is |
|---|---|
| `templates/layout.html` | Shared page shell (nav, share card, footer) |
| `templates/home.html` | Home page body |
| `templates/legal.html` | Wrapper for the legal pages |
| `content/*.md` | Privacy policy, terms, account deletion text |
| `static/` | Copied as-is |
| `static/site.css` | All styles; the brand colours are at the top |
| `static/brand/` | Logos as SVG: Software and Games, dark and white, plus the cloud mark |
| `static/fonts/` | Fredoka (headings) and Figtree (text), both SIL Open Font License, self-hosted |
| `build.mjs` | Renders everything into `dist/` |

## URLs

`/`, `/privacy`, `/terms`, `/delete-account`, `/app-ads.txt`, `/robots.txt`, `/sitemap.xml`.
These match the old cloudydaygames.com paths, so the redirect from the old domain keeps every link working.

## Build locally

```
npm install
npm run build
npx serve dist   # optional preview
```

## Cloudflare Pages settings

- Framework preset: **None**
- Build command: `npm run build`
- Build output directory: `dist`
- Custom domains: `cloudydaysoftware.com`, `www.cloudydaysoftware.com`

## Keeping the policies in sync

The policy text was copied from the Card-Game repo (`PRIVACY.md`, `TERMS.md`, `ACCOUNT_DELETION.md`),
with links changed to cloudydaysoftware.com. When a policy changes, update it here too; this copy is
the one Google Play and AdMob point at.
