import { CATEGORIES, STATUSES, TYPES, SCOPES } from "./categories.mjs";
import { SITE, esc, catName, statName, typeName, scopeName, head, header, footer, quality } from "./render.mjs";

const li = (arr) => (arr && arr.length ? `<ul>${arr.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : `<p style="color:var(--ink3);font-size:13px">None recorded.</p>`);

export function problemPage(p, problems) {
  const rel = (p.related || []).map(id => problems.find(x => x.id === id)).filter(Boolean);
  const q = quality(p);
  const jsonld = {
    "@context": "https://schema.org", "@graph": [
      {
        "@type": "Article",
        headline: p.title, description: p.short, datePublished: p.discovered, dateModified: p.updated,
        url: SITE.base + "/problems/" + p.slug + "/",
        isPartOf: { "@type": "WebSite", name: "Problema.ai", url: SITE.base },
        about: catName(p.category),
        creativeWorkStatus: statName(p.status)
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Problema", item: SITE.base + "/" },
          { "@type": "ListItem", position: 2, name: "Problems", item: SITE.base + "/problems/" },
          { "@type": "ListItem", position: 3, name: catName(p.category), item: SITE.base + "/categories/" + p.category + "/" },
          { "@type": "ListItem", position: 4, name: p.title, item: SITE.base + "/problems/" + p.slug + "/" }
        ]
      }
    ]
  };
  return head({ title: p.title + " — Problema.ai", desc: p.short, path: "/problems/" + p.slug + "/", jsonld,
    extra: `<meta name="problem-id" content="${p.id}"><link rel="alternate" type="application/json" title="Structured record" href="/api/v1/problems/${p.slug}.json">` }) + `
<body>
${header("/problems/")}
<main><div class="wrap">
<div class="problem-head">
  <div class="crumbs"><a href="/">Problema</a> / <a href="/problems/">Problems</a> / <a href="/categories/${p.category}/">${esc(catName(p.category))}</a> / <span class="mono">${p.id}</span></div>
  <h1>${esc(p.title)}</h1>
  <p class="lede">${esc(p.short)}</p>
  <div class="meta" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:18px">
    <span class="chip status-${p.status}">${esc(statName(p.status))}</span>
    <span class="chip cat">${esc(catName(p.category))}</span>
    <span class="chip">${esc(scopeName(p.scope))}</span>
    <span class="chip">${esc(typeName(p.type))}</span>
    <span class="chip">${esc(p.difficulty)} difficulty</span>
    <span class="chip">verification: ${esc(p.verification_level)}</span>
    ${p.example ? '<span class="chip example">example record</span>' : ""}
  </div>
</div>
<div class="problem-body">
  <div class="main">
    ${p.example ? `<div class="note"><strong>Example record.</strong> This problem is part of the illustrative dataset shipped with the first build. It is written to show the shape of a Problema record; it is not a live challenge, and it carries no prize, deadline, budget or external source link.</div>` : ""}
    <section id="overview">
      <h2>Problem statement</h2>
      ${p.statement.map(t => `<p>${esc(t)}</p>`).join("")}
      <h3>Why it matters</h3><p>${esc(p.impact)}</p>
      <h3>Who is affected</h3><p>${esc(p.affected)}</p>
      <h3>What remains unknown</h3><p>${esc(p.why_unsolved)}</p>
    </section>
    <section id="background">
      <h2>Background and research</h2>
      <h3>Known root causes</h3>${li(p.root_causes)}
      <h3>Previous attempts</h3>${li(p.previous_attempts)}
      <h3>Existing research directions</h3>${li(p.research)}
      <h3>Datasets</h3>${li(p.datasets)}
      <h3>Publications and patents</h3>${li([].concat(p.papers || [], p.patents || []))}
      <h3>Related technologies</h3>${li(p.related_tech)}
    </section>
    <section id="challenge">
      <h2>Challenge details</h2>
      <dl class="dl">
        <dt>Target outcome</dt><dd>${esc(p.expected_outcome)}</dd>
        <dt>Acceptance criteria</dt><dd>${esc(p.acceptance_criteria)}</dd>
        <dt>Constraints</dt><dd>${(p.constraints || []).map(esc).join("; ") || "None recorded."}</dd>
        <dt>Required skills</dt><dd>${(p.skills || []).map(esc).join(", ") || "None recorded."}</dd>
        <dt>Resources needed</dt><dd>${(p.resources || []).map(esc).join(", ") || "None recorded."}</dd>
        <dt>Reward</dt><dd>${p.reward ? esc(p.reward) : "None stated by the source"}</dd>
        <dt>Budget</dt><dd>${p.budget ? esc(p.budget) : "Not provided"}</dd>
        <dt>Deadline</dt><dd>${p.deadline ? esc(p.deadline) : "No deadline"}</dd>
      </dl>
    </section>
    <section id="source">
      <h2>Original source</h2>
      <dl class="dl">
        <dt>Publishing organisation</dt><dd>${esc(p.owner)}</dd>
        <dt>Source</dt><dd>${esc(p.source_name)}</dd>
        <dt>Source type</dt><dd>${esc(p.source_type)}</dd>
        <dt>Original URL</dt><dd>${p.source_url ? `<a href="${esc(p.source_url)}" rel="nofollow noopener" target="_blank">${esc(p.source_url)}</a>` : "No external source: this record was written for the example dataset"}</dd>
        <dt>Discovered</dt><dd>${esc(p.discovered)}</dd>
        <dt>Last updated</dt><dd>${esc(p.updated)}</dd>
        <dt>Last verified</dt><dd>${p.verified ? esc(p.verified) : "Never verified"}</dd>
        <dt>Licence</dt><dd>${esc(p.license)}</dd>
      </dl>
      <p class="mono" style="margin-top:12px;color:var(--ink3)">The source's own claim and the platform's verification level are stored separately. A claim from a source never sets the verification level.</p>
    </section>
    <section id="solutions">
      <h2>Solutions and contributions</h2>
      <div class="soonbox"><h3>No solutions recorded</h3><p>Solution submission, the verification lifecycle and the history of failed attempts are not built in this first version (<span class="soon">soon</span>). Nothing is shown here because nothing exists, not because nothing was found.</p></div>
    </section>
    <section id="more">
      <h2>More in ${esc(catName(p.category))}</h2>
      <ul>${problems.filter(x => x.category === p.category && x.slug !== p.slug).slice(0, 6).map(x => `<li><a href="/problems/${x.slug}/">${esc(x.title)}</a> <span class="mono" style="color:var(--ink3)">${esc(scopeName(x.scope))}</span></li>`).join("") || "<li>No other records in this category yet.</li>"}</ul>
      <p class="mono" style="color:var(--ink3)">Browse the full <a href="/categories/${p.category}/">${esc(catName(p.category))}</a> category or <a href="/problems/?category=${p.category}">filter the explorer</a>.</p>
    </section>
    <section id="related">
      <h2>Related problems</h2>
      ${rel.length ? `<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(260px,1fr))">${rel.map(r => `<article class="card"><h3><a href="/problems/${r.slug}/">${esc(r.title)}</a></h3><p class="stmt">${esc(r.short)}</p><div class="foot"><span class="mono">${r.id}</span><span class="chip cat">${esc(catName(r.category))}</span></div></article>`).join("")}</div>` : `<p style="color:var(--ink3);font-size:13px">No related problems linked yet. The knowledge graph that would infer these links is <span class="soon">soon</span>.</p>`}
      <p class="mono" style="margin-top:14px;color:var(--ink3)">Relations are stored explicitly on the record (same root cause, subproblem, alternative formulation). Inferred relations are not shown as if they were facts.</p>
    </section>
  </div>
  <aside class="side">
    <div class="panel">
      <h4>Record</h4>
      <div class="kv"><span>ID</span><span class="mono">${p.id}</span></div>
      <div class="kv"><span>Scope</span><span>${esc(scopeName(p.scope))}</span></div>
      <div class="kv"><span>Visibility</span><span>${esc(p.visibility)}</span></div>
      <div class="kv"><span>Status</span><span>${esc(statName(p.status))}</span></div>
      <div class="kv"><span>Verification</span><span>${esc(p.verification_level)}</span></div>
      <div class="kv"><span>Completeness</span><span>${q}%</span></div>
      <div class="kv"><span>Complexity</span><span>${esc(p.complexity)}</span></div>
      <div class="kv"><span>Difficulty</span><span>${esc(p.difficulty)}</span></div>
      <div class="kv"><span>Geography</span><span>${esc(p.geo)}</span></div>
      <div class="kv"><span>Language</span><span>${esc(p.language)}</span></div>
      <div class="kv"><span>Agent suitable</span><span>${p.suitable_for_agents ? "yes" : "no"}</span></div>
      <div class="kv"><span>Open to collaboration</span><span>${p.open_for_collab ? "yes" : "no"}</span></div>
      <p class="mono" style="margin:12px 0 0;color:var(--ink3)">Completeness is computed from which fields are filled. It is a measure of the record, not of the problem's importance.</p>
    </div>
    <div class="panel">
      <h4>Actions</h4>
      <a class="btn" style="width:100%;justify-content:center;margin-bottom:8px" href="/solutions/">Start solving this problem <span class="soon">soon</span></a>
      <a class="btn" style="width:100%;justify-content:center;margin-bottom:8px" href="/api/v1/problems/${p.slug}.json">Get structured data (JSON)</a>
      <a class="btn ghost" style="width:100%;justify-content:center" href="/agents/">Read this as an agent</a>
    </div>
    <div class="panel">
      <h4>Cite this record</h4>
      <p class="mono" style="color:var(--ink2);line-height:1.5;margin:0">Problema.ai, record ${p.id}, "${esc(p.title)}", ${SITE.base}/problems/${p.slug}/</p>
    </div>
  </aside>
</div>
</div></main>
${footer()}
</body></html>`;
}

export function submitPage() {
  const opt = (arr) => arr.map(x => `<option value="${x.slug}">${esc(x.name)}</option>`).join("");
  return head({ title: "Submit a problem — Problema.ai", desc: "Submit an unsolved problem, research question or open challenge to the index. Submissions are reviewed before publication.", path: "/submit/" }) + `
<body>
${header("/submit/")}
<main><div class="wrap" style="max-width:900px">
<div class="section-head" style="padding-top:34px"><div><h1 style="font-size:30px">Submit a problem</h1>
<p>Anyone can submit. Only the first fields are required; a record with empty optional fields is accepted and scored lower on completeness, never filled with guesses.</p></div></div>
<div class="note">Submissions are <strong>stored in the database and reviewed</strong> before they appear publicly. Nothing you submit here is published automatically.</div>
<div class="note" id="authgate" style="display:none"></div>
<form class="form" id="submit-form" novalidate>
<fieldset><legend>The problem</legend>
  <div class="field"><label for="title">Title <span class="req">required</span></label>
    <p class="hint">One line. Say what is unsolved, not what the project is called.</p>
    <input id="title" name="title" maxlength="180" required></div>
  <div class="field"><label for="statement">Short statement <span class="req">required</span></label>
    <p class="hint">Two or three sentences a specialist could act on.</p>
    <textarea id="statement" name="statement" required></textarea></div>
  <div class="field"><label for="description">Full description <span class="req">required</span></label>
    <p class="hint">Background, what has been tried, what remains unknown, and what a solution would have to achieve.</p>
    <textarea id="description" name="description" style="min-height:160px" required></textarea></div>
  <div class="row2">
    <div class="field"><label for="category">Category <span class="req">required</span></label>
      <select id="category" name="category" required>${opt(CATEGORIES)}</select></div>
    <div class="field"><label for="problem_type">Problem type</label>
      <select id="problem_type" name="problem_type">${opt(TYPES)}</select></div>
  </div>
  <div class="row2">
    <div class="field"><label for="scope">Scope</label><p class="hint">A problem that only affects you is a valid record.</p>
      <select id="scope" name="scope">${SCOPES.map(s => `<option value="${s.slug}">${esc(s.name)}</option>`).join("")}</select></div>
    <div class="field"><label for="subcategory">Subcategory</label><input id="subcategory" name="subcategory" placeholder="Optional"></div>
  </div>
  <div class="row2">
    <div class="field"><label for="industry">Industry</label><input id="industry" name="industry" placeholder="e.g. Water utilities"></div>
    <div class="field"><label for="discipline">Scientific discipline</label><input id="discipline" name="discipline" placeholder="e.g. Environmental chemistry"></div>
  </div>
</fieldset>

<fieldset><legend>What would count as solved</legend>
  <div class="field"><label for="desired_solution">Desired solution or target outcome</label><textarea id="desired_solution" name="desired_solution"></textarea></div>
  <div class="field"><label for="constraints">Constraints</label><p class="hint">Cost, regulation, materials, time, safety, anything a solution must respect.</p><textarea id="constraints" name="constraints"></textarea></div>
  <div class="field"><label for="known_attempts">Known attempts</label><p class="hint">What has been tried, and why it did not work.</p><textarea id="known_attempts" name="known_attempts"></textarea></div>
  <div class="field"><label for="skills">Required skills</label><input id="skills" name="skills" placeholder="Comma separated"></div>
</fieldset>

<fieldset><legend>Source and attribution</legend>
  <div class="field"><label for="source_url">Original source URL</label><p class="hint">If this problem was published elsewhere, link it. The record will always show it.</p><input id="source_url" name="source_url" type="url" placeholder="https://"></div>
  <div class="field"><label for="supporting_links">Supporting links</label><input id="supporting_links" name="supporting_links" placeholder="Papers, datasets, references (comma separated)"></div>
  <div class="field"><label for="organization">Organisation</label><input id="organization" name="organization"></div>
</fieldset>

<fieldset><legend>You</legend>
  <div class="row2">
    <div class="field"><label for="submitter_name">Your name <span class="req">required</span></label><input id="submitter_name" name="submitter_name" required></div>
    <div class="field"><label for="submitter_email">Email <span class="req">required</span></label><p class="hint">Used only to contact you about this submission. Never published.</p><input id="submitter_email" name="submitter_email" type="email" required></div>
  </div>
  <div class="row2">
    <div class="field"><label for="visibility">Visibility</label>
      <select id="visibility" name="visibility"><option value="public">Public once approved</option><option value="private">Private: do not publish, contact me first</option></select></div>
    <div class="field"><label for="suitable_for_agents">Suitable for AI agents</label>
      <select id="suitable_for_agents" name="suitable_for_agents"><option value="yes">Yes, agents may work on it</option><option value="no">No</option></select></div>
  </div>
  <div class="field"><label for="license_terms">Contribution and licensing terms</label>
    <p class="hint">How may others use this problem statement and any solutions submitted to it?</p>
    <input id="license_terms" name="license_terms" placeholder="e.g. Open for anyone to work on; attribution requested"></div>
  <div class="field"><label class="check"><input type="checkbox" id="terms" name="terms" value="yes" required> I confirm this problem is mine to publish or is publicly available, and that it contains no confidential information I am not authorised to share.</label></div>
</fieldset>

<div class="panel" id="assist" style="display:none;margin-bottom:18px"></div>
<div id="review" style="display:none;margin-bottom:18px"></div>
<div class="formmsg" id="formmsg"></div>
<button class="btn primary" id="submitbtn" type="submit">Review this record</button>
<p class="mono" style="margin-top:14px;color:var(--ink3)">AI assistance for drafting and tagging is <span class="soon">soon</span>. This form stores what you write, unchanged.</p>
</form>
</div></main>
${footer()}
<script>window.PROBLEMA_CONFIG=${JSON.stringify({ supabaseUrl: process.env.SUPABASE_URL || "", supabaseAnonKey: process.env.SUPABASE_ANON_KEY || "" })};</script>
<script src="/assets/app.js"></script>
</body></html>`;
}
