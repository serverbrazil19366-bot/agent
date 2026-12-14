/* Site-wide motion. Adds classes only when JavaScript runs, so content is never hidden without it. */
(function () {
  if (window.__fx) return; window.__fx = 1;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement; root.classList.add("fx-on");
  var SEL = ".category-card,.rel-card,.detail-item,.journey-card,.process-card,.service-card,.service-row,.product-card,.market-card,.article-card,.insight-card,.cap-card,.resource-card,.benefit-card,.support-card,.area-card,.type-card,.path-card,.principle-card,.info-card,.timeline-item,.timeline-card,.why-item,.value-item,.trust-item,.format-item,.popular-item,.browse-card,.faq-item,.support-faq-item,.pair,.recv>div,.glance-grid>div,.check-cols>div,.list-cards>div,.enq-card,.cta-card,.side-box,.example,.take,.note-box,.section-head,.intro>*,.custom-grid>*,.why-grid>*,.terms-block,.policy-block,.final-card,.reveal";
  function init() {
    var bar = document.createElement("div"); bar.className = "fx-progress"; document.body.appendChild(bar);
    var top = document.createElement("button"); top.type = "button"; top.className = "fx-top"; top.setAttribute("aria-label", "Back to top"); top.textContent = "↑";
    top.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); }); document.body.appendChild(top);
    var header = document.querySelector(".anx-header"), parallax = [].slice.call(document.querySelectorAll(".hero-image,.hero-visual img"));
    var ticking = false;
    function frame() {
      ticking = false; var y = window.pageYOffset, max = root.scrollHeight - window.innerHeight;
      bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, y / max) : 0) + ")";
      top.classList.toggle("show", y > 700); if (header) header.classList.toggle("fx-scrolled", y > 10);
      if (!reduce && y < 900) parallax.forEach(function (el) { el.style.translate = "0 " + Math.round(y * 0.06) + "px"; });
    }
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true }); frame();
    var all = [].slice.call(document.querySelectorAll(SEL)).filter(function (e) { return !e.closest(".modal,.anx-header,.hero,header,footer,.footer,.modal-box"); });
    all.forEach(function (e) { e.setAttribute("data-fx", ""); });
    var els = all.filter(function (e) { return !e.querySelector("[data-fx]"); }); /* animate the innermost items so grids stagger */
    var SIDE = ".why-grid>*,.detail-grid>*,.tl-grid>*,.intro>*,.two-col>*,.seller-card>*,.featured-card>*,.form-layout>*,.enq-card>*,.cta-card>*,.about-grid>*,.split>*";
    [].forEach.call(document.querySelectorAll(SIDE), function (e, i) { if (e.hasAttribute("data-fx") && e.parentNode) e.classList.add([].indexOf.call(e.parentNode.children, e) % 2 ? "fx-r" : "fx-l"); });
    els.forEach(function (e) { if (!/fx-[lr]/.test(e.className) && /card|item|recv|pair|sib|rel-card|list-cards|kpis|tile/.test(e.className + " " + (e.parentNode.className || ""))) e.classList.add("fx-z"); });
    var count = new Map();
    els.forEach(function (e) { var p = e.parentNode, n = count.get(p) || 0; count.set(p, n + 1); e.style.setProperty("--fx-d", Math.min(n, 5) * 35 + "ms"); });
    function showAll() { els.forEach(function (e) { e.classList.add("fx-in", "fx-done"); }); }
    window.addEventListener("beforeprint", showAll);
    var imgs = [].slice.call(document.querySelectorAll(".why-img,.intro-image,.featured-image,.article-hero-img,.item-hero-art,.seller-card img,.service-image,.product-visual"));
    imgs.forEach(function (e) { if (!e.closest(".hero-visual")) { e.classList.add("fx-wipe"); } });
    if (!reduce && !/Mobi|Android/i.test(navigator.userAgent)) {
      [].forEach.call(document.querySelectorAll(".market-card,.product-card,.article-card,.rel-card,.category-card,.recv>div"), function (c) {
        c.classList.add("fx-tilt");
        c.addEventListener("mousemove", function (ev) { var r = c.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width - .5, y = (ev.clientY - r.top) / r.height - .5; c.style.setProperty("--ry", (x * 7).toFixed(2) + "deg"); c.style.setProperty("--rx", (-y * 7).toFixed(2) + "deg"); });
        c.addEventListener("mouseleave", function () { c.style.setProperty("--ry", "0deg"); c.style.setProperty("--rx", "0deg"); });
      });
    }
    if (reduce || !("IntersectionObserver" in window)) { imgs.forEach(function (e) { e.classList.add("fx-in"); }); return; }
    var io2 = new IntersectionObserver(function (l) { l.forEach(function (en) { if (en.isIntersecting || en.boundingClientRect.top < 0) { (en.target.__wipe || []).forEach(function (w) { w.classList.add("fx-in"); }); io2.unobserve(en.target); } }); }, { threshold: 0.15 });
    imgs.forEach(function (e) { var t = e.parentElement || e; (t.__wipe = t.__wipe || []).push(e); io2.observe(t); });
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (en) { if (en.isIntersecting || en.boundingClientRect.top < 0) { en.target.classList.add("fx-in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.08 });
    els.forEach(function (e) {
      e.classList.add("fx-hide"); io.observe(e);
      e.addEventListener("transitionend", function h(ev) { if (ev.target === e && ev.propertyName === "transform" && e.classList.contains("fx-in")) { e.classList.add("fx-done"); e.removeEventListener("transitionend", h); } });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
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

/* open the service item named in the URL hash (e.g. /solutions/web-development#landing-pages) */
(function () {
  function openHash() {
    var id = decodeURIComponent((location.hash || "").slice(1)); if (!id) return;
    var d = document.getElementById(id);
    if (d && d.tagName === "DETAILS") { d.open = true; setTimeout(function () { d.scrollIntoView({ block: "center" }); }, 60); }
  }
  window.addEventListener("hashchange", openHash);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", openHash); else openHash();
})();

/* Optional analytics, consent first */
(function(){var s=document.createElement("script");s.src="/js/analytics.js";s.defer=true;document.head.appendChild(s);})();

/* Assistant chat */
(function(){var s=document.createElement("script");s.src="/js/chat.js";s.defer=true;document.head.appendChild(s);})();
