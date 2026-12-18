(function () {
  var CFG = window.PROBLEMA_CONFIG || {};
  var DATA = window.PROBLEMA_DATA || { problems: [], categories: [], statuses: [], types: [] };
  var P = DATA.problems || [];
  var bySlug = {}; P.forEach(function (p) { bySlug[p.slug] = p; });
  var catName = {}; (DATA.categories || []).forEach(function (c) { catName[c.slug] = c.name; });
  var statName = {}; (DATA.statuses || []).forEach(function (s) { statName[s.slug] = s.name; });
  var typeName = {}; (DATA.types || []).forEach(function (t) { typeName[t.slug] = t.name; });

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ---------- card rendering ---------- */
  function cardHTML(p) {
    var chips = '<span class="chip cat">' + esc(catName[p.category] || p.category) + '</span>' +
      '<span class="chip status-' + esc(p.status) + '">' + esc(statName[p.status] || p.status) + '</span>' +
      '<span class="chip">' + esc(p.difficulty) + ' difficulty</span>' +
      (p.example ? '<span class="chip example">example</span>' : '');
    return '<article class="card">' +
      '<h3><a href="/problems/' + esc(p.slug) + '/">' + esc(p.title) + '</a></h3>' +
      '<p class="stmt">' + esc(p.short) + '</p>' +
      '<div class="meta">' + chips + '</div>' +
      '<div class="foot"><span class="mono">' + esc(p.id) + ' · ' + esc(p.source_name) + '</span>' +
      '<a class="btn sm ghost" href="/problems/' + esc(p.slug) + '/">Open problem</a></div>' +
      '</article>';
  }

  /* ---------- explore ---------- */
  var explore = $("#explore-app");
  if (explore && window.matchMedia && window.matchMedia("(max-width:900px)").matches) { explore.open = false; }
  if (explore) {
    var state = { q: "", sort: "relevance", view: "grid", filters: {} };
    var params = new URLSearchParams(location.search);
    state.q = params.get("q") || "";
    if (params.get("sort")) state.sort = params.get("sort");
    if (params.get("view")) state.view = params.get("view");
    ["category", "status", "type", "difficulty", "industry", "discipline", "skill", "source", "verification", "language", "geo"].forEach(function (k) {
      if (params.get(k)) state.filters[k] = params.get(k).split(",").filter(Boolean);
    });

    var searchInput = $("#q");
    if (searchInput) searchInput.value = state.q;
    if ($("#sort")) $("#sort").value = state.sort;

    function text(p) {
      return [p.title, p.short, p.statement.join(" "), p.keywords.join(" "), p.industry, p.discipline, p.category,
        p.skills.join(" "), p.type, p.status].join(" ").toLowerCase();
    }
    var hay = {}; P.forEach(function (p) { hay[p.slug] = text(p); });

    function match(p) {
      for (var k in state.filters) {
        var v = state.filters[k]; if (!v || !v.length) continue;
        var hit = false;
        if (k === "skill") hit = p.skills.some(function (s) { return v.indexOf(s) > -1; });
        else if (k === "source") hit = v.indexOf(p.source_type) > -1;
        else if (k === "verification") hit = v.indexOf(p.verification_level) > -1;
        else if (k === "language") hit = v.indexOf(p.language) > -1;
        else if (k === "geo") hit = v.indexOf(p.geo) > -1;
        else hit = v.indexOf(String(p[k])) > -1;
        if (!hit) return false;
      }
      if (state.q) {
        var terms = state.q.toLowerCase().split(/\s+/).filter(Boolean);
        for (var i = 0; i < terms.length; i++) { if (hay[p.slug].indexOf(terms[i]) === -1) return false; }
      }
      return true;
    }

    function sortList(list) {
      var s = state.sort;
      var arr = list.slice();
      if (s === "updated") arr.sort(function (a, b) { return (b.updated || "").localeCompare(a.updated || ""); });
      else if (s === "title") arr.sort(function (a, b) { return a.title.localeCompare(b.title); });
      else if (s === "difficulty") { var rank = { low: 1, medium: 2, high: 3, "very high": 4 }; arr.sort(function (a, b) { return (rank[a.difficulty] || 9) - (rank[b.difficulty] || 9); }); }
      else if (s === "verified") arr.sort(function (a, b) { return (b.quality || 0) - (a.quality || 0); });
      else if (s === "agents") arr.sort(function (a, b) { return (b.suitable_for_agents ? 1 : 0) - (a.suitable_for_agents ? 1 : 0); });
      else if (s === "relevance" && state.q) {
        var terms = state.q.toLowerCase().split(/\s+/).filter(Boolean);
        arr.sort(function (a, b) {
          function sc(p) { var t = (p.title + " " + p.keywords.join(" ")).toLowerCase(); var n = 0; terms.forEach(function (x) { if (t.indexOf(x) > -1) n += 3; }); return n; }
          return sc(b) - sc(a);
        });
      }
      return arr;
    }

    function render() {
      var list = sortList(P.filter(match));
      var grid = $("#results");
      grid.className = "grid" + (state.view === "list" ? " list" : "");
      grid.innerHTML = list.length ? list.map(cardHTML).join("") :
        '<div class="soonbox"><h3>No problems match these filters</h3><p>Try removing a filter, or <a href="/submit/">submit a problem</a> that is missing from the index.</p></div>';
      var line = list.length + " of " + P.length + " indexed problems";
      if (state.q) line += ' · matching "' + state.q + '"';
      var active = Object.keys(state.filters).filter(function (k) { return state.filters[k] && state.filters[k].length; });
      if (active.length) line += " · " + active.length + " filter" + (active.length > 1 ? "s" : "") + " active";
      $("#resultline").textContent = line;
      var qs = new URLSearchParams();
      if (state.q) qs.set("q", state.q);
      if (state.sort !== "relevance") qs.set("sort", state.sort);
      if (state.view !== "grid") qs.set("view", state.view);
      Object.keys(state.filters).forEach(function (k) { if (state.filters[k] && state.filters[k].length) qs.set(k, state.filters[k].join(",")); });
      history.replaceState(null, "", qs.toString() ? "?" + qs.toString() : location.pathname);
      $$(".filters input[type=checkbox]").forEach(function (cb) {
        var k = cb.dataset.filter, v = cb.value;
        cb.checked = !!(state.filters[k] && state.filters[k].indexOf(v) > -1);
      });
    }

    $$(".filters input[type=checkbox]").forEach(function (cb) {
      cb.addEventListener("change", function () {
        var k = cb.dataset.filter, v = cb.value;
        state.filters[k] = state.filters[k] || [];
        var i = state.filters[k].indexOf(v);
        if (cb.checked && i === -1) state.filters[k].push(v);
        if (!cb.checked && i > -1) state.filters[k].splice(i, 1);
        render();
      });
    });
    if (searchInput) {
      var t; searchInput.addEventListener("input", function () { clearTimeout(t); t = setTimeout(function () { state.q = searchInput.value.trim(); render(); }, 120); });
    }
    if ($("#sort")) $("#sort").addEventListener("change", function (e) { state.sort = e.target.value; render(); });
    $$("[data-view]").forEach(function (b) {
      b.addEventListener("click", function () { state.view = b.dataset.view; $$("[data-view]").forEach(function (x) { x.classList.toggle("primary", x === b); }); render(); });
    });
    if ($("#clear")) $("#clear").addEventListener("click", function () { state.filters = {}; state.q = ""; if (searchInput) searchInput.value = ""; render(); });
    $$("[data-view]").forEach(function (x) { x.classList.toggle("primary", x.dataset.view === state.view); });
    render();
  }

  /* ---------- copy buttons ---------- */
  $$("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      var el = document.querySelector(b.dataset.copy);
      if (!el) return;
      navigator.clipboard.writeText(el.textContent).then(function () {
        var t = b.textContent; b.textContent = "Copied"; setTimeout(function () { b.textContent = t; }, 1400);
      });
    });
  });

  /* ---------- submit form ---------- */
  var form = $("#submit-form");
  if (form) {
    var msg = $("#formmsg");
    var btn = $("#submitbtn");
    function show(kind, text) { msg.className = "formmsg " + kind; msg.innerHTML = text; msg.scrollIntoView({ behavior: "smooth", block: "center" }); }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var fd = new FormData(form);
      var rec = {};
      fd.forEach(function (v, k) { rec[k] = typeof v === "string" ? v.trim() : v; });
      var required = ["title", "statement", "description", "category", "submitter_name", "submitter_email", "terms"];
      var missing = required.filter(function (k) { return !rec[k]; });
      if (missing.length) { show("err", "Please complete the required fields: " + missing.map(function (m) { return m.replace(/_/g, " "); }).join(", ") + "."); return; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(rec.submitter_email)) { show("err", "That email address does not look valid."); return; }
      if (!CFG.supabaseUrl || !CFG.supabaseAnonKey) { show("err", "The submission endpoint is not configured in this build, so nothing was stored. Nothing was lost: copy your text and try again once the database is connected."); return; }
      btn.disabled = true; btn.textContent = "Submitting…";
      var payload = {
        title: rec.title, short: rec.short || rec.statement.slice(0, 180), statement: rec.statement,
        description: rec.description, category: rec.category, industry: rec.industry || null,
        discipline: rec.discipline || null, problem_type: rec.problem_type || null,
        organization: rec.organization || null, submitter_name: rec.submitter_name,
        submitter_email: rec.submitter_email, source_url: rec.source_url || null,
        supporting_links: rec.supporting_links || null, skills: rec.skills || null,
        constraints: rec.constraints || null, known_attempts: rec.known_attempts || null,
        desired_solution: rec.desired_solution || null, visibility: rec.visibility || "public",
        license_terms: rec.license_terms || null, suitable_for_agents: rec.suitable_for_agents === "yes",
        status: "pending_review", source: "native"
      };
      var ref = "SUB-" + new Date().toISOString().slice(2, 10).replace(/-/g, "") + "-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      payload.public_ref = ref;
      var S = (window.PROBLEMA_AUTH && window.PROBLEMA_AUTH.session()) || null;
      if (!S) { show("err", 'You need to be signed in to submit. <a href="/account/?next=/submit/">Sign in or create an account</a>, then come back: your text stays in this form only until you leave the page.'); btn.disabled = false; btn.textContent = "Submit problem for review"; return; }
      payload.user_id = S.user_id;
      fetch(CFG.supabaseUrl.replace(/\/$/, "") + "/rest/v1/problema_submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: CFG.supabaseAnonKey, Authorization: "Bearer " + S.access_token, Prefer: "return=minimal" },
        body: JSON.stringify(payload)
      }).then(function (r) {
        if (!r.ok) return r.text().then(function (t) { throw new Error(t.slice(0, 300)); });
        return true;
      }).then(function () {
        form.reset();
        show("ok", "<strong>Stored.</strong> Your submission was saved with reference <code>" + esc(ref) + "</code>. It is <strong>not public yet</strong>: it sits in the review queue until a moderator publishes it. Nothing is published automatically.");
      }).catch(function (err) {
        show("err", "<strong>Not stored.</strong> The submission endpoint returned an error: <code>" + esc(String(err.message || err)) + "</code>. Your text is still in the form.");
      }).then(function () { btn.disabled = false; btn.textContent = "Submit problem for review"; });
    });
  }

  /* ---------- dataset JSON link ---------- */
  $$("[data-json-slug]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      var p = bySlug[a.dataset.jsonSlug];
      if (p) window.location.href = "/api/v1/problems/" + p.slug + ".json";
    });
  });
})();

