/* Posts the page forms to /api/forms. Runs in the capture phase so it replaces the
   old browser-only handlers that shipped with the design. */
(function () {
  var IDS = ["contactForm", "developerForm", "productForm", "partnerForm", "newsletterForm", "enquiryForm", "advertiseForm"];
  function status(form) {
    var el = form.querySelector("[data-form-status]") || document.getElementById("formStatus");
    if (!el || (el.closest("form") !== form && !form.contains(el) && form.parentNode && !form.parentNode.contains(el))) el = null;
    if (!el) { el = document.createElement("div"); el.setAttribute("data-form-status", ""); el.setAttribute("role", "status"); el.style.marginTop = "12px"; form.appendChild(el); }
    el.style.display = "block";
    return el;
  }
  document.addEventListener("submit", function (e) {
    var form = e.target;
    if (!form || IDS.indexOf(form.id) < 0) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (!form.reportValidity()) return;
    var out = status(form), btn = form.querySelector('[type="submit"], button:not([type])');
    var payload = { _form: form.id };
    new FormData(form).forEach(function (v, k) { if (typeof v === "string") payload[k] = v; });
    if (form.querySelector('input[name="permission"]')) payload.permission = form.querySelector('input[name="permission"]').checked ? "yes" : "";
    var label = btn && btn.textContent;
    if (btn) { btn.disabled = true; btn.textContent = "Sending…"; }
    out.className = out.className.replace(/\b(success|error)\b/g, "").trim(); out.textContent = "";
    fetch("/api/forms", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok && j.ok, j: j, s: r.status }; }); })
      .then(function (r) {
        if (r.ok) { form.reset(); out.className += " success"; out.style.color = "#0a7a4b"; out.textContent = form.id === "newsletterForm" ? "Subscribed. Thank you!" : form.id === "enquiryForm" ? "Thank you. Your enquiry has reached our team. We will reply to your email soon." : "Thank you. We received your message and will reply soon."; }
        else { out.className += " error"; out.style.color = "#b42318"; out.textContent = r.s === 429 ? "Too many attempts. Please try again later." : (r.j && r.j.error) || "Could not send. Please check the fields and try again."; }
      })
      .catch(function () { out.className += " error"; out.style.color = "#b42318"; out.textContent = "Network error. Please try again, or email astranexora.connect@gmail.com."; })
      .then(function () { if (btn) { btn.disabled = false; btn.textContent = label; } });
  }, true);
})();

/* Pre-select the service when arriving from a service page: /contact?service=<slug> */
(function () {
  var f = document.getElementById("contactForm"), map = window.ANX_SERVICES;
  if (!f || !map) return;
  var v = map[new URLSearchParams(location.search).get("service")];
  if (!v) return;
  var sel = f.querySelector("select[name=service]");
  if (sel) for (var i = 0; i < sel.options.length; i++) if (sel.options[i].text === v.option) { sel.selectedIndex = i; break; }
  var msg = f.querySelector("textarea[name=message]");
  if (msg && !msg.value) msg.value = "I would like to talk about: " + v.title + ".\n\n";
})();
