// Builds the static site into dist/ for Cloudflare Pages.
// Cloudflare runs `npm run build` on every push to main and serves dist/.
// Pages serves dist/privacy.html at /privacy, so the URLs match the old site exactly.
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync } from "node:fs";
import { marked } from "marked";

const SITE = "https://cloudydaysoftware.com";
const APP_ADS_TXT = "google.com, pub-9876378155655051, DIRECT, f08c47fec0942fa0\n";

const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const layout = read("./templates/layout.html");
const home = read("./templates/home.html");
const legal = read("./templates/legal.html");

// Clean-URL path of the page, used for its canonical link and share card.
function page(path, title, description, content) {
  return layout
    .replaceAll("{{TITLE}}", title)
    .replaceAll("{{DESCRIPTION}}", description)
    .replaceAll("{{URL}}", `${SITE}${path}`)
    .replaceAll("{{HOME}}", path === "/" ? "" : "/")
    .replaceAll("{{CONTENT}}", () => content);
}

// The markdown as page body: its own top heading dropped (the page header says it),
// and links to the GitHub copies of the policies pointed at this site's own pages.
export function renderLegal(markdown) {
  let md = markdown.replace(/\r\n/g, "\n");
  md = md.replace(/^\s*#[^#\n][^\n]*\n/, "");
  // "**Effective date:** ...", "**Developer:** ..." on consecutive lines stay on their own lines.
  md = md.replace(/^(\*\*[^*\n]+:\*\*[^\n]*)\n(?=\*\*[^*\n]+:\*\*)/gm, "$1  \n");
  md = md.replace(/https:\/\/github\.com\/AlexanderBowers\/Card-Game\/blob\/master\/PRIVACY\.md/g, `${SITE}/privacy`);
  md = md.replace(/https:\/\/github\.com\/AlexanderBowers\/Card-Game\/blob\/master\/ACCOUNT_DELETION\.md/g, `${SITE}/delete-account`);
  return marked.parse(md, { gfm: true });
}

const legalPage = (heading, file) =>
  legal.replaceAll("{{HEADING}}", heading)
       .replaceAll("{{BODY}}", () => renderLegal(read(`./content/${file}`)));

rmSync(new URL("./dist", import.meta.url), { recursive: true, force: true });
mkdirSync(new URL("./dist", import.meta.url));
cpSync(new URL("./static", import.meta.url), new URL("./dist", import.meta.url), { recursive: true });

const out = {
  "index.html": page("/", "Cloudy Day Software | Games and automated workflows",
    "Cloudy Day Software makes games, automated workflows, apps and websites in Utah. Home of Cloudy Day Games and Critical Count.", home),
  "privacy.html": page("/privacy", "Privacy Policy - Critical Count",
    "What Critical Count handles when you play, who handles it, and the choices you have.", legalPage("Privacy Policy", "PRIVACY.md")),
  "delete-account.html": page("/delete-account", "Delete your account - Critical Count",
    "How to delete your Critical Count online account and its data.", legalPage("Delete your account", "ACCOUNT_DELETION.md")),
  "terms.html": page("/terms", "Terms of Service - Critical Count",
    "The terms for playing Critical Count.", legalPage("Terms of Service", "TERMS.md")),
  "app-ads.txt": APP_ADS_TXT,
  "robots.txt": `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`,
  "sitemap.xml": `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${["/", "/privacy", "/delete-account", "/terms"].map((p) => `  <url><loc>${SITE}${p === "/" ? "/" : p}</loc></url>`).join("\n")}\n</urlset>\n`,
  // Plain-text files get an explicit content type.
  "_headers": "/app-ads.txt\n  Content-Type: text/plain; charset=utf-8\n",
};
for (const [name, body] of Object.entries(out)) writeFileSync(new URL(`./dist/${name}`, import.meta.url), body);
console.log(`Built ${Object.keys(out).length} files into dist/`);
