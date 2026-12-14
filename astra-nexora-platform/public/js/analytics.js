/* Loads Google Analytics only when GA_MEASUREMENT_ID is set on the server AND the visitor said yes. */
(function () {
  fetch("/api/site-config").then(function (r) { return r.json(); }).then(function (c) {
    if (!c.gaId) return;
    var v; try { v = localStorage.getItem("an_ga"); } catch (e) { return; }
    function load() {
      var s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(c.gaId); document.head.appendChild(s);
      window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag("js", new Date()); window.gtag("config", c.gaId, { anonymize_ip: true });
    }
    if (v === "1") return load();
    if (v === "0") return;
    var b = document.createElement("div");
    b.style.cssText = "position:fixed;left:16px;bottom:84px;max-width:420px;z-index:9998;background:#fff;color:#0b1b3a;padding:14px 16px;border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.25);font:14px/1.5 system-ui,sans-serif";
    b.innerHTML = '<div>Allow anonymous visit statistics so we can improve the site?</div><div style="margin-top:10px;display:flex;gap:8px"><button data-y style="background:#075BFF;color:#fff;border:0;border-radius:999px;padding:8px 16px;font:600 13px system-ui;cursor:pointer">Allow</button><button data-n style="background:#eef2fb;color:#0b1b3a;border:0;border-radius:999px;padding:8px 16px;font:600 13px system-ui;cursor:pointer">No thanks</button></div>';
    b.querySelector("[data-y]").onclick = function () { try { localStorage.setItem("an_ga", "1"); } catch (e) {} b.remove(); load(); };
    b.querySelector("[data-n]").onclick = function () { try { localStorage.setItem("an_ga", "0"); } catch (e) {} b.remove(); };
    document.body.appendChild(b);
  }).catch(function () {});
})();
