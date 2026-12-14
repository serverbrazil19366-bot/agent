/* Astra Nexora assistant: a small chat window that answers visitor questions. Server side keeps the key. */
(function () {
  if (window.__anChat || /^\/(admin|login|register)/.test(location.pathname)) return; window.__anChat = 1;
  var css = document.createElement("style");
  css.textContent = ".anc-b{position:fixed;left:18px;bottom:18px;z-index:9990;background:#075BFF;color:#fff;border:0;border-radius:999px;padding:12px 18px;font:600 14px system-ui,sans-serif;cursor:pointer;box-shadow:0 10px 30px rgba(7,91,255,.35);display:flex;gap:8px;align-items:center}.anc-w{position:fixed;left:18px;bottom:74px;z-index:9991;width:360px;max-width:calc(100vw - 36px);height:480px;max-height:calc(100vh - 110px);background:#fff;border-radius:18px;box-shadow:0 18px 60px rgba(8,20,50,.35);display:none;flex-direction:column;overflow:hidden;font:14px/1.5 system-ui,sans-serif;color:#0b1b3a}.anc-w.o{display:flex}.anc-h{background:#0b1b3a;color:#fff;padding:12px 14px;display:flex;justify-content:space-between;align-items:center}.anc-h b{font-size:15px}.anc-h button{background:none;border:0;color:#fff;font-size:20px;cursor:pointer}.anc-m{flex:1;overflow:auto;padding:12px;background:#f4f7fd}.anc-m div{margin:0 0 8px;padding:9px 12px;border-radius:14px;max-width:88%;white-space:pre-wrap;word-wrap:break-word}.anc-m .u{background:#075BFF;color:#fff;margin-left:auto;border-bottom-right-radius:4px}.anc-m .a{background:#fff;border:1px solid #dfe7f6;border-bottom-left-radius:4px}.anc-m a{color:#075BFF}.anc-m .u a{color:#fff}.anc-q{display:flex;gap:6px;flex-wrap:wrap;padding:0 12px 8px;background:#f4f7fd}.anc-q button{background:#fff;border:1px solid #cfe0ff;color:#075BFF;border-radius:999px;padding:5px 11px;font:12px system-ui;cursor:pointer}.anc-f{display:flex;gap:8px;padding:10px;border-top:1px solid #e6ecf7}.anc-f input{flex:1;border:1px solid #cfd9ee;border-radius:999px;padding:9px 14px;font:14px system-ui;outline:none}.anc-f button{background:#075BFF;color:#fff;border:0;border-radius:999px;padding:0 16px;font:600 14px system-ui;cursor:pointer}.anc-s{padding:0 12px 8px;background:#f4f7fd;font-size:12px;color:#5b6b8a}@media(max-width:480px){.anc-b span{display:none}}";
  document.head.appendChild(css);
  var hist = [], busy = false;
  var btn = document.createElement("button"); btn.className = "anc-b"; btn.setAttribute("aria-label", "Chat with us"); btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-5.4A8 8 0 1 1 21 12z"/></svg><span>Ask us</span>';
  var box = document.createElement("div"); box.className = "anc-w"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Astra Nexora assistant");
  box.innerHTML = '<div class="anc-h"><b>Astra Nexora assistant</b><button type="button" aria-label="Close">&times;</button></div><div class="anc-m" aria-live="polite"></div><div class="anc-q"></div><div class="anc-s">AI answers can be wrong. For anything important, <a href="https://wa.me/918838417707" target="_blank" rel="noopener">WhatsApp us</a>.</div><form class="anc-f"><input type="text" maxlength="500" placeholder="Type your question" aria-label="Your question"><button type="submit">Send</button></form>';
  document.body.appendChild(btn); document.body.appendChild(box);
  var msgs = box.querySelector(".anc-m"), form = box.querySelector("form"), inp = form.querySelector("input"), qs = box.querySelector(".anc-q");
  function esc(s) { return s.replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); }
  function fmt(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/(^|[\s(])(\/[a-z0-9][a-z0-9\-\/#]*)/gi, '$1<a href="$2">$2</a>'); }
  function add(role, text) { var d = document.createElement("div"); d.className = role === "user" ? "u" : "a"; d.innerHTML = fmt(text); msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight; return d; }
  function send(text) {
    if (busy || !text.trim()) return; busy = true; qs.style.display = "none";
    add("user", text); hist.push({ role: "user", text: text });
    var wait = add("bot", "...");
    fetch("/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages: hist }) })
      .then(function (r) { return r.json(); }).then(function (j) { wait.innerHTML = fmt(j.reply || "Sorry, try again."); hist.push({ role: "bot", text: j.reply || "" }); })
      .catch(function () { wait.innerHTML = "Sorry, I could not connect. Please WhatsApp us on +91 88384 17707."; })
      .then(function () { busy = false; msgs.scrollTop = msgs.scrollHeight; });
  }
  ["How does hiring a freelancer work?", "How can I earn here?", "How do refunds work?", "I need a website"].forEach(function (q) { var b = document.createElement("button"); b.type = "button"; b.textContent = q; b.onclick = function () { send(q); }; qs.appendChild(b); });
  btn.onclick = function () { box.classList.toggle("o"); if (box.classList.contains("o")) { if (!msgs.children.length) add("bot", "Hi! I can answer questions about hiring freelancers, selling, buying and our services. What would you like to know?"); inp.focus(); } };
  box.querySelector(".anc-h button").onclick = function () { box.classList.remove("o"); };
  form.onsubmit = function (e) { e.preventDefault(); var t = inp.value; inp.value = ""; send(t); };
})();
