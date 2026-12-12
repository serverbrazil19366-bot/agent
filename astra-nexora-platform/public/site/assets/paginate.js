/* Page numbers for the Marketplace and Digital Store grids: 10 cards per page, works together with the page's own filter and search. */
(function () {
  var grid = document.getElementById("browseGrid") || document.getElementById("resourceGrid"); if (!grid) return;
  var PER = 10, page = 1, cards = [].slice.call(grid.children).filter(function (c) { return c.tagName === "ARTICLE"; });
  var st = document.createElement("style");
  st.textContent = "[data-pg-hidden]{display:none!important}.pg{display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;margin:34px 0 6px}.pg button{min-width:42px;height:42px;padding:0 14px;border:1px solid #d9e3f3;background:#fff;border-radius:12px;font:700 14px inherit;color:#102a56;cursor:pointer;transition:.2s}.pg button:hover:not([disabled]){border-color:#075bff;color:#075bff}.pg button.on{background:#075bff;border-color:#075bff;color:#fff}.pg button[disabled]{opacity:.4;cursor:default}.pg-info{width:100%;text-align:center;color:#526078;font-size:14px;margin-bottom:2px}";
  document.head.appendChild(st);
  var nav = document.createElement("nav"); nav.className = "pg"; nav.setAttribute("aria-label", "Pages"); grid.parentNode.insertBefore(nav, grid.nextSibling);
  var q = parseInt(new URLSearchParams(location.search).get("page"), 10); if (q > 0) page = q;
  function matching() { return cards.filter(function (c) { return c.style.display !== "none"; }); }
  function render(scroll) {
    var m = matching(), pages = Math.max(1, Math.ceil(m.length / PER)); if (page > pages) page = pages;
    cards.forEach(function (c) { c.removeAttribute("data-pg-hidden"); });
    m.forEach(function (c, i) { if (i < (page - 1) * PER || i >= page * PER) c.setAttribute("data-pg-hidden", ""); });
    if (pages < 2) { nav.innerHTML = ""; } else {
      var h = '<div class="pg-info">Showing ' + ((page - 1) * PER + 1) + " to " + Math.min(page * PER, m.length) + " of " + m.length + "</div>" + '<button type="button" data-p="' + (page - 1) + '"' + (page === 1 ? " disabled" : "") + ">&larr; Previous</button>";
      for (var i = 1; i <= pages; i++) h += '<button type="button" data-p="' + i + '"' + (i === page ? ' class="on" aria-current="page"' : "") + ">" + i + "</button>";
      nav.innerHTML = h + '<button type="button" data-p="' + (page + 1) + '"' + (page === pages ? " disabled" : "") + ">Next &rarr;</button>";
    }
    var u = new URL(location.href); if (page > 1) u.searchParams.set("page", page); else u.searchParams.delete("page"); history.replaceState(null, "", u);
    if (scroll) { var top = grid.getBoundingClientRect().top + scrollY - 140; window.scrollTo({ top: top, behavior: "smooth" }); }
  }
  nav.addEventListener("click", function (e) { var b = e.target.closest("button[data-p]"); if (!b || b.disabled) return; page = parseInt(b.getAttribute("data-p"), 10); render(true); });
  function reset() { page = 1; setTimeout(function () { render(false); }, 0); }
  [].forEach.call(document.querySelectorAll(".filter-btn"), function (b) { b.addEventListener("click", reset); });
  [].forEach.call(document.querySelectorAll("#productSearch,#resourceSearch"), function (i) { i.addEventListener("input", reset); });
  render(false);
})();
