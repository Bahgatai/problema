(function () {
  /* a recovery link can land on any page; move it to the account page, which owns the form */
  if (location.hash && location.hash.indexOf("type=recovery") > -1 && location.pathname !== "/account/") {
    location.replace("/account/" + location.hash);
    return;
  }
})();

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
    var msg = $("#formmsg"), btn = $("#submitbtn"), review = $("#review"), assist = $("#assist");
    var pending = null, submitting = false;
    function show(kind, text) { msg.className = "formmsg " + kind; msg.innerHTML = text; msg.scrollIntoView({ behavior: "smooth", block: "center" }); }
    function clearMsg() { msg.className = "formmsg"; msg.innerHTML = ""; }

    /* --- heuristic assistance: no model is configured, so this is transparent text analysis --- */
    var STOP = ("the a an and or of to in for on with that this from by as at is are be it its into than then which who whom whose what when where why how not no nor but if while about across after before between during over under such can could should would may might must will shall do does did done have has had we you they he she i our your their there here also more most other some any all both each few many much own same so only very just".split(" "));
    var CAT_HINTS = {
      energy: ["energy", "battery", "storage", "grid", "power", "solar", "wind", "electric"],
      water: ["water", "desalination", "brine", "wastewater", "irrigation"],
      environment: ["pollution", "waste", "emissions", "carbon", "chemical", "plastic", "pfas", "recycl"],
      healthcare: ["patient", "clinical", "diagnos", "treatment", "hospital", "disease", "cancer", "drug"],
      agriculture: ["crop", "farm", "soil", "harvest", "livestock", "seed"],
      "software-tech": ["software", "api", "code", "model", "ai", "data", "algorithm", "system"],
      engineering: ["material", "design", "mechanical", "thermal", "structure", "chip", "sensor"],
      manufacturing: ["factory", "production", "assembly", "defect", "inspection", "machine"],
      "business-operations": ["handover", "shift", "supplier", "quote", "invoice", "process", "customer"],
      "marketing-sales": ["marketing", "sales", "channel", "advertis", "customer", "lead"],
      "finance-admin": ["invoice", "payment", "accounting", "reconcil", "tax", "budget"],
      education: ["student", "teach", "learn", "school", "course", "training"],
      transportation: ["transport", "traffic", "vehicle", "logistics", "delivery", "freight"],
      "government-public": ["municipal", "citizen", "public service", "permit", "street", "agency"],
      "everyday-life": ["appointment", "queue", "waiting", "booking", "household"],
      "family-household": ["family", "household", "chores", "home", "children"],
      "personal-productivity": ["reminder", "task", "focus", "commitment", "schedule"],
      "work-careers": ["hiring", "career", "job", "workplace", "manager", "team"],
      "social-challenges": ["community", "inequality", "access", "inclusion", "social"],
      "science-research": ["theory", "proof", "experiment", "physics", "mathemat", "research"]
    };
    function terms(text) {
      return (text.toLowerCase().match(/[a-z\u0600-\u06FF][a-z\u0600-\u06FF\-]{3,}/g) || [])
        .filter(function (w) { return STOP.indexOf(w) === -1; });
    }
    function topTerms(text, n) {
      var f = {}, t = terms(text);
      t.forEach(function (w) { f[w] = (f[w] || 0) + 1; });
      return Object.keys(f).sort(function (a, b) { return f[b] - f[a] || a.localeCompare(b); }).slice(0, n);
    }
    function suggestCategory(text) {
      var low = text.toLowerCase(), best = null, bestScore = 0;
      Object.keys(CAT_HINTS).forEach(function (cat) {
        var score = 0;
        CAT_HINTS[cat].forEach(function (h) { if (low.indexOf(h) > -1) score += 1; });
        if (score > bestScore) { bestScore = score; best = cat; }
      });
      return bestScore >= 2 ? best : null;
    }
    function relatedProblems(text, n) {
      var mine = terms(text), idx = window.PROBLEMA_INDEX || [], out = [];
      idx.forEach(function (p) {
        var theirs = (p.keywords || []).join(" ").toLowerCase() + " " + p.title.toLowerCase();
        var score = 0;
        mine.forEach(function (w) { if (theirs.indexOf(w) > -1) score += 1; });
        if (score >= 3) out.push({ p: p, score: score });
      });
      return out.sort(function (a, b) { return b.score - a.score; }).slice(0, n).map(function (x) { return x.p; });
    }
    var IMPORTANT = [["industry", "Industry"], ["discipline", "Scientific discipline"], ["skills", "Required skills"], ["desired_solution", "What would count as solved"], ["constraints", "Constraints"], ["known_attempts", "Known attempts"], ["source_url", "Original source URL"]];
    function assistRender() {
      if (!assist) return;
      var text = (form.title.value || "") + " " + (form.statement.value || "") + " " + (form.description.value || "");
      if (text.trim().length < 40) { assist.style.display = "none"; return; }
      var words = (form.statement.value + " " + form.description.value).trim().split(/\s+/).filter(Boolean).length;
      var missing = IMPORTANT.filter(function (f) { return !String(form[f[0]].value || "").trim(); }).map(function (f) { return f[1]; });
      var tags = topTerms(text, 8);
      var cat = suggestCategory(text);
      var rel = relatedProblems(text, 3);
      var html = '<h4 style="font-family:var(--mono);font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;color:var(--ink3);margin:0 0 10px">Record check — rule-based, no model configured</h4>';
      html += '<div class="kv"><span>Description length</span><span>' + words + " words</span></div>";
      if (cat) html += '<div class="kv"><span>Suggested category</span><span>' + esc2(cat) + " (from your wording)</span></div>";
      if (tags.length) html += '<div class="kv"><span>Suggested tags</span><span>' + tags.map(esc2).join(", ") + "</span></div>";
      html += '<div class="kv"><span>Empty fields</span><span>' + (missing.length ? missing.map(esc2).join(", ") : "none — the record is complete") + "</span></div>";
      if (rel.length) html += '<div class="kv" style="display:block"><span>Possibly related records</span><div style="margin-top:6px">' + rel.map(function (p) { return '<a class="chip cat" style="margin:2px 4px 2px 0;display:inline-block" href="/problems/' + p.slug + '/">' + esc2(p.title) + "</a>"; }).join("") + "</div></div>";
      html += '<p class="mono" style="margin:10px 0 0;color:var(--ink3)">These are suggestions from your own text: word frequency for tags, keyword hints for category, shared words for related records. Model-powered drafting is not configured, so nothing here invents content.</p>';
      assist.innerHTML = html; assist.style.display = "block";
      return tags;
    }
    function esc2(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); }
    var at; form.addEventListener("input", function () { clearTimeout(at); at = setTimeout(assistRender, 400); });

    function reviewRender(rec, tags) {
      var rows = [["Title", rec.title], ["Short statement", rec.statement], ["Full description", rec.description], ["Category", rec.category], ["Scope", rec.scope], ["Problem type", rec.problem_type], ["Industry", rec.industry], ["Discipline", rec.discipline], ["Target outcome", rec.desired_solution], ["Constraints", rec.constraints], ["Known attempts", rec.known_attempts], ["Skills", rec.skills], ["Source URL", rec.source_url], ["Organisation", rec.organization], ["Visibility", rec.visibility], ["Licence terms", rec.license_terms], ["Submitter", rec.submitter_name + " <" + rec.submitter_email + ">"], ["Suggested tags", (tags || []).join(", ")]];
      review.innerHTML = '<div class="panel"><h4 style="font-family:var(--mono);font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;color:var(--ink3);margin:0 0 12px">Step 2 of 2 — review the record</h4>' +
        '<div class="tw"><table><tbody>' + rows.map(function (r) { return "<tr><td>" + esc2(r[0]) + "</td><td>" + (String(r[1] || "").trim() ? esc2(r[1]) : '<span style="color:var(--ink3)">empty</span>') + "</td></tr>"; }).join("") + "</tbody></table></div>" +
        '<label class="check" style="margin:14px 0"><input type="checkbox" id="approve"><span>I have read this record and I approve it exactly as shown. It goes to moderation, not to the public site.</span></label>' +
        '<div class="actions"><button class="btn primary" id="confirm-submit" type="button">Confirm and submit</button><button class="btn ghost" id="edit-record" type="button">Back to edit</button></div></div>';
      review.style.display = "block";
      btn.style.display = "none";
      review.scrollIntoView({ behavior: "smooth", block: "start" });
      $("#edit-record").addEventListener("click", function () { review.style.display = "none"; btn.style.display = ""; });
      $("#confirm-submit").addEventListener("click", function () {
        if (!$("#approve").checked) { show("err", "Tick the approval box first: the record is published only in the form you just reviewed."); return; }
        if (submitting) return;
        submitting = true;
        submitRecord(rec, tags);
      });
    }

    function submitRecord(rec, tags) {
      var S = (window.PROBLEMA_AUTH && window.PROBLEMA_AUTH.session()) || null;
      if (!S) { show("err", 'You need to be signed in to submit. <a href="/account/?next=/submit/">Sign in or create an account</a>.'); submitting = false; return; }
      var ref = "SUB-" + new Date().toISOString().slice(2, 10).replace(/-/g, "") + "-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      var payload = {
        public_ref: ref, title: rec.title, short: rec.short || rec.statement.slice(0, 180), statement: rec.statement,
        description: rec.description, category: rec.category, industry: rec.industry || null, discipline: rec.discipline || null,
        problem_type: rec.problem_type || null, organization: rec.organization || null, submitter_name: rec.submitter_name,
        submitter_email: rec.submitter_email, source_url: rec.source_url || null, supporting_links: rec.supporting_links || null,
        skills: rec.skills || null, constraints: rec.constraints || null, known_attempts: rec.known_attempts || null,
        desired_solution: rec.desired_solution || null, visibility: rec.visibility || "public", license_terms: rec.license_terms || null,
        suitable_for_agents: rec.suitable_for_agents === "yes", status: "pending_review", source: "native",
        scope: rec.scope || null, subcategory: rec.subcategory || null, tags: tags || [],
        submitter_approved: true, user_id: S.user_id
      };
      var b = $("#confirm-submit"); if (b) { b.disabled = true; b.textContent = "Submitting…"; }
      fetch(CFG.supabaseUrl.replace(/\/$/, "") + "/rest/v1/problema_submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: CFG.supabaseAnonKey, Authorization: "Bearer " + S.access_token, Prefer: "return=minimal" },
        body: JSON.stringify(payload)
      }).then(function (r) { if (!r.ok) return r.text().then(function (t) { throw new Error(t.slice(0, 300)); }); return true; })
        .then(function () {
          form.reset(); review.style.display = "none"; btn.style.display = ""; assist.style.display = "none"; submitting = false;
          show("ok", "<strong>Stored.</strong> Your submission was saved with reference <code>" + esc2(ref) + "</code> and is waiting for moderation. It is not public yet.");
        })
        .catch(function (err) {
          submitting = false;
          var b2 = $("#confirm-submit"); if (b2) { b2.disabled = false; b2.textContent = "Confirm and submit"; }
          show("err", "<strong>Not stored.</strong> " + esc2(String(err.message || err)));
        });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      clearMsg();
      var fd = new FormData(form), rec = {};
      fd.forEach(function (v, k) { rec[k] = typeof v === "string" ? v.trim() : v; });
      var required = ["title", "statement", "description", "category", "submitter_name", "submitter_email", "terms"];
      var missing = required.filter(function (k) { return !rec[k]; });
      if (missing.length) { show("err", "Please complete the required fields: " + missing.map(function (m) { return m.replace(/_/g, " "); }).join(", ") + "."); return; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(rec.submitter_email)) { show("err", "That email address does not look valid."); return; }
      if (!CFG.supabaseUrl || !CFG.supabaseAnonKey) { show("err", "The submission endpoint is not configured in this build."); return; }
      var tags = assistRender() || [];
      pending = rec;
      reviewRender(rec, tags);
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
    /* ---- password reset: request a link ---- */
    var forgotBtn = document.getElementById("forgot-btn"), forgotForm = document.getElementById("forgot-form");
    if (forgotBtn && forgotForm) {
      forgotBtn.addEventListener("click", function () {
        forgotForm.style.display = forgotForm.style.display === "none" ? "block" : "none";
        if (forgotForm.style.display === "block") { document.getElementById("fp-email").focus(); }
      });
      forgotForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var em = document.getElementById("fp-email").value.trim();
        fetch(URL_ + "/auth/v1/recover", { method: "POST", headers: headers(null, true), body: JSON.stringify({ email: em, redirect_to: location.origin + "/account/" }) })
          .then(function () { show("ok", "If <strong>" + em.replace(/[<>&]/g, "") + "</strong> has an account here, a reset link is on its way. It is valid for one hour. Check the spam folder if it does not arrive."); forgotForm.reset(); forgotForm.style.display = "none"; })
          .catch(function (err) { show("err", "Could not send the reset email: " + err.message); });
      });
    }

    /* ---- password reset: the link lands here with a recovery token in the hash ---- */
    var resetPanel = document.getElementById("reset-panel");
    function showReset(tok, refresh) {
      if (!resetPanel) return;
      outBox.style.display = "none"; inBox.style.display = "none"; resetPanel.style.display = "block";
      save({ access_token: tok, refresh_token: refresh || null, expires_at: Date.now() + 3500000, user_id: null, email: null });
      var rf = document.getElementById("reset-form");
      rf.addEventListener("submit", function (e) {
        e.preventDefault();
        var a = document.getElementById("rp-pw").value, b = document.getElementById("rp-pw2").value;
        if (a.length < 8) { show("err", "The new password must be at least 8 characters."); return; }
        if (a !== b) { show("err", "The two passwords do not match."); return; }
        fetch(URL_ + "/auth/v1/user", { method: "PUT", headers: headers(tok, true), body: JSON.stringify({ password: a }) })
          .then(function (r) { return r.ok ? r.json() : r.json().then(function (j) { throw new Error(j.msg || j.error_description || "Could not save the password"); }); })
          .then(function () { history.replaceState(null, "", location.pathname); resetPanel.style.display = "none"; show("ok", "Password saved. Sign in with the new password."); clear(); renderSignedOut(); })
          .catch(function (err) { show("err", "Could not save the new password: " + err.message); });
      });
    }
    var h = window.location.hash || "";
    if (h.indexOf("type=recovery") > -1) {
      var q = {};
      h.replace(/^#/, "").split("&").forEach(function (kv) { var i = kv.indexOf("="); if (i > 0) q[decodeURIComponent(kv.slice(0, i))] = decodeURIComponent(kv.slice(i + 1)); });
      if (q.access_token) { showReset(q.access_token, q.refresh_token); }
    } else {
      ensure().then(function (s) { if (s) renderSignedIn(s); else renderSignedOut(); });
    }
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

  /* ---------- moderation queue ---------- */
  var adminApp = document.getElementById("admin-app");
  if (adminApp) {
    var AMSG = document.getElementById("adminmsg");
    function amsg(kind, html) { AMSG.className = "formmsg " + kind; AMSG.innerHTML = html; }
    var A = window.PROBLEMA_AUTH;
    A.ensure().then(function (s) {
      if (!s) { adminApp.innerHTML = '<p>Sign in with a moderator account. <a href="/account/?next=/admin/">Go to sign in</a>.</p>'; return; }
      fetch(A.url + "/rest/v1/problema_admins?select=user_id", { headers: A.headers(s.access_token) })
        .then(function (r) { return r.ok ? r.json() : []; })
        .then(function (rows) {
          if (!rows.length) { adminApp.innerHTML = '<p>Signed in as <strong>' + (s.email || "") + '</strong>, but this account is not a moderator. Ask for the role to be added in <code>problema_admins</code>.</p>'; return; }
          loadQueue(s);
        });
    });
    function loadQueue(s) {
      adminApp.innerHTML = '<p class="mono" style="color:var(--ink3)">Loading queue…</p>';
      fetch(A.url + "/rest/v1/problema_submissions?select=public_ref,title,statement,description,category,scope,problem_type,industry,discipline,skills,constraints,known_attempts,desired_solution,submitter_name,submitter_email,source_url,visibility,license_terms,tags,created_at&status=eq.pending_review&order=created_at.asc&limit=50", { headers: A.headers(s.access_token) })
        .then(function (r) { return r.ok ? r.json() : Promise.reject(new Error("HTTP " + r.status)); })
        .then(function (rows) {
          if (!rows.length) { adminApp.innerHTML = '<p>Queue is empty. Nothing is waiting for review.</p>'; return; }
          adminApp.innerHTML = '<p class="mono" style="color:var(--ink3)">' + rows.length + " submission(s) waiting.</p>" + rows.map(function (r, i) {
            return '<div class="panel" style="margin-bottom:14px" data-i="' + i + '">' +
              "<h3 style=\"font-size:16px;margin-bottom:6px\">" + escA(r.title) + "</h3>" +
              '<div class="mono" style="color:var(--ink3);margin-bottom:10px">' + escA(r.public_ref) + " · " + escA(r.category || "no category") + " · " + escA(r.scope || "no scope") + " · " + escA(r.submitter_email) + " · " + String(r.created_at).slice(0, 16).replace("T", " ") + "</div>" +
              '<p style="font-size:13.5px">' + escA(r.statement) + "</p>" +
              '<details style="margin:10px 0"><summary class="mono" style="cursor:pointer;color:var(--ink3)">Full submission</summary><pre style="white-space:pre-wrap">' + escA(JSON.stringify(r, null, 1)) + "</pre></details>" +
              '<div class="actions"><button class="btn primary" data-publish="' + i + '">Publish as a public record</button><button class="btn ghost" data-reject="' + i + '">Reject</button></div>' +
              "</div>";
          }).join("");
          Array.prototype.forEach.call(adminApp.querySelectorAll("[data-publish]"), function (b) {
            b.addEventListener("click", function () { publish(s, rows[+b.dataset.publish], b); });
          });
          Array.prototype.forEach.call(adminApp.querySelectorAll("[data-reject]"), function (b) {
            b.addEventListener("click", function () { reject(s, rows[+b.dataset.reject], b); });
          });
        })
        .catch(function (e) { adminApp.innerHTML = '<p class="mono" style="color:#ffb3b3">Could not load the queue: ' + escA(e.message) + "</p>"; });
    }
    function escA(x) { return String(x == null ? "" : x).replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); }
    function slugify(t) { return String(t).toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-").slice(0, 70); }
    function publish(s, r, btnEl) {
      btnEl.disabled = true; btnEl.textContent = "Publishing…";
      var today = new Date().toISOString().slice(0, 10);
      fetch(A.url + "/rest/v1/problema_problems?select=id&order=id.desc&limit=1", { headers: A.headers(s.access_token) })
        .then(function (x) { return x.json(); })
        .then(function (last) {
          var n = last && last[0] && /^P-(\d+)$/.test(last[0].id) ? parseInt(last[0].id.slice(2), 10) + 1 : 1;
          var id = "P-" + String(n).padStart(4, "0");
          var rec = {
            id: id, slug: slugify(r.title) || ("problem-" + Date.now()), title: r.title,
            short: r.statement, statement: [r.statement, r.description].filter(Boolean),
            category: r.category || "other", scope: r.scope || "global", subcategory: null,
            industry: r.industry || null, discipline: r.discipline || null, keywords: r.tags || [],
            type: r.problem_type || "unsolved-problem", status: "open", geo: "Not specified",
            affected: null, impact: null, complexity: "medium", difficulty: "medium",
            root_causes: [], constraints: r.constraints ? [r.constraints] : [],
            previous_attempts: r.known_attempts ? [r.known_attempts] : [], why_unsolved: null,
            research: [], datasets: [], papers: [], patents: [], related_tech: [],
            skills: r.skills ? r.skills.split(",").map(function (x) { return x.trim(); }).filter(Boolean) : [],
            resources: [], expected_outcome: r.desired_solution || null, acceptance_criteria: null,
            reward: null, budget: null, deadline: null, owner: r.submitter_name,
            source_name: "Native submission " + r.public_ref, source_url: r.source_url || null,
            source_type: "native", discovered: today, updated: today, verified: null,
            license: r.license_terms || null, related: [], verification_level: "unverified",
            suitable_for_agents: false, open_for_collab: true, language: "en", example: false,
            visibility: r.visibility === "private" ? "private" : "public", completeness: null
          };
          return fetch(A.url + "/rest/v1/problema_problems", { method: "POST", headers: Object.assign({ Prefer: "return=minimal", "Content-Type": "application/json" }, A.headers(s.access_token)), body: JSON.stringify(rec) })
            .then(function (p) { if (!p.ok) return p.text().then(function (t) { throw new Error(t.slice(0, 200)); }); return id; });
        })
        .then(function (id) {
          return fetch(A.url + "/rest/v1/problema_submissions?public_ref=eq." + encodeURIComponent(r.public_ref), { method: "PATCH", headers: Object.assign({ Prefer: "return=minimal", "Content-Type": "application/json" }, A.headers(s.access_token)), body: JSON.stringify({ status: "published", review_note: "Published as " + id }) })
            .then(function (p) { if (!p.ok) return p.text().then(function (t) { throw new Error(t.slice(0, 200)); }); return id; });
        })
        .then(function (id) { amsg("ok", "Published as <strong>" + id + "</strong>. The record is in the API immediately; the public pages are rebuilt from the database every 15 minutes, so it appears on the site within that window."); loadQueue(s); })
        .catch(function (e) { amsg("err", "Publish failed: " + escA(e.message)); btnEl.disabled = false; btnEl.textContent = "Publish as a public record"; });
    }
    function reject(s, r, btnEl) {
      btnEl.disabled = true; btnEl.textContent = "Rejecting…";
      fetch(A.url + "/rest/v1/problema_submissions?public_ref=eq." + encodeURIComponent(r.public_ref), { method: "PATCH", headers: Object.assign({ Prefer: "return=minimal", "Content-Type": "application/json" }, A.headers(s.access_token)), body: JSON.stringify({ status: "rejected", review_note: "Rejected in moderation" }) })
        .then(function (p) { if (!p.ok) return p.text().then(function (t) { throw new Error(t.slice(0, 200)); }); amsg("ok", "Rejected " + escA(r.public_ref) + "."); loadQueue(s); })
        .catch(function (e) { amsg("err", "Reject failed: " + escA(e.message)); btnEl.disabled = false; btnEl.textContent = "Reject"; });
    }
  }

