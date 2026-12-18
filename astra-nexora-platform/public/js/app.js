/* Astra Nexora: shared behaviour for every page.
   Nav, reveal, FAQ, filters + search, modals, honest forms. No libraries. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var EMAIL = "astranexora.connect@gmail.com", WA = "918838417707";

  var yr = $("#year"); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- nav ---------- */
  var tg = $(".nx-toggle"), nav = $("#nx-nav"), hdr = $(".nx-header");
  function setNav(open) {
    if (!tg || !nav) return;
    nav.classList.toggle("is-open", open);
    tg.setAttribute("aria-expanded", String(open));
    tg.setAttribute("aria-label", open ? "Close menu" : "Open menu"); tg.textContent = open ? "Close" : "Menu";
    document.documentElement.classList.toggle("nx-lock", open);
  }
  if (tg && nav) {
    tg.addEventListener("click", function () { setNav(!nav.classList.contains("is-open")); });
    $$("a", nav).forEach(function (a) { a.addEventListener("click", function () { setNav(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("is-open")) { setNav(false); tg.focus(); } });
    document.addEventListener("click", function (e) { if (nav.classList.contains("is-open") && !nav.contains(e.target) && !tg.contains(e.target)) setNav(false); });
    window.addEventListener("resize", function () { if (window.innerWidth > 980) setNav(false); });
  }

  /* ---------- progress bar + header shadow ---------- */
  var bar = $(".nx-progress");
  function onScroll() {
    var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
    if (bar) bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, h.scrollTop / max) : 0) + ")";
    if (hdr) hdr.classList.toggle("is-scrolled", h.scrollTop > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* ---------- reveal ---------- */
  var rv = $$(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("visible", "in"); io.unobserve(x.target); } });
    }, { threshold: 0.1, rootMargin: "0px 0px -4% 0px" });
    rv.forEach(function (el, i) { el.style.transitionDelay = Math.min(i % 4, 3) * 60 + "ms"; io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add("visible", "in"); }); }

  /* ---------- pointer glow on cards ---------- */
  if (window.matchMedia("(pointer: fine)").matches && !reduce) {
    $$(".service-card,.product-card,.market-card,.browse-card,.resource-card,.article-card,.value-card,.pillar").forEach(function (c) {
      c.addEventListener("pointermove", function (e) {
        var r = c.getBoundingClientRect();
        c.style.setProperty("--gx", (e.clientX - r.left) + "px");
        c.style.setProperty("--gy", (e.clientY - r.top) + "px");
      });
    });
  }

  /* ---------- FAQ ---------- */
  $$(".faq-item").forEach(function (item, i) {
    var q = $(".faq-question", item), a = $(".faq-answer", item);
    if (!q || !a) return;
    var id = "faq-a-" + i;
    a.id = id; q.setAttribute("aria-controls", id); q.setAttribute("aria-expanded", "false");
    q.addEventListener("click", function () {
      var open = item.classList.toggle("open");
      q.setAttribute("aria-expanded", String(open));
    });
  });

  /* ---------- filters + search (Marketplace, Digital Store, Insights) ---------- */
  var fbtns = $$("[data-filter]");
  var cards = $$("[data-category][data-name]").filter(function (e) { return e.tagName !== "BUTTON"; });
  if (fbtns.length && cards.length) {
    var search = $("#productSearch") || $("#resourceSearch") || $("#articleSearch");
    var empty = $("#emptyState"), count = $("#resultCount"), cat = "all";
    var apply = function () {
      var q = search ? search.value.trim().toLowerCase() : "", n = 0;
      cards.forEach(function (c) {
        var okC = cat === "all" || c.dataset.category === cat;
        var okS = !q || (c.dataset.name || "").toLowerCase().indexOf(q) > -1 || c.textContent.toLowerCase().indexOf(q) > -1;
        var show = okC && okS;
        c.hidden = !show;
        if (show) n++;
      });
      if (empty) empty.style.display = n === 0 ? "block" : "none";
      if (count) count.textContent = "Showing " + n + " " + (n === 1 ? "item" : "items");
    };
    fbtns.forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.classList.contains("active")));
      b.addEventListener("click", function () {
        fbtns.forEach(function (x) { x.classList.remove("active"); x.setAttribute("aria-pressed", "false"); });
        b.classList.add("active"); b.setAttribute("aria-pressed", "true");
        cat = b.dataset.filter; apply();
      });
    });
    if (search) search.addEventListener("input", apply);
    apply();
  }

  /* ---------- modals ---------- */
  var openModal = null, lastFocus = null;
  function showModal(m) {
    lastFocus = document.activeElement; openModal = m;
    m.classList.add("show"); document.body.style.overflow = "hidden";
    var c = $(".modal-close", m); if (c) c.focus();
  }
  function hideModal() {
    if (!openModal) return;
    openModal.classList.remove("show"); document.body.style.overflow = "";
    openModal = null; if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $$(".modal").forEach(function (m) {
    m.addEventListener("click", function (e) { if (e.target === m) hideModal(); });
    $$(".modal-close, #modalCloseButton", m).forEach(function (b) { b.addEventListener("click", hideModal); });
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") hideModal(); });
  function set(id, v) { var e = document.getElementById(id); if (e) e.textContent = v || ""; }
  $$(".preview-btn").forEach(function (b) {          // Digital Store
    b.addEventListener("click", function () {
      set("modalTitle", b.dataset.title); set("modalDescription", b.dataset.description);
      var im = $("#modalImage"); if (im) { im.src = b.dataset.image; im.alt = b.dataset.title; }
      showModal($("#previewModal"));
    });
  });
  $$(".article-open").forEach(function (b) {          // Insights
    b.addEventListener("click", function () {
      set("modalTitle", b.dataset.title); set("modalCategory", b.dataset.category); set("modalContent", b.dataset.content);
      var im = $("#modalImage"); if (im) { im.src = b.dataset.image; im.alt = b.dataset.title; }
      showModal($("#articleModal"));
    });
  });
  $$("[data-product]").forEach(function (b) {         // Products
    b.addEventListener("click", function () {
      var it = (window.PRODUCT_INFO || {})[b.dataset.product]; if (!it) return;
      set("modalTitle", it.title); set("modalStatus", it.status); set("modalDescription", it.description); set("modalFeatures", it.features);
      var v = $("#modalVisit"); if (v) { if (it.url) { v.href = it.url; v.hidden = false; } else v.hidden = true; }
      showModal($("#productModal"));
    });
  });

  /* ---------- 404 back ---------- */
  var gb = $("#goBack");
  if (gb) gb.addEventListener("click", function () { if (document.referrer && history.length > 1) history.back(); else location.href = "/"; });

  /* ---------- forms: honest by design ----------
     No backend yet, so nothing is "submitted". The message is prepared and the
     visitor sends it by WhatsApp or email. If a form endpoint is added in
     <meta name="form-endpoint">, the form POSTs JSON there instead. */
  var endpoint = ($('meta[name="form-endpoint"]') || {}).content || "";
  function fieldLabel(f) {
    var l = f.id && $('label[for="' + f.id + '"]');
    var t = l ? l.textContent : (f.placeholder || f.name || f.id);
    return t.replace(/\*/g, "").replace(/\(Optional\)/i, "").replace(/\s+/g, " ").trim();
  }
  function compose(form, title) {
    var lines = [title];
    $$("input,select,textarea", form).forEach(function (f) {
      if (f.type === "checkbox" || f.type === "file" || f.type === "submit" || !f.value) return;
      lines.push(fieldLabel(f) + ": " + f.value);
    });
    return lines.join("\n");
  }
  function statusBox(form, id) {
    var s = document.getElementById(id);
    if (!s) { s = document.createElement("div"); s.className = "form-status"; s.setAttribute("role", "status"); form.parentNode.appendChild(s); }
    s.style.display = "block"; s.className = (s.className.replace(/\b(success|error)\b/g, "") + "").trim(); s.textContent = "";
    return s;
  }
  function handoff(s, msg, subject) {
    var p = document.createElement("p");
    p.textContent = "Online delivery is not switched on yet, so nothing has been sent. Your message is ready. Send it in one tap:";
    var row = document.createElement("div"); row.className = "handoff";
    var a = document.createElement("a"); a.className = "btn"; a.target = "_blank"; a.rel = "noopener";
    a.href = "https://wa.me/" + WA + "?text=" + encodeURIComponent(msg); a.textContent = "Send on WhatsApp";
    var b = document.createElement("a"); b.className = "btn btn-light";
    b.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(msg); b.textContent = "Send by email";
    row.appendChild(a); row.appendChild(b); s.appendChild(p); s.appendChild(row);
  }
  function bindForm(id, statusId, title, subject, btnId) {
    var form = document.getElementById(id); if (!form) return;
    form.noValidate = true;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var s = statusBox(form, statusId), msg = compose(form, title);
      if (endpoint) {
        s.textContent = "Sending…";
        var data = {}; $$("input,select,textarea", form).forEach(function (f) { if (f.name && f.type !== "checkbox") data[f.name] = f.value; });
        data._form = id;
        fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) })
          .then(function (r) { if (!r.ok) throw 0; s.classList.add("success"); s.textContent = "Thank you. Your message has been sent. We will reply soon."; form.reset(); })
          .catch(function () { s.classList.add("error"); s.textContent = "We could not send that just now. Please use WhatsApp or email instead."; handoff(s, msg, subject); });
        return;
      }
      s.classList.add("success"); handoff(s, msg, subject);
      s.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
    });
  }
  bindForm("contactForm", "formStatus", "New enquiry from the Astra Nexora website", "Astra Nexora enquiry");
  bindForm("developerForm", "formStatus", "Developer registration (Astra Nexora website)", "Developer registration");
  bindForm("productForm", "formStatus", "Marketplace product submission (Astra Nexora website)", "Marketplace product submission");
  bindForm("newsletterForm", "newsletterStatus", "Please add me to the Astra Nexora insights list", "Subscribe to Astra Nexora insights");

  /* contact: ?topic= prefill */
  var topic = new URLSearchParams(location.search).get("topic"), sv = $("#service");
  if (topic && sv) { var t = topic.toLowerCase(); $$("option", sv).some(function (o) { if (o.textContent.toLowerCase().indexOf(t) > -1) { sv.value = o.value || o.textContent; return true; } }); }
})();

