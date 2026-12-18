// Pulls published records from Supabase so a moderator's publish reaches the
// public site at the next build. Falls back to the local dataset if the
// database is unreachable, so a build never fails because of the network.

import { normalize } from "./normalize.mjs";

const arr = v => (Array.isArray(v) ? v.filter(x => x !== null && x !== "") : v == null || v === "" ? [] : [String(v)]);
const str = v => (v == null || v === "" ? null : String(v));

function mapRow(r) {
  const statement = arr(r.statement);
  return normalize({
    id: r.id,
    slug: r.slug,
    title: r.title,
    short: r.short || (statement[0] || ""),
    statement,
    category: r.category || "other",
    subcategory: str(r.subcategory),
    scope: r.scope || "global",
    industry: str(r.industry),
    discipline: str(r.discipline),
    keywords: arr(r.keywords),
    type: r.type || "unsolved-problem",
    status: r.status || "open",
    geo: r.geo || "Not specified",
    affected: str(r.affected),
    impact: str(r.impact),
    complexity: r.complexity || "medium",
    difficulty: r.difficulty || "medium",
    root_causes: arr(r.root_causes),
    constraints: arr(r.constraints),
    previous_attempts: arr(r.previous_attempts),
    why_unsolved: str(r.why_unsolved),
    research: arr(r.research),
    datasets: arr(r.datasets),
    papers: arr(r.papers),
    patents: arr(r.patents),
    related_tech: arr(r.related_tech),
    skills: arr(r.skills),
    resources: arr(r.resources),
    expected_outcome: str(r.expected_outcome),
    acceptance_criteria: str(r.acceptance_criteria),
    reward: str(r.reward),
    budget: str(r.budget),
    deadline: str(r.deadline),
    owner: str(r.owner),
    source_name: str(r.source_name),
    source_url: str(r.source_url),
    source_type: r.source_type || "native",
    discovered: r.discovered || null,
    updated: r.updated || null,
    verified: str(r.verified),
    license: str(r.license),
    related: arr(r.related),
    verification_level: r.verification_level || "unverified",
    suitable_for_agents: !!r.suitable_for_agents,
    open_for_collab: r.open_for_collab !== false,
    language: r.language || "en",
    example: !!r.example,
    visibility: r.visibility || "public",
    completeness: r.completeness
  });
}

export async function fetchLive(cfg) {
  if (!cfg.supabaseUrl || !cfg.supabaseAnonKey) return [];
  const url = cfg.supabaseUrl.replace(/\/$/, "") +
    "/rest/v1/problema_problems?select=*&visibility=eq.public&order=id.asc&limit=2000";
  try {
    const res = await fetch(url, {
      headers: { apikey: cfg.supabaseAnonKey, Authorization: "Bearer " + cfg.supabaseAnonKey }
    });
    if (!res.ok) {
      console.warn("live records: HTTP " + res.status + " — building from the local dataset only");
      return [];
    }
    const rows = await res.json();
    return (Array.isArray(rows) ? rows : []).filter(r => r && r.id && r.slug).map(mapRow);
  } catch (e) {
    console.warn("live records: " + (e && e.message ? e.message : e) + " — building from the local dataset only");
    return [];
  }
}
