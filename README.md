# ATERNZ Studio website

A fast static site: plain HTML, CSS and JavaScript, no dependencies.

## Go live

1. Create a form at https://formspree.io and copy its URL (it looks like `https://formspree.io/f/abcdwxyz`).
2. Open `site.config.mjs` and paste the URL into `formEndpoint`. Fill in `email`, `replyDays` and `social` if you have them.
3. Put this folder in a new GitHub repo.
4. In Vercel, choose Add New > Project, import the repo and press Deploy. The settings are already in `vercel.json`.
5. Send yourself a test enquiry from the live site.
6. When you connect your own domain, set `siteUrl` in `site.config.mjs` and push.

## Add your work

The "Selected work" section, its menu link and the "Your project could be next" banner stay hidden until you add a project.

1. Put the image in `public/work/`.
2. Add an entry to `projects` in `site.config.mjs`.
3. Push to GitHub. Vercel rebuilds the site.

## Run it on your computer

Needs Node 18 or newer. `npm run dev` builds the site and serves it locally. Opening the HTML files directly won't load the styles.

## Files

- `site.config.mjs`: contact details, form, social links, projects
- `src/index.html`: page text
- `src/styles.css`: design
- `src/main.js`: menu, crosshairs, tern, form
- `src/404.html`: "page not found" page
- `public/`: icons, fonts, images
- `build.mjs`: puts it all together into `dist/`

Fonts (Archivo, Inter, JetBrains Mono) are self-hosted under the SIL Open Font License; the licences are in `public/fonts/`.
