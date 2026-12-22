// Builds the site into dist/. No dependencies: run with `npm run build`.
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const cfg = (await import(pathToFileURL(process.env.SITE_CONFIG || join(root, 'site.config.mjs')))).default;
const out = join(root, 'dist');
const read = (p) => readFileSync(join(root, 'src', p), 'utf8');
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const url = (cfg.siteUrl || (host ? `https://${host}` : '')).replace(/\/+$/, '');
const projects = cfg.projects || [];
const social = Object.entries(cfg.social || {}).filter(([, link]) => link);

for (const link of [cfg.siteUrl, cfg.formEndpoint, ...social.map(([, l]) => l), ...projects.map((p) => p.url)]) {
  if (link && !/^https:\/\//.test(link)) throw new Error(`Links in site.config.mjs must start with https:// (got "${link}")`);
}
for (const p of projects) {
  if (!p.name) throw new Error('Every project in site.config.mjs needs a name');
  if (p.image && !existsSync(join(root, 'public', p.image))) throw new Error(`Project image not found: public${p.image}`);
}

const card = (p) => {
  const tag = p.url ? 'a' : 'div';
  const line = [p.client, p.result].filter(Boolean).map(esc).join(' — ');
  return `<${tag} class="card"${p.url ? ` href="${esc(p.url)}"` : ''}>
        <div class="card-img">${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.alt)}" loading="lazy" decoding="async">` : '<svg class="card-tern" aria-hidden="true"><use href="#tern"/></svg>'}</div>
        <div class="card-text"><div><h3>${esc(p.name)}</h3>${line ? `<p>${line}</p>` : ''}</div>${p.url ? '<span class="arrow" aria-hidden="true">↗</span>' : ''}</div>
      </${tag}>`;
};
const work = projects.length ? `<section id="work">
    <div class="head pad"><h2 class="rise">Selected work.</h2><p class="label">Work</p></div>
    <div class="cards">
      ${projects.map(card).join('\n      ')}
      <a class="card-cta" href="#contact"><span>Your project could be next.</span><span class="arrow" aria-hidden="true">↗</span></a>
    </div>
  </section>` : '';

const ld = { '@context': 'https://schema.org', '@type': 'Organization', name: 'ATERNZ Studio', slogan: 'Advancement with Purpose.',
  description: 'Design, UI/UX and AI-integrated software studio.',
  ...(url && { url, logo: `${url}/logo.png` }), ...(cfg.email && { email: cfg.email }), ...(social.length && { sameAs: social.map(([, l]) => l) }) };

const n = Number(cfg.replyDays);
const vars = {
  SPRITE: read('partials/sprite.svg'),
  WORK: work,
  WORK_NAV: projects.length ? '<a href="#work">Work</a>' : '',
  SEO_URL: url ? `<link rel="canonical" href="${esc(url)}/">
<meta property="og:url" content="${esc(url)}/">
<meta property="og:image" content="${esc(url)}/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="ATERNZ Studio logo">
<meta name="twitter:card" content="summary_large_image">` : '',
  JSON_LD: JSON.stringify(ld).replace(/</g, '\\u003c'),
  REPLY: n > 0 ? `We'll reply within ${n} working day${n === 1 ? '' : 's'} with a few questions and next steps.` : "We'll come back with a few questions and next steps.",
  EMAIL: cfg.email ? `<a class="email" href="mailto:${esc(cfg.email)}">${esc(cfg.email)}</a>` : '',
  FORM_ATTRS: cfg.formEndpoint ? `action="${esc(cfg.formEndpoint)}" method="post"` : cfg.email ? `data-mailto="${esc(cfg.email)}"` : '',
  SOCIAL: social.length ? `<nav aria-label="Social">${social.map(([k, l]) => `<a href="${esc(l)}" rel="me noopener">${esc(k)}</a>`).join('')}</nav>` : '',
  YEAR: new Date().getFullYear(),
};
const fill = (html) => html.replace(/\{\{(\w+)\}\}/g, (_, k) => { if (!(k in vars)) throw new Error(`Unknown token ${k}`); return vars[k]; });

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(root, 'public'), out, { recursive: true, filter: (p) => !p.endsWith('.gitkeep') });
for (const page of ['index.html', '404.html']) writeFileSync(join(out, page), fill(read(page)));
for (const f of ['styles.css', 'main.js']) writeFileSync(join(out, f), read(f));
writeFileSync(join(out, 'robots.txt'), `User-agent: *\nAllow: /\n${url ? `Sitemap: ${url}/sitemap.xml\n` : ''}`);
if (url) writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${esc(url)}/</loc></url></urlset>\n`);

console.log('Built dist/');
if (!cfg.formEndpoint && !cfg.email) console.warn('WARNING: the contact form cannot send. Set formEndpoint or email in site.config.mjs.');
if (!url) console.warn('Note: no siteUrl, so link previews and the sitemap are left out of this build.');
