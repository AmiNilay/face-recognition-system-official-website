(function () {
  "use strict";
  var root = document.documentElement;

  // Theme toggle
  document.getElementById("theme").addEventListener("click", function () {
    var next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    try { localStorage.setItem("frs-theme", next); } catch (e) {}
  });

  // Mobile menu
  var menu = document.getElementById("menu"), nav = document.getElementById("nav");
  function setMenu(open) {
    nav.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  menu.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
  nav.addEventListener("click", function (e) { if (e.target.tagName === "A") setMenu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  // Wireframe face illustration (decorative)
  var cv = document.getElementById("scope");
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext("2d"), W = cv.width, H = cv.height;
  var hudPose = document.getElementById("hud-pose"), hudYaw = document.getElementById("hud-yaw");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Build landmark points in head space (x right, y up, z toward camera), units ~ head radius 1.
  var pts = [], links = [], i, a;
  function add(x, y, z) { pts.push([x, y, z]); return pts.length - 1; }
  function ring(cx, cy, cz, rx, ry, n, zf, closed) {
    var s = pts.length;
    for (i = 0; i < n; i++) {
      a = (i / n) * Math.PI * 2;
      add(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cz + zf * Math.cos(a));
    }
    for (i = 0; i < n - (closed ? 0 : 1); i++) links.push([s + i, s + (i + 1) % n]);
    return s;
  }
  // head: latitude rings of an ellipsoid
  var lat = [];
  for (var l = -4; l <= 4; l++) {
    var t = l / 4.6, y = t * 1.25, r = Math.sqrt(1 - t * t) * 0.9;
    var s = ring(0, y, 0, r, 0.0, 18, 0, true);
    // convert ring to 3D around vertical axis
    for (i = 0; i < 18; i++) { a = (i / 18) * Math.PI * 2; pts[s + i] = [Math.sin(a) * r, y, Math.cos(a) * r * 0.9]; }
    lat.push(s);
  }
  for (l = 0; l < lat.length - 1; l++) for (i = 0; i < 18; i += 2) links.push([lat[l] + i, lat[l + 1] + i]);
  // features on the front surface
  function front(x, y) { var zz = Math.sqrt(Math.max(0, 1 - (x / 0.9) * (x / 0.9) - (y / 1.25) * (y / 1.25))) * 0.82; return add(x, y, zz + 0.04); }
  function poly(list, closed) { var ids = list.map(function (p) { return front(p[0], p[1]); }); for (i = 0; i < ids.length - 1; i++) links.push([ids[i], ids[i + 1]]); if (closed) links.push([ids[ids.length - 1], ids[0]]); return ids; }
  var eyeL = poly([[-.55,.32],[-.4,.4],[-.2,.34],[-.4,.27]], true);
  var eyeR = poly([[.2,.34],[.4,.4],[.55,.32],[.4,.27]], true);
  poly([[-.6,.58],[-.4,.65],[-.15,.6]], false);
  poly([[.15,.6],[.4,.65],[.6,.58]], false);
  poly([[0,.3],[-.05,-.05],[-.18,-.2],[0,-.25],[.18,-.2],[.05,-.05],[0,.3]], false);
  poly([[-.38,-.58],[-.18,-.66],[0,-.64],[.18,-.66],[.38,-.58],[.18,-.78],[0,-.8],[-.18,-.78]], true);

  var poses = [
    ["POSE 1/5 FRONT", 0, 0], ["POSE 2/5 LEFT", -25, 0], ["POSE 3/5 RIGHT", 25, 0],
    ["POSE 4/5 UP", 0, 18], ["POSE 5/5 DOWN", 0, -18]
  ];
  var color = "94,234,212";

  function draw(yawDeg, pitchDeg, scan, label, hold) {
    var cy = Math.cos(yawDeg * Math.PI / 180), sy = Math.sin(yawDeg * Math.PI / 180);
    var cp = Math.cos(pitchDeg * Math.PI / 180), sp = Math.sin(pitchDeg * Math.PI / 180);
    var sc = W * 0.3, ox = W / 2, oy = H * 0.5;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#0a0d0d"; ctx.fillRect(0, 0, W, H);
    // faint grid
    ctx.strokeStyle = "rgba(" + color + ",.07)"; ctx.lineWidth = 1;
    for (var g = 0; g < W; g += 40) { ctx.beginPath(); ctx.moveTo(g, 0); ctx.lineTo(g, H); ctx.stroke(); }
    for (g = 0; g < H; g += 40) { ctx.beginPath(); ctx.moveTo(0, g); ctx.lineTo(W, g); ctx.stroke(); }
    var proj = pts.map(function (p) {
      var x = p[0] * cy + p[2] * sy, z = -p[0] * sy + p[2] * cy, y = p[1];
      var y2 = y * cp - z * sp, z2 = y * sp + z * cp;
      return [ox + x * sc, oy - y2 * sc, z2];
    });
    ctx.lineWidth = 1.2;
    links.forEach(function (k) {
      var p = proj[k[0]], q = proj[k[1]], d = (p[2] + q[2]) / 2;
      ctx.strokeStyle = "rgba(" + color + "," + (0.12 + 0.5 * Math.max(0, (d + 1) / 2)).toFixed(2) + ")";
      ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
    });
    proj.forEach(function (p) {
      ctx.fillStyle = "rgba(" + color + "," + (0.25 + 0.7 * Math.max(0, (p[2] + 1) / 2)).toFixed(2) + ")";
      ctx.fillRect(p[0] - 1.5, p[1] - 1.5, 3, 3);
    });
    // bracket corners
    var bx = W * 0.14, by = H * 0.17, bw = W * 0.72, bh = H * 0.66, c = 26;
    ctx.strokeStyle = "rgb(" + color + ")"; ctx.lineWidth = 2.5;
    [[bx, by, 1, 1], [bx + bw, by, -1, 1], [bx, by + bh, 1, -1], [bx + bw, by + bh, -1, -1]].forEach(function (b) {
      ctx.beginPath(); ctx.moveTo(b[0] + b[2] * c, b[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(b[0], b[1] + b[3] * c); ctx.stroke();
    });
    // scan line
    if (scan >= 0) {
      var sy2 = by + scan * bh;
      var gr = ctx.createLinearGradient(0, sy2 - 30, 0, sy2);
      gr.addColorStop(0, "rgba(" + color + ",0)"); gr.addColorStop(1, "rgba(" + color + ",.25)");
      ctx.fillStyle = gr; ctx.fillRect(bx, sy2 - 30, bw, 30);
      ctx.fillStyle = "rgb(" + color + ")"; ctx.fillRect(bx, sy2, bw, 1.5);
    }
    // pose progress ticks
    for (var n = 0; n < 5; n++) {
      ctx.fillStyle = n <= hold ? "rgb(" + color + ")" : "rgba(" + color + ",.2)";
      ctx.fillRect(W / 2 - 70 + n * 30, H - 44, 22, 4);
    }
    hudPose.textContent = label;
    hudYaw.textContent = "YAW " + Math.round(yawDeg) + "\u00B0 PITCH " + Math.round(pitchDeg) + "\u00B0";
  }

  function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  var running = false, t0 = null, raf = 0;
  var SEG = 2600; // ms per pose

  function frame(ts) {
    if (t0 === null) t0 = ts;
    var el = ts - t0, idx = Math.floor(el / SEG) % 5, local = (el % SEG) / SEG;
    var prev = poses[(idx + 4) % 5], cur = poses[idx];
    var k = ease(Math.min(1, local / 0.45));
    var yaw = prev[1] + (cur[1] - prev[1]) * k, pitch = prev[2] + (cur[2] - prev[2]) * k;
    var scan = local > 0.45 ? (local - 0.45) / 0.55 : -1;
    draw(yaw, pitch, scan, cur[0], idx);
    raf = requestAnimationFrame(frame);
  }
  function start() { if (running) return; running = true; t0 = null; raf = requestAnimationFrame(frame); }
  function stop() { running = false; cancelAnimationFrame(raf); }
  function staticFrame() { stop(); draw(0, 0, -1, poses[0][0], 0); }

  function sync() { if (reduce.matches || document.hidden) { if (reduce.matches) staticFrame(); else stop(); } else start(); }
  if (reduce.addEventListener) reduce.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) {
      if (reduce.matches) return;
      en[0].isIntersecting ? start() : stop();
    }).observe(cv);
  }
  staticFrame();
  if (!reduce.matches) start();
})();
