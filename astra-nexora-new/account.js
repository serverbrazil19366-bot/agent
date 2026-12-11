/* Account-aware nav link and community listings for the static pages. */
(function () {
  var st = document.createElement("style");
  st.textContent = ".anx-signin{font-weight:700;font-size:14px;color:var(--text,#101d35);padding:8px 12px;border-radius:30px;transition:.2s}.anx-signin:hover{color:#075bff;background:#eef4ff}"
    + ".cl-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}.cl-card{display:block;background:#fff;border:1px solid #e6ecf4;border-radius:18px;overflow:hidden;transition:.3s;color:inherit}.cl-card:hover{transform:translateY(-6px);box-shadow:0 22px 50px #0a2a6018;border-color:#b8d0ff}"
    + ".cl-card img{width:100%;height:170px;object-fit:cover;display:block}.cl-card div{padding:18px 20px 22px}.cl-card small{font-size:11px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;color:#075bff}.cl-card h3{font-size:17px;margin:8px 0 8px}.cl-card p{font-size:14px;line-height:1.65;color:#526078;margin:0 0 10px}.cl-card span{font-size:12px;color:#526078;font-weight:600}"
    + ".cl-empty{padding:34px;border:1px dashed #9db9ee;border-radius:20px;background:#f3f8ff;text-align:center}.cl-empty h3{margin:0 0 8px;font-size:20px}.cl-empty p{max-width:560px;margin:0 auto 18px;color:#526078;line-height:1.7}.cl-empty .row{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}"
    + "@media(max-width:900px){.cl-grid{grid-template-columns:1fr 1fr}}@media(max-width:600px){.cl-grid{grid-template-columns:1fr}}";
  document.head.appendChild(st);
  fetch("/api/me", { credentials: "same-origin" }).then(function (r) { return r.json(); }).then(function (j) {
    if (!j.user) return;
    document.querySelectorAll("[data-account]").forEach(function (a) { a.textContent = "Hi, " + j.user.name; a.href = j.user.href; });
  }).catch(function () {});
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  document.querySelectorAll("[data-community]").forEach(function (box) {
    var sec = box.getAttribute("data-community");
    fetch("/api/listings?section=" + sec).then(function (r) { return r.json(); }).then(function (j) {
      if (j.items && j.items.length) {
        box.innerHTML = '<div class="cl-grid">' + j.items.map(function (p) {
          return '<a class="cl-card" href="/p/' + esc(p.slug) + '">' + (p.image ? '<img src="' + esc(p.image) + '" alt="" loading="lazy" width="400" height="170">' : "") +
            "<div><small>" + esc(p.category || "Listing") + "</small><h3>" + esc(p.title) + "</h3><p>" + esc(p.summary) + "</p><span>by " + esc(p.store) + " · " + (p.free ? "Free" : "Paid") + "</span></div></a>";
        }).join("") + "</div>";
      }
    }).catch(function () {});
  });
})();

