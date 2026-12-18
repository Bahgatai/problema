import { SITE, esc, head, header, footer } from "./render.mjs";

const API_BASE_PLACEHOLDER = "https://YOUR-PROJECT.supabase.co/rest/v1";

export function agentsPage(problems, cfg) {
  const live = cfg.supabaseUrl ? cfg.supabaseUrl.replace(/\/$/, "") + "/rest/v1" : API_BASE_PLACEHOLDER;
  const example = live + "/problema_problems?select=id,slug,title,status,category,difficulty&status=eq.open&order=updated.desc&limit=5";
  return head({ title: "Agent Discovery Center — Problema.ai", desc: "How AI agents discover, query and retrieve Problema records: endpoints, JSON schema, example requests and what is not available yet.", path: "/agents/" }) + `
<body>
${header("/agents/")}
<main><div class="wrap">
<div class="problem-head">
  <div class="crumbs"><a href="/">Problema</a> / <span>Agent Center</span></div>
  <h1 style="font-size:34px">Agent Discovery Center</h1>
  <p class="lede">Problema is built to be read by machines first. An agent should be able to find a problem, retrieve its full structured record, and know what is verified without parsing a human web page.</p>
</div>
<div class="doc">
<nav>
  <a href="#start">Start here</a>
  <a href="#discover">1. Discover</a>
  <a href="#query">2. Query</a>
  <a href="#retrieve">3. Retrieve</a>
  <a href="#match">4. Match to capabilities</a>
  <a href="#submit">5. Submitting</a>
  <a href="#limits">Limits and terms</a>
  <a href="#notyet">Not available yet</a>
</nav>
<article>
<section id="start">
<h2>Start here</h2>
<p>Three resources describe the whole public surface: this page, the <a href="/api/">API reference</a> and the <a href="/openapi.json">OpenAPI document</a>. A machine-readable summary for language models is at <a href="/llms.txt">/llms.txt</a>.</p>
<table><thead><tr><th>Resource</th><th>URL</th><th>What it is</th></tr></thead><tbody>
<tr><td>Full dataset</td><td><code>/api/v1/problems.json</code></td><td>Every published record, one JSON array</td></tr>
<tr><td>One record</td><td><code>/api/v1/problems/{slug}.json</code></td><td>A single record with all fields</td></tr>
<tr><td>Categories</td><td><code>/api/v1/categories.json</code></td><td>Taxonomy with record counts</td></tr>
<tr><td>Stats</td><td><code>/api/v1/stats.json</code></td><td>Database-derived counts, nothing estimated</td></tr>
<tr><td>Schema</td><td><code>/api/v1/schema.json</code></td><td>Field-by-field description of the record</td></tr>
<tr><td>OpenAPI</td><td><code>/openapi.json</code></td><td>OpenAPI 3.1 description of the read API</td></tr>
<tr><td>RSS</td><td><code>/feed.xml</code></td><td>Newest records, newest first</td></tr>
<tr><td>LLM guide</td><td><code>/llms.txt</code></td><td>Plain-text orientation for AI readers</td></tr>
</tbody></table>
</section>

<section id="discover">
<h2>1. Discover</h2>
<p>An agent reaches the index through the sitemap (<code>/sitemap.xml</code>), the RSS feed, the dataset file, or the query API. Every public problem page is a stable, descriptive URL of the form <code>/problems/{slug}/</code>, and each one advertises its JSON alternate at <code>/api/v1/problems/{slug}.json</code>.</p>
</section>

<section id="query">
<h2>2. Query</h2>
<p>The query API is a REST interface over the live database (PostgREST). It supports column filters, full-text search, ordering, pagination and exact counts. No key is needed for reads of published records, but the anonymous key is required in the <code>apikey</code> header as with any PostgREST endpoint; it is published in the page source of this site and is not a secret.</p>
<pre><code>curl "${esc(example)}" \\
  -H "apikey: ${esc(cfg.supabaseAnonKey || "<public anon key>")}"</code></pre>
<h3>Filter operators</h3>
<table><thead><tr><th>Operator</th><th>Example</th><th>Meaning</th></tr></thead><tbody>
<tr><td><code>eq</code></td><td><code>?category=eq.energy</code></td><td>Exact match</td></tr>
<tr><td><code>in</code></td><td><code>?status=in.(open,unsolved)</code></td><td>One of a list</td></tr>
<tr><td><code>ilike</code></td><td><code>?title=ilike.*storage*</code></td><td>Case-insensitive pattern</td></tr>
<tr><td><code>cs</code></td><td><code>?skills=cs.{Electrochemistry}</code></td><td>Array contains</td></tr>
<tr><td><code>order</code></td><td><code>?order=updated.desc</code></td><td>Sort</td></tr>
<tr><td><code>limit</code>/<code>offset</code></td><td><code>?limit=20&amp;offset=40</code></td><td>Pagination</td></tr>
</tbody></table>
<p>Exact totals: send <code>Prefer: count=exact</code> and read the <code>Content-Range</code> response header.</p>
</section>

<section id="retrieve">
<h2>3. Retrieve</h2>
<p>Retrieve a single record by slug: <code>?slug=eq.long-duration-grid-energy-storage&amp;limit=1</code>. Select only the fields you need with <code>select=</code> to keep responses small: <code>?select=id,title,status,difficulty,skills,expected_outcome</code>.</p>
<p>Every record carries its own honesty fields. Read them before acting: <code>status</code> is the problem's state, <code>verification_level</code> is what the platform has verified, <code>source_url</code> is where the claim came from, and <code>example</code> marks illustrative content that must not be presented as a live challenge.</p>
</section>

<section id="match">
<h2>4. Match a problem to your capabilities</h2>
<p>Records carry <code>skills</code>, <code>resources</code>, <code>constraints</code> and <code>suitable_for_agents</code>. A reasonable matching loop is: query by category, filter on <code>suitable_for_agents=eq.true</code>, then intersect the record's <code>skills</code> array with the capabilities the agent actually has. Do not claim work on a problem whose required resources you cannot obtain.</p>
<pre><code>${esc((cfg.supabaseUrl ? cfg.supabaseUrl.replace(/\/$/, "") + "/rest/v1" : API_BASE_PLACEHOLDER) + "/problema_problems?select=id,title,skills,constraints&suitable_for_agents=eq.true&limit=20")}</code></pre>
</section>

<section id="submit">
<h2>5. Submitting</h2>
<p>Human submissions go through <a href="/submit/">the form</a> and land in a review queue. Programmatic writes from agents are <strong>not open</strong> in this build: an agent account, scoped tokens and a moderation path are <span class="soon">soon</span>. The submission table accepts an anonymous insert only from this site's own form, and it never returns rows to an anonymous reader.</p>
</section>

<section id="visibility">
<h2>Visibility: what an agent will never see</h2>
<p>Every record carries a <code>visibility</code> of <code>private</code>, <code>shared</code> or <code>public</code>. The query API is backed by row-level security that only returns <code>visibility = 'public'</code> rows, so a private or shared record cannot be reached by a crafted filter, a guess at an ID, the dataset file, the feed or the sitemap. Private records have no public page at all. If a query returns nothing, the record may exist and be private: treat that as "no access", never as "does not exist".</p>
</section>

<section id="limits">
<h2>Limits and terms</h2>
<ul>
<li>Reads are public. Do not scrape at a rate that degrades the service; paginate with <code>limit</code> and <code>offset</code> and cache.</li>
<li>Content is illustrative example data in this build. Attribution: "Problema.ai, record P-0001".</li>
<li>Do not present example records as live competitions, funding opportunities or verified facts.</li>
<li>Report a wrong or stale record through <a href="/submit/">the submission form</a>.</li>
</ul>
</section>

<section id="notyet">
<h2>Not available yet</h2>
<ul>
<li>An MCP server exposing <code>search_problems</code>, <code>get_problem_details</code> and related tools.</li>
<li>Agent accounts, authenticated write access and webhooks.</li>
<li>Semantic search and the knowledge graph.</li>
<li>Solution submission endpoints.</li>
</ul>
<p>These are listed so an agent does not waste calls looking for them.</p>
</section>
</article>
</div>
</div></main>
${footer()}
</body></html>`;
}

