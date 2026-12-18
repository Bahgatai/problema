import { CATEGORIES, STATUSES, TYPES, SCOPES } from "./categories.mjs";
import { SITE, esc, catName, statName, typeName, head, header, footer, cardHTML, quality } from "./render.mjs";

export function explorePage(problems) {
  const catCounts = CATEGORIES.map(c => [c, problems.filter(p => p.category === c.slug).length]).filter(([, n]) => n);
  const statusCounts = STATUSES.map(s => [s, problems.filter(p => p.status === s.slug).length]).filter(([, n]) => n);
  const industries = [...new Set(problems.map(p => p.industry))].sort();
  const difficulties = ["low", "medium", "high", "very high"].map(d => [d, problems.filter(p => p.difficulty === d).length]).filter(([, n]) => n);
  const skills = {}; problems.forEach(p => p.skills.forEach(s => skills[s] = (skills[s] || 0) + 1));
  const topSkills = Object.entries(skills).sort((a, b) => b[1] - a[1]).slice(0, 10);
  const cb = (filter, value, label, n) => `<label><input type="checkbox" data-filter="${filter}" value="${esc(value)}"> ${esc(label)} <span class="count">${n}</span></label>`;
  return head({ title: "Explore problems — Problema.ai", desc: "Search and filter " + problems.length + " structured problem records by category, status, difficulty, industry, skills, source and verification level.", path: "/problems/" }) + `
<body>
${header("/problems/")}
<main><div class="wrap">
<div class="section-head" style="padding-top:34px;margin-bottom:0">
  <div><h1 style="font-size:30px">Explore problems</h1><p>Filter the index. Every filter maps to a field in the problem record, so the same query is reproducible through the API.</p></div>
</div>
<div class="explore">
  <details class="filters" id="explore-app" open>
    <summary>Filters</summary>
    <h4>Category</h4>${catCounts.map(([c, n]) => cb("category", c.slug, c.name, n)).join("")}
    <h4>Status</h4>${statusCounts.map(([s, n]) => cb("status", s.slug, s.name, n)).join("")}
    <h4>Scope</h4>${SCOPES.map(s => [s, problems.filter(p => p.scope === s.slug).length]).filter(([, n]) => n).map(([s, n]) => cb("scope", s.slug, s.name, n)).join("")}
    <h4>Difficulty</h4>${difficulties.map(([d, n]) => cb("difficulty", d, d, n)).join("")}
    <h4>Industry</h4>${industries.map(i => cb("industry", i, i, problems.filter(p => p.industry === i).length)).join("")}
    <h4>Required skill</h4>${topSkills.map(([s, n]) => cb("skill", s, s, n)).join("")}
    <h4>Source type</h4>${cb("source", "example", "Example dataset", problems.filter(p => p.source_type === "example").length)}${cb("source", "native", "Native submission", problems.filter(p => p.source_type === "native").length)}
    <h4>Verification</h4>${cb("verification", "unverified", "Unverified", problems.filter(p => p.verification_level === "unverified").length)}${cb("verification", "verified", "Verified", problems.filter(p => p.verification_level === "verified").length)}
    <h4>Language</h4>${cb("language", "en", "English", problems.filter(p => p.language === "en").length)}
    <div style="margin-top:16px"><button class="btn sm ghost" id="clear" type="button">Clear all filters</button></div>
    <div class="mono" style="margin-top:14px;color:var(--ink3);line-height:1.5">Reward, deadline, dataset and geographic filters appear on the record but are not filterable yet: this snapshot has no values for them.</div>
  </details>
  <div>
    <div class="toolbar">
      <input type="search" id="q" placeholder="Search the index…" aria-label="Search">
      <select id="sort" aria-label="Sort">
        <option value="relevance">Most relevant</option>
        <option value="updated">Recently updated</option>
        <option value="title">Title A–Z</option>
        <option value="difficulty">Easiest first</option>
        <option value="verified">Most complete</option>
        <option value="agents">Most accessible to agents</option>
      </select>
      <button class="btn sm" data-view="grid" type="button">Grid</button>
      <button class="btn sm" data-view="list" type="button">List</button>
    </div>
    <div class="resultline" id="resultline"></div>
    <div class="grid" id="results">${problems.map(cardHTML).join("")}</div>
  </div>
</div>
</div></main>
${footer()}
<script>window.PROBLEMA_DATA=${JSON.stringify({ problems, categories: CATEGORIES, statuses: STATUSES, types: TYPES }).replace(/</g, "\\u003c")};</script>
<script src="/assets/app.js"></script>
</body></html>`;
}

