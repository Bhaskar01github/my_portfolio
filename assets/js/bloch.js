// Bloch-sphere simulation of a decaying, dephasing qubit.
// Exact solution of  dρ/dt = -i[H,ρ] + γ D[σ-]ρ + (γφ/2) D[σz]ρ,  H = (ω/2)σz
// applied step by step, so the parameters can be changed while it runs:
//   z  → -1 + (z+1) e^{-γ dt}                         (relaxation to |g⟩, south pole)
//   x+iy → (x+iy) e^{iω dt} e^{-(γ/2+γφ) dt}          (precession + loss of coherence)
(function () {
  var sphere = document.getElementById('bloch-sphere');
  var plot = document.getElementById('bloch-plot');
  if (!sphere || !plot) return;

  var $ = function (id) { return document.getElementById(id); };
  var sOmega = $('s-omega'), sGamma = $('s-gamma'), sGphi = $('s-gphi');
  var TMAX = 20, SPEED = 1.0;           // simulated time units per second
  var INIT = { plus: [1, 0, 0], plusi: [0, 1, 0], e: [0, 0, 1], tilt: [0.866, 0, 0.5] };
  var init = INIT.plus;
  var state, t, hist, running = true, visible = true;
  var az = -0.95, el = 0.42;            // view angles
  var colors = {};

  function readColors() {
    var cs = getComputedStyle(document.documentElement);
    var dark = document.documentElement.dataset.theme === 'dark';
    colors = {
      text: cs.getPropertyValue('--text').trim(),
      muted: cs.getPropertyValue('--muted').trim(),
      line: cs.getPropertyValue('--line').trim(),
      accent: cs.getPropertyValue('--accent').trim(),
      warm: cs.getPropertyValue('--warm').trim(),
      x: dark ? '#ff7a72' : '#d0453f',
      y: dark ? '#7bd38a' : '#3c8d4a',
      z: dark ? '#7fa8ff' : '#3a6fd0'
    };
  }

  function reset() {
    state = init.slice(); t = 0;
    hist = [[0, state[0], state[1], state[2]]];
    running = true; $('b-play').textContent = 'Pause';
  }

  function params() {
    return { w: +sOmega.value, g: +sGamma.value, gp: +sGphi.value };
  }

  function stepSim(dt) {
    var p = params();
    var decay = Math.exp(-(p.g / 2 + p.gp) * dt);
    var c = Math.cos(p.w * dt), s = Math.sin(p.w * dt);
    var x = state[0], y = state[1];
    state[0] = decay * (x * c - y * s);
    state[1] = decay * (x * s + y * c);
    state[2] = -1 + (state[2] + 1) * Math.exp(-p.g * dt);
    t += dt;
  }

  // ---------- canvas helpers ----------
  function fit(cv) {
    var dpr = window.devicePixelRatio || 1;
    var w = cv.clientWidth, h = Math.round(w * cv.height / cv.width);
    if (cv._w !== w) {
      cv._ratio = cv._ratio || cv.height / cv.width;
      h = Math.round(w * cv._ratio);
      cv.width = w * dpr; cv.height = h * dpr; cv._w = w; cv._h = h;
    }
    var ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }

  function project(p, R, cx, cy) {
    var ca = Math.cos(az), sa = Math.sin(az), ce = Math.cos(el), se = Math.sin(el);
    var xr = p[0] * ca - p[1] * sa, yr = p[0] * sa + p[1] * ca;
    return { x: cx + R * yr, y: cy - R * (p[2] * ce - xr * se), d: xr * ce + p[2] * se };
  }

  function drawCircle(ctx, f, R, cx, cy, color, width) {
    var N = 120, prev = null;
    for (var i = 0; i <= N; i++) {
      var a = 2 * Math.PI * i / N, q = project(f(a), R, cx, cy);
      if (prev) {
        ctx.beginPath();
        ctx.strokeStyle = color; ctx.lineWidth = width;
        ctx.globalAlpha = q.d < 0 ? 0.35 : 1;
        ctx.setLineDash(q.d < 0 ? [3, 4] : []);
        ctx.moveTo(prev.x, prev.y); ctx.lineTo(q.x, q.y); ctx.stroke();
      }
      prev = q;
    }
    ctx.globalAlpha = 1; ctx.setLineDash([]);
  }

  function drawSphere() {
    var ctx = fit(sphere), W = sphere._w, H = sphere._h;
    var cx = W / 2, cy = H / 2, R = W * 0.36;
    ctx.clearRect(0, 0, W, H);

    // body
    var grd = ctx.createRadialGradient(cx - R * .35, cy - R * .4, R * .1, cx, cy, R);
    grd.addColorStop(0, colors.accent + '22'); grd.addColorStop(1, colors.accent + '08');
    ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 2 * Math.PI); ctx.fill();
    ctx.strokeStyle = colors.muted; ctx.lineWidth = 1.2; ctx.stroke();

    drawCircle(ctx, function (a) { return [Math.cos(a), Math.sin(a), 0]; }, R, cx, cy, colors.muted, 1);
    drawCircle(ctx, function (a) { return [Math.sin(a), 0, Math.cos(a)]; }, R, cx, cy, colors.line, 1);
    drawCircle(ctx, function (a) { return [0, Math.sin(a), Math.cos(a)]; }, R, cx, cy, colors.line, 1);

    // axes
    var axes = [[[1, 0, 0], 'x'], [[0, 1, 0], 'y'], [[0, 0, 1], '|e⟩'], [[0, 0, -1], '|g⟩']];
    ctx.font = '13px "Source Serif 4", Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    axes.forEach(function (ax) {
      var o = project([0, 0, 0], R, cx, cy), e = project(ax[0], R, cx, cy), l = project(ax[0].map(function (v) { return v * 1.17; }), R, cx, cy);
      ctx.strokeStyle = colors.muted; ctx.globalAlpha = .55; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(e.x, e.y); ctx.stroke(); ctx.globalAlpha = 1;
      ctx.fillStyle = colors.text; ctx.fillText(ax[1], l.x, l.y);
    });

    // trail
    var n = hist.length, start = Math.max(0, n - 900);
    for (var i = start + 1; i < n; i++) {
      var a = project(hist[i - 1].slice(1), R, cx, cy), b = project(hist[i].slice(1), R, cx, cy);
      ctx.strokeStyle = colors.warm; ctx.lineWidth = 1.6;
      ctx.globalAlpha = (0.15 + 0.85 * (i - start) / (n - start)) * (b.d < 0 ? 0.45 : 1);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // state vector
    var o = project([0, 0, 0], R, cx, cy), s = project(state, R, cx, cy);
    ctx.strokeStyle = colors.accent; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(s.x, s.y); ctx.stroke();
    ctx.fillStyle = colors.accent; ctx.beginPath(); ctx.arc(s.x, s.y, 5.5, 0, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = colors.muted; ctx.beginPath(); ctx.arc(o.x, o.y, 2.5, 0, 2 * Math.PI); ctx.fill();
  }

  function drawPlot() {
    var ctx = fit(plot), W = plot._w, H = plot._h;
    var L = 28, Rm = 6, T = 10, B = 20, pw = W - L - Rm, ph = H - T - B;
    ctx.clearRect(0, 0, W, H);
    var X = function (tt) { return L + pw * tt / TMAX; }, Y = function (v) { return T + ph * (1 - v) / 2; };
    ctx.strokeStyle = colors.line; ctx.lineWidth = 1;
    [-1, 0, 1].forEach(function (v) { ctx.beginPath(); ctx.moveTo(L, Y(v)); ctx.lineTo(L + pw, Y(v)); ctx.stroke(); });
    ctx.fillStyle = colors.muted; ctx.font = '11px Inter, system-ui, sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    ctx.fillText('1', L - 6, Y(1)); ctx.fillText('0', L - 6, Y(0)); ctx.fillText('−1', L - 6, Y(-1));
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    [0, 5, 10, 15, 20].forEach(function (tt) { ctx.fillText(tt, X(tt), T + ph + 5); });

    function series(k, color, dash, f) {
      ctx.strokeStyle = color; ctx.lineWidth = 1.8; ctx.setLineDash(dash || []);
      ctx.beginPath();
      for (var i = 0; i < hist.length; i += 1) {
        var h = hist[i], v = f ? f(h) : h[k];
        if (i === 0) ctx.moveTo(X(h[0]), Y(v)); else ctx.lineTo(X(h[0]), Y(v));
      }
      ctx.stroke(); ctx.setLineDash([]);
    }
    series(0, colors.muted, [4, 4], function (h) { return (1 + h[1] * h[1] + h[2] * h[2] + h[3] * h[3]) / 2; });
    series(1, colors.x); series(2, colors.y); series(3, colors.z);
  }

  function readouts() {
    var p = params();
    $('o-omega').textContent = p.w.toFixed(1);
    $('o-gamma').textContent = p.g.toFixed(2);
    $('o-gphi').textContent = p.gp.toFixed(2);
    $('r-t').textContent = t.toFixed(1) + ' / ' + TMAX;
    $('r-t1').textContent = p.g > 0 ? (1 / p.g).toFixed(2) : '∞';
    var g2 = p.g / 2 + p.gp;
    $('r-t2').textContent = g2 > 0 ? (1 / g2).toFixed(2) : '∞';
    $('r-r').textContent = Math.hypot(state[0], state[1], state[2]).toFixed(3);
  }

  // ---------- loop ----------
  var last = null;
  function frame(now) {
    if (last === null) last = now;
    var real = Math.min((now - last) / 1000, 0.05); last = now;
    if (running && visible && t < TMAX) {
      var sub = 8, dt = real * SPEED / sub;
      for (var i = 0; i < sub; i++) { stepSim(dt); hist.push([t, state[0], state[1], state[2]]); }
      if (t >= TMAX) { running = false; $('b-play').textContent = 'Play'; }
    }
    if (visible) { drawSphere(); drawPlot(); readouts(); }
    requestAnimationFrame(frame);
  }

  // ---------- controls ----------
  document.querySelectorAll('[data-init]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-init]').forEach(function (x) { x.classList.toggle('on', x === b); });
      init = INIT[b.dataset.init]; reset();
    });
  });
  $('b-play').addEventListener('click', function () {
    if (t >= TMAX) reset(); else { running = !running; this.textContent = running ? 'Pause' : 'Play'; }
  });
  $('b-reset').addEventListener('click', reset);

  // drag to rotate
  var drag = null;
  sphere.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY, az: az, el: el }; sphere.setPointerCapture(e.pointerId); });
  sphere.addEventListener('pointermove', function (e) {
    if (!drag) return;
    az = drag.az - (e.clientX - drag.x) * 0.01;
    el = Math.max(-1.3, Math.min(1.3, drag.el + (e.clientY - drag.y) * 0.01));
  });
  sphere.addEventListener('pointerup', function () { drag = null; });
  sphere.addEventListener('pointercancel', function () { drag = null; });

  document.addEventListener('themechange', readColors);
  window.addEventListener('resize', function () { sphere._w = plot._w = null; });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }, { rootMargin: '100px' }).observe(sphere);
  }

  readColors(); reset(); requestAnimationFrame(frame);
})();
