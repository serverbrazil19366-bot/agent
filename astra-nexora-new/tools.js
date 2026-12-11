/* Astra Nexora free tools. Everything runs inside the visitor's browser: nothing typed here is sent to any server. */
(function () {
  var $ = function (r, s) { return r.querySelector(s); }, $$ = function (r, s) { return [].slice.call(r.querySelectorAll(s)); };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function field(id, label, type, val, extra) { return '<div class="tl-f"><label for="' + id + '">' + label + '</label><input id="' + id + '" type="' + (type || "text") + '" value="' + esc(val || "") + '" ' + (extra || "") + '></div>'; }
  function area(id, label, val, rows) { return '<div class="tl-f"><label for="' + id + '">' + label + '</label><textarea id="' + id + '" rows="' + (rows || 4) + '">' + esc(val || "") + '</textarea></div>'; }
  function copyBtn(root, sel, getter) {
    var b = $(root, sel); if (!b) return;
    b.addEventListener("click", function () {
      var t = getter(); var done = function () { var o = b.textContent; b.textContent = "Copied ✓"; setTimeout(function () { b.textContent = o; }, 1500); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, function () { fallback(t); done(); }); else { fallback(t); done(); }
    });
  }
  function fallback(t) { var a = document.createElement("textarea"); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand("copy"); } catch (e) {} a.remove(); }
  function num(v) { var n = parseFloat(v); return isNaN(n) ? 0 : n; }
  function money(n) { return n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function on(root, ev, fn) { $$(root, "input,textarea,select").forEach(function (e) { e.addEventListener(ev, fn); }); fn(); }

  var T = {};

  T["qr-code-generator"] = function (r) {
    r.innerHTML = '<div class="tl-grid"><div>' + area("q1", "Text or web address", "https://astranexora.com", 3) +
      '<div class="tl-row">' + field("q2", "Dot colour", "color", "#0b1f4d") + field("q3", "Background", "color", "#ffffff") + '</div>' +
      '<div class="tl-f"><label for="q4">Size</label><select id="q4"><option value="256">Small (256 px)</option><option value="512" selected>Medium (512 px)</option><option value="1024">Large (1024 px)</option></select></div>' +
      '<div class="tl-actions"><button class="tl-btn" id="qpng">Download PNG</button><button class="tl-btn ghost" id="qsvg">Download SVG</button></div></div>' +
      '<div class="tl-out"><div id="qbox" class="qr-box"></div><p class="tl-hint" id="qmsg"></p></div></div>';
    function make() {
      var txt = $(r, "#q1").value.trim(), box = $(r, "#qbox");
      if (!txt) { box.innerHTML = ""; $(r, "#qmsg").textContent = "Type something to create a code."; return null; }
      var qr = qrcode(0, "M"); qr.addData(txt); qr.make(); $(r, "#qmsg").textContent = "Scan with a phone camera to test it before printing.";
      var n = qr.getModuleCount(), fg = $(r, "#q2").value, bg = $(r, "#q3").value, m = 4, s = "";
      for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (qr.isDark(y, x)) s += '<rect x="' + (x + m) + '" y="' + (y + m) + '" width="1.02" height="1.02"/>';
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (n + 2 * m) + " " + (n + 2 * m) + '" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="' + bg + '"/><g fill="' + fg + '">' + s + "</g></svg>";
      box.innerHTML = svg; return svg;
    }
    on(r, "input", make);
    function dl(name, blob) { var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000); }
    $(r, "#qsvg").addEventListener("click", function () { var s = make(); if (s) dl("qr-code.svg", new Blob([s], { type: "image/svg+xml" })); });
    $(r, "#qpng").addEventListener("click", function () {
      var s = make(); if (!s) return; var size = parseInt($(r, "#q4").value, 10), img = new Image();
      img.onload = function () { var c = document.createElement("canvas"); c.width = c.height = size; var x = c.getContext("2d"); x.imageSmoothingEnabled = false; x.drawImage(img, 0, 0, size, size); c.toBlob(function (b) { dl("qr-code.png", b); }); };
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
    });
  };

  T["utm-link-builder"] = function (r) {
    r.innerHTML = '<div class="tl-grid"><div>' + field("u1", "Website address *", "url", "https://example.com/offer") +
      '<div class="tl-row">' + field("u2", "Source * (where from)", "text", "instagram") + field("u3", "Medium * (type)", "text", "social") + '</div>' +
      field("u4", "Campaign name *", "text", "diwali-offer") + '<div class="tl-row">' + field("u5", "Term (keyword)", "text", "") + field("u6", "Content (which ad)", "text", "") + '</div></div>' +
      '<div class="tl-out"><label>Your tracked link</label><div class="tl-result" id="uout"></div><div class="tl-actions"><button class="tl-btn" id="ucopy">Copy link</button></div>' +
      '<p class="tl-hint">Use lowercase and hyphens, and keep the same names every time so your reports stay tidy.</p></div></div>';
    on(r, "input", function () {
      var u = $(r, "#u1").value.trim(), out = $(r, "#uout"); if (!u) { out.textContent = "Enter your website address."; return; }
      var p = [["utm_source", "u2"], ["utm_medium", "u3"], ["utm_campaign", "u4"], ["utm_term", "u5"], ["utm_content", "u6"]].map(function (k) { var v = $(r, "#" + k[1]).value.trim(); return v ? k[0] + "=" + encodeURIComponent(v) : ""; }).filter(Boolean);
      out.textContent = u + (p.length ? (u.indexOf("?") > -1 ? "&" : "?") + p.join("&") : "");
    });
    copyBtn(r, "#ucopy", function () { return $(r, "#uout").textContent; });
  };

  T["seo-snippet-preview"] = function (r) {
    r.innerHTML = '<div class="tl-grid"><div>' + field("s1", "Page title", "text", "Best Dental Clinic in Chennai | Smile Care", 'maxlength="120"') + field("s2", "Page address", "text", "https://smilecare.example/services") +
      area("s3", "Meta description", "Gentle family dentistry with online booking, clear pricing explained before treatment, and evening appointments.", 4) +
      '<p class="tl-hint">Google may rewrite titles and descriptions. Treat these lengths as a guide, not a rule.</p></div>' +
      '<div class="tl-out"><label>How it may look on Google</label><div class="serp" id="serp"></div><div class="tl-meters" id="meters"></div></div></div>';
    function meter(l, n, max) { var c = n === 0 ? "bad" : n <= max ? "ok" : "bad"; return '<div class="meter ' + c + '"><span>' + l + '</span><i style="width:' + Math.min(100, n / max * 100) + '%"></i><b>' + n + " / " + max + "</b></div>"; }
    on(r, "input", function () {
      var t = $(r, "#s1").value, u = $(r, "#s2").value, d = $(r, "#s3").value, host = u.replace(/^https?:\/\//, "").split("/");
      $(r, "#serp").innerHTML = '<div class="serp-url"><span class="serp-ico">' + esc((host[0] || "?")[0].toUpperCase()) + "</span><div><b>" + esc(host[0]) + "</b><small>" + esc(u) + "</small></div></div><h4>" + esc(t.length > 60 ? t.slice(0, 57) + "…" : t) + "</h4><p>" + esc(d.length > 160 ? d.slice(0, 157) + "…" : d) + "</p>";
      $(r, "#meters").innerHTML = meter("Title", t.length, 60) + meter("Description", d.length, 160);
    });
  };

  T["invoice-generator"] = function (r) {
    r.innerHTML = '<div class="tl-grid wide"><div>' + '<div class="tl-row">' + field("i1", "Your business name", "text", "Your Business") + field("i2", "Invoice number", "text", "INV-001") + '</div>' +
      area("i3", "Your address / GST no.", "", 2) + '<div class="tl-row">' + field("i4", "Bill to (client)", "text", "Client name") + field("i5", "Invoice date", "date", new Date().toISOString().slice(0, 10)) + '</div>' +
      area("i6", "Client address", "", 2) + '<label class="tl-lab">Items</label><div id="irows"></div><button class="tl-btn ghost" id="iadd" type="button">+ Add item</button>' +
      '<div class="tl-row">' + field("i7", "Tax % (e.g. GST)", "number", "18", 'min="0" step="0.01"') + field("i8", "Currency symbol", "text", "₹", 'maxlength="3"') + '</div>' + area("i9", "Notes / payment details", "Payment due within 7 days. Thank you for your business.", 3) + '</div>' +
      '<div class="tl-out"><div class="inv" id="inv"></div><div class="tl-actions"><button class="tl-btn" id="iprint">Print / save as PDF</button></div><p class="tl-hint">Use your browser’s “Save as PDF” in the print window. Nothing is uploaded.</p></div></div>';
    var rows = $(r, "#irows");
    function addRow(d, q, p) { var e = document.createElement("div"); e.className = "irow"; e.innerHTML = '<input placeholder="Description" value="' + esc(d) + '"><input type="number" min="0" step="any" placeholder="Qty" value="' + q + '"><input type="number" min="0" step="any" placeholder="Rate" value="' + p + '"><button type="button" aria-label="Remove">×</button>'; rows.appendChild(e); e.querySelector("button").onclick = function () { e.remove(); draw(); }; $$(e, "input").forEach(function (i) { i.addEventListener("input", draw); }); }
    function draw() {
      var cur = $(r, "#i8").value || "", tax = num($(r, "#i7").value), sub = 0, body = "";
      $$(rows, ".irow").forEach(function (e) { var i = $$(e, "input"), q = num(i[1].value), p = num(i[2].value), a = q * p; sub += a; if (i[0].value || a) body += "<tr><td>" + esc(i[0].value) + "</td><td>" + q + "</td><td>" + cur + money(p) + "</td><td>" + cur + money(a) + "</td></tr>"; });
      var tx = sub * tax / 100;
      $(r, "#inv").innerHTML = '<div class="inv-top"><div><h3>' + esc($(r, "#i1").value) + "</h3><pre>" + esc($(r, "#i3").value) + '</pre></div><div class="inv-r"><h2>INVOICE</h2><p>' + esc($(r, "#i2").value) + "<br>" + esc($(r, "#i5").value) + "</p></div></div><div class=\"inv-to\"><small>BILL TO</small><b>" + esc($(r, "#i4").value) + "</b><pre>" + esc($(r, "#i6").value) + "</pre></div><table><thead><tr><th>Description</th><th>Qty</th><th>Rate</th><th>Amount</th></tr></thead><tbody>" + body + '</tbody></table><div class="inv-tot"><p>Subtotal <b>' + cur + money(sub) + "</b></p><p>Tax (" + tax + '%) <b>' + cur + money(tx) + '</b></p><p class="g">Total <b>' + cur + money(sub + tx) + "</b></p></div><pre class=\"inv-n\">" + esc($(r, "#i9").value) + "</pre>";
    }
    addRow("Service / product", 1, 5000); addRow("", 1, 0);
    $$(r, "input,textarea").forEach(function (e) { e.addEventListener("input", draw); });
    $(r, "#iadd").onclick = function () { addRow("", 1, 0); }; draw();
    $(r, "#iprint").onclick = function () { document.body.classList.add("print-invoice"); window.print(); setTimeout(function () { document.body.classList.remove("print-invoice"); }, 500); };
  };

  T["ad-roi-calculator"] = function (r) {
    r.innerHTML = '<div class="tl-grid"><div><div class="tl-row">' + field("a1", "Ad spend", "number", "20000", 'min="0"') + field("a2", "Revenue from ads", "number", "65000", 'min="0"') + '</div><div class="tl-row">' + field("a3", "Impressions", "number", "150000", 'min="0"') + field("a4", "Clicks", "number", "3200", 'min="0"') + '</div><div class="tl-row">' + field("a5", "Leads / enquiries", "number", "160", 'min="0"') + field("a6", "New customers", "number", "24", 'min="0"') + '</div><p class="tl-hint">Example numbers are shown. Replace them with your own.</p></div><div class="tl-out"><div class="kpis" id="kp"></div></div></div>';
    on(r, "input", function () {
      var s = num($(r, "#a1").value), rev = num($(r, "#a2").value), im = num($(r, "#a3").value), cl = num($(r, "#a4").value), ld = num($(r, "#a5").value), cu = num($(r, "#a6").value);
      var d = function (a, b, f) { return b ? f(a / b) : "–"; };
      var k = [["ROAS", d(rev, s, function (v) { return v.toFixed(2) + "×"; }), "Revenue per 1 spent"], ["ROI", d(rev - s, s, function (v) { return (v * 100).toFixed(0) + "%"; }), "Profit over spend (before other costs)"], ["CTR", d(cl, im, function (v) { return (v * 100).toFixed(2) + "%"; }), "Clicks ÷ impressions"], ["CPC", d(s, cl, function (v) { return money(v); }), "Cost per click"], ["Cost per lead", d(s, ld, function (v) { return money(v); }), "Spend ÷ leads"], ["Cost per customer", d(s, cu, function (v) { return money(v); }), "Spend ÷ new customers"], ["Lead → customer", d(cu, ld, function (v) { return (v * 100).toFixed(1) + "%"; }), "How many leads buy"]];
      $(r, "#kp").innerHTML = k.map(function (x) { return "<div><small>" + x[0] + "</small><b>" + x[1] + "</b><span>" + x[2] + "</span></div>"; }).join("");
    });
  };

  T["word-counter"] = function (r) {
    r.innerHTML = '<div class="tl-grid"><div>' + area("w1", "Paste or type your text", "", 12) + '</div><div class="tl-out"><div class="kpis" id="wk"></div><label class="tl-lab">Most used words</label><div class="chips" id="wtop"></div></div></div>';
    var stop = "the a an and or of to in on for is are was were be it this that with as at by from your you we our i".split(" ");
    on(r, "input", function () {
      var t = $(r, "#w1").value, w = (t.match(/[^\s]+/g) || []), c = t.length, cn = t.replace(/\s/g, "").length, s = (t.match(/[^.!?]+[.!?]+/g) || (t.trim() ? [t] : [])).length, p = t.split(/\n\s*\n/).filter(function (x) { return x.trim(); }).length;
      var k = [["Words", w.length], ["Characters", c], ["No spaces", cn], ["Sentences", s], ["Paragraphs", p], ["Reading time", Math.max(w.length ? 1 : 0, Math.round(w.length / 220)) + " min"], ["Speaking time", Math.max(w.length ? 1 : 0, Math.round(w.length / 130)) + " min"]];
      $(r, "#wk").innerHTML = k.map(function (x) { return "<div><small>" + x[0] + "</small><b>" + x[1] + "</b></div>"; }).join("");
      var f = {}; w.forEach(function (x) { x = x.toLowerCase().replace(/[^\p{L}\p{N}']/gu, ""); if (x.length > 2 && stop.indexOf(x) < 0) f[x] = (f[x] || 0) + 1; });
      $(r, "#wtop").innerHTML = Object.keys(f).sort(function (a, b) { return f[b] - f[a]; }).slice(0, 10).map(function (x) { return "<span>" + esc(x) + " · " + f[x] + "</span>"; }).join("") || '<span class="muted">Start typing…</span>';
    });
  };

  T["password-generator"] = function (r) {
    r.innerHTML = '<div class="tl-grid"><div><div class="tl-f"><label for="p1">Length: <b id="plen">16</b></label><input id="p1" type="range" min="8" max="64" value="16"></div>' +
      ["Lowercase|pl|1", "Uppercase|pu|1", "Numbers|pn|1", "Symbols|ps|1"].map(function (x) { x = x.split("|"); return '<label class="tl-chk"><input type="checkbox" id="' + x[1] + '" ' + (x[2] === "1" ? "checked" : "") + "> " + x[0] + "</label>"; }).join("") +
      '<div class="tl-actions"><button class="tl-btn" id="pgen">Generate new</button></div></div><div class="tl-out"><label>Your password</label><div class="tl-result mono" id="pout"></div><div class="meter ok" id="pm"><span>Strength</span><i></i><b></b></div><div class="tl-actions"><button class="tl-btn" id="pcopy">Copy</button></div><p class="tl-hint">Created in your browser using secure random numbers. It is never sent or stored anywhere.</p></div></div>';
    function gen() {
      var sets = [["pl", "abcdefghijkmnopqrstuvwxyz"], ["pu", "ABCDEFGHJKLMNPQRSTUVWXYZ"], ["pn", "23456789"], ["ps", "!@#$%^&*()-_=+[]{}?"]].filter(function (s) { return $(r, "#" + s[0]).checked; });
      var out = $(r, "#pout"); if (!sets.length) { out.textContent = "Select at least one option"; return; }
      var len = parseInt($(r, "#p1").value, 10), all = sets.map(function (s) { return s[1]; }).join(""), buf = new Uint32Array(len + sets.length), pw = [];
      crypto.getRandomValues(buf); sets.forEach(function (s, i) { pw.push(s[1][buf[i] % s[1].length]); });
      for (var i = 0; pw.length < len; i++) pw.push(all[buf[sets.length + i] % all.length]);
      for (var j = pw.length - 1; j > 0; j--) { var k = new Uint32Array(1); crypto.getRandomValues(k); var q = k[0] % (j + 1), t = pw[j]; pw[j] = pw[q]; pw[q] = t; }
      out.textContent = pw.join(""); var bits = len * Math.log2(all.length), m = $(r, "#pm"); m.className = "meter " + (bits < 60 ? "bad" : bits < 80 ? "mid" : "ok"); $(m, "i").style.width = Math.min(100, bits / 1.2) + "%"; $(m, "b").textContent = bits < 60 ? "Weak" : bits < 80 ? "Good" : "Strong";
    }
    $$(r, "input").forEach(function (e) { e.addEventListener("input", function () { $(r, "#plen").textContent = $(r, "#p1").value; gen(); }); });
    $(r, "#pgen").onclick = gen; copyBtn(r, "#pcopy", function () { return $(r, "#pout").textContent; }); gen();
  };

  T["whatsapp-link-generator"] = function (r) {
    r.innerHTML = '<div class="tl-grid"><div><div class="tl-row">' + field("c1", "Country code", "text", "91", 'maxlength="4"') + field("c2", "Phone number", "tel", "", 'placeholder="98765 43210"') + "</div>" + area("c3", "Pre-filled message (optional)", "Hi, I would like to know more about your services.", 4) + '</div><div class="tl-out"><label>Your WhatsApp link</label><div class="tl-result" id="cout"></div><div class="tl-actions"><button class="tl-btn" id="ccopy">Copy link</button><a class="tl-btn ghost" id="copen" target="_blank" rel="noopener">Test it ↗</a></div><p class="tl-hint">Put this link on your website, Instagram bio, Google Business Profile or QR code. Customers tap it and a chat opens with your message ready.</p></div></div>';
    on(r, "input", function () {
      var n = ($(r, "#c1").value + $(r, "#c2").value).replace(/\D/g, ""), m = $(r, "#c3").value.trim(), out = $(r, "#cout"), a = $(r, "#copen");
      if ($(r, "#c2").value.replace(/\D/g, "").length < 6) { out.textContent = "Enter a phone number."; a.removeAttribute("href"); return; }
      var l = "https://wa.me/" + n + (m ? "?text=" + encodeURIComponent(m) : ""); out.textContent = l; a.href = l;
    });
    copyBtn(r, "#ccopy", function () { return $(r, "#cout").textContent; });
  };

  T["gst-calculator"] = function (r) {
    r.innerHTML = '<div class="tl-grid"><div>' + field("g1", "Amount", "number", "10000", 'min="0" step="any"') + field("g2", "GST rate %", "number", "18", 'min="0" step="any"') + '<div class="tl-chips" id="gq"><button type="button">5</button><button type="button">12</button><button type="button">18</button><button type="button">28</button></div>' +
      '<div class="tl-f"><label for="g3">The amount is</label><select id="g3"><option value="ex">Without GST (add GST)</option><option value="in">With GST included (remove GST)</option></select></div><p class="tl-hint">GST rates and slabs change. Always confirm the rate for your product or service with the official GST notifications or your accountant.</p></div><div class="tl-out"><div class="kpis" id="gk"></div></div></div>';
    $$(r, "#gq button").forEach(function (b) { b.onclick = function () { $(r, "#g2").value = b.textContent; $(r, "#g2").dispatchEvent(new Event("input")); }; });
    on(r, "input", function () {
      var a = num($(r, "#g1").value), t = num($(r, "#g2").value), inc = $(r, "#g3").value === "in", base = inc ? a / (1 + t / 100) : a, g = base * t / 100;
      $(r, "#gk").innerHTML = [["Base amount", money(base)], ["GST (" + t + "%)", money(g)], ["CGST + SGST", money(g / 2) + " + " + money(g / 2)], ["IGST (other state)", money(g)], ["Total", money(base + g)]].map(function (x, i) { return "<div" + (i === 4 ? ' class="hi"' : "") + "><small>" + x[0] + "</small><b>" + x[1] + "</b></div>"; }).join("");
    });
  };

  T["colour-contrast-checker"] = function (r) {
    r.innerHTML = '<div class="tl-grid"><div><div class="tl-row">' + field("k1", "Text colour", "color", "#ffffff") + field("k2", "Background colour", "color", "#075bff") + '</div><p class="tl-hint">Text needs enough contrast against its background so everyone, including people with low vision, can read it. WCAG asks for at least 4.5:1 for normal text and 3:1 for large text.</p></div><div class="tl-out"><div class="cc-prev" id="kprev"><b>Sample heading</b><span>This is how normal body text will look on this background.</span></div><div class="kpis" id="kk"></div></div></div>';
    function lum(h) { var c = [1, 3, 5].map(function (i) { var v = parseInt(h.substr(i, 2), 16) / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }
    on(r, "input", function () {
      var f = $(r, "#k1").value, b = $(r, "#k2").value, l1 = lum(f), l2 = lum(b), ratio = (Math.max(l1, l2) + .05) / (Math.min(l1, l2) + .05), p = $(r, "#kprev"); p.style.color = f; p.style.background = b;
      var t = function (ok) { return '<b class="' + (ok ? "pass" : "fail") + '">' + (ok ? "Pass" : "Fail") + "</b>"; };
      $(r, "#kk").innerHTML = '<div class="hi"><small>Contrast ratio</small><b>' + ratio.toFixed(2) + ":1</b></div><div><small>Normal text AA</small>" + t(ratio >= 4.5) + "</div><div><small>Large text AA</small>" + t(ratio >= 3) + "</div><div><small>Normal text AAA</small>" + t(ratio >= 7) + "</div>";
    });
  };

  T["ai-prompt-builder"] = function (r) {
    r.innerHTML = '<div class="tl-grid"><div>' + field("m1", "Act as… (role)", "text", "an experienced digital marketing consultant") + area("m2", "What do you want done? *", "Write 5 Instagram captions for a dental clinic promoting teeth cleaning.", 3) + area("m3", "Background / context", "Local clinic in Chennai, friendly family audience.", 3) +
      '<div class="tl-row">' + field("m4", "Tone", "text", "warm and reassuring") + field("m5", "Format", "text", "numbered list, under 40 words each") + '</div>' + area("m6", "Rules / things to avoid", "Do not make medical claims. No exaggerated promises.", 2) + '</div><div class="tl-out"><label>Your prompt</label><pre class="tl-result prompt" id="mout"></pre><div class="tl-actions"><button class="tl-btn" id="mcopy">Copy prompt</button></div><p class="tl-hint">Paste it into any AI assistant. Always read and edit the answer before you use it. Do not paste private customer data.</p></div></div>';
    on(r, "input", function () {
      var g = function (i) { return $(r, "#" + i).value.trim(); }, o = [];
      if (g("m1")) o.push("Act as " + g("m1") + "."); o.push("Task: " + (g("m2") || "…")); if (g("m3")) o.push("Context: " + g("m3")); if (g("m4")) o.push("Tone: " + g("m4")); if (g("m5")) o.push("Format: " + g("m5")); if (g("m6")) o.push("Rules: " + g("m6")); o.push("If anything is unclear, ask me questions before answering.");
      $(r, "#mout").textContent = o.join("\n\n");
    });
    copyBtn(r, "#mcopy", function () { return $(r, "#mout").textContent; });
  };

  T["appointment-reminder-builder"] = function (r) {
    r.innerHTML = '<div class="tl-grid"><div><div class="tl-row">' + field("n1", "Clinic / business name", "text", "Smile Care Dental") + field("n2", "Patient / customer name", "text", "Priya") + '</div><div class="tl-row">' + field("n3", "Date", "text", "Monday, 14 April") + field("n4", "Time", "text", "5:30 PM") + '</div>' +
      '<div class="tl-f"><label for="n5">Message type</label><select id="n5"><option value="rem">Reminder (day before)</option><option value="con">Booking confirmation</option><option value="res">Reschedule request</option><option value="fol">Follow-up after visit</option><option value="mis">Missed appointment</option></select></div>' + field("n6", "Phone for the patient (with country code, optional)", "tel", "", 'placeholder="919876543210"') + '</div>' +
      '<div class="tl-out"><label>Message</label><pre class="tl-result prompt" id="nout"></pre><div class="tl-actions"><button class="tl-btn" id="ncopy">Copy</button><a class="tl-btn ghost" id="nwa" target="_blank" rel="noopener">Open in WhatsApp ↗</a></div><p class="tl-hint">Get the patient’s permission before messaging them, and keep medical details out of messages.</p></div></div>';
    on(r, "input", function () {
      var c = $(r, "#n1").value || "our clinic", p = $(r, "#n2").value || "there", d = $(r, "#n3").value, t = $(r, "#n4").value, k = $(r, "#n5").value, when = d + (t ? " at " + t : "");
      var M = { rem: "Hello " + p + ", this is a friendly reminder of your appointment at " + c + " on " + when + ". Please reply YES to confirm, or let us know if you need to change the time. Thank you!", con: "Hello " + p + ", your appointment at " + c + " is confirmed for " + when + ". We look forward to seeing you. Reply here if anything changes.", res: "Hello " + p + ", we need to move your appointment at " + c + " (" + when + "). Sorry for the inconvenience. Could you tell us which other times suit you? We will confirm quickly.", fol: "Hello " + p + ", thank you for visiting " + c + ". We hope you are comfortable. If you have any questions after your visit, just reply to this message and we will help.", mis: "Hello " + p + ", we missed you at " + c + " on " + when + ". If you would still like to be seen, reply here and we will find a new time that suits you." };
      $(r, "#nout").textContent = M[k]; var ph = $(r, "#n6").value.replace(/\D/g, ""), a = $(r, "#nwa"); a.href = "https://wa.me/" + ph + "?text=" + encodeURIComponent(M[k]); a.style.display = ph.length > 6 ? "" : "none";
    });
    copyBtn(r, "#ncopy", function () { return $(r, "#nout").textContent; });
  };

  T["json-formatter"] = function (r) {
    r.innerHTML = '<div class="tl-grid"><div>' + area("j1", "Paste JSON", '{"name":"Astra Nexora","services":["SEO","Websites"],"active":true}', 12) + '<div class="tl-actions"><button class="tl-btn" id="jp">Format</button><button class="tl-btn ghost" id="jm">Minify</button></div></div><div class="tl-out"><label>Result</label><pre class="tl-result mono" id="jout" style="max-height:340px;overflow:auto"></pre><p class="tl-hint" id="jmsg"></p><div class="tl-actions"><button class="tl-btn" id="jc">Copy</button></div></div></div>';
    function run(min) { var o = $(r, "#jout"), m = $(r, "#jmsg"); try { var v = JSON.parse($(r, "#j1").value); o.textContent = min ? JSON.stringify(v) : JSON.stringify(v, null, 2); m.textContent = "Valid JSON ✓"; m.className = "tl-hint okc"; } catch (e) { o.textContent = ""; m.textContent = "Not valid JSON: " + e.message; m.className = "tl-hint badc"; } }
    $(r, "#jp").onclick = function () { run(false); }; $(r, "#jm").onclick = function () { run(true); }; $(r, "#j1").addEventListener("input", function () { run(false); }); run(false);
    copyBtn(r, "#jc", function () { return $(r, "#jout").textContent; });
  };

  T["emi-calculator"] = function (r) {
    r.innerHTML = '<div class="tl-grid"><div>' + field("e1", "Loan amount (Rs)", "number", "500000", 'min="0"') + field("e2", "Yearly interest rate (%)", "number", "12", 'min="0" step="0.1"') + field("e3", "Term (months)", "number", "36", 'min="1" max="480"') + '</div>' +
      '<div class="tl-out"><label>Monthly EMI</label><div class="tl-result" id="eo" style="font-size:30px;font-weight:800"></div><p class="tl-hint" id="ed"></p></div></div>';
    on(r, "input", function () {
      var P = num($(r, "#e1").value), n = Math.round(num($(r, "#e3").value)), R = num($(r, "#e2").value) / 1200;
      if (P <= 0 || n < 1) { $(r, "#eo").textContent = "Enter amount and term."; $(r, "#ed").textContent = ""; return; }
      var emi = R === 0 ? P / n : P * R * Math.pow(1 + R, n) / (Math.pow(1 + R, n) - 1), tot = emi * n;
      $(r, "#eo").textContent = "Rs " + money(emi); $(r, "#ed").innerHTML = "Total interest: <b>Rs " + money(tot - P) + "</b><br>Total you pay: <b>Rs " + money(tot) + "</b><br>Interest is " + (tot > 0 ? Math.round((tot - P) / tot * 100) : 0) + "% of everything you pay.";
    });
  };

  T["business-name-ideas"] = function (r) {
    r.innerHTML = '<div class="tl-grid"><div>' + field("b1", "Your words (comma separated)", "text", "stitch, thread") +
      '<div class="tl-f"><label for="b2">Style</label><select id="b2"><option value="modern">Modern</option><option value="friendly">Friendly</option><option value="classic">Classic</option></select></div></div>' +
      '<div class="tl-out"><label>Ideas (click one to copy)</label><div id="bo" class="tl-chips"></div></div></div>';
    var S = { modern: { pre: ["Neo", "Zen", "Nova", "Pixel", "Alto"], suf: ["ly", "ify", "hub", "labs", "base", "io"] }, friendly: { pre: ["Happy", "Little", "My", "Good", "Bright"], suf: ["ville", "nest", "buddy", "corner", "hive", "ish"] }, classic: { pre: ["The", "Royal", "Prime", "Grand", "United"], suf: [" & Co", " Works", " House", " Trading", " Brothers", " Studio"] } };
    on(r, "input", function () {
      var w = $(r, "#b1").value.split(",").map(function (x) { return x.trim().replace(/[^A-Za-z0-9]/g, ""); }).filter(Boolean).slice(0, 3), s = S[$(r, "#b2").value], out = [];
      w.forEach(function (x) { var c = x.charAt(0).toUpperCase() + x.slice(1).toLowerCase(); s.suf.forEach(function (f) { out.push(c + f.replace(/^[a-z]/, function (m) { return f.charAt(0) === " " ? m : m; })); }); s.pre.forEach(function (p) { out.push(p + " " + c); }); });
      if (w.length > 1) { var a = w[0].charAt(0).toUpperCase() + w[0].slice(1).toLowerCase(), b = w[1].charAt(0).toUpperCase() + w[1].slice(1).toLowerCase(); out.push(a + b, a + " & " + b, b + a); }
      var box = $(r, "#bo"); box.innerHTML = out.length ? out.map(function (n) { return '<button type="button" class="tl-chip">' + esc(n) + "</button>"; }).join("") : "Type a word or two.";
      $$(box, "button").forEach(function (b2) { b2.addEventListener("click", function () { fallback(b2.textContent); var o = b2.textContent; b2.textContent = "Copied ✓"; setTimeout(function () { b2.textContent = o; }, 1100); }); });
    });
  };

  T["proposal-generator"] = function (r) {
    r.innerHTML = '<div class="tl-grid"><div><div class="tl-row">' + field("p1", "Your name or business", "text", "Your Name") + field("p2", "Client name", "text", "Client Name") + '</div>' +
      field("p3", "Project title", "text", "Logo and brand colours") + area("p4", "What you will do", "A primary logo, two colour options and a one-page brand guide.", 3) +
      '<div class="tl-row">' + field("p5", "Price (Rs)", "number", "15000") + field("p6", "Timeline (days)", "number", "10") + '</div>' + field("p7", "Advance (%)", "number", "50") + '</div>' +
      '<div class="tl-out"><label>Your proposal</label><div class="tl-result" id="po" style="white-space:pre-wrap;font-size:14px;line-height:1.7"></div><div class="tl-actions"><button class="tl-btn" id="pcopy">Copy text</button><button class="tl-btn ghost" id="pprint">Print / save PDF</button></div></div></div>';
    function txt() {
      var g = function (i) { return $(r, "#" + i).value.trim(); }, pr = num(g("p5")), adv = num(g("p7")), d = new Date(), dt = d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
      return "PROPOSAL: " + g("p3") + "\nDate: " + dt + "\nPrepared for: " + g("p2") + "\nPrepared by: " + g("p1") + "\n\nSCOPE\n" + g("p4") + "\n\nPRICE\nRs " + money(pr) + (adv > 0 ? " (advance of " + adv + "%, Rs " + money(pr * adv / 100) + ", before work starts; balance on delivery)" : "") + "\n\nTIMELINE\n" + g("p6") + " days from the advance payment.\n\nNOT INCLUDED\nAnything not listed in the scope above. Extra work is quoted separately.\n\nNEXT STEPS\nReply to confirm and share the advance. This price is valid for 7 days.\n\n" + g("p1");
    }
    on(r, "input", function () { $(r, "#po").textContent = txt(); });
    copyBtn(r, "#pcopy", txt);
    $(r, "#pprint").addEventListener("click", function () { var w = window.open("", "_blank"); if (!w) return; w.document.write("<pre style='font:15px/1.7 sans-serif;white-space:pre-wrap;max-width:680px;margin:40px auto'>" + esc(txt()) + "</pre>"); w.document.close(); w.print(); });
  };

  var el = document.querySelector("[data-tool]");
  if (el && T[el.getAttribute("data-tool")]) T[el.getAttribute("data-tool")](el);
})();