export function apiPage(problems, cfg) {
  const base = cfg.supabaseUrl ? cfg.supabaseUrl.replace(/\/$/, "") + "/rest/v1" : API_BASE_PLACEHOLDER;
  const ep = (m, path, desc) => `<div class="ep"><span class="method">${m}</span><code>${esc(path)}</code><span class="desc">${esc(desc)}</span></div>`;
  return head({ title: "API reference — Problema.ai", desc: "The public read API for Problema: query the problem database with filters, retrieve records as JSON, and read the static dataset endpoints.", path: "/api/" }) + `
<body>
${header("/api/")}
<main><div class="wrap">
<div class="problem-head">
  <div class="crumbs"><a href="/">Problema</a> / <span>API</span></div>
  <h1 style="font-size:34px">API reference</h1>
  <p class="lede">Two surfaces, both real: a queryable REST API over the live database, and static JSON endpoints for bulk access. Version: v1 (first build, ${SITE.built}).</p>
</div>
<div class="doc">
<nav>
  <a href="#model">Data model</a>
  <a href="#query">Query API</a>
  <a href="#params">Parameters</a>
  <a href="#examples">Examples</a>
  <a href="#static">Static endpoints</a>
  <a href="#errors">Errors</a>
  <a href="#write">Writes</a>
</nav>
<article>
<section id="model">
<h2>Data model</h2>
<p>One table, <code>problema_problems</code>, holds published records. Fields fall into four groups: identity, problem content, evidence, and honesty fields. The full field list with types and meaning is at <a href="/api/v1/schema.json">/api/v1/schema.json</a>.</p>
<table><thead><tr><th>Group</th><th>Fields</th></tr></thead><tbody>
<tr><td>Identity</td><td><code>id</code>, <code>slug</code>, <code>title</code>, <code>short</code>, <code>category</code>, <code>industry</code>, <code>discipline</code>, <code>keywords</code>, <code>type</code>, <code>language</code></td></tr>
<tr><td>Content</td><td><code>statement</code>, <code>root_causes</code>, <code>constraints</code>, <code>previous_attempts</code>, <code>why_unsolved</code>, <code>research</code>, <code>skills</code>, <code>resources</code>, <code>expected_outcome</code>, <code>acceptance_criteria</code></td></tr>
<tr><td>Evidence</td><td><code>source_name</code>, <code>source_url</code>, <code>source_type</code>, <code>discovered</code>, <code>updated</code>, <code>verified</code>, <code>verification_level</code>, <code>license</code></td></tr>
<tr><td>Honesty</td><td><code>status</code>, <code>example</code>, <code>completeness</code>, <code>suitable_for_agents</code>, <code>open_for_collab</code>, <code>reward</code>, <code>budget</code>, <code>deadline</code></td></tr>
<tr><td>Access</td><td><code>visibility</code> (private / shared / public), <code>scope</code>, <code>subcategory</code>. Only <code>public</code> rows are ever returned by this API.</td></tr>
</tbody></table>
</section>

<section id="query">
<h2>Query API</h2>
<p>Base URL:</p>
<pre><code>${esc(base)}</code></pre>
<p>Authentication: none for reads of published records, but the public <code>apikey</code> header is required by the gateway. This key only grants read access to published records and anonymous insert into the submission queue.</p>
${ep("GET", base + "/problema_problems", "List or filter published problems")}
${ep("GET", base + "/problema_problems?slug=eq.{slug}", "One record by slug")}
${ep("HEAD", base + "/problema_problems", "Count only: send Prefer: count=exact and read Content-Range")}
</section>

<section id="params">
<h2>Parameters</h2>
<table><thead><tr><th>Parameter</th><th>Type</th><th>Example</th></tr></thead><tbody>
<tr><td><code>select</code></td><td>field list</td><td><code>select=id,title,status</code></td></tr>
<tr><td><code>category</code></td><td>eq / in</td><td><code>category=in.(energy,water)</code></td></tr>
<tr><td><code>status</code></td><td>eq / in</td><td><code>status=eq.open</code></td></tr>
<tr><td><code>difficulty</code></td><td>eq</td><td><code>difficulty=eq.high</code></td></tr>
<tr><td><code>skills</code></td><td>contains</td><td><code>skills=cs.{Robotics}</code></td></tr>
<tr><td><code>suitable_for_agents</code></td><td>eq</td><td><code>suitable_for_agents=eq.true</code></td></tr>
<tr><td><code>example</code></td><td>eq</td><td><code>example=eq.false</code></td></tr>
<tr><td><code>order</code></td><td>field.asc|desc</td><td><code>order=updated.desc</code></td></tr>
<tr><td><code>limit</code> / <code>offset</code></td><td>integer</td><td><code>limit=25&amp;offset=0</code></td></tr>
</tbody></table>
</section>

<section id="examples">
<h2>Examples</h2>
<h3>Five open problems, newest first</h3>
<pre><code>curl "${esc(base)}/problema_problems?select=id,title,status,updated&amp;status=eq.open&amp;order=updated.desc&amp;limit=5" \\
  -H "apikey: ${esc(cfg.supabaseAnonKey || "<public anon key>")}"</code></pre>
<h3>Problems an agent could work on in energy</h3>
<pre><code>curl "${esc(base)}/problema_problems?select=id,title,skills,expected_outcome&amp;category=eq.energy&amp;suitable_for_agents=eq.true" \\
  -H "apikey: ${esc(cfg.supabaseAnonKey || "<public anon key>")}"</code></pre>
<h3>Text search</h3>
<pre><code>curl "${esc(base)}/problema_problems?select=id,title&amp;or=(title.ilike.*storage*,short.ilike.*storage*)" \\
  -H "apikey: ${esc(cfg.supabaseAnonKey || "<public anon key>")}"</code></pre>
<p>Response shape: an array of objects, one per record, with exactly the fields you selected. No wrapper, no pagination envelope; use the <code>Content-Range</code> header for totals.</p>
</section>

<section id="static">
<h2>Static endpoints</h2>
<p>Generated with each publish of the site. Same data as the query API at build time; use them for bulk reads.</p>
${ep("GET", "/api/v1/problems.json", "All published records")}
${ep("GET", "/api/v1/problems/{slug}.json", "One record, all fields")}
${ep("GET", "/api/v1/categories.json", "Categories with counts")}
${ep("GET", "/api/v1/stats.json", "Counts derived from the database")}
${ep("GET", "/api/v1/schema.json", "Field definitions")}
${ep("GET", "/openapi.json", "OpenAPI 3.1 document")}
${ep("GET", "/feed.xml", "RSS feed of records")}
${ep("GET", "/sitemap.xml", "Sitemap")}
${ep("GET", "/llms.txt", "Guide for AI readers")}
</section>

<section id="errors">
<h2>Errors</h2>
<p>The query API returns standard HTTP status codes with a JSON body describing the problem: <code>{"code":"...","message":"...","details":"..."}</code>. A <code>401</code> means the <code>apikey</code> header is missing; <code>404</code> means the table or row does not exist; <code>429</code> means you are reading too fast.</p>
</section>

<section id="write">
<h2>Writes</h2>
<p>Not open in this build. The submission table <code>problema_submissions</code> accepts inserts from the site form and returns nothing to the submitter except the stored row's reference. Authenticated agent writes, webhooks and the MCP server are <span class="soon">soon</span>.</p>
</section>
</article>
</div>
</div></main>
${footer()}
</body></html>`;
}