export function categoriesPage(problems) {
  const rows = CATEGORIES.filter(c => problems.some(p => p.category === c.slug));
  return head({ title: "Categories — Problema.ai", desc: "Problem categories in the index, each with a live count of records and their open problems.", path: "/categories/" }) + `
<body>
${header("/categories/")}
<main><div class="wrap">
<div class="section-head" style="padding-top:34px"><div><h1 style="font-size:30px">Categories</h1><p>Topic hubs. A category page is a real collection of records, not an auto-generated landing page.</p></div></div>
<div class="grid">${rows.map(c => {
    const list = problems.filter(p => p.category === c.slug);
    return `<article class="card"><h3><a href="/categories/${c.slug}/">${esc(c.name)}</a></h3><p class="stmt">${esc(c.blurb)}</p>
<div class="meta">${list.slice(0, 3).map(p => `<span class="chip">${esc(p.difficulty)}</span>`).join("")}</div>
<div class="foot"><span class="mono">${list.length} record${list.length === 1 ? "" : "s"}</span><a class="btn sm ghost" href="/categories/${c.slug}/">Open →</a></div></article>`;
  }).join("")}</div>
</div></main>
${footer()}
</body></html>`;
}

export function categoryPage(cat, problems) {
  const list = problems.filter(p => p.category === cat.slug);
  const others = CATEGORIES.filter(c => c.slug !== cat.slug && problems.some(p => p.category === c.slug)).slice(0, 5);
  return head({ title: cat.name + " problems — Problema.ai", desc: cat.blurb + " " + list.length + " structured problem records in " + cat.name + ".", path: "/categories/" + cat.slug + "/",
    jsonld: { "@context": "https://schema.org", "@type": "CollectionPage", name: cat.name + " problems", url: SITE.base + "/categories/" + cat.slug + "/" } }) + `
<body>
${header("/categories/")}
<main><div class="wrap">
<div class="problem-head">
  <div class="crumbs"><a href="/">Problema</a> / <a href="/categories/">Categories</a> / <span>${esc(cat.name)}</span></div>
  <h1 style="font-size:34px">${esc(cat.name)}</h1>
  <p class="lede">${esc(cat.blurb)}</p>
  <p class="mono" style="margin-top:14px;color:var(--ink3)">${list.length} record${list.length === 1 ? "" : "s"} · ${list.filter(p => p.status !== "solved").length} still open or unsolved</p>
</div>
<section class="tight"><div class="grid">${list.map(cardHTML).join("")}</div></section>
<section class="tight"><div class="wrap" style="padding:0">
  <div class="section-head"><div><h2>Related categories</h2></div></div>
  <div class="examples">${others.map(c => `<a href="/categories/${c.slug}/">${esc(c.name)}</a>`).join("")}</div>
</div></section>
</div></main>
${footer()}
</body></html>`;
}

export function challengesPage(problems) {
  const list = problems.filter(p => ["open-competition", "funded-challenge", "call-for-solutions", "data-challenge"].includes(p.type) || p.reward || p.deadline);
  return head({ title: "Challenges and competitions — Problema.ai", desc: "Challenges, competitions and funded calls in the index. Reward and deadline fields are shown only when a source provides them.", path: "/challenges/" }) + `
<body>
${header("/challenges/")}
<main><div class="wrap">
<div class="section-head" style="padding-top:34px"><div><h1 style="font-size:30px">Challenges &amp; competitions</h1>
<p>Records typed as a competition, funded challenge or public call, plus any record with a reward or a deadline. The index does not create challenges and does not invent prizes: an empty reward field means the source states none.</p></div></div>
<div class="note"><strong>${list.length} record${list.length === 1 ? "" : "s"} qualify in this snapshot.</strong> The external challenge ingestion pipeline (Stage 2) is not built, so no live competitions are indexed yet. <a href="/about/#roadmap">See the roadmap</a>.</div>
<div class="grid">${list.map(cardHTML).join("")}</div>
</div></main>
${footer()}
</body></html>`;
}

export function solutionsPage() {
  return head({ title: "Solutions — coming soon", desc: "Submitted solutions, their verification status and research history. Not built in this first version.", path: "/solutions/" }) + `
<body>
${header("/solutions/")}
<main><div class="wrap" style="max-width:760px">
<div class="section-head" style="padding-top:34px"><div><h1 style="font-size:30px">Solutions</h1></div></div>
<div class="soonbox"><h3>Coming soon</h3><p>Solution submission, the draft → proposed → under review → verified lifecycle, and the record of failed attempts are not built in this first version. Problem pages already carry the sections they will fill, marked as empty, so nothing pretends to exist.</p></div>
<p style="margin-top:22px">What exists today: the problem record, the index, the submission queue and the read API. <a href="/about/#roadmap">Roadmap</a>.</p>
</div></main>
${footer()}
</body></html>`;
}

