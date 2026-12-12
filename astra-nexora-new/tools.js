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
    r.innerHTML = '<div class="tl-grid"><div>' + field("s1", "Page title", "text", "Best Cake Shop in Madurai | Sweet Home", 'maxlength="120"') + field("s2", "Page address", "text", "https://smilecare.example/services") +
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
    r.innerHTML = '<div class="tl-grid"><div>' + field("m1", "Act as… (role)", "text", "an experienced digital marketing consultant") + area("m2", "What do you want done? *", "Write 5 Instagram captions for a bakery promoting its new eggless cakes.", 3) + area("m3", "Background / context", "Local bakery in Madurai, friendly family audience.", 3) +
      '<div class="tl-row">' + field("m4", "Tone", "text", "warm and friendly") + field("m5", "Format", "text", "numbered list, under 40 words each") + '</div>' + area("m6", "Rules / things to avoid", "No exaggerated promises. Keep each caption honest.", 2) + '</div><div class="tl-out"><label>Your prompt</label><pre class="tl-result prompt" id="mout"></pre><div class="tl-actions"><button class="tl-btn" id="mcopy">Copy prompt</button></div><p class="tl-hint">Paste it into any AI assistant. Always read and edit the answer before you use it. Do not paste private customer data.</p></div></div>';
    on(r, "input", function () {
      var g = function (i) { return $(r, "#" + i).value.trim(); }, o = [];
      if (g("m1")) o.push("Act as " + g("m1") + "."); o.push("Task: " + (g("m2") || "…")); if (g("m3")) o.push("Context: " + g("m3")); if (g("m4")) o.push("Tone: " + g("m4")); if (g("m5")) o.push("Format: " + g("m5")); if (g("m6")) o.push("Rules: " + g("m6")); o.push("If anything is unclear, ask me questions before answering.");
      $(r, "#mout").textContent = o.join("\n\n");
    });
    copyBtn(r, "#mcopy", function () { return $(r, "#mout").textContent; });
  };

  T["appointment-reminder-builder"] = function (r) {
    r.innerHTML = '<div class="tl-grid"><div><div class="tl-row">' + field("n1", "Business name", "text", "Sweet Home Salon") + field("n2", "Customer name", "text", "Priya") + '</div><div class="tl-row">' + field("n3", "Date", "text", "Monday, 14 April") + field("n4", "Time", "text", "5:30 PM") + '</div>' +
      '<div class="tl-f"><label for="n5">Message type</label><select id="n5"><option value="rem">Reminder (day before)</option><option value="con">Booking confirmation</option><option value="res">Reschedule request</option><option value="fol">Follow-up after visit</option><option value="mis">Missed appointment</option></select></div>' + field("n6", "Customer phone (with country code, optional)", "tel", "", 'placeholder="919876543210"') + '</div>' +
      '<div class="tl-out"><label>Message</label><pre class="tl-result prompt" id="nout"></pre><div class="tl-actions"><button class="tl-btn" id="ncopy">Copy</button><a class="tl-btn ghost" id="nwa" target="_blank" rel="noopener">Open in WhatsApp ↗</a></div><p class="tl-hint">Get the customer’s permission before messaging them, and keep private details out of messages.</p></div></div>';
    on(r, "input", function () {
      var c = $(r, "#n1").value || "our shop", p = $(r, "#n2").value || "there", d = $(r, "#n3").value, t = $(r, "#n4").value, k = $(r, "#n5").value, when = d + (t ? " at " + t : "");
      var M = { rem: "Hello " + p + ", this is a friendly reminder of your booking at " + c + " on " + when + ". Please reply YES to confirm, or let us know if you need to change the time. Thank you!", con: "Hello " + p + ", your booking at " + c + " is confirmed for " + when + ". We look forward to seeing you. Reply here if anything changes.", res: "Hello " + p + ", we need to move your booking at " + c + " (" + when + "). Sorry for the inconvenience. Could you tell us which other times suit you? We will confirm quickly.", fol: "Hello " + p + ", thank you for visiting " + c + ". We hope you are comfortable. If you have any questions after your visit, just reply to this message and we will help.", mis: "Hello " + p + ", we missed you at " + c + " on " + when + ". If you would still like to be seen, reply here and we will find a new time that suits you." };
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

  /* ---- more tools ---- */
  function sel(id, label, opts) { return '<div class="tl-f"><label for="' + id + '">' + label + '</label><select id="' + id + '">' + opts.map(function (o) { return '<option value="' + o[0] + '">' + o[1] + "</option>"; }).join("") + "</select></div>"; }
  function out(id, big) { return '<div class="tl-result" id="' + id + '"' + (big ? ' style="font-size:28px;font-weight:800"' : "") + "></div>"; }
  function rs(n) { return "Rs " + money(n); }

  T["percentage-calculator"] = function (r) {
    r.innerHTML = '<div class="tl-grid"><div>' + sel("pc0", "What do you want to find?", [["a", "X percent of Y"], ["b", "X is what percent of Y"], ["c", "Percent change from X to Y"]]) + '<div class="tl-row">' + field("pc1", "X", "number", "20") + field("pc2", "Y", "number", "500") + "</div></div>" + '<div class="tl-out"><label>Answer</label>' + out("pco", 1) + '<p class="tl-hint" id="pcd"></p></div></div>';
    on(r, "input", function () {
      var m = $(r, "#pc0").value, x = num($(r, "#pc1").value), y = num($(r, "#pc2").value), a, d;
      if (m === "a") { a = x / 100 * y; d = x + "% of " + y + " = " + a.toFixed(2); a = a.toLocaleString("en-IN", { maximumFractionDigits: 2 }); }
      else if (m === "b") { if (!y) { $(r, "#pco").textContent = "Y cannot be 0"; return; } a = (x / y * 100).toLocaleString("en-IN", { maximumFractionDigits: 2 }) + "%"; d = x + " is " + a + " of " + y; }
      else { if (!x) { $(r, "#pco").textContent = "X cannot be 0"; return; } var c = (y - x) / Math.abs(x) * 100; a = (c >= 0 ? "+" : "") + c.toLocaleString("en-IN", { maximumFractionDigits: 2 }) + "%"; d = "From " + x + " to " + y + " is a " + (c >= 0 ? "rise" : "fall") + " of " + Math.abs(c).toFixed(2) + "%"; }
      $(r, "#pco").textContent = a; $(r, "#pcd").textContent = d;
    });
  };

  T["profit-margin-calculator"] = function (r) {
    r.innerHTML = '<div class="tl-grid"><div>' + field("pm1", "Cost per item (Rs)", "number", "400", 'min="0"') + field("pm2", "Selling price (Rs)", "number", "600", 'min="0"') + field("pm3", "Or target margin (%): fills the price", "number", "", 'min="0" max="95"') + '</div><div class="tl-out"><label>Result</label><div class="kpis" id="pmo"></div></div></div>';
    on(r, "input", function () {
      var c = num($(r, "#pm1").value), p = num($(r, "#pm2").value), t = num($(r, "#pm3").value);
      if (t > 0 && t < 100 && c > 0) p = c / (1 - t / 100);
      var pr = p - c, mg = p ? pr / p * 100 : 0, mk = c ? pr / c * 100 : 0;
      $(r, "#pmo").innerHTML = '<div class="hi"><small>Selling price</small><b>' + rs(p) + "</b></div><div><small>Profit per item</small><b>" + rs(pr) + "</b></div><div><small>Margin</small><b>" + mg.toFixed(1) + "%</b></div><div><small>Markup</small><b>" + mk.toFixed(1) + "%</b></div>";
    });
  };

  T["discount-calculator"] = function (r) {
    r.innerHTML = '<div class="tl-grid"><div>' + field("dc1", "Original price (Rs)", "number", "2000") + '<div class="tl-row">' + field("dc2", "Discount 1 (%)", "number", "20") + field("dc3", "Discount 2 (%)", "number", "10") + "</div>" + field("dc4", "GST to add after discount (%)", "number", "0") + '</div><div class="tl-out"><label>Result</label><div class="kpis" id="dco"></div></div></div>';
    on(r, "input", function () {
      var p = num($(r, "#dc1").value), a = num($(r, "#dc2").value), b = num($(r, "#dc3").value), g = num($(r, "#dc4").value), f = p * (1 - a / 100) * (1 - b / 100), tot = f * (1 + g / 100);
      $(r, "#dco").innerHTML = '<div class="hi"><small>You pay</small><b>' + rs(tot) + "</b></div><div><small>You save</small><b>" + rs(p - f) + "</b></div><div><small>Total discount</small><b>" + (p ? ((p - f) / p * 100).toFixed(1) : 0) + "%</b></div><div><small>GST added</small><b>" + rs(tot - f) + "</b></div>";
    });
  };

  T["age-date-calculator"] = function (r) {
    var today = new Date().toISOString().slice(0, 10);
    r.innerHTML = '<div class="tl-grid"><div>' + sel("ad0", "What do you want to find?", [["age", "Age from a birth date"], ["diff", "Days between two dates"], ["add", "Date after adding days"]]) + field("ad1", "Date", "date", "2000-01-01") + '<div id="ad2w">' + field("ad2", "Second date / days to add", "date", today) + '</div><div id="ad3w" hidden>' + field("ad3", "Days to add", "number", "45") + '</div></div><div class="tl-out"><label>Result</label>' + out("ado", 1) + '<p class="tl-hint" id="add"></p></div></div>';
    on(r, "input", function () {
      var m = $(r, "#ad0").value, d1 = new Date($(r, "#ad1").value), d2 = new Date($(r, "#ad2").value), o = $(r, "#ado"), dd = $(r, "#add");
      $(r, "#ad2w").hidden = m === "add"; $(r, "#ad3w").hidden = m !== "add"; dd.textContent = "";
      if (isNaN(d1)) { o.textContent = "Pick a date."; return; }
      if (m === "add") { var n = new Date(d1); n.setDate(n.getDate() + Math.round(num($(r, "#ad3").value))); o.textContent = n.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }); return; }
      if (isNaN(d2)) { o.textContent = "Pick the second date."; return; }
      if (m === "diff") { var days = Math.round((d2 - d1) / 864e5); o.textContent = Math.abs(days) + " days"; dd.textContent = "About " + (Math.abs(days) / 7).toFixed(1) + " weeks"; return; }
      var y = d2.getFullYear() - d1.getFullYear(), mo = d2.getMonth() - d1.getMonth(), dy = d2.getDate() - d1.getDate();
      if (dy < 0) { mo--; dy += new Date(d2.getFullYear(), d2.getMonth(), 0).getDate(); } if (mo < 0) { y--; mo += 12; }
      o.textContent = y + " years, " + mo + " months, " + dy + " days"; dd.textContent = "Calculated up to the second date.";
    });
  };

  T["text-case-converter"] = function (r) {
    r.innerHTML = '<div class="tl-grid"><div>' + area("tc1", "Your text", "welcome to our shop in madurai", 6) + '<div class="tl-actions" id="tcb"></div></div><div class="tl-out"><label>Result</label><pre class="tl-result" id="tco" style="white-space:pre-wrap"></pre><div class="tl-actions"><button class="tl-btn" id="tcc">Copy</button></div></div></div>';
    var small = "a an and as at but by for in of on or the to".split(" ");
    var F = { "UPPER CASE": function (s) { return s.toUpperCase(); }, "lower case": function (s) { return s.toLowerCase(); },
      "Title Case": function (s) { return s.toLowerCase().replace(/\b[\w']+/g, function (w, i) { return i > 0 && small.indexOf(w) > -1 ? w : w.charAt(0).toUpperCase() + w.slice(1); }); },
      "Sentence case": function (s) { return s.toLowerCase().replace(/(^\s*|[.!?]\s+)([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); },
      "camelCase": function (s) { var w = s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean); return w.map(function (x, i) { return i ? x.charAt(0).toUpperCase() + x.slice(1) : x; }).join(""); },
      "snake_case": function (s) { return s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).join("_"); },
      "kebab-case": function (s) { return s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).join("-"); } };
    var cur = "Title Case", box = $(r, "#tcb");
    Object.keys(F).forEach(function (k) { var b = document.createElement("button"); b.type = "button"; b.className = "tl-btn ghost"; b.textContent = k; b.onclick = function () { cur = k; run(); }; box.appendChild(b); });
    function run() { $(r, "#tco").textContent = F[cur]($(r, "#tc1").value); }
    $(r, "#tc1").addEventListener("input", run); run(); copyBtn(r, "#tcc", function () { return $(r, "#tco").textContent; });
  };

  T["image-compressor"] = function (r) {
    r.innerHTML = '<div class="tl-grid"><div><div class="tl-f"><label for="ic1">Choose an image (JPG, PNG or WebP)</label><input id="ic1" type="file" accept="image/*"></div><div class="tl-row">' + field("ic2", "Max width (px)", "number", "1200", 'min="100" max="6000"') + field("ic3", "Quality (10 to 100)", "number", "75", 'min="10" max="100"') + "</div>" + sel("ic4", "Format", [["image/jpeg", "JPEG"], ["image/webp", "WebP"]]) + '<div class="tl-actions"><button class="tl-btn" id="icd" disabled>Download</button></div></div><div class="tl-out"><label>Result</label><p class="tl-hint" id="icm">Choose an image to start. It never leaves your device.</p><img id="icp" alt="Compressed preview" style="max-width:100%;border-radius:12px;display:none"></div></div>';
    var img = null, blob = null, name = "image";
    function run() {
      if (!img) return; var w = Math.min(img.naturalWidth, Math.max(100, num($(r, "#ic2").value))), h = Math.round(img.naturalHeight * w / img.naturalWidth), c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(img, 0, 0, w, h);
      var type = $(r, "#ic4").value; c.toBlob(function (b) { if (!b) return; blob = b; var u = URL.createObjectURL(b), p = $(r, "#icp"); p.src = u; p.style.display = "block"; $(r, "#icd").disabled = false; $(r, "#icm").innerHTML = "New size: <b>" + w + " x " + h + " px, " + (b.size / 1024).toFixed(0) + " KB</b>"; }, type, Math.min(1, Math.max(.1, num($(r, "#ic3").value) / 100)));
    }
    $(r, "#ic1").addEventListener("change", function (e) { var f = e.target.files[0]; if (!f) return; name = f.name.replace(/\.[^.]+$/, ""); var i = new Image(); i.onload = function () { img = i; $(r, "#icm").textContent = "Original: " + i.naturalWidth + " x " + i.naturalHeight + " px, " + (f.size / 1024).toFixed(0) + " KB"; run(); }; i.src = URL.createObjectURL(f); });
    ["ic2", "ic3", "ic4"].forEach(function (id) { $(r, "#" + id).addEventListener("input", run); });
    $(r, "#icd").addEventListener("click", function () { if (!blob) return; var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name + "-small." + ($(r, "#ic4").value === "image/webp" ? "webp" : "jpg"); a.click(); });
  };

  T["typing-speed-test"] = function (r) {
    var P = ["Good customer service means answering quickly, speaking clearly and fixing problems without making people ask twice.", "A simple website that loads fast and shows your phone number at the top will bring more calls than a fancy one.", "Write down three tasks each morning and finish the hardest one first before you check any messages."];
    r.innerHTML = '<div class="tl-grid"><div><div class="tl-result" id="tp" style="font-size:17px;line-height:1.8"></div><div class="tl-f"><label for="tt">Start typing here</label><textarea id="tt" rows="4" autocomplete="off" spellcheck="false"></textarea></div><div class="tl-actions"><button class="tl-btn ghost" id="tr">New passage</button></div></div><div class="tl-out"><label>Your result</label><div class="kpis" id="to"><div class="hi"><small>Time left</small><b>60s</b></div></div></div></div>';
    var text, start = 0, timer = null, done = false;
    function load() { text = P[Math.floor(Math.random() * P.length)]; $(r, "#tp").textContent = text; $(r, "#tt").value = ""; $(r, "#tt").disabled = false; start = 0; done = false; clearInterval(timer); $(r, "#to").innerHTML = '<div class="hi"><small>Time left</small><b>60s</b></div>'; }
    function stats(final) { var v = $(r, "#tt").value, ok = 0; for (var i = 0; i < v.length; i++) if (v[i] === text[i]) ok++; var el = Math.max(1, (Date.now() - start) / 1000), wpm = Math.round(ok / 5 / (el / 60)), acc = v.length ? Math.round(ok / v.length * 100) : 100; $(r, "#to").innerHTML = '<div class="hi"><small>' + (final ? "Final speed" : "Speed") + "</small><b>" + wpm + " wpm</b></div><div><small>Accuracy</small><b>" + acc + "%</b></div><div><small>Time left</small><b>" + Math.max(0, 60 - Math.round(el)) + "s</b></div>"; }
    function finish() { done = true; clearInterval(timer); $(r, "#tt").disabled = true; stats(true); }
    $(r, "#tt").addEventListener("input", function () { if (done) return; if (!start) { start = Date.now(); timer = setInterval(function () { if (Date.now() - start >= 60000) finish(); else stats(false); }, 500); } stats(false); if ($(r, "#tt").value.length >= text.length) finish(); });
    $(r, "#tr").addEventListener("click", load); load();
  };

  T["unit-converter"] = function (r) {
    var U = { Length: { cm: .01, m: 1, km: 1000, inch: .0254, foot: .3048, yard: .9144, mile: 1609.344 }, Weight: { g: .001, kg: 1, tonne: 1000, oz: .0283495, lb: .453592 }, Area: { "sq m": 1, "sq ft": .092903, "sq yd": .836127, acre: 4046.86, hectare: 10000, cent: 40.4686 }, Volume: { ml: .001, litre: 1, "cu m": 1000, "fl oz": .0295735, gallon: 3.78541 }, Speed: { "km/h": 1, mph: 1.609344, "m/s": 3.6, knot: 1.852 }, Temperature: { Celsius: 1, Fahrenheit: 1, Kelvin: 1 } };
    r.innerHTML = '<div class="tl-grid"><div>' + sel("u0", "Kind", Object.keys(U).map(function (k) { return [k, k]; })) + field("u1", "Value", "number", "72") + '<div class="tl-row"><div class="tl-f"><label for="u2">From</label><select id="u2"></select></div><div class="tl-f"><label for="u3">To</label><select id="u3"></select></div></div></div><div class="tl-out"><label>Result</label>' + out("uo", 1) + '<p class="tl-hint" id="ud"></p></div></div>';
    function fill() { var k = $(r, "#u0").value, o = Object.keys(U[k]).map(function (x) { return "<option>" + x + "</option>"; }).join(""); $(r, "#u2").innerHTML = o; $(r, "#u3").innerHTML = o; $(r, "#u3").selectedIndex = 1; }
    function conv() {
      var k = $(r, "#u0").value, v = num($(r, "#u1").value), a = $(r, "#u2").value, b = $(r, "#u3").value, res;
      if (k === "Temperature") { var c = a === "Celsius" ? v : a === "Fahrenheit" ? (v - 32) * 5 / 9 : v - 273.15; res = b === "Celsius" ? c : b === "Fahrenheit" ? c * 9 / 5 + 32 : c + 273.15; }
      else res = v * U[k][a] / U[k][b];
      $(r, "#uo").textContent = Number(res.toPrecision(6)).toLocaleString("en-IN", { maximumFractionDigits: 6 }) + " " + b; $(r, "#ud").textContent = v + " " + a + " =";
    }
    $(r, "#u0").addEventListener("change", function () { fill(); conv(); }); ["u1", "u2", "u3"].forEach(function (i) { $(r, "#" + i).addEventListener("input", conv); $(r, "#" + i).addEventListener("change", conv); }); fill(); conv();
  };

  T["investment-calculator"] = function (r) {
    r.innerHTML = '<div class="tl-grid"><div>' + field("iv1", "Monthly investment (Rs)", "number", "5000") + field("iv2", "Lump sum now (Rs, optional)", "number", "0") + '<div class="tl-row">' + field("iv3", "Yearly return (%)", "number", "12", 'step="0.1"') + field("iv4", "Years", "number", "10", 'min="1" max="50"') + '</div><p class="tl-hint">Illustration only. Returns are not guaranteed and this is not financial advice.</p></div><div class="tl-out"><label>Estimated value</label><div class="kpis" id="ivo"></div></div></div>';
    on(r, "input", function () {
      var m = num($(r, "#iv1").value), L = num($(r, "#iv2").value), R = num($(r, "#iv3").value) / 1200, n = Math.round(num($(r, "#iv4").value) * 12), fv = L * Math.pow(1 + R, n) + (R === 0 ? m * n : m * ((Math.pow(1 + R, n) - 1) / R) * (1 + R)), inv = m * n + L;
      $(r, "#ivo").innerHTML = '<div class="hi"><small>Future value</small><b>' + rs(fv) + "</b></div><div><small>You invest</small><b>" + rs(inv) + "</b></div><div><small>Estimated gain</small><b>" + rs(fv - inv) + "</b></div>";
    });
  };

  T["meta-tags-generator"] = function (r) {
    r.innerHTML = '<div class="tl-grid"><div>' + field("mt1", "Page title", "text", "Fresh Cakes in Madurai | Sweet Home", 'maxlength="120"') + area("mt2", "Description", "Order birthday and wedding cakes in Madurai. Eggless options and same-day delivery.", 3) + field("mt3", "Page address", "url", "https://example.com/cakes") + field("mt4", "Image address (optional)", "url", "") + '</div><div class="tl-out"><label>HTML to copy</label><pre class="tl-result mono" id="mto" style="white-space:pre-wrap"></pre><p class="tl-hint" id="mth"></p><div class="tl-actions"><button class="tl-btn" id="mtc">Copy</button></div></div></div>';
    on(r, "input", function () {
      var t = $(r, "#mt1").value.trim(), d = $(r, "#mt2").value.trim(), u = $(r, "#mt3").value.trim(), i = $(r, "#mt4").value.trim(), h = [];
      h.push("<title>" + esc(t) + "</title>", '<meta name="description" content="' + esc(d) + '">'); if (u) h.push('<link rel="canonical" href="' + esc(u) + '">');
      h.push('<meta property="og:title" content="' + esc(t) + '">', '<meta property="og:description" content="' + esc(d) + '">'); if (u) h.push('<meta property="og:url" content="' + esc(u) + '">'); if (i) h.push('<meta property="og:image" content="' + esc(i) + '">'); h.push('<meta name="twitter:card" content="' + (i ? "summary_large_image" : "summary") + '">');
      $(r, "#mto").textContent = h.join("\n"); $(r, "#mth").textContent = "Title: " + t.length + " characters (aim for 50 to 60). Description: " + d.length + " (aim for 120 to 160).";
    });
    copyBtn(r, "#mtc", function () { return $(r, "#mto").textContent; });
  };

  T["colour-converter"] = function (r) {
    r.innerHTML = '<div class="tl-grid"><div>' + field("cv1", "Pick a colour", "color", "#075bff") + field("cv2", "Or type a HEX code", "text", "#075BFF", 'maxlength="7"') + '</div><div class="tl-out"><label>Codes (click to copy)</label><div id="cvo" class="tl-chips"></div><label style="margin-top:14px">Shades</label><div id="cvs" style="display:flex;border-radius:12px;overflow:hidden"></div></div></div>';
    function toHsl(rr, g, b) { rr /= 255; g /= 255; b /= 255; var mx = Math.max(rr, g, b), mn = Math.min(rr, g, b), h = 0, s = 0, l = (mx + mn) / 2; if (mx !== mn) { var d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === rr ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - rr) / d + 2 : (rr - g) / d + 4; h *= 60; } return [Math.round(h), Math.round(s * 100), Math.round(l * 100)]; }
    function hex(h, s, l) { s /= 100; l /= 100; var a = s * Math.min(l, 1 - l), f = function (n) { var k = (n + h / 30) % 12, c = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1); return Math.round(255 * c).toString(16).padStart(2, "0"); }; return "#" + f(0) + f(8) + f(4); }
    function render(hx) { if (!/^#[0-9a-f]{6}$/i.test(hx)) return; var R = parseInt(hx.substr(1, 2), 16), G = parseInt(hx.substr(3, 2), 16), B = parseInt(hx.substr(5, 2), 16), H = toHsl(R, G, B), codes = [hx.toUpperCase(), "rgb(" + R + ", " + G + ", " + B + ")", "hsl(" + H[0] + ", " + H[1] + "%, " + H[2] + "%)"];
      $(r, "#cvo").innerHTML = codes.map(function (c) { return '<button type="button" class="tl-chip">' + esc(c) + "</button>"; }).join(""); $$($(r, "#cvo"), "button").forEach(function (b) { b.onclick = function () { fallback(b.textContent); var o = b.textContent; b.textContent = "Copied ✓"; setTimeout(function () { b.textContent = o; }, 1000); }; });
      $(r, "#cvs").innerHTML = [92, 80, 65, 50, 38, 26, 16].map(function (l) { var c = hex(H[0], H[1], l); return '<button type="button" title="' + c + '" data-c="' + c + '" style="flex:1;height:54px;border:0;background:' + c + ';cursor:pointer"></button>'; }).join(""); $$($(r, "#cvs"), "button").forEach(function (b) { b.onclick = function () { $(r, "#cv2").value = b.dataset.c.toUpperCase(); $(r, "#cv1").value = b.dataset.c; render(b.dataset.c); }; }); }
    $(r, "#cv1").addEventListener("input", function (e) { $(r, "#cv2").value = e.target.value.toUpperCase(); render(e.target.value); }); $(r, "#cv2").addEventListener("input", function (e) { var v = e.target.value.trim(); if (v && v[0] !== "#") v = "#" + v; if (/^#[0-9a-f]{6}$/i.test(v)) { $(r, "#cv1").value = v.toLowerCase(); render(v); } }); render("#075bff");
  };

  T["slug-maker"] = function (r) {
    r.innerHTML = '<div class="tl-grid"><div>' + field("sg1", "Page title", "text", "How to Price Your Services in 2026!") + '<label class="check"><input type="checkbox" id="sg2" checked> <span>Drop small words (a, the, of)</span></label></div><div class="tl-out"><label>Slug</label><pre class="tl-result mono" id="sgo"></pre><div class="tl-actions"><button class="tl-btn" id="sgc">Copy</button></div></div></div>';
    var stop = "a an the of and or to for in on at is are".split(" ");
    on(r, "input", function () { var w = $(r, "#sg1").value.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9\s-]/g, " ").split(/[\s-]+/).filter(Boolean); if ($(r, "#sg2").checked) { var f = w.filter(function (x) { return stop.indexOf(x) < 0; }); if (f.length) w = f; } $(r, "#sgo").textContent = w.join("-"); });
    copyBtn(r, "#sgc", function () { return $(r, "#sgo").textContent; });
  };

  T["freelance-rate-calculator"] = function (r) {
    r.innerHTML = '<div class="tl-grid"><div>' + field("fr1", "Monthly income you want (Rs)", "number", "60000") + field("fr2", "Monthly costs: tools, internet, software (Rs)", "number", "6000") + '<div class="tl-row">' + field("fr3", "Billable hours per week", "number", "20") + field("fr4", "Weeks off per year", "number", "4") + "</div>" + field("fr5", "Tax to set aside (%)", "number", "15") + '</div><div class="tl-out"><label>Rate you need</label><div class="kpis" id="fro"></div><p class="tl-hint">A planning aid, not tax advice. Billable hours are fewer than hours worked because finding clients and admin are unpaid.</p></div></div>';
    on(r, "input", function () {
      var inc = num($(r, "#fr1").value), c = num($(r, "#fr2").value), h = num($(r, "#fr3").value), w = 52 - num($(r, "#fr4").value), t = num($(r, "#fr5").value) / 100, gross = (inc + c) / (1 - Math.min(t, .9)), hrs = h * w / 12;
      if (hrs <= 0) { $(r, "#fro").innerHTML = ""; return; } var hr = gross / hrs;
      $(r, "#fro").innerHTML = '<div class="hi"><small>Hourly rate</small><b>' + rs(hr) + "</b></div><div><small>Day rate (6 hours)</small><b>" + rs(hr * 6) + "</b></div><div><small>Month before tax and costs</small><b>" + rs(gross) + "</b></div><div><small>Billable hours a month</small><b>" + hrs.toFixed(0) + "</b></div>";
    });
  };

  T["break-even-calculator"] = function (r) {
    r.innerHTML = '<div class="tl-grid"><div>' + field("be1", "Fixed costs per month (Rs)", "number", "40000") + '<div class="tl-row">' + field("be2", "Price per unit (Rs)", "number", "500") + field("be3", "Variable cost per unit (Rs)", "number", "300") + '</div></div><div class="tl-out"><label>Result</label><div class="kpis" id="beo"></div><p class="tl-hint" id="bed"></p></div></div>';
    on(r, "input", function () {
      var f = num($(r, "#be1").value), p = num($(r, "#be2").value), v = num($(r, "#be3").value), cm = p - v;
      if (cm <= 0) { $(r, "#beo").innerHTML = ""; $(r, "#bed").textContent = "The price must be higher than the variable cost per unit."; return; }
      var u = Math.ceil(f / cm); $(r, "#beo").innerHTML = '<div class="hi"><small>Units to sell</small><b>' + u.toLocaleString("en-IN") + "</b></div><div><small>Revenue needed</small><b>" + rs(u * p) + "</b></div><div><small>Profit per unit</small><b>" + rs(cm) + "</b></div>"; $(r, "#bed").textContent = "Every unit above " + u + " adds " + rs(cm) + " of profit.";
    });
  };

  T["pomodoro-timer"] = function (r) {
    r.innerHTML = '<div class="tl-grid"><div><div class="tl-row">' + field("po1", "Focus (minutes)", "number", "25", 'min="1" max="120"') + field("po2", "Break (minutes)", "number", "5", 'min="1" max="60"') + '</div><div class="tl-actions"><button class="tl-btn" id="pos">Start</button><button class="tl-btn ghost" id="por">Reset</button></div></div><div class="tl-out"><label id="pol">Ready</label><div class="tl-result" id="poo" style="font-size:54px;font-weight:800;letter-spacing:.04em">25:00</div><p class="tl-hint" id="pod">Blocks done today: 0</p></div></div>';
    var left = 0, mode = "focus", timer = null, count = parseInt(localStorage.getItem("an_pomo_" + new Date().toDateString()) || "0", 10) || 0;
    function show() { var m = Math.floor(left / 60), s = left % 60; $(r, "#poo").textContent = (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s; document.title = (timer ? $(r, "#poo").textContent + " | " : "") + "Pomodoro Focus Timer"; $(r, "#pod").textContent = "Blocks done today: " + count; }
    function beep() { try { var a = new (window.AudioContext || window.webkitAudioContext)(), o = a.createOscillator(); o.frequency.value = 660; o.connect(a.destination); o.start(); setTimeout(function () { o.stop(); }, 350); } catch (e) {} }
    function tick() { left--; if (left <= 0) { beep(); if (mode === "focus") { count++; localStorage.setItem("an_pomo_" + new Date().toDateString(), count); mode = "break"; left = Math.max(1, num($(r, "#po2").value)) * 60; $(r, "#pol").textContent = "Break time"; } else { mode = "focus"; left = Math.max(1, num($(r, "#po1").value)) * 60; $(r, "#pol").textContent = "Focus"; } } show(); }
    $(r, "#pos").addEventListener("click", function () { if (timer) { clearInterval(timer); timer = null; this.textContent = "Resume"; show(); return; } if (!left) { mode = "focus"; left = Math.max(1, num($(r, "#po1").value)) * 60; } $(r, "#pol").textContent = mode === "focus" ? "Focus" : "Break time"; timer = setInterval(tick, 1000); this.textContent = "Pause"; show(); });
    $(r, "#por").addEventListener("click", function () { clearInterval(timer); timer = null; left = Math.max(1, num($(r, "#po1").value)) * 60; mode = "focus"; $(r, "#pos").textContent = "Start"; $(r, "#pol").textContent = "Ready"; show(); });
    left = 25 * 60; show();
  };

  T["email-signature-generator"] = function (r) {
    r.innerHTML = '<div class="tl-grid"><div>' + field("es1", "Name", "text", "Priya Selvam") + field("es2", "Role", "text", "UI designer") + '<div class="tl-row">' + field("es3", "Phone", "text", "+91 98765 43210") + field("es4", "Email", "email", "priya@example.com") + "</div>" + field("es5", "Website", "text", "example.com") + field("es6", "Colour", "color", "#075bff") + '</div><div class="tl-out"><label>Preview</label><div id="eso" style="background:#fff;border:1px solid #e6ecf4;border-radius:12px;padding:18px"></div><div class="tl-actions"><button class="tl-btn" id="esc">Copy signature</button></div><p class="tl-hint">After copying, paste it into the Signature box in your email settings.</p></div></div>';
    on(r, "input", function () { var g = function (i) { return esc($(r, "#" + i).value.trim()); }, c = $(r, "#es6").value, w = g("es5"); $(r, "#eso").innerHTML = '<div style="font-family:Arial,sans-serif;font-size:14px;color:#333;line-height:1.5;border-left:4px solid ' + c + ';padding-left:12px"><b style="font-size:16px;color:#111">' + g("es1") + '</b><br><span style="color:' + c + '">' + g("es2") + "</span><br>" + g("es3") + "<br>" + g("es4") + (w ? '<br><a href="https://' + w.replace(/^https?:\/\//, "") + '" style="color:' + c + '">' + w + "</a>" : "") + "</div>"; });
    $(r, "#esc").addEventListener("click", function () { var b = this, n = $(r, "#eso"), rg = document.createRange(); rg.selectNodeContents(n); var s = window.getSelection(); s.removeAllRanges(); s.addRange(rg); try { document.execCommand("copy"); } catch (e) {} s.removeAllRanges(); var o = b.textContent; b.textContent = "Copied ✓"; setTimeout(function () { b.textContent = o; }, 1500); });
  };

  var el = document.querySelector("[data-tool]");
  if (el && T[el.getAttribute("data-tool")]) T[el.getAttribute("data-tool")](el);
})();
