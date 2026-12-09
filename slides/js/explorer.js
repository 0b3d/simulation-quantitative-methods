// Interactive slides for the course. No libraries. Styles: ../css/explorer.css
// Load after reveal.js and before n03style.js.
//
// Ready to use in any deck:
//   <div class="xp" data-dist="gamma"><div class="xc"></div>
//     <div class="xpp"><div class="fx">formula (MathML)</div><div class="ctl"></div></div></div>
//   data-dist: binomial, geometric, poisson, uniform, exponential, normal, triangular, gamma, weibull, lognormal
//   <div class="bankhour"></div>   one hour of arrivals, counted and measured
//   <div class="memtest"></div>    memoryless test
// To build something new, use the pieces in window.Explorer (end of this file).
// Formulas follow Banks et al., 5th ed., chapter 5.
(function () {
  var NS = 'http://www.w3.org/2000/svg', R = Math.random;
  function gam(z) { // gamma function (Lanczos)
    if (z < 0.5) return Math.PI / (Math.sin(Math.PI * z) * gam(1 - z));
    var c = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    z -= 1; var x = 0.99999999999980993;
    c.forEach(function (v, i) { x += v / (z + i + 1); });
    var t = z + 7.5;
    return Math.sqrt(2 * Math.PI) * Math.pow(t, z + 0.5) * Math.exp(-t) * x;
  }
  function expo(mean) { return -mean * Math.log(1 - R()); }
  function gauss() { return Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(2 * Math.PI * R()); }
  function rgamma(k) { // shape k, scale 1 (Marsaglia and Tsang)
    if (k < 1) return rgamma(k + 1) * Math.pow(1 - R(), 1 / k);
    var d = k - 1 / 3, c = 1 / Math.sqrt(9 * d), x, v;
    for (;;) {
      x = gauss(); v = Math.pow(1 + c * x, 3);
      if (v > 0 && Math.log(1 - R()) < 0.5 * x * x + d - d * v + d * Math.log(v)) return d * v;
    }
  }
  function rpois(a) { var n = 0, t = expo(1); while (t < a) { n++; t += expo(1); } return n; }
  function pois(x, a) { var p = Math.exp(-a); for (var i = 1; i <= x; i++) p *= a / i; return p; }
  function ncdf(z) { // area by Simpson's rule
    if (z < -8) return 0; var n = 400, a = -8, h = (z - a) / n, s = 0;
    for (var i = 0; i <= n; i++) { var u = a + i * h; s += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * Math.exp(-u * u / 2); }
    return s * h / 3 / Math.sqrt(2 * Math.PI);
  }
  function f(v, d) { return v.toFixed(d === undefined ? 2 : d); }
  function expRef(mean) { return function (x) { return x < 0 ? 0 : Math.exp(-x / mean) / mean; }; }

  // s: sliders [key, label, min, max, step, start]; presets [label, {key: value}]
  var D = {
    binomial: { disc: 1, x: [0, 20], y: 0.5, xl: 'customers with an ID', unit: 'groups',
      s: [['n', 'n customers', 1, 20, 1, 10], ['p', 'p', 0.05, 0.95, 0.05, 0.8]],
      pre: [['n = 1: Bernoulli', { n: 1 }]],
      pdf: function (x, o) { if (x > o.n) return 0; var c = 1; for (var i = 1; i <= x; i++) c *= (o.n - i + 1) / i; return c * Math.pow(o.p, x) * Math.pow(1 - o.p, o.n - x); },
      mv: function (o) { return [o.n * o.p, o.n * o.p * (1 - o.p)]; },
      say: function (o) { return o.n === 1 ? 'n = 1: this is the <b>Bernoulli</b>' : ''; },
      r: function (o) { var k = 0; for (var i = 0; i < o.n; i++) if (R() < o.p) k++; return k; } },
    geometric: { disc: 1, x: [1, 15], y: 1, xl: 'first customer with all papers', unit: 'searches',
      s: [['p', 'p', 0.1, 0.95, 0.05, 0.5]],
      pdf: function (x, o) { return Math.pow(1 - o.p, x - 1) * o.p; },
      mv: function (o) { return [1 / o.p, (1 - o.p) / (o.p * o.p)]; },
      r: function (o) { var k = 1; while (R() >= o.p) k++; return k; } },
    poisson: { disc: 1, x: [0, 35], y: 0.4, xl: 'customers in the interval', unit: 'intervals',
      s: [['l', 'λ per hour', 2, 20, 1, 10], ['t', 't hours', 0.1, 1, 0.1, 1]],
      pre: [['1 hour', { t: 1 }], ['30 minutes', { t: 0.5 }]],
      pdf: function (x, o) { return pois(x, o.l * o.t); },
      mv: function (o) { return [o.l * o.t, o.l * o.t]; },
      say: function (o) { return 'α = λt = <b>' + f(o.l * o.t, 1) + '</b>'; },
      r: function (o) { return rpois(o.l * o.t); } },
    uniform: { x: [0, 20], y: 0.55, xl: 'minutes', unit: 'values',
      s: [['a', 'a', 0, 18, 1, 0], ['b', 'b', 2, 20, 1, 10]],
      fix: function (o, k) { if (o.b - o.a < 2) { if (k === 'a') o.b = o.a + 2; else o.a = o.b - 2; } },
      pdf: function (x, o) { return x >= o.a && x <= o.b ? 1 / (o.b - o.a) : 0; },
      mv: function (o) { return [(o.a + o.b) / 2, Math.pow(o.b - o.a, 2) / 12]; },
      say: function (o) { return 'Height = 1/(b − a) = <b>' + f(1 / (o.b - o.a), 3) + '</b>'; },
      r: function (o) { return o.a + (o.b - o.a) * R(); } },
    exponential: { fixed: 1, x: [0, 30], y: 0.36, xl: 'minutes between customers', unit: 'customers',
      s: [['l', 'λ per hour', 3, 20, 1, 10]],
      pre: [['10 per hour', { l: 10 }], ['20 per hour', { l: 20 }]],
      pdf: function (x, o) { return expRef(60 / o.l)(x); },
      mv: function (o) { return [60 / o.l, 3600 / (o.l * o.l)]; },
      say: function (o) { return 'λ = <b>' + f(o.l / 60, 3) + '</b> per minute'; },
      r: function (o) { return expo(60 / o.l); } },
    normal: { x: [-6, 18], y: 0.85, xl: 'service time (minutes)', unit: 'customers', neg: 1,
      s: [['m', 'μ', 2, 12, 0.5, 5], ['s', 'σ', 0.5, 4, 0.5, 3]],
      pdf: function (x, o) { return Math.exp(-Math.pow((x - o.m) / o.s, 2) / 2) / (o.s * Math.sqrt(2 * Math.PI)); },
      mv: function (o) { return [o.m, o.s * o.s]; },
      say: function (o) { return 'Negative times: <b class="bad">' + f(100 * ncdf(-o.m / o.s), 1) + '%</b>'; },
      r: function (o) { return o.m + o.s * gauss(); } },
    triangular: { x: [0, 15], y: 0.7, xl: 'service time (minutes)', unit: 'customers',
      s: [['a', 'a minimum', 0, 12, 0.5, 2], ['b', 'b mode', 0, 15, 0.5, 4], ['c', 'c maximum', 3, 15, 0.5, 9]],
      fix: function (o, k) {
        if (o.c - o.a < 3) { if (k === 'a') o.c = o.a + 3; else o.a = o.c - 3; }
        o.b = Math.min(o.c, Math.max(o.a, o.b));
      },
      pdf: function (x, o) {
        if (x < o.a || x > o.c) return 0; var h = 2 / (o.c - o.a);
        return x < o.b ? h * (x - o.a) / (o.b - o.a) : o.c === o.b ? h : h * (o.c - x) / (o.c - o.b);
      },
      mv: function (o) { return [(o.a + o.b + o.c) / 3, (o.a * o.a + o.b * o.b + o.c * o.c - o.a * o.b - o.a * o.c - o.b * o.c) / 18]; },
      r: function (o) {
        var u = R(), w = o.c - o.a, q = (o.b - o.a) / w;
        return u < q ? o.a + Math.sqrt(u * w * (o.b - o.a)) : o.c - Math.sqrt((1 - u) * w * (o.c - o.b));
      } },
    gamma: { x: [0, 20], y: 0.4, xl: 'service time (minutes)', unit: 'customers',
      s: [['b', 'β shape', 0.5, 10, 0.5, 3], ['t', 'θ = 1/mean', 0.1, 0.5, 0.05, 0.2]],
      pre: [['β = 1: exponential', { b: 1 }], ['β = 3: Erlang', { b: 3 }]],
      pdf: function (x, o) { var r = o.b * o.t; return x <= 0 ? (o.b === 1 ? r : 0) : r * Math.pow(r * x, o.b - 1) * Math.exp(-r * x) / gam(o.b); },
      mv: function (o) { return [1 / o.t, 1 / (o.b * o.t * o.t)]; },
      ref: function (o) { return expRef(1 / o.t); },
      say: function (o) { return o.b === 1 ? 'This is the <b>exponential</b>: λ = θ' : o.b % 1 === 0 ? 'This is also an <b>Erlang</b>: ' + o.b + ' phases' : 'β is not an integer: gamma, not Erlang'; },
      r: function (o) { return rgamma(o.b) / (o.b * o.t); } },
    weibull: { x: [0, 20], y: 0.45, xl: 'time until the ATM fails (months)', unit: 'ATMs',
      s: [['b', 'β shape', 0.5, 5, 0.25, 3], ['a', 'α scale', 3, 12, 0.5, 8]],
      pre: [['β = 1: exponential', { b: 1 }], ['β = 3: wear', { b: 3 }]],
      pdf: function (x, o) { return x <= 0 ? (o.b === 1 ? 1 / o.a : 0) : o.b / o.a * Math.pow(x / o.a, o.b - 1) * Math.exp(-Math.pow(x / o.a, o.b)); },
      mv: function (o) { var g = gam(1 / o.b + 1); return [o.a * g, o.a * o.a * (gam(2 / o.b + 1) - g * g)]; },
      ref: function (o) { return expRef(o.a * gam(1 / o.b + 1)); },
      say: function (o) { return o.b === 1 ? 'This is the <b>exponential</b>: λ = 1/α' : o.b > 1 ? 'β &gt; 1: old machines fail <b>more</b>' : 'β &lt; 1: new machines fail <b>more</b>'; },
      r: function (o) { return o.a * Math.pow(-Math.log(1 - R()), 1 / o.b); } },
    lognormal: { x: [0, 20], y: 0.5, xl: 'service time (minutes)', unit: 'customers',
      s: [['m', 'μ', 0.5, 2.5, 0.1, 1.2], ['s', 'σ', 0.2, 1.2, 0.1, 0.9]],
      pdf: function (x, o) { return x <= 0 ? 0 : Math.exp(-Math.pow((Math.log(x) - o.m) / o.s, 2) / 2) / (x * o.s * Math.sqrt(2 * Math.PI)); },
      mv: function (o) { var q = o.s * o.s; return [Math.exp(o.m + q / 2), Math.exp(2 * o.m + q) * (Math.exp(q) - 1)]; },
      say: function () { return 'μ and σ describe ln X, not X'; },
      r: function (o) { return Math.exp(o.m + o.s * gauss()); } }
  };

  function top(c, o) { // height of the vertical axis
    var m = 0, x, d = c.disc ? 1 : (c.x[1] - c.x[0]) / 200, lv = [0.25, 0.5, 1];
    for (x = c.x[0] + (c.disc ? 0 : d * 4); x <= c.x[1]; x += d) m = Math.max(m, c.pdf(x, o));
    return lv.filter(function (v) { return v >= m; })[0] || 1.5;
  }
  function el(p, n, a, t) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (t !== undefined) e.textContent = t; p.appendChild(e); return e; }
  function h(p, tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; p.appendChild(e); return e; }
  // after a click or a drag, give the keyboard back to the slides
  function free(e) { ['change', 'click', 'pointerup'].forEach(function (ev) { e.addEventListener(ev, function () { e.blur(); }); }); }
  function button(p, t, fn) { var b = h(p, 'button', 'xbtn', t); b.type = 'button'; b.addEventListener('click', fn); free(b); return b; }
  function slider(p, s, fn) {
    var l = h(p, 'label', 'xs'); h(l, 'span', '', s[1]); var i = h(l, 'input'); i.type = 'range';
    i.min = s[2]; i.max = s[3]; i.step = s[4]; i.value = s[5]; i.setAttribute('data-prevent-swipe', '');
    var v = h(l, 'b'); i.addEventListener('input', function () { fn(Number(i.value)); }); free(i);
    return { set: function (x) { i.value = x; v.textContent = +x.toFixed(2); } };
  }
  function plot(box, W, H, c, o, data, ymax) {
    box.innerHTML = '';
    var g = el(box, 'svg', { viewBox: '0 0 ' + W + ' ' + H, 'class': 'xsvg' }), L = 52, B = 58, T = 10, w = W - L - 12, ht = H - B - T, x0 = c.x[0], x1 = c.x[1];
    var pad = c.disc ? 0.6 : 0, X = function (x) { return L + (x - x0 + pad) / (x1 - x0 + 2 * pad) * w; }, Y = function (y) { return T + ht - Math.min(y / ymax, 1) * ht; };
    var i, n = data.length, x;
    if (c.disc) {
      var bw = w / (x1 - x0 + 1.2) * 0.72, ct = {};
      data.forEach(function (d) { ct[d] = (ct[d] || 0) + 1; });
      for (x = x0; x <= x1; x++) { var y = Y(c.pdf(x, o)); el(g, 'rect', { x: X(x) - bw / 2, y: y, width: bw, height: T + ht - y, 'class': 'xbar' }); }
      if (n) for (x = x0; x <= x1; x++) if (ct[x]) el(g, 'circle', { cx: X(x), cy: Y(ct[x] / n), r: 6, 'class': 'xdot' });
    } else {
      if (n) { // histogram with total area 1
        var m = 30, bwid = (x1 - x0) / m, k = new Array(m).fill(0);
        data.forEach(function (d) { var j = Math.floor((d - x0) / bwid); if (j >= 0 && j < m) k[j]++; });
        k.forEach(function (v, j) { var y = Y(v / n / bwid); el(g, 'rect', { x: X(x0 + j * bwid) + 1, y: y, width: w / m - 2, height: T + ht - y, 'class': 'xhist' }); });
      }
      var line = function (fn, cls) { var p = ''; for (i = 0; i <= 600; i++) { x = x0 + (x1 - x0) * i / 600; p += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(fn(x)).toFixed(1); } return el(g, 'path', { d: p, 'class': cls }); };
      if (c.neg) { var q = 'M' + X(x0) + ' ' + Y(0); for (i = 0; i <= 100; i++) { x = x0 - x0 * i / 100; q += 'L' + X(x) + ' ' + Y(c.pdf(x, o)); } el(g, 'path', { d: q + 'L' + X(0) + ' ' + Y(0) + 'Z', 'class': 'xneg' }); }
      if (c.ref) line(c.ref(o), 'xref');
      line(function (x) { return c.pdf(x, o); }, 'xline');
    }
    el(g, 'path', { d: 'M' + L + ' ' + T + 'V' + (T + ht) + 'H' + (W - 10), 'class': 'xax' });
    var span = x1 - x0, st = span > 20 ? 5 : span > 12 ? (c.disc && x0 ? 2 : 5) : 1;
    for (x = Math.ceil(x0 / st) * st; x <= x1; x += st) if (!(c.disc && x < x0)) el(g, 'text', { x: X(x), y: T + ht + 22, 'class': 'xt', 'text-anchor': 'middle' }, x);
    [0.5, 1].forEach(function (u) { el(g, 'text', { x: L - 6, y: Y(ymax * u) + (u === 1 ? 12 : 5), 'class': 'xt', 'text-anchor': 'end' }, +(ymax * u).toFixed(3)); });
    el(g, 'text', { x: L + w / 2, y: H - 8, 'class': 'xlab', 'text-anchor': 'middle' }, c.xl);
  }

  document.querySelectorAll('.xp[data-dist]').forEach(function (root) {
    var c = D[root.dataset.dist], o = {}, data = [], S = {}, box = root.querySelector('.xc'), ctl = root.querySelector('.ctl');
    c.s.forEach(function (s) { o[s[0]] = s[5]; });
    c.s.forEach(function (s) { S[s[0]] = slider(ctl, s, function (v) { o[s[0]] = v; if (c.fix) c.fix(o, s[0]); data = []; draw(); }); });
    var say = h(ctl, 'p', 'xsay'), mv = h(ctl, 'p', 'xmv'), row = h(ctl, 'div', 'xrow');
    (c.pre || []).forEach(function (p) { button(row, p[0], function () { for (var k in p[1]) o[k] = p[1][k]; data = []; draw(); }); });
    var row2 = h(ctl, 'div', 'xrow');
    button(row2, 'Simulate 100 ' + c.unit, function () { for (var i = 0; i < 100; i++) data.push(c.r(o)); draw(); }).classList.add('go');
    button(row2, 'Clear', function () { data = []; draw(); });
    var sim = h(ctl, 'p', 'xsim');
    function draw() {
      for (var k in S) S[k].set(o[k]);
      var m = c.mv(o), n = data.length;
      say.innerHTML = c.say ? c.say(o) : ''; say.style.display = say.innerHTML ? '' : 'none';
      mv.innerHTML = 'Mean <b>' + f(m[0]) + '</b> · Variance <b>' + f(m[1]) + '</b>';
      sim.innerHTML = n ? n + ' simulated · their mean: <b>' + f(data.reduce(function (a, b) { return a + b; }, 0) / n) + '</b>' : 'Simulated data appear in green';
      plot(box, 620, 440, c, o, data, c.fixed ? c.y : top(c, o));
    }
    draw();
  });

  // One hour at the bank: the same arrivals, counted and measured
  document.querySelectorAll('.bankhour').forEach(function (root) {
    var ln = h(root, 'div', 'bl'), row = h(root, 'div', 'xrow mid2'), two = h(root, 'div', 'b2'), A = h(two, 'div'), B = h(two, 'div');
    var next, last, counts, gaps, hour;
    var cp = { disc: 1, x: [0, 22], xl: 'customers per hour', pdf: function (x) { return pois(x, 10); } }, ce = { x: [0, 30], xl: 'minutes between customers', pdf: expRef(6) };
    function run(n) { for (; n > 0; n--) { hour = []; while (next < 60) { gaps.push(next - last); hour.push(next); last = next; next += expo(6); } next -= 60; last -= 60; counts.push(hour.length); } draw(); }
    function reset() { next = expo(6); last = 0; counts = []; gaps = []; hour = []; draw(); }
    function draw() {
      ln.innerHTML = ''; var g = el(ln, 'svg', { viewBox: '0 0 1150 92', 'class': 'xsvg' });
      el(g, 'path', { d: 'M40 34H1108', 'class': 'xax' });
      for (var m = 0; m <= 60; m += 10) el(g, 'text', { x: 40 + m * 17.8, y: 70, 'class': 'xt', 'text-anchor': 'middle' }, m + ' min');
      hour.forEach(function (t) { el(g, 'circle', { cx: 40 + t * 17.8, cy: 34, r: 9, 'class': 'xcus' }); });
      info.innerHTML = counts.length ? 'Hour ' + counts.length + ': <b>' + hour.length + ' customers</b>' : 'Mean: 10 customers per hour';
      plot(A, 560, 260, cp, {}, counts, 0.25); plot(B, 560, 260, ce, {}, gaps, 0.25);
    }
    button(row, 'New hour', function () { run(1); }).classList.add('go'); button(row, '100 hours', function () { run(100); }); button(row, 'Clear', reset);
    var info = h(row, 'span', 'binfo'); reset();
  });

  // Memory test: P(T > s + 2 | T > s) for two services with mean 5 minutes
  document.querySelectorAll('.memtest').forEach(function (root) {
    var al = 5 / gam(4 / 3), S = slider(root, ['s', 'Minutes already in service', 0, 10, 1, 0], draw);
    var out = h(root, 'div', 'mbars');
    function draw(s) {
      S.set(s);
      var e = Math.exp(-2 / 5), w = Math.exp(Math.pow(s / al, 3) - Math.pow((s + 2) / al, 3));
      out.innerHTML = [['Exponential', e, ''], ['With memory', w, ' alt']].map(function (r) {
        return '<div class="mb"><span>' + r[0] + '</span><div class="mt"><i class="' + r[2] + '" style="width:' + 100 * r[1] + '%"></i></div><b>' + f(r[1]) + '</b></div>'; }).join('');
    }
    draw(0);
  });

  // Pieces for new visualizations in other decks
  window.Explorer = {
    slider: slider,   // (parent, [key, label, min, max, step, start], onChange) -> { set(value) }
    button: button,   // (parent, text, onClick)
    plot: plot,       // (box, width, height, { x: [min, max], xl, pdf, disc }, params, data, yMax)
    svg: el,          // (parent, tag, attributes, text)
    html: h,          // (parent, tag, className, html)
    random: { exponential: expo, normal: gauss, gamma: rgamma, poisson: rpois }
  };
})();