/* Cookie notice: we only use what the site needs to work; this just tells people and remembers the choice. */
(function () {
  try { if (localStorage.getItem("an_cookie_ok")) return; } catch (e) { return; }
  function show() {
    var b = document.createElement("div");
    b.setAttribute("role", "region"); b.setAttribute("aria-label", "Cookie notice");
    b.style.cssText = "position:fixed;left:16px;right:16px;bottom:16px;max-width:560px;margin:0 auto;z-index:9999;background:#0b1b3a;color:#fff;padding:14px 16px;border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.3);font:14px/1.5 system-ui,sans-serif;display:flex;gap:12px;align-items:center;flex-wrap:wrap";
    b.innerHTML = '<span style="flex:1 1 240px">We use only the cookies needed to keep you signed in and the site working. <a href="/cookie-policy" style="color:#9cc2ff">Read more</a></span><button type="button" style="background:#075BFF;color:#fff;border:0;border-radius:999px;padding:9px 18px;font:600 14px system-ui;cursor:pointer">Got it</button>';
    b.querySelector("button").addEventListener("click", function () { try { localStorage.setItem("an_cookie_ok", "1"); } catch (e) {} b.remove(); });
    document.body.appendChild(b);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", show); else show();
})();

/* show / hide password */
document.addEventListener("click", function (e) {
  var b = e.target.closest && e.target.closest(".pw-toggle"); if (!b) return;
  var i = b.parentNode.querySelector("input"); var show = i.type === "password";
  i.type = show ? "text" : "password"; b.textContent = show ? "Hide" : "Show"; b.setAttribute("aria-label", show ? "Hide password" : "Show password");
});

/* Optional analytics, consent first */
(function(){var s=document.createElement("script");s.src="/js/analytics.js";s.defer=true;document.head.appendChild(s);})();

/* Assistant chat */
(function(){var s=document.createElement("script");s.src="/js/chat.js";s.defer=true;document.head.appendChild(s);})();
