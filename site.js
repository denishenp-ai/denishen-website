// Set SHOW_DRAFTS to false before the site goes public, so unfinished posts stay hidden.
const SHOW_DRAFTS = false;
// Journal posts. To add a post: copy an entry, give it a new id starting with "post-", and set draft to false when it's ready.
const POSTS = [
  {
    id: "post-signed-off-switched-on",
    title: "Signed off, switched on: a new CA(SA) meets AI",
    date: "25 November 2026",
    minutes: 3,
    draft: false,
    summary: "Qualifying as a CA(SA) felt like crossing a finish line, until I realised AI had moved the track. Why I'm starting this journal, what audit already taught me about using AI, and one tip to start with.",
    body: `
<p>After years of lectures, board exams and audit files, I can finally put those special four letters and a bracket after my name. Passing ITC and APC on the first attempt felt like crossing a finish line. Then I looked up and realised the track had moved.</p>
<p>When I started my articles, AI was something people mentioned in conference keynotes. I remember watching demonstrations at UJ on the great use of AI, but only as a starting point, because it wasn't quite ready to pass CTA. Now that I am a qualified CA(SA), the only thing we hear these days is that AI is taking over.</p>

<h2>Why I'm writing this</h2>
<p>Most of what I read about AI and accounting comes from two places: people who have no idea what the profession is really about, and senior people in the profession hoping that it saves money and there's less trainee intake. Very little comes from people at my stage, newly qualified and figuring it out day to day.</p>
<p>So this journal is my attempt to fill that gap honestly. I'll write about what I try, what helps, what doesn't, and the questions I can't answer yet.</p>

<h2>What audit already taught me</h2>
<p>The most useful thing three years of audit gave me is not a technical standard. It's a habit. ISA 200 calls it professional scepticism: a questioning mind, alert to anything that might indicate misstatement.</p>
<blockquote>The question I ask most often at work is “What are you trying to achieve with this?” It turns out, if you can answer that question in a prompt, the AI provides some great output.</blockquote>
<p>Large language models are confident, fluent and sometimes wrong. That's a familiar profile to any auditor. I suspect the accountants who do best with AI won't be the ones who trust it most, but the ones who know how to test it, the way we'd test any other source of evidence.</p>

<h2>What I'm unsure about</h2>
<ul>
  <li>If AI takes over much of the routine testing trainees do today, how will the next generation of CAs build judgement?</li>
  <li>Which skills from my training become more valuable, and what quietly stops mattering?</li>
  <li>As I look beyond audit, towards the rest of the world, how are businesses actually using AI, beyond the press releases?</li>
</ul>

<h2>What to expect here</h2>
<p>Practical notes on tools I try, written for accountants rather than engineers. Reflections on the move from audit into the next stage of my career. And the occasional post where I get something wrong and say so.</p>
<p>So today, my first attempt at this whole AI game was to create this website, without any coding abilities. Exciting times.</p>
<p>If you're a fellow newly qualified CA, a trainee wondering what you're walking into, or someone further along who has figured some of this out, I'd love to hear from you.</p>

<h2>One tip to start with</h2>
<p>Treat an AI answer the way you'd treat a schedule prepared by the client. Ask it to show its working and its sources, then reperform at least one figure yourself before you rely on any of it. If it can't show you how it got there, it isn't evidence yet.</p>
`
  }
];

// ---- Page script (no need to edit below this line when adding posts) ----
(function () {
  "use strict";

  const listEl = document.getElementById("post-list");
  const home = document.getElementById("home");
  const postView = document.getElementById("post-view");
  const SITE_TITLE = document.title;
  if (!listEl || !home || !postView) return;

  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  // Scroll without the page-wide smooth scrolling, so switching views feels instant.
  function jumpTo(y) { window.scrollTo({ top: y, left: 0, behavior: "instant" }); }

  const visible = POSTS.filter(p => SHOW_DRAFTS || !p.draft);

  listEl.innerHTML = visible.length ? visible.map(p => `
    <a class="postcard" href="#${esc(p.id)}">
      <div class="meta">
        <span class="mono">${esc(p.date)}</span>
        ${p.draft ? '<span class="badge">Draft</span>' : ""}
        <span class="mono">${Number(p.minutes)} min read</span>
      </div>
      <div class="body">
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.summary)}</p>
      </div>
    </a>`).join("") : '<p class="empty">The first entry is on its way.</p>';

  function showPost(p) {
    postView.innerHTML = `
      <div class="wrap">
        <a class="back" href="#journal">← Back to the journal</a>
        <header>
          <h1 tabindex="-1">${esc(p.title)}</h1>
          <div class="byline"><span>Denishen Perumal CA(SA)</span><span class="mono">${esc(p.date)}</span><span class="mono">${Number(p.minutes)} min read</span>${p.draft ? '<span class="badge">Draft</span>' : ""}</div>
        </header>
        ${p.draft ? '<p class="draftnote">This post is a draft for you to edit. Highlighted text marks places to add your own experience. Remove this note and set the post to published when it reads like you.</p>' : ""}
        <div class="article-body">${p.body}</div>
        <a class="back" href="#journal">← Back to the journal</a>
      </div>`;
    home.hidden = true;
    postView.hidden = false;
    document.title = `${p.title} · ${SITE_TITLE}`;
    jumpTo(0);
    // Move keyboard and screen-reader focus to the post, so it's announced.
    postView.querySelector("h1").focus({ preventScroll: true });
  }

  function showHome(target) {
    const wasHidden = home.hidden;
    postView.hidden = true;
    postView.innerHTML = "";
    home.hidden = false;
    document.title = SITE_TITLE;
    if (target) {
      if (wasHidden) requestAnimationFrame(() => target.scrollIntoView({ behavior: "instant" }));
    } else if (wasHidden) {
      jumpTo(0);
    }
  }

  function route() {
    let id = "";
    try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) { /* malformed hash: treat as home */ }
    // The "Skip to content" link targets #main, which holds whichever view is showing.
    if (id === "main") return;
    const post = visible.find(p => p.id === id);
    if (post) { showPost(post); return; }
    showHome(id ? document.getElementById(id) : null);
  }

  window.addEventListener("hashchange", route);
  route();
})();
