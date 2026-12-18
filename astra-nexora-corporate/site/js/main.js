/* Astra Nexora — site behaviour. No framework, no external dependencies. */
(function () {
    "use strict";

    /* Integration point for the contact form.
       Set FORM_ENDPOINT to a form service URL that accepts a JSON POST
       (for example Formspree, Basin or your own API). While it is empty the
       form never claims to send anything: it offers WhatsApp and email instead.
       See README.md → "Contact form". */
    var FORM_ENDPOINT = "";
    var WHATSAPP = "918838417707";
    var EMAIL = "astranexora.connect@gmail.com";

    var doc = document.documentElement;
    doc.classList.add("js");

    /* ---------- year ---------- */
    document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

    /* ---------- header shadow ---------- */
    var header = document.querySelector(".site-header");
    function onScroll() { if (header) header.classList.toggle("scrolled", window.scrollY > 8); }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    /* ---------- mobile menu ---------- */
    var menuBtn = document.querySelector(".menu-btn");
    var mnav = document.getElementById("mnav");
    function setMenu(open) {
        if (!menuBtn || !mnav) return;
        menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
        menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
        mnav.classList.toggle("open", open);
        document.body.classList.toggle("menu-open", open);
        if (open) mnav.removeAttribute("inert"); else mnav.setAttribute("inert", "");
    }
    if (menuBtn && mnav) {
        setMenu(false);
        menuBtn.addEventListener("click", function () { setMenu(menuBtn.getAttribute("aria-expanded") !== "true"); });
        mnav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
        document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
        window.addEventListener("resize", function () { if (window.innerWidth > 1040) setMenu(false); });
    }

    /* ---------- dropdown (click / keyboard) ---------- */
    document.querySelectorAll(".nav-drop").forEach(function (drop) {
        var btn = drop.querySelector("button");
        btn.addEventListener("click", function () {
            var open = !drop.classList.contains("open");
            drop.classList.toggle("open", open);
            btn.setAttribute("aria-expanded", open ? "true" : "false");
        });
        document.addEventListener("click", function (e) {
            if (!drop.contains(e.target)) { drop.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); }
        });
        drop.addEventListener("keydown", function (e) {
            if (e.key === "Escape") { drop.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); btn.focus(); }
        });
    });

    /* ---------- scroll reveal (content stays visible without JS or IO) ---------- */
    var reveals = document.querySelectorAll("[data-reveal]");
    if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
        }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });
        reveals.forEach(function (el) {
            var r = el.getBoundingClientRect();
            if (r.top < window.innerHeight) el.classList.add("in"); else io.observe(el);
        });
    } else {
        reveals.forEach(function (el) { el.classList.add("in"); });
    }

    /* ---------- filter + search lists (insights, marketplace, store) ---------- */
    document.querySelectorAll("[data-filter-list]").forEach(function (scope) {
        var items = scope.querySelectorAll("[data-item]");
        var chips = scope.querySelectorAll("[data-filter]");
        var input = scope.querySelector("[data-search]");
        var empty = scope.querySelector(".empty");
        var count = scope.querySelector("[data-count]");
        var active = "all";
        function apply() {
            var q = input ? input.value.trim().toLowerCase() : "";
            var shown = 0;
            items.forEach(function (it) {
                var okCat = active === "all" || (it.getAttribute("data-cat") || "").split(" ").indexOf(active) !== -1;
                var okQ = !q || (it.getAttribute("data-text") || it.textContent).toLowerCase().indexOf(q) !== -1;
                var show = okCat && okQ;
                it.hidden = !show;
                if (show) shown++;
            });
            if (empty) empty.classList.toggle("show", shown === 0);
            if (count) count.textContent = shown + (shown === 1 ? " result" : " results");
        }
        chips.forEach(function (c) {
            c.addEventListener("click", function () {
                active = c.getAttribute("data-filter");
                chips.forEach(function (x) { x.setAttribute("aria-pressed", x === c ? "true" : "false"); });
                apply();
            });
        });
        if (input) input.addEventListener("input", apply);
        apply();
    });

    /* ---------- table of contents highlight ---------- */
    var tocLinks = document.querySelectorAll(".toc a");
    if (tocLinks.length && "IntersectionObserver" in window) {
        var map = {};
        tocLinks.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
        var tio = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) {
                    tocLinks.forEach(function (a) { a.classList.remove("on"); });
                    var a = map[en.target.id];
                    if (a) a.classList.add("on");
                }
            });
        }, { rootMargin: "-20% 0px -70% 0px" });
        Object.keys(map).forEach(function (id) { var h = document.getElementById(id); if (h) tio.observe(h); });
    }

    /* ---------- contact form ---------- */
    var form = document.getElementById("contact-form");
    if (form) {
        var status = document.getElementById("form-status");
        var params = new URLSearchParams(window.location.search);
        var topic = params.get("topic");
        var sel = form.querySelector("#f-interest");
        if (topic && sel) {
            for (var i = 0; i < sel.options.length; i++) { if (sel.options[i].value === topic) sel.value = topic; }
        }
        var item = params.get("item");
        var msg = form.querySelector("#f-message");
        if (item && msg && !msg.value) msg.value = "I'd like to know when \"" + item + "\" is available.";

        var rules = {
            "f-name": function (v) { return v.trim().length >= 2 || "Please enter your name."; },
            "f-email": function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || "Please enter a valid email address, like name@company.com."; },
            "f-phone": function (v) { return !v.trim() || /^[+0-9 ()-]{7,20}$/.test(v.trim()) || "Please enter a valid phone number, or leave it empty."; },
            "f-interest": function (v) { return !!v || "Please choose what you'd like to talk about."; },
            "f-message": function (v) { return v.trim().length >= 10 || "Please tell us a little more (at least 10 characters)."; },
            "f-consent": function (v, el) { return el.checked || "Please confirm we can use these details to reply to you."; }
        };

        function check(el) {
            var rule = rules[el.id];
            if (!rule) return true;
            var res = rule(el.value, el);
            var field = el.closest(".field") || el.closest(".check");
            var err = document.getElementById(el.id + "-err");
            var ok = res === true;
            if (field) field.classList.toggle("invalid", !ok);
            el.setAttribute("aria-invalid", ok ? "false" : "true");
            if (err) err.textContent = ok ? "" : res;
            return ok;
        }

        Object.keys(rules).forEach(function (id) {
            var el = document.getElementById(id);
            if (!el) return;
            el.addEventListener("blur", function () { if (el.value || el.type === "checkbox") check(el); });
            el.addEventListener("input", function () { if (el.getAttribute("aria-invalid") === "true") check(el); });
            el.addEventListener("change", function () { if (el.getAttribute("aria-invalid") === "true") check(el); });
        });

        function show(kind, html) {
            status.className = "form-status show " + kind;
            status.innerHTML = html;
            status.focus();
        }

        form.addEventListener("submit", function (e) {
            e.preventDefault();
            var firstBad = null;
            Object.keys(rules).forEach(function (id) {
                var el = document.getElementById(id);
                if (el && !check(el) && !firstBad) firstBad = el;
            });
            if (firstBad) {
                show("error", "<strong>Please check the highlighted fields.</strong> Nothing has been sent.");
                firstBad.focus();
                return;
            }
            var data = {
                name: form["f-name"].value.trim(),
                email: form["f-email"].value.trim(),
                phone: form["f-phone"].value.trim(),
                company: form["f-company"].value.trim(),
                interest: sel ? sel.options[sel.selectedIndex].text : "",
                message: form["f-message"].value.trim()
            };
            var text = "Hello Astra Nexora, I'm " + data.name + (data.company ? " from " + data.company : "") + ".\n" +
                "Topic: " + data.interest + "\n\n" + data.message + "\n\nEmail: " + data.email + (data.phone ? "\nPhone: " + data.phone : "");
            var wa = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(text);
            var mail = "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Enquiry: " + data.interest) + "&body=" + encodeURIComponent(text);
            var fallback = '<div class="actions"><a class="btn btn-primary btn-sm" href="' + wa + '" rel="noopener" target="_blank">Send on WhatsApp</a>' +
                '<a class="btn btn-ghost btn-sm" href="' + mail + '">Send by email</a></div>';

            if (!FORM_ENDPOINT) {
                show("info", "<strong>Your message is ready, but it has not been sent yet.</strong> Our online form service isn't connected, " +
                    "so please send it with one of these buttons. Your details are already filled in." + fallback);
                return;
            }
            var btn = form.querySelector("button[type=submit]");
            btn.disabled = true;
            btn.textContent = "Sending…";
            fetch(FORM_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(data) })
                .then(function (r) {
                    if (!r.ok) throw new Error("status " + r.status);
                    form.reset();
                    show("info", "<strong>Thank you, your message has been sent.</strong> We'll reply by email or WhatsApp.");
                })
                .catch(function () {
                    show("error", "<strong>We couldn't send your message.</strong> Please try again, or send it directly:" + fallback);
                })
                .then(function () { btn.disabled = false; btn.textContent = "Send message"; });
        });
    }

    /* ---------- v2 motion ---------- */
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // reading progress bar
    var bar = document.createElement("div");
    bar.className = "progress"; bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);
    function prog() {
        var h = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.setProperty("--p", h > 0 ? Math.min(1, window.scrollY / h).toFixed(4) : 0);
    }
    window.addEventListener("scroll", prog, { passive: true }); prog();

    // card spotlight follows the pointer
    document.addEventListener("pointermove", function (e) {
        var c = e.target.closest && e.target.closest("[data-spot]");
        if (!c) return;
        var r = c.getBoundingClientRect();
        c.style.setProperty("--sx", (e.clientX - r.left) + "px");
        c.style.setProperty("--sy", (e.clientY - r.top) + "px");
    }, { passive: true });

    // hero parallax
    var heroEl = document.querySelector(".hero");
    var art = document.querySelector(".hero .art");
    if (heroEl && art && !reduce && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        heroEl.addEventListener("pointermove", function (e) {
            var r = heroEl.getBoundingClientRect();
            art.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
            art.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
        });
        heroEl.addEventListener("pointerleave", function () { art.style.setProperty("--mx", 0); art.style.setProperty("--my", 0); });
    }

    // stagger delays only while revealing, so hover transitions stay instant
    document.querySelectorAll("[data-reveal][style*='--d']").forEach(function (el) {
        var mo = new MutationObserver(function () {
            if (el.classList.contains("in")) {
                el.style.transitionDelay = getComputedStyle(el).getPropertyValue("--d");
                setTimeout(function () { el.style.transitionDelay = ""; }, 1200);
                mo.disconnect();
            }
        });
        mo.observe(el, { attributes: true, attributeFilter: ["class"] });
    });

    // process line draws when it scrolls into view
    document.querySelectorAll("[data-line]").forEach(function (el) {
        if (!("IntersectionObserver" in window) || reduce) { el.classList.add("line-in"); return; }
        var o = new IntersectionObserver(function (en) {
            if (en[0].isIntersecting) { el.classList.add("line-in"); o.disconnect(); }
        }, { threshold: 0.35 });
        o.observe(el);
    });

    // product spotlight tabs
    document.querySelectorAll(".spot .tabs").forEach(function (list) {
        var tabs = Array.prototype.slice.call(list.querySelectorAll("[role=tab]"));
        function show(t, focus) {
            tabs.forEach(function (x) {
                var on = x === t;
                x.setAttribute("aria-selected", on ? "true" : "false");
                x.tabIndex = on ? 0 : -1;
                document.getElementById(x.getAttribute("aria-controls")).hidden = !on;
            });
            if (focus) t.focus();
        }
        tabs.forEach(function (t, i) {
            t.addEventListener("click", function () { show(t); });
            t.addEventListener("keydown", function (e) {
                var n = null;
                if (e.key === "ArrowRight") n = tabs[(i + 1) % tabs.length];
                if (e.key === "ArrowLeft") n = tabs[(i - 1 + tabs.length) % tabs.length];
                if (n) { e.preventDefault(); show(n, true); }
            });
        });
    });

    /* =================== v3: interactive layer =================== */
    var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    var isHome = document.body.getAttribute("data-page") === "home";

    // ---- preloader + ready gate (hero animates in once ready) ----
    function ready() { document.documentElement.classList.add("ready"); }
    if (isHome && !reduce) {
        var seen = false;
        try { seen = sessionStorage.getItem("an_pre") === "1"; } catch (e) {}
        if (!seen) {
            var pre = document.createElement("div");
            pre.className = "pre"; pre.setAttribute("aria-hidden", "true");
            pre.innerHTML = '<div class="pre-in"><img src="assets/brand/an-mark-white.webp" width="360" height="289" alt=""><div class="pre-bar"><i></i></div></div>';
            document.body.appendChild(pre);
            setTimeout(function () {
                pre.classList.add("out"); ready();
                try { sessionStorage.setItem("an_pre", "1"); } catch (e) {}
                setTimeout(function () { pre.remove(); }, 800);
            }, 1150);
        } else { setTimeout(ready, 60); }
    } else { ready(); }
    setTimeout(ready, 2600); // safety net

    // ---- scroll-scrubbed statement ----
    document.querySelectorAll("[data-scrub]").forEach(function (el) {
        var words = el.querySelectorAll(".sw");
        if (reduce) return;
        el.classList.add("scrub");
        function upd() {
            var r = el.getBoundingClientRect(), vh = window.innerHeight;
            var p = (vh * 0.82 - r.top) / (r.height + vh * 0.25);
            p = Math.max(0, Math.min(1, p));
            var n = Math.round(p * words.length);
            words.forEach(function (w, i) { w.classList.toggle("on", i < n); });
        }
        window.addEventListener("scroll", upd, { passive: true }); window.addEventListener("resize", upd); upd();
    });

    // ---- services: image peek follows the cursor ----
    var rows = document.querySelectorAll(".svc[data-peek]");
    if (rows.length && fine) {
        var peek = document.createElement("div");
        peek.className = "peek"; peek.setAttribute("aria-hidden", "true");
        peek.innerHTML = "<img alt=''>"; document.body.appendChild(peek);
        var pimg = peek.querySelector("img"), px = 0, py = 0, tx = 0, ty = 0, raf = null;
        function loop() {
            px += (tx - px) * 0.16; py += (ty - py) * 0.16;
            peek.style.transform = "translate3d(" + (px + 28) + "px," + (py - 110) + "px,0) scale(1)";
            raf = peek.classList.contains("on") || Math.abs(tx - px) > 0.5 ? requestAnimationFrame(loop) : null;
        }
        rows.forEach(function (row) {
            row.addEventListener("pointerenter", function (e) {
                pimg.src = row.getAttribute("data-peek"); tx = px = e.clientX; ty = py = e.clientY;
                peek.classList.add("on"); if (!raf) raf = requestAnimationFrame(loop);
            });
            row.addEventListener("pointermove", function (e) { tx = e.clientX; ty = e.clientY; });
            row.addEventListener("pointerleave", function () { peek.classList.remove("on"); });
        });
    }

    // ---- industries rail: buttons + drag ----
    document.querySelectorAll(".rail").forEach(function (rail) {
        var sec = rail.closest("section");
        sec.querySelectorAll("[data-rail]").forEach(function (b) {
            b.addEventListener("click", function () {
                rail.scrollBy({ left: parseInt(b.getAttribute("data-rail"), 10) * 340, behavior: reduce ? "auto" : "smooth" });
            });
        });
        rail.addEventListener("keydown", function (e) {
            if (e.key === "ArrowRight") rail.scrollBy({ left: 340, behavior: "smooth" });
            if (e.key === "ArrowLeft") rail.scrollBy({ left: -340, behavior: "smooth" });
        });
        if (!fine) return;
        var down = false, sx = 0, sl = 0, moved = false;
        rail.addEventListener("pointerdown", function (e) { down = true; moved = false; sx = e.clientX; sl = rail.scrollLeft; });
        window.addEventListener("pointermove", function (e) {
            if (!down) return;
            var dx = e.clientX - sx;
            if (Math.abs(dx) > 4) { moved = true; rail.classList.add("drag"); }
            rail.scrollLeft = sl - dx;
        });
        window.addEventListener("pointerup", function () { down = false; rail.classList.remove("drag"); });
    });

    // ---- spotlight 3D tilt ----
    document.querySelectorAll(".spot-shots").forEach(function (wrap) {
        var b = wrap.querySelector(".browser");
        if (!b || reduce || !fine) return;
        wrap.addEventListener("pointermove", function (e) {
            var r = wrap.getBoundingClientRect();
            b.style.setProperty("--ry", (((e.clientX - r.left) / r.width - 0.5) * 9).toFixed(2) + "deg");
            b.style.setProperty("--rx", (-((e.clientY - r.top) / r.height - 0.5) * 7).toFixed(2) + "deg");
        });
        wrap.addEventListener("pointerleave", function () { b.style.setProperty("--ry", "0deg"); b.style.setProperty("--rx", "0deg"); });
    });

    // ---- cursor ring + magnetic buttons ----
    if (fine && !reduce) {
        var ring = document.createElement("div");
        ring.className = "ring"; ring.setAttribute("aria-hidden", "true"); document.body.appendChild(ring);
        var rx = 0, ry = 0, mx2 = 0, my2 = 0, on = false;
        document.addEventListener("pointermove", function (e) {
            mx2 = e.clientX; my2 = e.clientY;
            if (!on) { on = true; rx = mx2; ry = my2; ring.classList.add("show"); tick(); }
            var t = e.target.closest ? e.target.closest("a, button, summary, [data-cursor], input, select, textarea, label") : null;
            var lab = t && t.getAttribute ? t.getAttribute("data-cursor") : null;
            ring.classList.toggle("hov", !!t && !lab);
            ring.classList.toggle("lbl", !!lab);
            ring.textContent = lab || "";
        }, { passive: true });
        document.addEventListener("pointerleave", function () { ring.classList.remove("show"); on = false; });
        function tick() {
            rx += (mx2 - rx) * 0.22; ry += (my2 - ry) * 0.22;
            ring.style.transform = "translate3d(" + rx + "px," + ry + "px,0)";
            if (on) requestAnimationFrame(tick);
        }
        document.querySelectorAll(".btn").forEach(function (btn) {
            btn.addEventListener("pointermove", function (e) {
                var r = btn.getBoundingClientRect();
                btn.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.28).toFixed(1) + "px)";
            });
            btn.addEventListener("pointerleave", function () { btn.style.transform = ""; });
        });
    }

    // ---- hero globe (canvas, no libraries) ----
    var cv = document.querySelector(".globe");
    if (cv && cv.getContext) {
        var ctx = cv.getContext("2d"), dpr = Math.min(2, window.devicePixelRatio || 1), W = 0, H = 0, R = 0;
        var PI = Math.PI, N = 1500, pts = [], i;
        for (i = 0; i < N; i++) {
            var yy = 1 - (i / (N - 1)) * 2, rr = Math.sqrt(1 - yy * yy), th = i * 2.399963;
            pts.push([Math.cos(th) * rr, yy, Math.sin(th) * rr]);
        }
        function xyz(lat, lon) {
            var la = lat * PI / 180, lo = lon * PI / 180;
            return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)];
        }
        var HOME = { name: "Ramanathapuram", v: xyz(9.37, 78.83) };
        var CITIES = [{ name: "Chennai", v: xyz(13.08, 80.27) }, { name: "Bengaluru", v: xyz(12.97, 77.59) },
                      { name: "Hyderabad", v: xyz(17.39, 78.49) }, { name: "Mumbai", v: xyz(19.07, 72.88) },
                      { name: "Delhi", v: xyz(28.61, 77.21) }, { name: "Kolkata", v: xyz(22.57, 88.36) }];
        var CEN = xyz(18, 79);
        var LON0 = 79 * PI / 180, TILT = 0.52, A = 0, targetOff = 0, off = 0, tiltOff = 0, tTilt = 0, dragging = false, lastX = 0, vel = 0;
        var comet = { t: -1, x: 0, y: 0 }, last = 0, run = true;
        function size() {
            var r = cv.getBoundingClientRect(); W = r.width; H = r.height;
            cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            R = Math.min(W, H) * 0.34;
        }
        function rot(v, a, tl) {
            var x = v[0] * Math.cos(a) + v[2] * Math.sin(a), z = -v[0] * Math.sin(a) + v[2] * Math.cos(a), y = v[1];
            var y2 = y * Math.cos(tl) - z * Math.sin(tl), z2 = y * Math.sin(tl) + z * Math.cos(tl);
            return [x, y2, z2];
        }
        function proj(v) { return [W / 2 + v[0] * R, H / 2 - v[1] * R]; }
        function slerp(a, b, t) {
            var d = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])), o = Math.acos(d);
            if (o < 1e-4) return a.slice();
            var s = Math.sin(o), k1 = Math.sin((1 - t) * o) / s, k2 = Math.sin(t * o) / s;
            return [a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2];
        }
        function frame(ts) {
            var t = ts / 1000, dt = Math.min(0.05, (ts - last) / 1000 || 0.016); last = ts;
            if (!dragging) { vel *= 0.95; targetOff += vel; }
            off += (targetOff - off) * 0.08; tiltOff += (tTilt - tiltOff) * 0.06;
            A = -LON0 + Math.sin(t * 0.22) * 0.55 + off;
            var tl = TILT + tiltOff;
            ctx.clearRect(0, 0, W, H);
            // soft sphere body
            var g = ctx.createRadialGradient(W / 2 - R * .3, H / 2 - R * .35, R * .1, W / 2, H / 2, R * 1.05);
            g.addColorStop(0, "rgba(8,185,239,.10)"); g.addColorStop(.7, "rgba(7,91,255,.05)"); g.addColorStop(1, "rgba(7,91,255,.0)");
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(W / 2, H / 2, R * 1.02, 0, PI * 2); ctx.fill();
            ctx.strokeStyle = "rgba(7,91,255,.16)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(W / 2, H / 2, R * 1.012, 0, PI * 2); ctx.stroke();
            // dots
            for (i = 0; i < N; i++) {
                var p0 = pts[i], v = rot(p0, A, tl), z = v[2];
                var near = (p0[0] * CEN[0] + p0[1] * CEN[1] + p0[2] * CEN[2]) > 0.965;
                var xy = proj(v);
                if (z < 0) { ctx.fillStyle = "rgba(7,91,255,.07)"; ctx.fillRect(xy[0], xy[1], 1.1, 1.1); continue; }
                var a = 0.18 + 0.6 * z;
                if (near) { ctx.fillStyle = "rgba(8,185,239," + (0.55 + 0.45 * z) + ")"; ctx.beginPath(); ctx.arc(xy[0], xy[1], 1.9 + z * 0.7, 0, PI * 2); ctx.fill(); }
                else { ctx.fillStyle = "rgba(7,91,255," + a + ")"; ctx.beginPath(); ctx.arc(xy[0], xy[1], 0.9 + z * 0.7, 0, PI * 2); ctx.fill(); }
            }
            // orbit ring with satellite
            ctx.lineWidth = 1.2;
            var seg = 120, prev = null, ringTilt = 0.9;
            for (i = 0; i <= seg; i++) {
                var ang = i / seg * PI * 2, rv = [Math.cos(ang) * 1.38, Math.sin(ang) * 0.0, Math.sin(ang) * 1.38];
                var q = rot(rot([rv[0], rv[1], rv[2]], 0.5, ringTilt), A * 0.15, tl * 0.6), pp = proj(q);
                if (prev) { ctx.strokeStyle = q[2] > 0 ? "rgba(8,185,239,.55)" : "rgba(8,185,239,.14)"; ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(pp[0], pp[1]); ctx.stroke(); }
                prev = pp;
            }
            var sa = t * 0.6, sv = rot(rot([Math.cos(sa) * 1.38, 0, Math.sin(sa) * 1.38], 0.5, ringTilt), A * 0.15, tl * 0.6), sp = proj(sv);
            ctx.fillStyle = sv[2] > 0 ? "#075BFF" : "rgba(7,91,255,.3)"; ctx.beginPath(); ctx.arc(sp[0], sp[1], sv[2] > 0 ? 5 : 3, 0, PI * 2); ctx.fill();
            // arcs + pulses from home
            var hv = rot(HOME.v, A, tl);
            CITIES.forEach(function (c, ci) {
                var pulse = ((t * 0.28 + ci * 0.17) % 1), steps = 40, lastPt = null;
                for (var s = 0; s <= steps; s++) {
                    var u = s / steps, m = slerp(HOME.v, c.v, u), lift = 1 + Math.sin(PI * u) * 0.2;
                    var q = rot([m[0] * lift, m[1] * lift, m[2] * lift], A, tl), pp = proj(q);
                    if (lastPt && q[2] > -0.05) { ctx.strokeStyle = "rgba(7,91,255," + (0.12 + 0.3 * Math.max(0, q[2])) + ")"; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(lastPt[0], lastPt[1]); ctx.lineTo(pp[0], pp[1]); ctx.stroke(); }
                    lastPt = pp;
                }
                var pm = slerp(HOME.v, c.v, pulse), pl = 1 + Math.sin(PI * pulse) * 0.2, pq = rot([pm[0] * pl, pm[1] * pl, pm[2] * pl], A, tl), pxy = proj(pq);
                if (pq[2] > 0) { ctx.fillStyle = "#08B9EF"; ctx.beginPath(); ctx.arc(pxy[0], pxy[1], 3, 0, PI * 2); ctx.fill(); ctx.fillStyle = "rgba(8,185,239,.25)"; ctx.beginPath(); ctx.arc(pxy[0], pxy[1], 8, 0, PI * 2); ctx.fill(); }
                var cq = rot(c.v, A, tl);
                if (cq[2] > 0.05) { var cp = proj(cq); ctx.fillStyle = "#061632"; ctx.beginPath(); ctx.arc(cp[0], cp[1], 3, 0, PI * 2); ctx.fill();
                    ctx.font = "500 12px Inter, system-ui, sans-serif"; ctx.fillStyle = "rgba(16,29,53,.8)"; ctx.fillText(c.name, cp[0] + 9, cp[1] + 4); }
            });
            if (hv[2] > 0) {
                var hp = proj(hv), pr = (t * 1.2) % 1;
                ctx.strokeStyle = "rgba(7,91,255," + (0.5 * (1 - pr)) + ")"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(hp[0], hp[1], 6 + pr * 26, 0, PI * 2); ctx.stroke();
                ctx.fillStyle = "#075BFF"; ctx.beginPath(); ctx.arc(hp[0], hp[1], 5.5, 0, PI * 2); ctx.fill();
                ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(hp[0], hp[1], 2, 0, PI * 2); ctx.fill();
                ctx.font = "600 13px 'Space Grotesk', Inter, sans-serif"; ctx.fillStyle = "#061632"; ctx.fillText(HOME.name, hp[0] + 12, hp[1] + 5);
            }
            // shooting star
            if (comet.t < 0 && (t % 7) < 0.05) { comet.t = 0; }
            if (comet.t >= 0) {
                comet.t += dt * 0.7;
                var cx = -0.1 * W + comet.t * W * 1.2, cy = H * 0.16 + comet.t * H * 0.18, L = W * 0.22;
                var lg = ctx.createLinearGradient(cx - L, cy - L * 0.15, cx, cy);
                lg.addColorStop(0, "rgba(8,185,239,0)"); lg.addColorStop(1, "rgba(7,91,255,.9)");
                ctx.strokeStyle = lg; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx - L, cy - L * 0.15); ctx.lineTo(cx, cy); ctx.stroke();
                ctx.fillStyle = "#075BFF"; ctx.beginPath(); ctx.arc(cx, cy, 4, 0, PI * 2); ctx.fill();
                if (comet.t > 1) comet.t = -1;
            }
            if (run) requestAnimationFrame(frame);
        }
        size(); window.addEventListener("resize", size);
        if (reduce) { run = false; frame(0); }
        else {
            requestAnimationFrame(frame);
            if ("IntersectionObserver" in window) new IntersectionObserver(function (en) {
                var vis = en[0].isIntersecting;
                if (vis && !run) { run = true; requestAnimationFrame(frame); } else if (!vis) run = false;
            }).observe(cv);
            var hero2 = document.querySelector(".hero2");
            if (fine) hero2.addEventListener("pointermove", function (e) {
                var r = hero2.getBoundingClientRect();
                targetOff += ((e.clientX - r.left) / r.width - 0.55) * 0.004;
                tTilt = ((e.clientY - r.top) / r.height - 0.5) * 0.18;
            });
            cv.addEventListener("pointerdown", function (e) { dragging = true; lastX = e.clientX; cv.setPointerCapture(e.pointerId); cv.style.cursor = "grabbing"; });
            cv.addEventListener("pointermove", function (e) { if (dragging) { var dx = e.clientX - lastX; lastX = e.clientX; targetOff += dx * 0.006; vel = dx * 0.0006; } });
            cv.addEventListener("pointerup", function () { dragging = false; cv.style.cursor = ""; });
        }
    }
})();
