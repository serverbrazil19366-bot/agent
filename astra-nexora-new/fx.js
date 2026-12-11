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
    var count = new Map();
    els.forEach(function (e) { var p = e.parentNode, n = count.get(p) || 0; count.set(p, n + 1); e.style.setProperty("--fx-d", Math.min(n, 6) * 70 + "ms"); });
    function showAll() { els.forEach(function (e) { e.classList.add("fx-in", "fx-done"); }); }
    window.addEventListener("beforeprint", showAll);
    if (reduce || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("fx-in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.08 });
    els.forEach(function (e) {
      e.classList.add("fx-hide"); io.observe(e);
      e.addEventListener("transitionend", function h(ev) { if (ev.target === e && ev.propertyName === "transform" && e.classList.contains("fx-in")) { e.classList.add("fx-done"); e.removeEventListener("transitionend", h); } });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
