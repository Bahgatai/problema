import fs from "node:fs";
import path from "node:path";
import { ALL } from "./src/normalize.mjs";
import { CATEGORIES, STATUSES, TYPES } from "./src/categories.mjs";
import { SITE, esc, catName, quality } from "./src/render.mjs";
import { homePage } from "./src/render.mjs";
import { explorePage, categoriesPage, categoryPage, challengesPage, solutionsPage, aboutPage, notFoundPage } from "./src/render2.mjs";
import { problemPage, submitPage } from "./src/render3.mjs";
import { agentsPage, apiPage } from "./src/render4.mjs";
import { accountPage } from "./src/render5.mjs";
import { adminPage } from "./src/render6.mjs";
import { fetchLive } from "./src/live.mjs";

const OUT = path.resolve("site");
const cfg = { supabaseUrl: process.env.SUPABASE_URL || "", supabaseAnonKey: process.env.SUPABASE_ANON_KEY || "" };
const live = await fetchLive(cfg);
const byId = new Map(ALL.map(p => [p.id, p]));
const bySlug = new Map(ALL.map(p => [p.slug, p.id]));
for (const r of live) {
  const clash = bySlug.get(r.slug);
  if (clash && clash !== r.id) continue; // never let two records share a page
  byId.set(r.id, r);
  bySlug.set(r.slug, r.id);
}
const problems = [...byId.values()]
  .map(p => ({ ...p, completeness: quality(p) }))
  .sort((a, b) => String(a.id).localeCompare(String(b.id)));

function wrapTables(html) { return html.replace(/<table>/g, '<div class="tw"><table>').replace(/<\/table>/g, "</table></div>"); }
function write(rel, content) {
  if (rel.endsWith(".html")) content = wrapTables(content);
  const f = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, content);
}
function writeJSON(rel, obj) { write(rel, JSON.stringify(obj, null, 2)); }

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

write("index.html", homePage(problems));
write("problems/index.html", explorePage(problems));
for (const p of problems) write(`problems/${p.slug}/index.html`, problemPage(p, problems));
write("categories/index.html", categoriesPage(problems));
for (const c of CATEGORIES) if (problems.some(p => p.category === c.slug)) write(`categories/${c.slug}/index.html`, categoryPage(c, problems));
write("challenges/index.html", challengesPage(problems));
write("solutions/index.html", solutionsPage());
write("submit/index.html", submitPage().replace("</body>", `<script>window.PROBLEMA_INDEX=${JSON.stringify(problems.map(p => ({ slug: p.slug, title: p.title, category: p.category, keywords: p.keywords }))).replace(/</g, "\\u003c")};</script></body>`));
write("account/index.html", accountPage(cfg));
write("admin/index.html", adminPage(cfg));
write("agents/index.html", agentsPage(problems, cfg));
write("api/index.html", apiPage(problems, cfg));
write("about/index.html", aboutPage(problems));
write("404.html", notFoundPage());

