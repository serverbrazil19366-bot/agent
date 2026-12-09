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
    var EMAIL = "info.astranexora@gmail.com";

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
})();
