# denishen.co.za

Personal website of Denishen Perumal CA(SA), served by GitHub Pages at https://denishen.co.za.

- `index.html` – the page itself (about, skills, career, qualifications, journal).

- `site.js` – the journal posts and page script. Kept as a separate file so the security policy can block any inline script.

- `guard.js` – stops other sites from showing this page inside a frame.

- `CNAME` – tells GitHub Pages to serve the site on denishen.co.za.

Journal posts live in the `POSTS` list at the top of `site.js`. Posts with `draft: true` stay hidden while `SHOW_DRAFTS` is `false`.

Security: `index.html` sets a Content-Security-Policy and referrer policy with meta tags (GitHub Pages can't send custom headers). If you add a new outside resource (fonts, analytics, images from another site), add its domain to the policy or the browser will block it. Don't put `<script>` code directly in `index.html`; it will be blocked.
