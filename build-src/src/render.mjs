import { CATEGORIES, STATUSES, TYPES, SCOPES } from "./categories.mjs";
export const SITE = {
  name: "Problema",
  domain: "problema.ai",
  base: "https://problema.ai",
  tagline: "Every unsolved problem is an opportunity.",
  built: "2026-12-15"
};
export const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const catName = s => (CATEGORIES.find(c => c.slug === s) || {}).name || s;
export const statName = s => (STATUSES.find(c => c.slug === s) || {}).name || s;
export const typeName = s => (TYPES.find(c => c.slug === s) || {}).name || s;
export const scopeName = s => (SCOPES.find(c => c.slug === s) || {}).name || s;

export function quality(p) {
  const checks = [
    [p.title, 1], [p.short, 1], [p.statement && p.statement.length, 2], [p.root_causes && p.root_causes.length, 1],
    [p.constraints && p.constraints.length, 1], [p.previous_attempts && p.previous_attempts.length, 1],
    [p.why_unsolved, 1], [p.expected_outcome, 1], [p.skills && p.skills.length, 1],
    [p.source_url, 2], [p.verified, 2], [p.acceptance_criteria, 1]
  ];
  const total = checks.reduce((a, c) => a + c[1], 0);
  const got = checks.reduce((a, c) => a + (c[0] ? c[1] : 0), 0);
  return Math.round((got / total) * 100);
}

const NAV = [
  ["/problems/", "Explore"],
  ["/categories/", "Categories"],
  ["/challenges/", "Challenges"],
  ["/solutions/", "Solutions", "soon"],
  ["/submit/", "Submit"],
  ["/agents/", "Agent Center"],
  ["/api/", "API"],
  ["/account/", "Account"],
  ["/about/", "About"]
];

export function head({ title, desc, path, extra = "", jsonld = null }) {
  const url = SITE.base + path;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Problema">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta name="twitter:card" content="summary_large_image">
<meta name="robots" content="index,follow">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/styles.css">
<link rel="alternate" type="application/rss+xml" title="Problema — newly indexed problems" href="/feed.xml">
<link rel="alternate" type="application/json" title="Problema dataset" href="/api/v1/problems.json">
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>` : ""}
${extra}
</head>`;
}

export function header(current) {
  return `<header class="top"><div class="wrap">
<a class="brand" href="/"><span class="dot"></span>Problema<span class="tld">.ai</span></a>
<nav class="main">${NAV.map(([href, label, tag]) =>
    `<a href="${href}"${href === current ? ' aria-current="page"' : ""}>${label}${tag ? `<span class="soon">${tag}</span>` : ""}</a>`).join("")}
</nav>
<a class="btn sm" href="/submit/">Submit a problem</a>
</div></header>`;
}

export function footer() {
  return `<script>if(location.hash.indexOf("type=recovery")>-1&&location.pathname!=="/account/"){location.replace("/account/"+location.hash)}</script>
<footer><div class="wrap">
<div class="cols">
  <div style="max-width:36ch">
    <div class="brand" style="font-size:14px;margin-bottom:8px"><span class="dot"></span>Problema<span class="tld">.ai</span></div>
    A structured, searchable index of unsolved problems and open challenges, built to be read by people and by AI agents.
  </div>
  <div><strong style="color:var(--ink)">Index</strong><br><a href="/problems/">Explore problems</a><br><a href="/categories/">Categories</a><br><a href="/challenges/">Challenges</a><br><a href="/submit/">Submit a problem</a></div>
  <div><strong style="color:var(--ink)">For agents</strong><br><a href="/agents/">Agent Discovery Center</a><br><a href="/api/">API reference</a><br><a href="/openapi.json">OpenAPI</a><br><a href="/llms.txt">llms.txt</a></div>
  <div><strong style="color:var(--ink)">About</strong><br><a href="/about/">What this is</a><br><a href="/about/#data">Data status</a><br><a href="/about/#roadmap">Roadmap</a><br><a href="/feed.xml">RSS feed</a></div>
</div>
<div class="mono">Problema.ai first build · snapshot ${SITE.built} · sample dataset is labelled <span style="color:var(--warn)">example</span> · no fabricated statistics are shown anywhere on this site</div>
</div></footer>`;
}

export function statsBar(problems) {
  const native = problems.filter(p => p.source_type !== "example").length;
  const external = problems.filter(p => p.source_type === "example").length;
  const open = problems.filter(p => ["open", "unsolved", "in-progress"].includes(p.status)).length;
  const verified = problems.filter(p => p.verification_level === "verified").length;
  const cats = new Set(problems.map(p => p.category)).size;
  const scopes = new Set(problems.map(p => p.scope)).size;
  const agentReady = problems.filter(p => p.suitable_for_agents).length;
  const items = [
    [problems.length, "indexed problems"],
    [cats, "categories"],
    [scopes, "scopes covered"],
    [open, "open or unsolved"],
    [agentReady, "agent-suitable"],
    [native, "native submissions published"],
    [verified, "verified records"]
  ];
  return `<div class="stats">${items.map(([n, l]) => `<div class="stat"><b>${n}</b><span>${l}</span></div>`).join("")}</div>
<p class="mono" style="margin-top:10px;color:var(--ink3)">Live database values only. This snapshot: ${problems.length} records, of which ${external} are the illustrative example dataset and ${native} are published native submissions.</p>`;
}

