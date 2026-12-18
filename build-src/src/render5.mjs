import { SITE, esc, head, header, footer } from "./render.mjs";

export function accountPage(cfg) {
  const conf = JSON.stringify({ supabaseUrl: cfg.supabaseUrl, supabaseAnonKey: cfg.supabaseAnonKey });
  return head({ title: "Your account — Problema.ai", desc: "Sign in or create an account to submit problems and follow their review status.", path: "/account/", extra: '<meta name="robots" content="noindex,follow">' }) + `
<body>
${header("/account/")}
<main><div class="wrap" style="max-width:720px">
<div class="section-head" style="padding-top:34px"><div><h1 style="font-size:30px">Your account</h1>
<p>An account lets you submit problems and follow what happens to them. Problems you submit are private to you and the review team until they are published.</p></div></div>

<div id="authmsg" class="formmsg"></div>

<div id="signed-out">
  <div class="row2" style="align-items:start;gap:22px">
    <form class="panel" id="signin-form">
      <h4>Sign in</h4>
      <div class="field"><label for="si-email">Email</label><input id="si-email" name="email" type="email" autocomplete="email" required></div>
      <div class="field"><label for="si-password">Password</label><input id="si-password" name="password" type="password" autocomplete="current-password" required></div>
      <button class="btn primary" style="width:100%;justify-content:center" type="submit">Sign in</button>
      <p style="margin:14px 0 0"><button class="btn" type="button" id="forgot-btn" style="width:100%;justify-content:center">Forgot your password?</button></p>
      <form id="forgot-form" style="display:none;margin-top:12px">
        <div class="field"><label for="fp-email">Email on the account</label><input id="fp-email" name="email" type="email" autocomplete="email" required></div>
        <button class="btn primary" style="width:100%;justify-content:center" type="submit">Email me a reset link</button>
      </form>
    </form>
    <form class="panel" id="signup-form">
      <h4>Create account</h4>
      <div class="field"><label for="su-email">Email</label><input id="su-email" name="email" type="email" autocomplete="email" required></div>
      <div class="field"><label for="su-password">Password</label><input id="su-password" name="password" type="password" autocomplete="new-password" minlength="8" required>
        <p class="hint">At least 8 characters. Stored hashed by Supabase Auth, never in this site's code.</p></div>
      <button class="btn" style="width:100%;justify-content:center" type="submit">Create account</button>
      <p class="mono" style="margin:12px 0 0;color:var(--ink3)">A confirmation email goes to the address you enter. Open the link in it, then sign in. If nothing arrives within a minute, look in the spam folder.</p>
    </form>
  </div>
</div>

<div id="reset-panel" class="panel" style="display:none">
  <h4>Set a new password</h4>
  <p class="hint" style="margin-top:-6px">You opened a reset link. Choose a new password for this account.</p>
  <form id="reset-form">
    <div class="field"><label for="rp-pw">New password</label><input id="rp-pw" type="password" autocomplete="new-password" minlength="8" required></div>
    <div class="field"><label for="rp-pw2">Repeat the new password</label><input id="rp-pw2" type="password" autocomplete="new-password" minlength="8" required></div>
    <button class="btn primary" style="width:100%;justify-content:center" type="submit">Save the new password</button>
  </form>
</div>

<div id="signed-in" style="display:none">
  <div class="panel">
    <h4>Signed in</h4>
    <div class="kv"><span>Email</span><span id="me-email">—</span></div>
    <div class="kv"><span>Account ID</span><span class="mono" id="me-id" style="font-size:11px">—</span></div>
    <div class="actions" style="margin-top:14px">
      <a class="btn primary" href="/submit/">Submit a problem</a>
      <a class="btn" href="/admin/">Moderation queue</a>
      <button class="btn ghost" id="signout" type="button">Sign out</button>
    </div>
  </div>
  <div class="panel" style="margin-top:14px">
    <h4>My submissions</h4>
    <div id="my-subs"><p class="mono" style="color:var(--ink3)">Loading…</p></div>
  </div>
</div>

<p class="mono" style="margin-top:22px;color:var(--ink3)">Sessions are held in this browser only. The API never returns other people's submissions, and private records are excluded from every public endpoint.</p>
</div></main>
${footer()}
<script>window.PROBLEMA_CONFIG=${conf};</script>
<script src="/assets/app.js"></script>
</body></html>`;
}