fs.mkdirSync(path.join(OUT,"assets"),{recursive:true});
fs.copyFileSync("src/templates/styles.css", path.join(OUT, "assets/styles.css"));
fs.copyFileSync("src/templates/app.js", path.join(OUT, "assets/app.js"));
write("assets/favicon.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#080a0e"/><circle cx="32" cy="32" r="11" fill="#4dd6c1"/><circle cx="32" cy="32" r="20" fill="none" stroke="#4dd6c1" stroke-opacity=".35" stroke-width="2"/></svg>`);

/* ---------- API ---------- */
const publicRecord = p => ({
  id: p.id, slug: p.slug, title: p.title, short: p.short, statement: p.statement,
  category: p.category, category_name: catName(p.category), subcategory: p.subcategory, scope: p.scope, visibility: p.visibility, industry: p.industry, discipline: p.discipline,
  keywords: p.keywords, type: p.type, status: p.status, geo: p.geo, affected: p.affected, impact: p.impact,
  complexity: p.complexity, difficulty: p.difficulty, root_causes: p.root_causes, constraints: p.constraints,
  previous_attempts: p.previous_attempts, why_unsolved: p.why_unsolved, research: p.research,
  datasets: p.datasets, papers: p.papers, patents: p.patents, related_tech: p.related_tech,
  skills: p.skills, resources: p.resources, expected_outcome: p.expected_outcome,
  acceptance_criteria: p.acceptance_criteria, reward: p.reward, budget: p.budget, deadline: p.deadline,
  owner: p.owner, source_name: p.source_name, source_url: p.source_url, source_type: p.source_type,
  discovered: p.discovered, updated: p.updated, verified: p.verified, license: p.license,
  related: p.related, verification_level: p.verification_level, suitable_for_agents: p.suitable_for_agents,
  open_for_collab: p.open_for_collab, language: p.language, example: p.example, completeness: p.completeness,
  url: SITE.base + "/problems/" + p.slug + "/"
});

writeJSON("api/v1/problems.json", {
  generated_at: SITE.built, count: problems.length,
  notice: "All records in this snapshot are illustrative example content (example=true). No prize, deadline, budget or source URL is invented.",
  records: problems.map(publicRecord)
});
for (const p of problems) writeJSON(`api/v1/problems/${p.slug}.json`, publicRecord(p));

writeJSON("api/v1/categories.json", {
  generated_at: SITE.built,
  categories: CATEGORIES.map(c => ({
    slug: c.slug, name: c.name, description: c.blurb,
    problem_count: problems.filter(p => p.category === c.slug).length,
    url: SITE.base + "/categories/" + c.slug + "/"
  }))
});

const stats = {
  generated_at: SITE.built,
  records_total: problems.length,
  records_example: problems.filter(p => p.example).length,
  records_native: problems.filter(p => !p.example).length,
  records_verified: problems.filter(p => p.verification_level === "verified").length,
  records_open: problems.filter(p => ["open", "unsolved", "in-progress"].includes(p.status)).length,
  categories: new Set(problems.map(p => p.category)).size,
  suitable_for_agents: problems.filter(p => p.suitable_for_agents).length,
  note: "Every value is a count over the stored records. Nothing here is an estimate, a projection or an invented activity figure."
};
writeJSON("api/v1/stats.json", stats);

const schema = {
  version: "1.0.0", generated_at: SITE.built,
  description: "Field definitions for a Problema problem record.",
  fields: {
    id: "Stable record identifier, format P-0000.",
    slug: "URL slug; the record page is /problems/{slug}/ and its JSON is /api/v1/problems/{slug}.json.",
    title: "One-line problem title.",
    short: "Two or three sentence problem statement.",
    statement: "Array of paragraphs: the full problem statement.",
    category: "Category slug; see /api/v1/categories.json.",
    subcategory: "Optional subcategory.",
    scope: "One of: " + "personal, household, workplace, team, department, small-business, enterprise, community, city, national, global, scientific" + ".",
    visibility: "private | shared | public. Only public records are returned by any public endpoint; private and shared records never appear in search, feeds, sitemaps or the API.",
    industry: "Industry or sector the problem sits in.",
    discipline: "Scientific or engineering discipline.",
    keywords: "Array of semantic tags.",
    type: "One of: " + TYPES.map(t => t.slug).join(", ") + ".",
    status: "One of: " + STATUSES.map(s => s.slug).join(", ") + ".",
    geo: "Geographic relevance as text.",
    affected: "Who is affected.",
    impact: "Why it matters, qualitative.",
    complexity: "low | medium | high | very high.",
    difficulty: "low | medium | high | very high.",
    root_causes: "Array of known causes.",
    constraints: "Array of constraints a solution must respect.",
    previous_attempts: "Array of prior attempts and why they fell short.",
    why_unsolved: "What specifically remains unsolved.",
    research: "Array of active research directions.",
    datasets: "Array of datasets; empty means none recorded, not that none exist.",
    papers: "Array of publications.",
    patents: "Array of patents.",
    related_tech: "Array of related technologies.",
    skills: "Array of required skills, used for agent capability matching.",
    resources: "Array of resources needed to work on it.",
    expected_outcome: "What a solution would produce.",
    acceptance_criteria: "How a solution would be judged.",
    reward: "Prize text when a source states one; null means none stated.",
    budget: "Budget text when provided; null means not provided.",
    deadline: "ISO date or null.",
    owner: "Publishing organisation or person.",
    source_name: "Where the record came from.",
    source_url: "Original URL, or null for records written for the example dataset.",
    source_type: "example | native.",
    discovered: "ISO date first indexed.",
    updated: "ISO date last updated.",
    verified: "ISO date last verified, or null.",
    license: "Licensing and reuse terms.",
    related: "Array of related problem IDs.",
    verification_level: "unverified | source-checked | expert-reviewed | verified.",
    suitable_for_agents: "Boolean.",
    open_for_collab: "Boolean.",
    language: "ISO 639-1 code.",
    example: "Boolean. True means illustrative content that must not be presented as a live challenge.",
    completeness: "0-100, computed from which fields are filled.",
    url: "Canonical page URL."
  }
};
writeJSON("api/v1/schema.json", schema);

const openapi = {
  openapi: "3.1.0",
  info: {
    title: "Problema public read API", version: "1.0.0",
    description: "Read access to published problem records. Static endpoints are served from the site; the query endpoint is the live PostgREST interface over the same records.",
    contact: { name: "Problema", url: SITE.base }
  },
  servers: [{ url: SITE.base }, ...(cfg.supabaseUrl ? [{ url: cfg.supabaseUrl.replace(/\/$/, "") + "/rest/v1", description: "Live query API (PostgREST)" }] : [])],
  paths: {
    "/api/v1/problems.json": { get: { summary: "All published records", operationId: "listProblemsStatic", responses: { 200: { description: "Array of records", content: { "application/json": { schema: { $ref: "#/components/schemas/Dataset" } } } } } } },
    "/api/v1/problems/{slug}.json": { get: { summary: "One record by slug", operationId: "getProblemStatic", parameters: [{ name: "slug", in: "path", required: true, schema: { type: "string" } }], responses: { 200: { description: "A record", content: { "application/json": { schema: { $ref: "#/components/schemas/Problem" } } } }, 404: { description: "Not found" } } } },
    "/api/v1/categories.json": { get: { summary: "Categories with counts", operationId: "listCategories", responses: { 200: { description: "Categories" } } } },
    "/api/v1/stats.json": { get: { summary: "Database-derived counts", operationId: "getStats", responses: { 200: { description: "Stats" } } } },
    "/api/v1/schema.json": { get: { summary: "Field definitions", operationId: "getSchema", responses: { 200: { description: "Schema" } } } },
    "/problema_problems": {
      get: {
        summary: "Query published problems (live database)", operationId: "queryProblems",
        parameters: [
          { name: "select", in: "query", schema: { type: "string" } },
          { name: "category", in: "query", schema: { type: "string" }, description: "eq.value or in.(a,b)" },
          { name: "status", in: "query", schema: { type: "string" } },
          { name: "difficulty", in: "query", schema: { type: "string" } },
          { name: "skills", in: "query", schema: { type: "string" }, description: "cs.{Skill}" },
          { name: "suitable_for_agents", in: "query", schema: { type: "string" } },
          { name: "order", in: "query", schema: { type: "string" } },
          { name: "limit", in: "query", schema: { type: "integer" } },
          { name: "offset", in: "query", schema: { type: "integer" } }
        ],
        responses: { 200: { description: "Array of records" }, 401: { description: "Missing apikey header" } }
      }
    }
  },
  components: {
    schemas: {
      Dataset: { type: "object", properties: { generated_at: { type: "string" }, count: { type: "integer" }, records: { type: "array", items: { $ref: "#/components/schemas/Problem" } } } },
      Problem: {
        type: "object",
        required: ["id", "slug", "title", "status", "verification_level", "example"],
        properties: Object.fromEntries(Object.keys(schema.fields).map(k => [k, { description: schema.fields[k] }]))
      }
    }
  }
};
writeJSON("openapi.json", openapi);

/* ---------- llms.txt, robots, sitemap, feed, CNAME ---------- */
write("llms.txt", `# Problema.ai
> A structured index of unsolved problems and open challenges, built to be read by people and by AI agents.

Base URL: ${SITE.base}
Snapshot: ${SITE.built}

## What is here
- ${stats.records_total} problem records, of which ${stats.records_examples || stats.records_example} are illustrative example content (field: example=true). Do not present example records as live challenges.
- No prizes, deadlines, budgets, statistics or source URLs have been invented. Empty means unknown.

## Read the data
- All records: ${SITE.base}/api/v1/problems.json
- One record: ${SITE.base}/api/v1/problems/{slug}.json
- Categories: ${SITE.base}/api/v1/categories.json
- Stats: ${SITE.base}/api/v1/stats.json
- Field definitions: ${SITE.base}/api/v1/schema.json
- OpenAPI: ${SITE.base}/openapi.json
- RSS: ${SITE.base}/feed.xml
- Sitemap: ${SITE.base}/sitemap.xml

## Query API (live database)
${cfg.supabaseUrl ? cfg.supabaseUrl.replace(/\/$/, "") + "/rest/v1/problema_problems" : "Not configured in this build."}
Filters: select, category, status, difficulty, skills (cs.{}), suitable_for_agents, order, limit, offset. Header: apikey (public).

## What is not available
- MCP server, agent accounts, authenticated writes, webhooks.
- Solution submission and verification.
- Semantic search and the knowledge graph.

## Human pages
- Explorer: ${SITE.base}/problems/
- Agent Center: ${SITE.base}/agents/
- API reference: ${SITE.base}/api/
- Submit a problem: ${SITE.base}/submit/
`);

write("robots.txt", `# Problema.ai
User-agent: *
Allow: /

# Search crawlers are welcome on public problem pages.
User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

# AI crawlers: public search and retrieval are allowed.
# Model training on this content is a separate decision and is not granted by this file.
User-agent: OAI-SearchBot
Allow: /

User-agent: GPTBot
Allow: /

Sitemap: ${SITE.base}/sitemap.xml
`);

const urls = [["/", "1.0"], ["/problems/", "0.9"], ["/categories/", "0.7"], ["/challenges/", "0.6"], ["/submit/", "0.6"], ["/agents/", "0.8"], ["/api/", "0.7"], ["/about/", "0.5"]];
const sm = [`<?xml version="1.0" encoding="UTF-8"?>`, `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`];
for (const [u, pr] of urls) sm.push(`<url><loc>${SITE.base}${u}</loc><lastmod>${SITE.built}</lastmod><priority>${pr}</priority></url>`);
for (const c of CATEGORIES) if (problems.some(p => p.category === c.slug)) sm.push(`<url><loc>${SITE.base}/categories/${c.slug}/</loc><lastmod>${SITE.built}</lastmod><priority>0.6</priority></url>`);
for (const p of problems) sm.push(`<url><loc>${SITE.base}/problems/${p.slug}/</loc><lastmod>${p.updated}</lastmod><priority>0.8</priority></url>`);
sm.push(`</urlset>`);
write("sitemap.xml", sm.join("\n"));

const items = problems.slice(0, 20).map(p => `    <item>
      <title>${esc(p.title)}</title>
      <link>${SITE.base}/problems/${p.slug}/</link>
      <guid isPermaLink="true">${SITE.base}/problems/${p.slug}/</guid>
      <description>${esc(p.short)}</description>
      <category>${esc(catName(p.category))}</category>
      <pubDate>${new Date(p.updated + "T09:00:00Z").toUTCString()}</pubDate>
    </item>`).join("\n");
write("feed.xml", `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
  <title>Problema.ai — newly indexed problems</title>
  <link>${SITE.base}/problems/</link>
  <description>Structured records of unsolved problems and open challenges.</description>
  <language>en</language>
  <lastBuildDate>${new Date(SITE.built + "T09:00:00Z").toUTCString()}</lastBuildDate>
${items}
</channel></rss>`);

write("CNAME", SITE.domain + "\n");
write(".nojekyll", "");

console.log("built", problems.length, "problems ->", OUT);
console.log("supabase configured:", !!cfg.supabaseUrl);