export function aboutPage(problems) {
  const counts = {
    records: problems.length,
    example: problems.filter(p => p.example).length,
    native: problems.filter(p => !p.example).length,
    verified: problems.filter(p => p.verification_level === "verified").length
  };
  return head({ title: "About Problema.ai — what this build is", desc: "What the first live build of Problema.ai contains, what it does not contain yet, and how its data is labelled.", path: "/about/" }) + `
<body>
${header("/about/")}
<main><div class="wrap" style="max-width:820px">
<div class="section-head" style="padding-top:34px"><div><h1 style="font-size:32px">About this build</h1>
<p>Problema.ai is meant to be a structured, searchable index of unsolved problems and open challenges, written to be read by people and by AI agents. This is its first live version, and it is deliberately honest about its own state.</p></div></div>

<section class="tight" id="data"><div class="panel">
<h4>Data status</h4>
<div class="kv"><span>Indexed records</span><span>${counts.records}</span></div>
<div class="kv"><span>Labelled as example data</span><span>${counts.example}</span></div>
<div class="kv"><span>Published native submissions</span><span>${counts.native}</span></div>
<div class="kv"><span>Verified records</span><span>${counts.verified}</span></div>
<div class="kv"><span>Snapshot built</span><span>${SITE.built}</span></div>
<p style="margin:14px 0 0;font-size:13px">Every record in this snapshot is <strong>illustrative example content</strong>, written for this build and labelled <span class="chip example">example</span> wherever it appears. No statistic, prize, budget, deadline or source URL has been invented: where a value is unknown the field is empty and the record shows it.</p>
</div></section>

<section class="tight"><h2>What is built</h2>
<ul>
<li>The problem record: one schema, every field the platform is designed around, including scope, visibility, source and verification.</li>
<li>Universal scope: personal, household, workplace, team, department, small business, enterprise, community, city, national, global and scientific records are all valid and all structured the same way.</li>
<li>Visibility levels in the data model: every record carries private, shared or public. The public API only ever returns public records; private records have no public page, no feed entry and no sitemap line.</li>
<li>The index: search, combined filters, sorting, grid and list views, shareable URLs.</li>
<li>Permanent problem pages with source, status, verification and related problems.</li>
<li>Structured problem submission, stored in a real database, landing in a review queue.</li>
<li>A public read API, a JSON dataset, per-record JSON, OpenAPI, llms.txt, RSS and sitemap.</li>
<li>Technical SEO: canonical URLs, unique titles and descriptions, structured data that matches page content.</li>
</ul>
<h2 style="margin-top:26px">What is not built yet</h2>
<ul>
<li>Accounts, so private and shared records have an owner: without sign-in there is no safe place to put a private problem yet, and none is published.</li>
<li>My Problems (one-sentence capture, priorities, notes, attachments, recurring-problem detection) and company workspaces.</li>
<li>External source ingestion (the crawlers and connectors that would index real challenges).</li>
<li>AI classification, deduplication and the knowledge graph.</li>
<li>Accounts, contributor profiles, the leaderboard, comments and collaboration.</li>
<li>The AI solve workspace and model selection.</li>
<li>Solution submission and the verification workflow.</li>
<li>The admin and moderation interface, and the SEO analytics dashboard.</li>
<li>An MCP server and authenticated agent write access.</li>
</ul>
<p>Each of these is visible in the product where it belongs and marked <span class="soon">soon</span> rather than being faked.</p>

<h2 id="roadmap" style="margin-top:26px">Roadmap</h2>
<table><thead><tr><th>Stage</th><th>Content</th><th>State</th></tr></thead><tbody>
<tr><td>1</td><td>Core platform: homepage, explorer, problem pages, submission, SEO foundation</td><td><span class="chip status-open">built</span></td></tr>
<tr><td>2</td><td>Data intelligence: source registry, ingestion, classification, deduplication</td><td><span class="chip soon">soon</span></td></tr>
<tr><td>3</td><td>AI solving framework and verification workflow</td><td><span class="chip soon">soon</span></td></tr>
<tr><td>4</td><td>Agent ecosystem: MCP server, authenticated writes, webhooks</td><td><span class="chip soon">soon</span></td></tr>
<tr><td>5</td><td>Global scale: multilingual, enterprise, analytics</td><td><span class="chip soon">soon</span></td></tr>
</tbody></table>
</div></main>
${footer()}
</body></html>`;
}

export function notFoundPage() {
  return head({ title: "Not found — Problema.ai", desc: "Page not found.", path: "/404.html" }) + `
<body>${header("")}
<main><div class="wrap" style="max-width:640px;padding:70px 22px">
<div class="kicker">404</div><h1 style="font-size:34px">That page is not in the index.</h1>
<p style="margin-top:14px">The problem or page you asked for does not exist. Try the explorer, or search the index.</p>
<div class="actions"><a class="btn primary" href="/problems/">Explore problems</a><a class="btn" href="/">Home</a></div>
</div></main>${footer()}</body></html>`;
}
