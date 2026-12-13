#!/usr/bin/env node
// Builds the journal for denishen.co.za from posts.js. No packages needed, just Node.
//
//   node build.js            rebuild everything for publishing
//   node build.js --drafts   also build draft posts, to preview locally (don't commit the result)
//   node build.js --check    fail if the committed pages are out of date (used by GitHub Actions)
//
// It writes:
//   journal/<slug>/index.html   one page per post, with its own title, description and LinkedIn/Google preview
//   journal/index.html          a page listing every post
//   index.html                  only the journal list between the JOURNAL-LIST markers
//   sitemap.xml                 the home page, the journal and every post
"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const SITE = "https://denishen.co.za";
const AUTHOR = "Denishen Perumal";
const SITE_NAME = "Denishen Perumal CA(SA)";
const LINKEDIN = "https://www.linkedin.com/in/denishenp";

const args = new Set(process.argv.slice(2));
const withDrafts = args.has("--drafts");
const checkOnly = args.has("--check");

const { POSTS } = require("./posts.js");

// ---------- helpers ----------
const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

function isoDate(display, id) {
  const m = /^(\d{1,2}) ([A-Za-z]+) (\d{4})$/.exec(String(display).trim());
  const month = m && MONTHS.indexOf(m[2].toLowerCase());
  if (!m || month < 0) throw new Error(`${id}: date "${display}" should look like "25 November 2026"`);
  return `${m[3]}-${String(month + 1).padStart(2, "0")}-${m[1].padStart(2, "0")}`;
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// JSON inside <script type="application/ld+json">: escape "<" so text can never close the tag.
function ldJson(obj) {
  return JSON.stringify(obj, null, 2).replace(/</g, "\\u003c");
}

function slugOf(p) {
  if (!/^post-[a-z0-9]+(-[a-z0-9]+)*$/.test(p.id)) {
    throw new Error(`${p.id}: id must start with "post-" and use only lowercase letters, numbers and dashes`);
  }
  return p.id.slice(5);
}

// ---------- validate ----------
const seen = new Set();
const posts = POSTS.filter(p => withDrafts || !p.draft).map(p => {
  for (const f of ["id", "title", "date", "minutes", "summary", "body"]) {
    if (p[f] === undefined || p[f] === "") throw new Error(`${p.id || "a post"}: missing "${f}"`);
  }
  const slug = slugOf(p);
  if (seen.has(slug)) throw new Error(`${p.id}: two posts have the same id`);
  seen.add(slug);
  return { ...p, slug, iso: isoDate(p.date, p.id), url: `${SITE}/journal/${slug}/` };
});
// Footer year at build time (latest post year keeps rebuilds stable); site.js keeps it current in the browser.
const year = posts.length ? Number(posts.map(p => p.iso).sort().pop().slice(0, 4)) : new Date().getFullYear();

// ---------- shared page parts ----------
function head({ title, ogTitle = title, description, url, type, extraMeta = "", ld }) {
  return `<!doctype html>
<html lang="en-ZA">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'; object-src 'none'; upgrade-insecure-requests">
<meta name="referrer" content="no-referrer">
<meta name="format-detection" content="telephone=no">
<script src="/guard.js"></script>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#000000" media="(prefers-color-scheme: dark)">
<meta name="color-scheme" content="light dark">
<title>${esc(title)}</title>
<meta name="robots" content="index, follow, noai, noimageai">
<meta name="description" content="${esc(description)}">
<meta name="author" content="${AUTHOR}">
<meta property="og:title" content="${esc(ogTitle)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="${type}">
<meta property="og:url" content="${url}">
<meta property="og:site_name" content="${SITE_NAME}">
<meta property="og:locale" content="en_ZA">
${extraMeta}<meta name="twitter:card" content="summary">
<link rel="canonical" href="${url}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap">
<link rel="stylesheet" href="/style.css">
<script type="application/ld+json">
${ldJson(ld)}
</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <div class="wrap">
    <a class="brand" href="/">Denishen Perumal</a>
    <nav class="links" aria-label="Sections">
      <a href="/#about">About</a>
      <a href="/#skills">Skills</a>
      <a href="/#career">Career</a>
      <a href="/journal/">Journal</a>
      <a href="/#contact">Contact</a>
    </nav>
  </div>
</header>
`;
}

const FOOT = `
<footer class="site">
  <div class="wrap">
    <span>© <span id="year">${year}</span> ${SITE_NAME}</span>
    <span class="mono"><a href="${LINKEDIN}" target="_blank" rel="noopener noreferrer">LinkedIn<span class="sr-only"> (opens in a new tab)</span></a> · Johannesburg, South Africa</span>
  </div>
</footer>
<script src="/site.js" defer></script>
</body>
</html>
`;

function card(p, headingTag) {
  return `<a class="postcard" href="/journal/${p.slug}/">
            <div class="meta">
              <time class="mono" datetime="${p.iso}">${esc(p.date)}</time>${p.draft ? '\n              <span class="badge">Draft</span>' : ""}
              <span class="mono">${Number(p.minutes)} min read</span>
            </div>
            <div class="body">
              <${headingTag}>${esc(p.title)}</${headingTag}>
              <p>${esc(p.summary)}</p>
            </div>
          </a>`;
}

function list(headingTag, indent) {
  const inner = posts.length
    ? posts.map(p => card(p, headingTag)).join("\n          ")
    : '<p class="empty">The first entry is on its way.</p>';
  return `${indent}<div class="posts" id="post-list">\n${indent}  ${inner}\n${indent}</div>`;
}

const PERSON = { "@type": "Person", name: AUTHOR, honorificSuffix: "CA(SA)", url: `${SITE}/`, sameAs: [LINKEDIN] };

// ---------- build ----------
const out = new Map(); // relative path -> contents

for (const p of posts) {
  // Search results cut titles at about 60-70 characters, so only add the name when it fits.
  const withName = `${p.title} · ${AUTHOR}`;
  const title = withName.length <= 65 ? withName : p.title;
  out.set(`journal/${p.slug}/index.html`, head({
    title,
    ogTitle: p.title,
    description: p.summary,
    url: p.url,
    type: "article",
    extraMeta: `<meta property="article:published_time" content="${p.iso}">\n<meta property="article:author" content="${LINKEDIN}">\n`,
    ld: {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: p.title,
      description: p.summary,
      datePublished: p.iso,
      url: p.url,
      mainEntityOfPage: p.url,
      inLanguage: "en-ZA",
      author: PERSON,
      publisher: PERSON,
    },
  }) + `
<main id="main" tabindex="-1">
<article class="post">
  <div class="wrap">
    <a class="back" href="/#journal">← Back to the journal</a>
    <header>
      <h1>${esc(p.title)}</h1>
      <div class="byline"><span>${SITE_NAME}</span><time class="mono" datetime="${p.iso}">${esc(p.date)}</time><span class="mono">${Number(p.minutes)} min read</span>${p.draft ? '<span class="badge">Draft</span>' : ""}</div>
    </header>
    <div class="article-body">
${p.body.trim()}
    </div>
    <div class="share">
      <a class="btn ghost" href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(p.url)}" target="_blank" rel="noopener noreferrer">Share on LinkedIn<span class="sr-only"> (opens in a new tab)</span></a>
      <a class="btn ghost" href="${LINKEDIN}" target="_blank" rel="noopener noreferrer">Connect with me<span class="sr-only"> (opens in a new tab)</span></a>
    </div>
    <a class="back" href="/#journal">← Back to the journal</a>
  </div>
</article>
</main>
` + FOOT);
}

out.set("journal/index.html", head({
  title: `Journal · ${SITE_NAME}`,
  description: "Notes from a newly qualified CA(SA) on what AI means for accountants: what I try, what works, and what I get wrong.",
  url: `${SITE}/journal/`,
  type: "website",
  ld: {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "Newly qualified, in the age of AI",
    url: `${SITE}/journal/`,
    inLanguage: "en-ZA",
    author: PERSON,
    blogPost: posts.map(p => ({ "@type": "BlogPosting", headline: p.title, url: p.url, datePublished: p.iso })),
  },
}) + `
<main id="main" tabindex="-1">
  <section class="block journal-page">
    <div class="wrap">
      <div class="side"><span class="label">Journal</span></div>
      <div class="main">
        <h1>Newly qualified, in the age of AI</h1>
        <div class="prose"><p>Notes from a CA(SA) at the start of a career that AI is reshaping. What I try, what works, what I get wrong, and what I think it means for accountants coming up behind me.</p></div>
${list("h2", "        ")}
      </div>
    </div>
  </section>
</main>
` + FOOT);

// Home page: replace only the journal list between the markers.
const indexPath = path.join(ROOT, "index.html");
const index = fs.readFileSync(indexPath, "utf8");
const START = "<!-- JOURNAL-LIST:START (made by build.js, don't edit by hand) -->";
const END = "<!-- JOURNAL-LIST:END -->";
const a = index.indexOf(START), b = index.indexOf(END);
if (a < 0 || b < a) throw new Error("index.html is missing the JOURNAL-LIST markers");
out.set("index.html", index.slice(0, a + START.length) + "\n" + list("h3", "        ") + "\n        " + index.slice(b));

const lastmod = posts.length ? posts.map(p => p.iso).sort().pop() : null;
const urls = [
  { loc: `${SITE}/`, lastmod },
  { loc: `${SITE}/journal/`, lastmod },
  ...posts.map(p => ({ loc: p.url, lastmod: p.iso })),
];
out.set("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url>\n    <loc>${u.loc}</loc>${u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ""}\n  </url>`).join("\n")}
</urlset>
`);

// Pages of posts that were removed or turned back into drafts.
const journalDir = path.join(ROOT, "journal");
const stale = fs.existsSync(journalDir)
  ? fs.readdirSync(journalDir, { withFileTypes: true })
      .filter(d => d.isDirectory() && !posts.some(p => p.slug === d.name))
      .map(d => `journal/${d.name}`)
  : [];

// ---------- write or check ----------
const changed = [...out].filter(([rel, text]) => {
  const file = path.join(ROOT, rel);
  return !fs.existsSync(file) || fs.readFileSync(file, "utf8") !== text;
}).map(([rel]) => rel);

if (checkOnly) {
  const problems = [...changed, ...stale];
  if (problems.length) {
    console.error("Journal pages are out of date. Run `node build.js` and commit:\n  " + problems.join("\n  "));
    process.exit(1);
  }
  console.log(`Journal pages are up to date (${posts.length} post${posts.length === 1 ? "" : "s"}).`);
  process.exit(0);
}

for (const rel of changed) {
  const file = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, out.get(rel));
}
for (const rel of stale) fs.rmSync(path.join(ROOT, rel), { recursive: true, force: true });

console.log(`Built ${posts.length} post page${posts.length === 1 ? "" : "s"}${withDrafts ? " (drafts included: don't commit)" : ""}.`);
for (const rel of changed) console.log("  updated " + rel);
for (const rel of stale) console.log("  removed " + rel);
