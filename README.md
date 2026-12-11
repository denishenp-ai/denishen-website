# denishen.co.za

Personal website of Denishen Perumal CA(SA), served by GitHub Pages at https://denishen.co.za.

## Files

- `index.html` – the home page (about, skills, career, qualifications, journal list, contact).
- `style.css` – the styles for every page.
- `posts.js` – **the journal posts.** This is the file to edit when publishing.
- `build.js` – turns `posts.js` into a page per post. Run it after every change to `posts.js`.
- `journal/` – made by `build.js`, don't edit by hand. `journal/<slug>/` is one post; `journal/index.html` lists them all.
- `site.js` – small script on every page: keeps the footer year current and sends old `/#post-…` links to the post's own page.
- `guard.js` – stops other sites from showing these pages inside a frame.
- `404.html` – the page GitHub Pages shows for a missing address.
- `favicon.svg` – the DP icon shown in browser tabs.
- `robots.txt` and `sitemap.xml` – tell search engines what to crawl (AI crawlers are blocked). `build.js` keeps the sitemap up to date.
- `CNAME` – tells GitHub Pages to serve the site on denishen.co.za.
- `.github/workflows/journal.yml` – checks that `build.js` was run after `posts.js` changed.

## Publishing a journal post

1. Add the post at the top of the `POSTS` list in `posts.js` (copy an existing entry). Its `id` starts with `post-`; the rest becomes the address, e.g. `post-my-title` → `https://denishen.co.za/journal/my-title/`. Set `draft: false`.
2. Run `node build.js`. It writes the post's page, updates the journal list on the home page and on `/journal/`, and updates `sitemap.xml`.
3. Commit everything and push.

`node build.js --drafts` also builds draft posts so you can preview them locally; run plain `node build.js` again before committing. Note that `posts.js` itself is public, so keep unfinished drafts elsewhere (e.g. a doc) rather than in the file.

Each post page has its own title, description, canonical address and Open Graph tags, so a LinkedIn share shows the post's title and summary. There are no images on the site, so link previews are text-only.

## Security

Every page sets a Content-Security-Policy and referrer policy with meta tags (GitHub Pages can't send custom headers). If you add a new outside resource (fonts, analytics, images from another site), add its domain to the policy in `index.html` **and** in `build.js`, or the browser will block it. Don't put `<script>` code or `style="…"` attributes directly in the HTML; they will be blocked. (The `application/ld+json` blocks are data for search engines, not code, so the policy allows them.)
