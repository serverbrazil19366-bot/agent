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