/* Global search (press / or click the magnifier) and notification bell. */
(function () {
  var st = document.createElement("style");
  st.textContent = ".anx-sbtn,.anx-bell{background:none;border:0;cursor:pointer;font-size:17px;padding:8px 10px;border-radius:30px;color:#101d35;position:relative}.anx-sbtn:hover,.anx-bell:hover{background:#eef4ff}"
    + ".anx-bell i{position:absolute;top:2px;right:2px;min-width:16px;height:16px;border-radius:9px;background:#e5484d;color:#fff;font:700 10px/16px sans-serif;text-align:center;font-style:normal}"
    + ".sx{position:fixed;inset:0;background:#0a1a3acc;z-index:9999;display:none;align-items:flex-start;justify-content:center;padding:10vh 16px}.sx.on{display:flex}"
    + ".sx-box{background:#fff;border-radius:18px;width:min(640px,100%);box-shadow:0 30px 80px #0006;overflow:hidden}.sx-box input{width:100%;border:0;border-bottom:1px solid #e6ecf4;padding:20px 22px;font-size:18px;outline:0;box-sizing:border-box}"
    + ".sx-list{max-height:55vh;overflow:auto}.sx-list a{display:block;padding:12px 22px;border-bottom:1px solid #f0f3f8;color:#101d35;text-decoration:none}.sx-list a:hover,.sx-list a.on{background:#eef4ff}.sx-list b{display:block;font-size:15px}.sx-list span{font-size:12.5px;color:#526078}.sx-empty{padding:22px;color:#526078}"
    + ".nb{position:absolute;right:0;top:100%;width:320px;background:#fff;border:1px solid #e6ecf4;border-radius:14px;box-shadow:0 20px 50px #0a2a6026;display:none;text-align:left;z-index:9998}.nb.on{display:block}.nb a,.nb p{display:block;margin:0;padding:12px 16px;border-bottom:1px solid #f0f3f8;color:#101d35;font-size:13px;text-decoration:none}.nb a.u{background:#f3f8ff}.nb b{display:block}";
  document.head.appendChild(st);
  var anchor = document.querySelector("[data-account]"); if (!anchor) return;
  var sb = document.createElement("button"); sb.className = "anx-sbtn"; sb.type = "button"; sb.setAttribute("aria-label", "Search the site"); sb.textContent = "⌕"; sb.style.fontSize = "20px";
  anchor.parentNode.insertBefore(sb, anchor);
  var ov = document.createElement("div"); ov.className = "sx"; ov.innerHTML = '<div class="sx-box"><input type="search" placeholder="Search tools, guides, services, downloads..." aria-label="Search"><div class="sx-list"></div></div>';
  document.body.appendChild(ov);
  var inp = ov.querySelector("input"), list = ov.querySelector(".sx-list"), idx = null;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function render() {
    var q = inp.value.trim().toLowerCase(); if (!idx) { list.innerHTML = '<div class="sx-empty">Loading...</div>'; return; }
    var words = q.split(/\s+/).filter(Boolean), res = [];
    if (!words.length) { res = idx.filter(function (r) { return /^\/(marketplace|digital-store|insights|solutions|products|contact|how-we-work)$/.test(r[1]); }); }
    else idx.forEach(function (r) { var t = r[0].toLowerCase(), d = r[2].toLowerCase(), sc = 0; for (var i = 0; i < words.length; i++) { var w = words[i]; if (t.indexOf(w) > -1) sc += t.indexOf(w) === 0 ? 5 : 3; else if (d.indexOf(w) > -1) sc += 1; else { sc = 0; break; } } if (sc) res.push([sc, r]); }), res = res.sort(function (a, b) { return b[0] - a[0]; }).map(function (x) { return x[1]; });
    list.innerHTML = res.length ? res.slice(0, 12).map(function (r) { return '<a href="' + esc(r[1]) + '"><b>' + esc(r[0]) + "</b><span>" + esc(r[2] || r[1]) + "</span></a>"; }).join("") : '<div class="sx-empty">Nothing found. Try another word, or <a style="display:inline;padding:0;border:0;color:#075bff" href="/contact">ask us</a>.</div>';
  }
  function open() { ov.classList.add("on"); inp.focus(); if (!idx) fetch("/site/assets/search.json").then(function (r) { return r.json(); }).then(function (j) { idx = j; render(); }); render(); }
  function close() { ov.classList.remove("on"); }
  sb.addEventListener("click", open); inp.addEventListener("input", render);
  ov.addEventListener("click", function (e) { if (e.target === ov) close(); });
  inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { var a = list.querySelector("a"); if (a) location.href = a.href; } });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") close();
    if (e.key === "/" && !/input|textarea|select/i.test((e.target.tagName || ""))) { e.preventDefault(); open(); }
  });
  fetch("/api/notifications", { credentials: "same-origin" }).then(function (r) { return r.json(); }).then(function (j) {
    if (!j.items) return;
    var w = document.createElement("span"); w.style.cssText = "position:relative;display:inline-block";
    var b = document.createElement("button"); b.className = "anx-bell"; b.type = "button"; b.setAttribute("aria-label", "Notifications"); b.innerHTML = "🔔" + (j.unread ? "<i>" + j.unread + "</i>" : "");
    var box = document.createElement("div"); box.className = "nb";
    box.innerHTML = j.items.length ? j.items.map(function (n) { return '<a class="' + (n.read ? "" : "u") + '" href="' + esc(n.href || "/dashboard") + '"><b>' + esc(n.title) + "</b>" + esc(n.body) + "</a>"; }).join("") : "<p>Nothing new.</p>";
    w.appendChild(b); w.appendChild(box); anchor.parentNode.insertBefore(w, anchor);
    b.addEventListener("click", function () { box.classList.toggle("on"); if (j.unread) { j.unread = 0; var i = b.querySelector("i"); if (i) i.remove(); fetch("/api/notifications", { method: "POST", credentials: "same-origin" }); } });
    document.addEventListener("click", function (e) { if (!w.contains(e.target)) box.classList.remove("on"); });
  }).catch(function () {});
})();
