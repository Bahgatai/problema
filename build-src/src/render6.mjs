import { SITE, esc, head, header, footer } from "./render.mjs";

export function adminPage(cfg) {
  const conf = JSON.stringify({ supabaseUrl: cfg.supabaseUrl, supabaseAnonKey: cfg.supabaseAnonKey });
  return head({ title: "Moderation — Problema.ai", desc: "Review queue for submitted problems.", path: "/admin/", extra: '<meta name="robots" content="noindex,nofollow">' }) + `
<body>
${header("/admin/")}
<main><div class="wrap" style="max-width:1000px">
<div class="section-head" style="padding-top:34px"><div><h1 style="font-size:30px">Moderation</h1>
<p>Submissions sit here until someone with the moderator role publishes or rejects them. Nothing in the queue is public.</p></div></div>
<div id="adminmsg" class="formmsg"></div>
<div id="admin-app"><p class="mono" style="color:var(--ink3)">Checking access…</p></div>
<p class="mono" style="margin-top:24px;color:var(--ink3)">Moderators are listed in <code>problema_admins</code>. Publishing writes a record into <code>problema_problems</code> and flips the submission to <code>published</code>; the database enforces both, not this page.</p>
</div></main>
${footer()}
<script>window.PROBLEMA_CONFIG=${conf};</script>
<script src="/assets/app.js"></script>
</body></html>`;
}
