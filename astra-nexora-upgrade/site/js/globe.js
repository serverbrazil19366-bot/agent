(function () {
"use strict";
var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var fine = window.matchMedia("(pointer: fine)").matches;
var cv = document.querySelector(".hero-globe");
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
            var hero2 = document.querySelector(".hero");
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
