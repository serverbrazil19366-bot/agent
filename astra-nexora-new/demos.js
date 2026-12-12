/* Interactive product demos. Sample data only; saved in the visitor's own browser (localStorage), never sent anywhere. */
(function () {
  var $ = function (r, s) { return r.querySelector(s); }, $$ = function (r, s) { return [].slice.call(r.querySelectorAll(s)); };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function load(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function day(n) { var d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }
  var D = {};

  D.leadreach = function (r) {
    var K = "anx_demo_leadreach", ST = ["New", "Contacted", "Proposal sent", "Won"];
    var seed = [{ n: "Anita R.", s: "WhatsApp", v: "Website redesign", st: 0, f: day(1) }, { n: "Karthik S.", s: "Website form", v: "SEO", st: 1, f: day(-1) }, { n: "Meera & Co.", s: "Referral", v: "Social media", st: 2, f: day(3) }];
    var L = load(K, seed);
    r.innerHTML = '<div class="demo-note">Sample data. Add your own leads and move them along. Everything stays in your browser.</div>' +
      '<form class="demo-form" id="lf"><input name="n" placeholder="Lead name" required maxlength="60"><select name="s"><option>Website form</option><option>WhatsApp</option><option>Phone call</option><option>Instagram</option><option>Referral</option></select><input name="v" placeholder="Interested in…" maxlength="60"><input name="f" type="date" value="' + day(2) + '"><button class="tl-btn">+ Add lead</button></form>' +
      '<div class="kanban" id="kb"></div><div class="demo-foot"><span id="ks"></span><button class="tl-btn ghost" id="kr" type="button">Reset sample data</button></div>';
    function draw() {
      var today = day(0);
      $(r, "#kb").innerHTML = ST.map(function (s, i) {
        var cards = L.map(function (x, idx) { return [x, idx]; }).filter(function (p) { return p[0].st === i; }).map(function (p) {
          var x = p[0], o = x.f && x.f < today && i < 3;
          return '<div class="kcard' + (o ? " late" : "") + '"><b>' + esc(x.n) + "</b><span>" + esc(x.v || "—") + " · " + esc(x.s) + "</span><small>" + (x.f ? (o ? "⚠ Follow-up overdue: " : "Follow up: ") + x.f : "") + '</small><div class="kbtn">' + (i > 0 ? '<button data-a="b" data-i="' + p[1] + '" aria-label="Move back">←</button>' : "") + (i < 3 ? '<button data-a="f" data-i="' + p[1] + '" aria-label="Move forward">→</button>' : "") + '<button data-a="d" data-i="' + p[1] + '" aria-label="Delete">×</button></div></div>';
        }).join("");
        return '<div class="kcol"><h4>' + s + " <em>" + L.filter(function (x) { return x.st === i; }).length + "</em></h4>" + (cards || '<p class="kempty">Nothing here</p>') + "</div>";
      }).join("");
      var won = L.filter(function (x) { return x.st === 3; }).length; $(r, "#ks").textContent = L.length + " leads · " + won + " won · " + L.filter(function (x) { return x.f && x.f < today && x.st < 3; }).length + " follow-ups overdue";
      save(K, L);
    }
    r.addEventListener("click", function (e) { var b = e.target.closest("button[data-a]"); if (!b) return; var i = +b.dataset.i; if (b.dataset.a === "f") L[i].st++; else if (b.dataset.a === "b") L[i].st--; else L.splice(i, 1); draw(); });
    $(r, "#lf").addEventListener("submit", function (e) { e.preventDefault(); var f = new FormData(e.target); L.unshift({ n: f.get("n"), s: f.get("s"), v: f.get("v"), st: 0, f: f.get("f") }); e.target.reset(); draw(); });
    $(r, "#kr").onclick = function () { L = JSON.parse(JSON.stringify(seed)); draw(); };
    draw();
  };

  D["astra-booking"] = function (r) {
    var K = "anx_demo_booking", slots = []; for (var h = 9; h < 17; h++) { slots.push(h + ":00"); slots.push(h + ":30"); }
    var seed = {}; seed[day(0)] = { "10:00": { p: "Rahul", t: "Session" }, "11:30": { p: "Divya", t: "Cleaning" } };
    var B = load(K, seed), cur = day(0);
    r.innerHTML = '<div class="demo-note">Sample appointment book. Click a free slot to book it, then preview the reminder message. Nothing leaves your browser.</div>' +
      '<div class="booking"><div><div class="tl-row"><div class="tl-f"><label for="dd">Date</label><input id="dd" type="date" value="' + cur + '"></div><div class="tl-f"><label for="dc">Business name</label><input id="dc" value="Smile Care Booking"></div></div><div class="slots" id="sl"></div></div>' +
      '<div class="tl-out"><label>Booking</label><div id="bk" class="tl-result" style="min-height:90px">Select a free slot.</div><label style="margin-top:14px">Reminder message preview</label><pre class="tl-result prompt" id="rm">–</pre><div class="tl-actions"><button class="tl-btn" id="rc" type="button">Copy message</button><button class="tl-btn ghost" id="rr" type="button">Reset sample</button></div></div></div>';
    var sel = null;
    function msg(t, p, tr, c) { return "Hello " + p + ", this is a reminder of your " + tr.toLowerCase() + " appointment at " + c + " on " + cur + " at " + t + ". Reply YES to confirm or tell us if you need to change the time."; }
    function draw() {
      var d = B[cur] || {};
      $(r, "#sl").innerHTML = slots.map(function (t) { var b = d[t]; return '<button type="button" class="slot' + (b ? " busy" : "") + (sel === t ? " sel" : "") + '" data-t="' + t + '">' + t + (b ? "<small>" + esc(b.p) + "</small>" : "<small>Free</small>") + "</button>"; }).join("");
      var bk = $(r, "#bk"), c = $(r, "#dc").value;
      if (sel && d[sel]) { bk.innerHTML = "<b>" + sel + "</b> · " + esc(d[sel].p) + " · " + esc(d[sel].t) + '<br><button class="tl-btn ghost" id="cx" type="button" style="margin-top:10px">Cancel this booking</button>'; $(r, "#rm").textContent = msg(sel, d[sel].p, d[sel].t, c); }
      else if (sel) { bk.innerHTML = '<form id="bf" class="demo-form" style="grid-template-columns:1fr"><b>Book ' + sel + '</b><input name="p" placeholder="Customer name" required maxlength="50"><select name="t"><option>Session</option><option>Cleaning</option><option>Filling</option><option>Consultation</option><option>Follow-up</option></select><button class="tl-btn">Confirm booking</button></form>'; $(r, "#rm").textContent = "–"; }
      else { bk.textContent = "Select a free slot."; $(r, "#rm").textContent = "–"; }
      save(K, B);
    }
    r.addEventListener("click", function (e) { var s = e.target.closest(".slot"); if (s) { sel = s.dataset.t; draw(); } if (e.target.id === "cx") { delete B[cur][sel]; sel = null; draw(); } });
    r.addEventListener("submit", function (e) { if (e.target.id !== "bf") return; e.preventDefault(); var f = new FormData(e.target); (B[cur] = B[cur] || {})[sel] = { p: f.get("p"), t: f.get("t") }; draw(); });
    $(r, "#dd").addEventListener("input", function (e) { cur = e.target.value || cur; sel = null; draw(); }); $(r, "#dc").addEventListener("input", draw);
    $(r, "#rr").onclick = function () { B = JSON.parse(JSON.stringify(seed)); cur = day(0); $(r, "#dd").value = cur; sel = null; draw(); };
    $(r, "#rc").onclick = function () { var t = $(r, "#rm").textContent; if (navigator.clipboard) navigator.clipboard.writeText(t); this.textContent = "Copied ✓"; var b = this; setTimeout(function () { b.textContent = "Copy message"; }, 1400); };
    draw();
  };
  var el = document.querySelector("[data-demo]"); if (el && D[el.dataset.demo]) D[el.dataset.demo](el);
})();