/* ---------- auth (Supabase Auth over REST, no SDK) ---------- */
(function () {
  var CFG = window.PROBLEMA_CONFIG || {};
  if (!CFG.supabaseUrl || !CFG.supabaseAnonKey) { window.PROBLEMA_AUTH = { session: function () { return null; } }; return; }
  var URL_ = CFG.supabaseUrl.replace(/\/$/, "");
  var KEY = CFG.supabaseAnonKey;
  var KEY_S = "problema_session";
  function load() { try { return JSON.parse(localStorage.getItem(KEY_S) || "null"); } catch (e) { return null; } }
  function save(s) { localStorage.setItem(KEY_S, JSON.stringify(s)); }
  function clear() { localStorage.removeItem(KEY_S); }
  function headers(tok, json) {
    var h = { apikey: KEY, Authorization: "Bearer " + (tok || KEY) };
    if (json) h["Content-Type"] = "application/json";
    return h;
  }
  function pack(j) {
    return { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: Date.now() + ((j.expires_in || 3600) * 1000), user_id: j.user && j.user.id, email: j.user && j.user.email };
  }
  function session() { return load(); }
  function ensure() {
    var s = load();
    if (!s) return Promise.resolve(null);
    if (!s.expires_at || Date.now() < s.expires_at - 60000) return Promise.resolve(s);
    return fetch(URL_ + "/auth/v1/token?grant_type=refresh_token", { method: "POST", headers: headers(null, true), body: JSON.stringify({ refresh_token: s.refresh_token }) })
      .then(function (r) { if (!r.ok) { clear(); return null; } return r.json().then(function (j) { var n = pack(j); save(n); return n; }); })
      .catch(function () { return s; });
  }
  window.PROBLEMA_AUTH = { session: session, ensure: ensure, headers: headers, url: URL_, key: KEY, clear: clear };

  var account = document.getElementById("signed-out");
  if (account) {
    var msg = document.getElementById("authmsg");
    var outBox = document.getElementById("signed-out"), inBox = document.getElementById("signed-in");
    function show(kind, html) { msg.className = "formmsg " + kind; msg.innerHTML = html; msg.scrollIntoView({ behavior: "smooth", block: "center" }); }
    function renderSignedIn(s) {
      outBox.style.display = "none"; inBox.style.display = "block";
      document.getElementById("me-email").textContent = s.email || "—";
      document.getElementById("me-id").textContent = s.user_id || "—";
      var box = document.getElementById("my-subs");
      box.innerHTML = '<p class="mono" style="color:var(--ink3)">Loading…</p>';
      fetch(URL_ + "/rest/v1/problema_submissions?select=public_ref,title,status,created_at&order=created_at.desc&limit=50", { headers: headers(s.access_token) })
        .then(function (r) { return r.ok ? r.json() : Promise.reject(new Error("HTTP " + r.status)); })
        .then(function (rows) {
          if (!rows.length) { box.innerHTML = '<p style="color:var(--ink2);font-size:13.5px;margin:0">No submissions yet. <a href="/submit/">Submit your first problem</a>.</p>'; return; }
          box.innerHTML = '<div class="tw"><table><thead><tr><th>Reference</th><th>Title</th><th>Status</th><th>Submitted</th></tr></thead><tbody>' +
            rows.map(function (r) { return "<tr><td><code>" + r.public_ref + "</code></td><td>" + (r.title || "").replace(/[<>&]/g, "") + "</td><td>" + r.status + "</td><td>" + String(r.created_at).slice(0, 10) + "</td></tr>"; }).join("") +
            "</tbody></table></div><p class='mono' style='color:var(--ink3)'>Only your own submissions are returned. Status stays <code>pending_review</code> until a moderator publishes the record.</p>";
        })
        .catch(function (e) { box.innerHTML = '<p class="mono" style="color:#ffb3b3">Could not load submissions: ' + e.message + "</p>"; });
    }
    function renderSignedOut() { outBox.style.display = "block"; inBox.style.display = "none"; }
    document.getElementById("signout").addEventListener("click", function () { clear(); renderSignedOut(); show("ok", "Signed out."); });
    document.getElementById("signin-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var email = document.getElementById("si-email").value.trim(), pw = document.getElementById("si-password").value;
      fetch(URL_ + "/auth/v1/token?grant_type=password", { method: "POST", headers: headers(null, true), body: JSON.stringify({ email: email, password: pw }) })
        .then(function (r) { return r.ok ? r.json() : r.json().then(function (j) { throw new Error(j.error_description || j.msg || "Sign-in failed"); }); })
        .then(function (j) { var s = pack(j); save(s); show("ok", "Signed in as <strong>" + (s.email || email) + "</strong>."); renderSignedIn(s); })
        .catch(function (err) { show("err", "Could not sign in: " + err.message); });
    });
    document.getElementById("signup-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var email = document.getElementById("su-email").value.trim(), pw = document.getElementById("su-password").value;
      if (pw.length < 8) { show("err", "Password must be at least 8 characters."); return; }
      fetch(URL_ + "/auth/v1/signup", { method: "POST", headers: headers(null, true), body: JSON.stringify({ email: email, password: pw }) })
        .then(function (r) { return r.ok ? r.json() : r.json().then(function (j) { throw new Error(j.msg || j.error_description || "Sign-up failed"); }); })
        .then(function (j) {
          if (j.access_token) { var s = pack(j); save(s); show("ok", "Account created. You are signed in as <strong>" + (s.email || email) + "</strong>."); renderSignedIn(s); }
          else { show("ok", "Account created. Check your email to confirm it, then sign in."); }
        })
        .catch(function (err) { show("err", "Could not create the account: " + err.message); });
    });
    ensure().then(function (s) { if (s) renderSignedIn(s); else renderSignedOut(); });
  }

  var gate = document.getElementById("authgate");
  if (gate) {
    ensure().then(function (s) {
      if (s) { gate.style.display = "none"; return; }
      gate.style.display = "block";
      gate.innerHTML = '<strong>Sign in required.</strong> You can fill this form now, but it can only be submitted from an account so you can follow its status. <a href="/account/?next=/submit/">Sign in or create an account</a>.';
    });
  }
})();