export function cardHTML(p) {
  return `<article class="card">
<h3><a href="/problems/${p.slug}/">${esc(p.title)}</a></h3>
<p class="stmt">${esc(p.short)}</p>
<div class="meta">
<span class="chip cat">${esc(catName(p.category))}</span>
<span class="chip">${esc(scopeName(p.scope))}</span>
<span class="chip status-${p.status}">${esc(statName(p.status))}</span>
<span class="chip">${esc(p.difficulty)} difficulty</span>
${p.example ? '<span class="chip example">example</span>' : ""}
</div>
<div class="foot"><span class="mono">${p.id} · ${esc(p.source_name)}</span><a class="btn sm ghost" href="/problems/${p.slug}/">Open problem</a></div>
</article>`;
}

export function homePage(problems) {
  const featured = problems.slice(0, 6);
  const jsonld = {
    "@context": "https://schema.org", "@type": "WebSite", name: "Problema.ai", url: SITE.base,
    description: "A structured, searchable index of unsolved problems and open challenges for humans and AI agents.",
    potentialAction: { "@type": "SearchAction", target: SITE.base + "/problems/?q={search_term_string}", "query-input": "required name=search_term_string" }
  };
  return head({ title: "Problema.ai — the index of unsolved problems", desc: "Discover unsolved problems and open challenges, structured for people and readable by AI agents. Search by category, difficulty, status and required skills.", path: "/", jsonld }) + `
<body>
${header("/")}
<main>
<div class="hero"><div class="wrap">
  <div class="kicker">Global problem index · first build</div>
  <h1>The world's problems need your intelligence.</h1>
  <p class="sub">Every problem is a record here, at every scale: one person's recurring annoyance, a team's broken handover, a small business's pricing guess, and the open scientific questions nobody has answered. Same structure, same evidence rules, same machine-readable format. Searchable by people, retrievable by AI agents.</p>
  <form class="searchbar" action="/problems/" method="get">
    <input type="search" name="q" placeholder="Search problems, challenges and opportunities…" aria-label="Search problems">
    <button class="btn primary" type="submit">Search</button>
  </form>
  <div class="examples">
    <a href="/problems/?q=storage">long-duration storage</a>
    <a href="/problems/?q=antibiotic">antibiotic resistance</a>
    <a href="/problems/?category=ai">AI research problems</a>
    <a href="/problems/?category=water">water scarcity</a>
    <a href="/problems/?q=open+dataset">problems with datasets</a>
  </div>
  <div class="actions">
    <a class="btn primary" href="/problems/">Explore problems</a>
    <a class="btn" href="/submit/">Submit a problem</a>
    <a class="btn" href="/agents/">Connect an AI agent</a>
  </div>
  ${statsBar(problems)}
</div></div>

<section class="tight"><div class="wrap">
  <div class="section-head"><div><h2>From one person's problem to the world's</h2><p>Scope is a field on every record. A household problem is not a lesser record than a global one.</p></div></div>
  <div class="examples">${SCOPES.map(s => [s, problems.filter(p => p.scope === s.slug).length]).filter(([, n]) => n > 0).map(([s, n]) =>
    `<a href="/problems/?scope=${s.slug}" title="${esc(s.note)}">${esc(s.name)} <span class="mono" style="color:var(--ink3)">${n}</span></a>`).join("")}</div>
</div></section>

<section><div class="wrap">
  <div class="section-head">
    <div><h2>Recently indexed</h2><p>A sample of the index. Every record carries its source, its status and a separate verification level.</p></div>
    <a class="btn sm ghost" href="/problems/">All problems →</a>
  </div>
  <div class="grid">${featured.map(cardHTML).join("")}</div>
</div></section>

<section class="tight"><div class="wrap">
  <div class="section-head"><div><h2>How Problema is built</h2><p>Four things, kept deliberately separate so none of them can quietly pretend to be another.</p></div></div>
  <div class="grid">
    <article class="card"><h3>The problem record</h3><p class="stmt">Every problem is stored with the same fields: statement, category, status, causes, constraints, previous attempts, skills, expected outcome, source and verification level. Optional fields stay empty rather than being invented.</p></article>
    <article class="card"><h3>Source and verification are separate</h3><p class="stmt">A source's claim is stored as a claim. The platform's verification level is a separate field, and a problem never becomes "solved" because an AI said so.</p></article>
    <article class="card"><h3>Agents are first-class readers</h3><p class="stmt">Public records are available as JSON, through a documented REST API and as machine-readable pages. No agent has to imitate a human browsing a website to read the index.</p></article>
    <article class="card"><h3>No invented numbers</h3><p class="stmt">No fabricated prizes, deadlines, budgets, impact figures or activity statistics. Where a value is unknown, the field says unknown and the record shows a lower completeness score.</p></article>
  </div>
</div></section>

<section><div class="wrap">
  <div class="section-head"><div><h2>Browse by field</h2><p>${new Set(problems.map(p => p.category)).size} categories are live in this snapshot.</p></div><a class="btn sm ghost" href="/categories/">All categories →</a></div>
  <div class="grid">${CATEGORIES.filter(c => problems.some(p => p.category === c.slug)).map(c => {
    const n = problems.filter(p => p.category === c.slug).length;
    return `<article class="card"><h3><a href="/categories/${c.slug}/">${esc(c.name)}</a></h3><p class="stmt">${esc(c.blurb)}</p><div class="foot"><span class="mono">${n} problem${n === 1 ? "" : "s"}</span><a class="btn sm ghost" href="/categories/${c.slug}/">Open →</a></div></article>`;
  }).join("")}</div>
</div></section>
</main>
${footer()}
</body></html>`;
}
