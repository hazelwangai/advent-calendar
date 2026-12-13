(function () {
  'use strict';
  var NIGHTS = 12;
  var app = document.getElementById('app');
  var overlay = document.getElementById('overlay');

  // ---------- art ----------
  var STICKERS = {
    tree: 'Christmas tree', bow: 'Red bow', cocoa: 'Hot cocoa', ginger: 'Gingerbread', mitten: 'Mitten',
    stocking: 'Stocking', candle: 'Candle', globe: 'Snow globe', cane: 'Candy cane', teddy: 'Teddy bear',
    deer: 'Reindeer', wreath: 'Wreath', gift: 'Gift', lantern: 'Lantern', cat: 'Christmas cat'
  };
  var STICKER_KEYS = Object.keys(STICKERS);
  function stickerSrc(k) { return '/stickers/' + (STICKERS[k] ? k : 'gift') + '.webp'; }
  var DEFAULT_STICKERS = ['cocoa', 'teddy', 'mitten', 'ginger', 'candle', 'deer', 'globe', 'tree', 'stocking', 'lantern', 'wreath', 'gift'];
  var IDEAS = [
    'Hot cocoa is on me this week. Just say the word.',
    'Tonight, put on the coziest socks you own and pick a movie. That is an order.',
    'Three things I love about you: your laugh, your terrible puns, and how you always remember the little things.',
    'Text me a photo of the view from your window right now.',
    'Remember the night we stayed up talking until the sky went light? Still one of my favorites.',
    'Go outside for five minutes and look for one beautiful thing. Tell me what you found.',
    'This is your official permission to have dessert first tonight.',
    'Write down one thing you are proud of this year. I already have a long list for you.',
    'Play the song that always makes you dance. Loudly.',
    'Whatever is stressing you out, I hope tonight it feels a little lighter.',
    'Look up tonight. Same sky, wherever we both are.',
    'Merry almost Christmas. I am so lucky you are in my life.'
  ];
  var TIMEZONES = [['Asia/Seoul', 'Seoul'], ['Asia/Hong_Kong', 'Hong Kong'], ['Asia/Shanghai', 'Beijing / Shanghai'],
    ['America/New_York', 'New York'], ['Europe/London', 'London'], ['America/Los_Angeles', 'Los Angeles']];
  function tzName(tz) { for (var i = 0; i < TIMEZONES.length; i++) if (TIMEZONES[i][0] === tz) return TIMEZONES[i][1]; return TIMEZONES[0][1]; }
  var PAPERS = [['cream', 'cream'], ['kraft', 'kraft'], ['sage', 'sage'], ['blush', 'blush'], ['sky', 'winter sky']];
  function paperOf(p) { for (var i = 0; i < PAPERS.length; i++) if (PAPERS[i][0] === p) return p; return 'cream'; }
  var SPOTIFY_RE = /^https:\/\/(open\.spotify\.com\/(intl-[a-z-]+\/)?(track|album|playlist|episode)\/[A-Za-z0-9]+|spotify\.link\/[A-Za-z0-9]+)([/?#][^\s]*)?$/;

  // The twelve frames inside the booth: [night, left%, top%, width%, height%] of the 562.7 × 844 stage.
  var FRAMES = [[7, 26.07, 38.48, 13.3, 5.86], [3, 44.63, 38.48, 13.3, 5.86], [11, 63.38, 38.48, 13.3, 5.86],
    [10, 26.07, 44.99, 13.3, 5.86], [2, 44.63, 44.99, 13.3, 5.86], [8, 63.38, 44.99, 13.3, 5.86],
    [4, 26.07, 51.56, 13.3, 5.86], [12, 44.63, 51.56, 13.3, 5.86], [9, 63.38, 51.56, 13.3, 5.86],
    [1, 26.07, 58.14, 13.3, 6.32], [6, 44.63, 58.14, 13.3, 6.32], [5, 63.38, 58.14, 13.3, 6.32]];
  var FRAME_COLORS = { 1: '#9A2F25', 2: '#2F5A3A', 3: '#9A2F25', 4: '#2F5A3A', 5: '#9A2F25', 6: '#2F5A3A', 7: '#2F5A3A', 8: '#9A2F25', 9: '#2F5A3A', 10: '#9A2F25', 11: '#2F5A3A', 12: '#9A2F25' };

  var ICON = {
    close: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    next: '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>',
    back: '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
    prev18: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
    next18: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>',
    bubble: '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>',
    bubble20: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#F2C97A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>',
    lock: '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    photo: '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M21 17l-5-5-8 7"/></svg>',
    photo24: '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M21 17l-5-5-8 7"/></svg>',
    song: '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
    holly: '<svg width="44" height="22" viewBox="0 0 46 16" aria-hidden="true"><path d="M23 9 C16 2 8 3 4 7 C9 7 11 10 10 14 C15 10 19 11 23 9Z" fill="#2F5A3A"/><path d="M23 9 C30 2 38 3 42 7 C37 7 35 10 36 14 C31 10 27 11 23 9Z" fill="#4E7F4F"/><circle cx="20" cy="9" r="3" fill="#B5302A"/><circle cx="26" cy="9" r="3" fill="#B5302A"/><circle cx="23" cy="5.5" r="3" fill="#C9443A"/></svg>'
  };

  // ---------- helpers ----------
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      var v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k === 'html') el.innerHTML = v; // static markup only, never user text
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else if (k === 'style') el.setAttribute('style', v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (var i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) return c.forEach(function (x) { add(el, x); });
    el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  }
  // Design pixels on the 562.7 × 844 stage, scaled to the screen.
  function u(n) { return 'calc(' + n + ' * var(--u))'; }
  function box(l, t, w, hh) { return 'left:' + u(l) + ';top:' + u(t) + ';width:' + u(w) + ';height:' + u(hh) + ';'; }
  function mount(node, page, paper) {
    closeOverlay();
    document.body.className = page || '';
    document.body.setAttribute('data-paper', paperOf(paper));
    app.innerHTML = '';
    app.appendChild(node);
    window.scrollTo(0, 0);
  }
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
  };
  var toastTimer;
  function toast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }
  function api(method, url, body, key, raw) {
    var opts = { method: method, headers: {} };
    if (key) opts.headers['X-Edit-Key'] = key;
    if (raw) { opts.body = raw; opts.headers['Content-Type'] = 'image/jpeg'; }
    else if (body) { opts.body = JSON.stringify(body); opts.headers['Content-Type'] = 'application/json'; }
    return fetch(url, opts).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok) throw Object.assign(new Error(j.error || ('HTTP ' + r.status)), { status: r.status });
        return j;
      });
    });
  }
  function copy(text, msg) {
    function fallback() {
      var t = h('textarea', { style: 'position:fixed;opacity:0' }); t.value = text; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); } catch (e) { /* ignore */ }
      t.remove();
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function () { toast(msg); }, function () { fallback(); toast(msg); });
    else { fallback(); toast(msg); }
  }
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- dates ----------
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function parseDay(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function defaultStart() {
    var t = new Date(); t = new Date(t.getFullYear(), t.getMonth(), t.getDate());
    var dec13 = new Date(t.getFullYear(), 11, 13);
    return ymd(t <= dec13 ? dec13 : t);
  }
  function nightDate(cal, n) { return addDays(parseDay(cal.start || defaultStart()), n - 1); }
  function shortDate(d) { return MONTHS[d.getMonth()].slice(0, 3) + ' ' + d.getDate(); }
  function ordinal(n) { var s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
  function longDate(d) { return MONTHS[d.getMonth()] + ' ' + ordinal(d.getDate()); }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function replyTime(iso, tz) {
    var d = new Date(iso);
    if (isNaN(d)) return '';
    try {
      var parts = new Intl.DateTimeFormat('en-US', { timeZone: tz, month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).formatToParts(d);
      var get = function (t) { var p = parts.find(function (x) { return x.type === t; }); return p ? p.value : ''; };
      return get('month') + ' ' + get('day') + ', ' + get('hour') + ':' + get('minute') + ' ' + get('dayPeriod').toLowerCase();
    } catch (e) { return shortDate(d); }
  }
  function article(word) { return /^[aeiou]/i.test(word) ? 'an' : 'a'; }

  // ---------- shared pieces ----------
  // Runs fn(dt, now) every animation frame from when el joins the page until it leaves it.
  function animate(el, fn) {
    var last = 0, started = false;
    function frame(now) {
      if (!el.isConnected) { if (started) return; requestAnimationFrame(frame); return; }
      started = true;
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
      if (!document.hidden) fn(dt, now);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  // Falling snow on a canvas: scattered flakes of different sizes that sway as they fall.
  // density: flakes per 10,000 px²; big: largest flake radius in px.
  var FLAKE = (function () {
    var c = document.createElement('canvas'); c.width = c.height = 32;
    var x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,0.85)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 32, 32); return c;
  })();
  function snowfall(density, big, cls) {
    var c = h('canvas', { class: 'snowfall' + (cls ? ' ' + cls : ''), 'aria-hidden': 'true' });
    if (reduceMotion) return c;
    var ctx = c.getContext('2d'), flakes = [], W = 0, H = 0;
    function flake(anywhere) {
      var z = Math.random();
      return { x: Math.random() * W, y: anywhere ? Math.random() * H : -8 - Math.random() * 40, z: z, r: 0.8 + (big - 0.8) * z * z,
        sway: Math.random() * 6.28, swaySpeed: 0.5 + Math.random() * 0.9, swayBy: 6 + 18 * z };
    }
    animate(c, function (dt) {
      if (c.clientWidth !== W || c.clientHeight !== H) {
        W = c.clientWidth; H = c.clientHeight;
        var dpr = Math.min(2, window.devicePixelRatio || 1);
        c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        var n = Math.round(W * H / 10000 * density);
        while (flakes.length < n) flakes.push(flake(true));
        flakes.length = n;
      }
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += (18 + 52 * f.z) * dt;
        f.sway += f.swaySpeed * dt;
        if (f.y > H + 10) { flakes[i] = f = flake(false); }
        var x = f.x + Math.sin(f.sway) * f.swayBy, d = f.r * 2.6;
        ctx.globalAlpha = 0.35 + 0.55 * f.z;
        ctx.drawImage(FLAKE, x - d / 2, f.y - d / 2, d, d);
      }
    });
    return c;
  }
  // A ticket-shaped red button (notched ends, dashed inner border).
  function ticket(tag, attrs, label, icon, iconFirst) {
    var el = h(tag, Object.assign({ class: 'ticket' }, attrs), h('span', { class: 'ticket-dash', 'aria-hidden': 'true' }));
    var i = icon ? h('span', { class: 'ticket-icon', html: icon }) : null;
    add(el, iconFirst ? [i, h('span', { class: 'ticket-label', text: label })] : [h('span', { class: 'ticket-label', text: label }), i]);
    return el;
  }
  function errorScreen(title, msg, action) {
    mount(h('div', { class: 'page' },
      h('header', { class: 'page-head' }, h('h1', { class: 'page-title', text: title })),
      h('p', { class: 'page-lead', text: msg }),
      action ? h('div', { class: 'page-actions' }, action) : null), 'page-view', document.body.getAttribute('data-paper'));
  }
  var overlayOnClose = null;
  function closeOverlay() {
    if (!overlay.firstChild) return;
    overlay.innerHTML = ''; document.body.style.overflow = '';
    var fn = overlayOnClose; overlayOnClose = null; if (fn) fn();
  }
  function showOverlay(node, onClose) {
    overlay.innerHTML = ''; overlayOnClose = onClose || null;
    overlay.appendChild(node); document.body.style.overflow = 'hidden';
    var f = node.querySelector('[data-autofocus]') || node.querySelector('a,button');
    if (f) f.focus({ preventScroll: true });
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeOverlay(); });

  // ---------- 1 · Welcome ----------
  // Skaters go round the tree counter-clockwise, so in front of it they all glide left to right.
  // Each lap is the front half of an ellipse around the tree: in from the left near the fence, closest to us
  // in the middle, out to the right. Size follows depth (feet lower on screen = nearer = bigger), and the
  // stride frames advance with distance travelled, so feet and speed match.
  // parts: [sprite, frame w, frame h, faces (1 right, -1 left), x offset, y offset] in design px of the group.
  var SKATERS = [
    { parts: [['skater-front', 137.9, 158, 1]], person: 1, depth: 0.95, speed: 1, at: 0.18 },
    { parts: [['skater-near', 91.2, 118, -1]], person: 0.93, depth: 0.7, speed: 0.86, at: 0.62 },
    { parts: [['skater-mid', 71.8, 100, 1]], person: 0.8, depth: 0.48, speed: 1.08, at: 0.9 },
    { parts: [['skater-pair-a', 82.7, 104, 1, 0, 0], ['skater-pair-b', 77, 98, 1, 72.8, 2]], person: 1, depth: 0.3, speed: 0.8, at: 0.4 },
    { parts: [['skater-far', 41.7, 62, -1]], person: 1, depth: 0.12, speed: 0.95, at: 0.05 }
  ];
  var RINK = { cx: 283, rx: 380, horizon: 436, front: 516, back: 6 }; // design px on the 562.7 × 844 painting
  function skaters(scene) {
    var els = SKATERS.map(function (s) {
      var gw = 0, gh = 0;
      s.parts.forEach(function (p) { gw = Math.max(gw, (p[4] || 0) + p[1]); gh = Math.max(gh, (p[5] || 0) + p[2]); });
      var el = h('div', { class: 'skater' }, h('span', { class: 'shadow' }), s.parts.map(function (p) {
        return h('span', { class: 'frames', style: 'left:' + ((p[4] || 0) / gw * 100) + '%;bottom:' + ((p[5] || 0) / gh * 100) + '%;width:' + (p[1] / gw * 100) + '%;height:' + (p[2] / gh * 100) + '%;background-image:url(/art/' + p[0] + '.webp)' + (p[3] < 0 ? ';transform:scaleX(-1)' : '') });
      }));
      return { s: s, el: el, frames: [].slice.call(el.querySelectorAll('.frames')), gw: gw, gh: gh, t: s.at, walked: Math.random() * 4, wait: 0 };
    });
    els.forEach(function (k) { scene.appendChild(k.el); });
    // With reduced motion the skaters are placed once and stay still.
    var still = false;
    animate(scene, function (dt) {
      if (still) return;
      if (reduceMotion) { still = true; dt = 0; }
      var screen = scene.parentNode, u = scene.clientHeight / 844;
      if (!u || !screen) return;
      // How far down the painting the window shows; skaters stay on that ice, above the "tap" line.
      var bottom = Math.min(844, (screen.clientHeight - scene.offsetTop) / u) - 46 / u;
      var near = Math.max(RINK.front + 18, bottom);
      els.forEach(function (k) {
        var s = k.s;
        if (k.wait > 0) { k.wait -= dt; k.el.style.visibility = 'hidden'; return; }
        var yf = RINK.front + 10 + s.depth * (near - RINK.front - 10), yb = RINK.front + RINK.back;
        function at(t) { return [RINK.cx - RINK.rx * Math.cos(Math.PI * t), yb + (yf - yb) * Math.sin(Math.PI * t)]; }
        var p = at(k.t), q = at(k.t + 0.001);
        var tall = 0.5 * (p[1] - RINK.horizon) * s.person; // painted people: about half their distance below the horizon
        var step = Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.001; // design px per unit of t
        var v = 34 * s.speed * (tall / 120); // nearer skaters cross the screen faster
        k.t += v * dt / step;
        k.walked += v * dt / tall;
        if (k.t >= 1) { k.t = 0; k.wait = 1.5 + Math.random() * 5; return; }
        var scale = tall / k.gh, w = k.gw * scale;
        k.el.style.visibility = '';
        k.el.style.width = w * u + 'px'; k.el.style.height = tall * u + 'px';
        k.el.style.transform = 'translate(' + (p[0] - w / 2) * u + 'px,' + (p[1] - tall) * u + 'px)';
        k.el.style.zIndex = Math.round(p[1]);
        var frame = Math.floor(k.walked / 0.12) % 4;
        k.frames.forEach(function (f, i) { f.style.backgroundPositionX = ((frame + i * 2) % 4) * 100 / 3 + '%'; });
      });
    });
  }
  var TWINKLES = [[261.9, 346.4, 5, -.19, 2.24], [254.9, 354.1, 6, -.10, 2.12], [268.1, 295.4, 8, -.15, 2.28], [294.3, 468, 5, -1.5, 2.08], [225.8, 473.2, 6, -.75, 1.77], [273.4, 305.7, 6, -.27, 2.29], [264.9, 319.9, 5, -1.47, 2.34], [280.5, 379.1, 7, -1.21, 2.71], [265.3, 353.3, 6, -1.82, 1.89], [280.3, 394.3, 7, -1.9, 1.95], [233, 472.9, 8, -.43, 2.01], [270.6, 465.3, 5, -1.99, 2.29], [258.5, 453, 7, -1.55, 2.3], [300, 371.2, 7, -1.23, 2.4], [282.5, 293.6, 8, -.74, 2.06], [237.1, 412.2, 8, -.92, 2.33], [259.4, 378.5, 7, -.34, 1.9], [300.5, 359.5, 5, -.43, 2.08], [261.4, 335.9, 8, -2.25, 1.93], [269.5, 362.7, 8, -2.49, 1.78], [269.5, 317.1, 6, -.03, 2.6], [271.1, 318.3, 6, -1.09, 2.04], [313.3, 393.7, 5, -1.19, 2.65], [298.6, 467.4, 8, -1.03, 2.07], [272.3, 376.7, 6, -.18, 1.85], [274, 314.9, 5, -.27, 2.28], [227.8, 476.1, 6, -1.07, 2.2], [241, 476.1, 6, -1.9, 2.2], [254.2, 476.1, 6, -1.23, 2.2], [267.3, 476.1, 6, -.14, 2.2], [280.5, 476.1, 6, -.42, 2.2], [293.7, 476.1, 6, -.75, 2.2], [306.9, 476.1, 6, -1.27, 2.2], [320.1, 476.1, 6, -1.91, 2.2], [333.3, 476.1, 6, -1.2, 2.2]];
  function viewWelcome(tapText, label, onEnter, title) {
    var scene = h('div', { class: 'stage welcome-scene', 'aria-hidden': 'true' },
      h('img', { class: 'stage-img', src: '/art/rink.webp', alt: '' }),
      h('span', { class: 'glow', style: box(16.5, 362.7, 109.9, 120.9) }),
      h('span', { class: 'glow', style: box(494.5, 379.1, 68.1, 109.9) + 'animation-delay:-2s' }),
      h('span', { class: 'star', style: 'left:' + u(247.9) + ';top:' + u(228.7) }),
      TWINKLES.map(function (t) { return h('span', { class: 'tw', style: 'left:' + u(t[0]) + ';top:' + u(t[1]) + ';width:' + u(t[2]) + ';height:' + u(t[2]) + ';animation-delay:' + t[3] + 's;animation-duration:' + t[4] + 's' }); }));
    skaters(scene);
    var tap = h('a', { href: '#', class: 'screen welcome', 'aria-label': label, onclick: function (e) { e.preventDefault(); onEnter(); } },
      scene, snowfall(0.9, 3.2),
      h('div', { class: 'welcome-shade', 'aria-hidden': 'true' }),
      h('h1', { class: 'welcome-title', html: title || 'The season<br> of wonder' }),
      h('span', { class: 'welcome-tap', text: tapText }));
    mount(tap, 'stage-view');
  }

  // ---------- 2 · Photo booth ----------
  function curtainStrips(open) {
    var N = 14, W = 129.7, H = 261, w = W / N, packed = 0.25, out = [];
    for (var i = 0; i < N; i++) {
      var x0 = i * w, x1 = W * (1 - packed) + i * (W * packed / N);
      var dx = open ? (x1 - x0) : 0, sx = open ? packed : 1;
      var delay = open ? (0.16 * i / (N - 1)) : (0.12 * (N - 1 - i) / (N - 1));
      var shade = open ? (i % 2 ? 0.86 : 1.04) : 1;
      out.push('left:' + u(x0.toFixed(2)) + ';width:' + u((w + 0.6).toFixed(2)) + ';background-position:calc(-' + x0.toFixed(2) + ' * var(--u)) 0;' +
        'transform:translateX(' + u(dx.toFixed(2)) + ') scaleX(' + sx + ');filter:brightness(' + shade + ');' +
        'transition:transform ' + (open ? 1.5 : 1.2) + 's cubic-bezier(.45,0,.25,1) ' + delay.toFixed(3) + 's, filter 1.2s ease ' + delay.toFixed(3) + 's, opacity .45s ease ' + (open ? '1.45s' : '0s') + ';opacity:' + (open ? 0 : 1));
    }
    return out;
  }
  // An "admit one" ticket from the booth: cream card, perforated stub.
  function admitTicket(onclick) {
    return h('button', { type: 'button', class: 'admit', onclick: onclick, 'data-autofocus': true },
      h('span', { class: 'admit-stub', 'aria-hidden': 'true' }, h('span', { class: 'admit-no', text: 'Nº' }), h('span', { class: 'admit-num', text: '12' })),
      h('span', { class: 'admit-main' },
        h('span', { class: 'admit-top', 'aria-hidden': 'true', text: 'admit one' }),
        h('span', { class: 'admit-label', text: 'Step inside' }),
        h('span', { class: 'admit-sub', 'aria-hidden': 'true', text: '✦ twelve frames waiting ✦' })));
  }
  function viewBooth(onEnter) {
    var open = false;
    var strips = curtainStrips(false).map(function (s) { return h('span', { class: 'strip', style: s }); });
    var floor = h('img', { class: 'booth-floor', src: '/art/booth-floor.webp', alt: '', style: box(311, 596.8, 129.7, 84.1) });
    var glow = h('span', { class: 'booth-glow', style: box(270, 330, 215, 430) });
    var door = h('button', { type: 'button', class: 'booth-door', 'aria-label': 'Open the curtain', style: box(307.7, 335.2, 137.4, 348.9) });
    var foot = h('div', { class: 'booth-foot' });
    function draw() {
      curtainStrips(open).forEach(function (s, i) { strips[i].setAttribute('style', s); });
      floor.style.transition = 'opacity 0.9s ease ' + (open ? '0.35s' : '0.6s'); floor.style.opacity = open ? 0 : 1;
      glow.style.transition = 'opacity 1.4s ease ' + (open ? '0.6s' : '0s'); glow.style.opacity = open ? 1 : 0;
      door.setAttribute('aria-label', open ? 'Close the curtain' : 'Open the curtain');
      foot.innerHTML = '';
      foot.appendChild(open
        ? admitTicket(onEnter)
        : h('button', { type: 'button', class: 'hint hand-hint', onclick: toggle, text: 'Tap the curtain to peek inside' }));
    }
    function toggle() { open = !open; draw(); }
    door.addEventListener('click', toggle);
    mount(h('div', { class: 'screen booth', style: '--bg:url(/art/booth-open.webp)' },
      h('div', { class: 'booth-backdrop', 'aria-hidden': 'true' }),
      h('div', { class: 'stage', style: '--shift:-43.15', 'aria-hidden': 'false' },
        h('img', { class: 'stage-img', src: '/art/booth-open.webp', alt: '', 'aria-hidden': 'true' }),
        floor,
        h('img', { class: 'stage-img', src: '/art/booth-closed.webp', alt: '', 'aria-hidden': 'true' }),
        glow,
        h('div', { class: 'curtain', 'aria-hidden': 'true', style: box(311, 339, 129.7, 261) }, strips),
        h('div', { class: 'booth-sign', style: box(299.5, 253.9, 142.9, 35.2) }, h('span', { class: 'sign-star', text: '★' }), 'Santa’s Snapshots', h('span', { class: 'sign-star', text: '★' })),
        door),
      snowfall(0.32, 2.6), foot), 'stage-view');
    draw();
  }

  // Wide screens: the booth's side walls have arched windows onto the snowy city at night.
  function boothWindow(side) {
    return h('div', { class: 'side-wall side-' + side, 'aria-hidden': 'true' },
      h('div', { class: 'side-glass' }, snowfall(0.5, 2)));
  }

  // ---------- 3 · Inside the booth (the calendar) ----------
  // mode: 'live' (her link), 'preview' (creator, nothing saved) or 'demo' (home page sample)
  function viewCalendar(cal, mode, ctx) {
    var live = mode === 'live';
    var unlocked = mode === 'preview' ? NIGHTS : cal.unlocked;
    var opened = mode === 'preview' ? {} : Object.assign({}, cal.opened);
    var tokens = live ? store.get('adv-reply-' + cal.id, {}) : {};
    var toastEl, toastT, opening = false, soonEl, soonTimer, fresh = 0;
    function openedCount() { var c = 0; for (var n = 1; n <= NIGHTS; n++) if (opened[n]) c++; return c; }
    function stageToast(msg) {
      toastEl.textContent = msg; toastEl.hidden = false; if (soonEl) soonEl.hidden = true;
      clearTimeout(toastT); toastT = setTimeout(function () { toastEl.hidden = true; if (soonEl) soonEl.hidden = false; }, 2600);
    }
    function status() {
      var all = openedCount() === NIGHTS;
      if (all) return 'All 12 photos taken · tap Merry Christmas ♡';
      if (mode === 'preview') return 'Preview · every frame is open · nothing is saved';
      if (unlocked === 0) return 'Night 1 opens on ' + shortDate(nightDate(cal, 1)) + ' · see you then ✦';
      var missed = 0; for (var m = 1; m < unlocked; m++) if (!opened[m]) missed++;
      var earlier = missed ? ' · ' + missed + ' still waiting' : '';
      if (!opened[unlocked]) return 'Night ' + unlocked + ' is tonight ✦' + earlier;
      return (unlocked < NIGHTS ? 'Night ' + (unlocked + 1) + ' opens tomorrow' : 'Every night is open') + earlier;
    }
    // When the next night unlocks: the server's time for her link, local midnight for the sample.
    var nextAt = mode === 'demo' ? addDays(new Date(new Date().setHours(0, 0, 0, 0)), 1).getTime() : cal.nextAt;
    function waitingForTomorrow() {
      if (mode === 'preview' || !nextAt || unlocked >= NIGHTS) return false;
      return unlocked === 0 || !!opened[unlocked];
    }
    function countdown() {
      clearInterval(soonTimer);
      if (!waitingForTomorrow()) return null;
      var left = h('span', { class: 'soon-left' });
      function tick() {
        var ms = nextAt - Date.now();
        if (ms <= 0) { clearInterval(soonTimer); if (live) route(); return; }
        var m = Math.ceil(ms / 60000), hh = Math.floor(m / 60), d = Math.floor(hh / 24);
        left.textContent = d >= 2 ? d + 'd ' + (hh % 24) + 'h' : hh ? hh + 'h ' + two(m % 60) + 'm' : m + 'm';
      }
      tick(); soonTimer = setInterval(function () { if (!left.isConnected) return clearInterval(soonTimer); tick(); }, 30000);
      // Tomorrow's photo, still developing, stands in the booth's print slot.
      var next = unlocked === 0 ? 1 : unlocked + 1;
      return soonEl = h('div', { class: 'soon', role: 'status', 'aria-label': 'Night ' + next + ' opens in', style: box(226, 553, 111, 119) },
        h('div', { class: 'soon-print' },
          h('div', { class: 'soon-photo' },
            h('div', { class: 'soon-top', text: 'night ' + next }),
            left),
          h('div', { class: 'soon-title', text: unlocked === 0 ? 'see you ' + shortDate(nightDate(cal, 1)) : 'see you tomorrow' })));
    }
    function dateChip() {
      var d = parseDay(cal.today || ymd(new Date()));
      return h('div', { class: 'date-chip', 'aria-label': 'Today is ' + longDate(d) },
        h('span', { class: 'date-chip-m', text: MONTHS[d.getMonth()].toLowerCase(), 'aria-hidden': 'true' }),
        h('span', { class: 'date-chip-d', text: String(d.getDate()), 'aria-hidden': 'true' }));
    }
    function render() {
      var finale = openedCount() === NIGHTS;
      soonEl = null;
      var stage = h('div', { class: 'stage' },
        h('img', { class: 'stage-img', src: '/art/booth-inside.webp', alt: '', 'aria-hidden': 'true' }),
        h('header', { class: 'cal-head', style: box(131.9, 70.3, 291.2, 131.9) },
          h('h1', { class: 'cal-title', text: 'Twelve nights for ' + (cal.to || 'you') }),
          h('div', { class: 'cal-from', text: 'from ' + (cal.from || 'someone') }),
          h('p', { class: 'cal-status', text: status() })),
        FRAMES.map(function (f) {
          var n = f[0], isOpen = !!opened[n], ready = n <= unlocked && !isOpen;
          var tonight = ready && n === unlocked && mode !== 'preview';
          var label = 'Night ' + n + (isOpen ? ', opened, read it again' : tonight ? ', tonight, ready to open' : ready ? ', ready to open' : ', opens ' + shortDate(nightDate(cal, n)));
          var cls = 'frame' + (tonight ? ' ready tonight' : ready ? ' ready missed' : isOpen ? '' : ' locked') + (n === fresh ? ' fresh' : '');
          return h('button', { type: 'button', class: cls, 'aria-label': label, style: 'left:' + f[1] + '%;top:' + f[2] + '%;width:' + f[3] + '%;height:' + f[4] + '%', onclick: function () { tap(n); } },
            isOpen
              ? h('span', { class: 'frame-open' }, h('img', { src: stickerSrc(cal.nights[n - 1].sticker), alt: '' }))
              : h('span', { class: 'frame-shut', style: 'color:' + FRAME_COLORS[n] }, h('span', { class: 'frame-n', text: String(n) }),
                tonight ? h('span', { class: 'frame-tag', text: 'tonight', 'aria-hidden': 'true' }) : null));
        }),
        finale ? h('button', { type: 'button', class: 'finale', 'aria-label': 'Merry Christmas. See your photo strip', style: box(204.4, 571.5, 155, 82.4), onclick: showFinale },
          h('span', { class: 'finale-merry', text: 'Merry' }), h('span', { class: 'finale-xmas', text: 'Christmas' }), h('span', { class: 'finale-tap', text: '✦ your photo strip ✦' })) : null,
        finale ? null : countdown(),
        toastEl = h('div', { class: 'stage-toast', role: 'status', hidden: true, style: 'left:' + u(120) + ';top:' + u(560) + ';width:' + u(322) }),
        h('section', { class: 'shelf', style: 'left:' + u(93.4) + ';top:' + u(693.4) + ';width:' + u(375.8) },
          h('div', { class: 'shelf-head' },
            h('span', { class: 'shelf-count', text: 'your stickers · ' + openedCount() + ' of 12' }),
            finale || mode === 'demo' || cal.unlocked >= NIGHTS ? h('a', { class: 'shelf-make', href: '#/new', text: 'Make one for someone ♡' })
              : h('span', { class: 'shelf-links' },
                  h('a', { class: 'shelf-make', href: '/api/calendars/' + cal.id + '/reminders.ics', 'aria-label': 'Add a reminder for each night to my calendar', text: '⏰ Remind me' }),
                  h('a', { class: 'shelf-make', href: '#/new', 'aria-label': 'Make a calendar like this for someone', text: 'Make one ♡' }))),
          h('div', { class: 'shelf-grid' }, (function () {
            var out = [];
            for (var s = 1; s <= NIGHTS; s++) (function (s) {
              out.push(opened[s]
                ? h('button', { type: 'button', class: 'slot' + (s === fresh ? ' fresh' : ''), 'aria-label': 'Reread night ' + s, onclick: function () { openLetter(s); } }, h('img', { src: stickerSrc(cal.nights[s - 1].sticker), alt: '' }))
                : h('div', { class: 'slot-empty', text: String(s) }));
            })(s);
            return out;
          })())));
      mount(h('div', { class: 'screen inside', style: '--bg:url(/art/booth-inside.webp)' },
        boothWindow('left'), stage, boothWindow('right'), dateChip()), 'stage-view', cal.paper);
    }
    function tap(n) {
      if (opening) return;
      if (n > unlocked) { stageToast('Night ' + n + ' opens on ' + shortDate(nightDate(cal, n)) + '. Come back then ✦'); return; }
      opening = true;
      showOverlay(envelope(cal, n, function () { openLetter(n); }), function () { opening = false; });
    }
    function openLetter(n) {
      opening = true;
      var isNew = !opened[n];
      function show() {
        showOverlay(letterView(cal, n, mode, tokens, function () { closeOverlay(); }), function () {
          opening = false; fresh = isNew ? n : 0; render();
          if (isNew && openedCount() === NIGHTS) { fresh = 0; setTimeout(showFinale, 500); return; }
          if (isNew) {
            var name = (STICKERS[cal.nights[n - 1].sticker] || 'little').toLowerCase();
            stageToast(article(name).replace(/^./, function (c) { return c.toUpperCase(); }) + ' ' + name + ' sticker joined your shelf ✦');
          }
          fresh = 0;
        });
      }
      if (opened[n]) return show();
      opened[n] = new Date().toISOString();
      if (!live) return show();
      api('POST', '/api/calendars/' + cal.id + '/open', { night: n }).then(show, show);
    }
    function showFinale() { opening = true; showOverlay(finaleView(cal, mode, closeOverlay), function () { opening = false; }); }
    render();
    if (ctx && ctx.openNight) tap(ctx.openNight);
    if (ctx && ctx.finale && openedCount() === NIGHTS) showFinale();
  }

  // ---------- behind the envelope and the letter: the snowy street at night under a string of fairy lights ----------
  function cozyNight() {
    var w = Math.max(320, window.innerWidth), out = h('div', { class: 'cozy', 'aria-hidden': 'true' });
    // The snowy Seoul street at night, softly out of focus behind the card
    out.appendChild(h('div', { class: 'cozy-street' }));
    // A sagging string of bulbs across the top
    var swoop = Math.max(180, Math.min(300, w / 5)), n = Math.ceil(w / swoop), d = 'M0 10', bulbs = '';
    for (var k = 0; k < n; k++) {
      var x0 = k * swoop, x1 = x0 + swoop;
      d += ' Q' + (x0 + swoop / 2) + ' 62 ' + x1 + ' 10';
      for (var b = 1; b <= 4; b++) {
        var t = b / 5, x = x0 + swoop * t, y = 10 + 104 * t * (1 - t); // on the curve
        var col = ['#FFE7B0', '#FFC86E', '#F06A55', '#FFE7B0', '#8CCB8F'][(k * 4 + b) % 5];
        bulbs += '<g class="bulb" style="animation-delay:-' + (Math.random() * 3).toFixed(2) + 's"><circle cx="' + x.toFixed(1) + '" cy="' + (y + 9).toFixed(1) + '" r="13" fill="' + col + '" opacity=".28"/>' +
          '<rect x="' + (x - 2.5).toFixed(1) + '" y="' + (y - 1).toFixed(1) + '" width="5" height="5" rx="1" fill="#3B3A2A"/>' +
          '<ellipse cx="' + x.toFixed(1) + '" cy="' + (y + 9).toFixed(1) + '" rx="4.2" ry="6" fill="' + col + '"/></g>';
      }
    }
    out.appendChild(h('div', { class: 'lights', html: '<svg width="' + w + '" height="90" viewBox="0 0 ' + w + ' 90"><path d="' + d + '" fill="none" stroke="#2A2A22" stroke-width="1.6"/>' + bulbs + '</svg>' }));
    out.appendChild(snowfall(0.18, 2.4));
    return out;
  }

  // ---------- Christmas: all twelve frames develop into one photo strip, and she can make it hers ----------
  function isChristmas(cal) { var d = parseDay(cal.today || ymd(new Date())); return d.getMonth() === 11 && d.getDate() >= 25 || !!cal.start && cal.today > ymd(nightDate(cal, NIGHTS)); }
  // strip colour: [paper, ink for the frame numbers, name]
  var STRIP_COLORS = { cream: ['#FBF1DC', '#8E2B22', 'Cream'], red: ['#B8372D', '#FBEBD0', 'Christmas red'], pine: ['#2F5A3A', '#F5E6C4', 'Pine green'], kraft: ['#C9A274', '#5A3A1E', 'Kraft paper'] };
  var STRIP_TILT = [[-3, 0], [0, -8], [3, 0]]; // how the three strips lie: [degrees, px lift]
  function stripDesign(cal) {
    var s = cal.strip || {};
    return { frames: Object.assign({}, s.frames), color: STRIP_COLORS[s.color] ? s.color : 'cream', caption: s.caption || '',
      stickers: (s.stickers || []).map(function (x) { return Object.assign({}, x); }) };
  }
  // What a frame shows: her own photo, else the night's photo, else its sticker.
  function frameSrc(cal, d, n) {
    var x = cal.nights[n - 1];
    if (d.frames[n]) return { src: d.frames[n], photo: true };
    if (x.photo && x.media !== 'song') return { src: x.photo, photo: true };
    return { src: stickerSrc(x.sticker), photo: false };
  }

  // The three strips, the caption and the stickers on top, as one board.
  // opts: { develop (first showing), light (on a paper page), onChange, onPick(n) }
  function stripBoard(cal, d, opts) {
    var editing = false, sel = -1, busy = {};
    var strips = h('div', { class: 'xmas-strips' }), layer = h('div', { class: 'xmas-layer' }), capBox = h('div', { class: 'xmas-cap-box' });
    var board = h('div', { class: 'xmas-board' + (opts.light ? ' light' : '') + (opts.develop ? ' develop' : '') }, strips, capBox, layer);
    function paint() { var c = STRIP_COLORS[d.color]; board.style.setProperty('--strip', c[0]); board.style.setProperty('--strip-ink', c[1]); }
    function drawStrips() {
      strips.innerHTML = '';
      [0, 1, 2].forEach(function (col) {
        strips.appendChild(h('div', { class: 'xmas-strip', style: 'transform:translateY(' + STRIP_TILT[col][1] + 'px) rotate(' + STRIP_TILT[col][0] + 'deg)' }, [1, 2, 3, 4].map(function (row) {
          var n = col * 4 + row, f = frameSrc(cal, d, n);
          var inner = [h('img', { class: f.photo ? '' : 'xmas-sticker', src: f.src, alt: '' }), h('figcaption', { text: String(n), 'aria-hidden': 'true' })];
          var delay = opts.develop ? 'animation-delay:' + (0.6 + (n - 1) * 0.28).toFixed(2) + 's' : '';
          if (!editing) return h('figure', { class: 'xmas-frame', style: delay, role: 'img', 'aria-label': 'Night ' + n }, inner);
          return h('div', { class: 'xmas-frame editable' + (busy[n] ? ' busy' : '') },
            h('button', { type: 'button', class: 'xmas-frame-pick', 'aria-label': 'Night ' + n + ': put in your own photo', onclick: function () { opts.onPick(n); } }, inner,
              h('span', { class: 'xmas-cam', 'aria-hidden': 'true', html: '<svg viewBox="0 0 24 24" width="14" height="14"><path d="M4 8h3l2-2.5h6L17 8h3v11H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.4" fill="none" stroke="currentColor" stroke-width="2"/></svg>' })),
            d.frames[n] ? h('button', { type: 'button', class: 'xmas-undo', 'aria-label': 'Night ' + n + ': put the original back', text: '↺', onclick: function () { delete d.frames[n]; drawStrips(); opts.onChange(); } }) : null);
        })));
      });
    }
    function drawCaption() {
      capBox.innerHTML = '';
      if (editing) {
        var input = h('input', { class: 'xmas-caption', maxlength: '60', placeholder: 'write a caption…', 'aria-label': 'Caption for your strip', value: d.caption });
        input.addEventListener('input', function () { d.caption = input.value; opts.onChange(); });
        capBox.appendChild(input);
      } else if (d.caption) capBox.appendChild(h('div', { class: 'xmas-caption', text: d.caption }));
    }
    function place(el, st) { el.style.left = (st.x * 100) + '%'; el.style.top = (st.y * 100) + '%'; el.style.transform = 'translate(-50%,-50%) rotate(' + st.r + 'deg)'; }
    function drawStickers() {
      layer.innerHTML = '';
      d.stickers.forEach(function (st, i) {
        var img = h('img', { src: stickerSrc(st.s), alt: '', draggable: 'false' });
        if (!editing) { var still = h('div', { class: 'xmas-stk' }, img); place(still, st); layer.appendChild(still); return; }
        var el = h('div', { class: 'xmas-stk editable' + (sel === i ? ' on' : ''), tabindex: '0', role: 'button', 'aria-label': (STICKERS[st.s] || 'Sticker') + '. Drag or use the arrow keys to move it' }, img,
          sel === i ? h('button', { type: 'button', class: 'xmas-stk-x', 'aria-label': 'Take this sticker off', text: '×', onpointerdown: function (e) { e.stopPropagation(); }, onclick: function () { remove(i); } }) : null);
        place(el, st);
        var start = null;
        el.addEventListener('pointerdown', function (e) {
          if (e.button) return;
          e.preventDefault(); el.setPointerCapture(e.pointerId);
          var r = board.getBoundingClientRect();
          start = { px: e.clientX, py: e.clientY, x: st.x, y: st.y, w: r.width, h: r.height, moved: false };
        });
        el.addEventListener('pointermove', function (e) {
          if (!start) return;
          var dx = e.clientX - start.px, dy = e.clientY - start.py;
          if (Math.abs(dx) + Math.abs(dy) > 4) start.moved = true;
          st.x = clamp01(start.x + dx / start.w); st.y = clamp01(start.y + dy / start.h); place(el, st);
        });
        function end() {
          if (!start) return;
          var moved = start.moved; start = null;
          if (moved) opts.onChange(); else { sel = sel === i ? -1 : i; drawStickers(); focusSticker(i); }
        }
        el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
        el.addEventListener('keydown', function (e) {
          var step = e.shiftKey ? 0.08 : 0.02, k = e.key;
          if (k === 'Delete' || k === 'Backspace') { e.preventDefault(); remove(i); return; }
          if (k === 'Enter' || k === ' ') { e.preventDefault(); sel = sel === i ? -1 : i; drawStickers(); focusSticker(i); return; }
          var mv = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[k];
          if (!mv) return;
          e.preventDefault(); st.x = clamp01(st.x + mv[0]); st.y = clamp01(st.y + mv[1]); place(el, st); opts.onChange();
        });
        layer.appendChild(el);
      });
    }
    function focusSticker(i) { var el = layer.children[i]; if (el) el.focus({ preventScroll: true }); }
    function remove(i) { d.stickers.splice(i, 1); sel = -1; drawStickers(); opts.onChange(); }
    function draw() { paint(); drawStrips(); drawCaption(); drawStickers(); }
    draw();
    if (opts.develop) setTimeout(function () { board.classList.remove('develop'); }, 6500);
    return {
      el: board,
      setEditing: function (on) { editing = on; sel = -1; board.classList.toggle('editing', on); board.classList.remove('develop'); draw(); },
      setBusy: function (n, on) { if (on) busy[n] = 1; else delete busy[n]; drawStrips(); },
      redraw: draw,
      addSticker: function (s) {
        if (d.stickers.length >= 24) return false;
        // New stickers go to the strips' corners and margins first, so they don't cover the photos.
        var spot = STICKER_SPOTS.filter(function (p) { return d.stickers.every(function (o) { return Math.abs(o.x - p[0]) + Math.abs(o.y - p[1]) > 0.14; }); })[0]
          || [0.1 + Math.random() * 0.8, 0.05 + Math.random() * 0.8];
        d.stickers.push({ s: s, x: spot[0], y: spot[1], r: Math.round((Math.random() - 0.5) * 28) });
        sel = d.stickers.length - 1; drawStickers(); focusSticker(sel); opts.onChange(); return true;
      }
    };
  }
  var STICKER_SPOTS = [[0.9, 0.05], [0.1, 0.86], [0.5, 0.03], [0.88, 0.86], [0.08, 0.06], [0.5, 0.87], [0.33, 0.45], [0.67, 0.3], [0.03, 0.45], [0.97, 0.55], [0.33, 0.8], [0.67, 0.65]];
  function clamp01(v) { return Math.min(1, Math.max(0, v)); }

  // ---------- the strip as a picture (Save as image, and Print) ----------
  function loadImg(src) {
    return new Promise(function (resolve) { var i = new Image(); i.onload = function () { resolve(i); }; i.onerror = function () { resolve(null); }; i.src = src; });
  }
  function drawCover(ctx, img, x, y, w, hh, contain, pad) {
    if (!img) return;
    var iw = img.naturalWidth, ih = img.naturalHeight;
    if (contain) { var s = Math.min((w - 2 * pad) / iw, (hh - 2 * pad) / ih); ctx.drawImage(img, x + (w - iw * s) / 2, y + (hh - ih * s) / 2, iw * s, ih * s); return; }
    var k = Math.max(w / iw, hh / ih), sw = w / k, sh = hh / k;
    ctx.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, x, y, w, hh);
  }
  // Redraws the board from its layout (offsets ignore the strips' tilt, so the tilt is applied here).
  function stripImage(cal, d, boardEl) {
    var bw = boardEl.offsetWidth, bh = boardEl.offsetHeight;
    // wide side margins, so the lit shop (left) and N Seoul Tower (right) show beside the strips
    var pad = Math.round(bw * 0.22), head = Math.round(bw * 0.27), foot = Math.round(bw * 0.13);
    var W = bw + 2 * pad, H = head + bh + foot, k = Math.min(3, 2000 / W);
    var root = getComputedStyle(document.documentElement);
    var titleFont = root.getPropertyValue('--f-title').trim() || 'serif', handFont = root.getPropertyValue('--f-hand').trim() || 'cursive', uiFont = root.getPropertyValue('--f-ui').trim() || 'sans-serif';
    var srcs = { bg: '/art/street.webp' };
    for (var n = 1; n <= NIGHTS; n++) srcs['f' + n] = frameSrc(cal, d, n).src;
    d.stickers.forEach(function (st) { srcs['s' + st.s] = stickerSrc(st.s); });
    var keys = Object.keys(srcs), imgs = {};
    return Promise.all(keys.map(function (key) { return loadImg(srcs[key]).then(function (i) { imgs[key] = i; }); }))
      .then(function () { return document.fonts ? Promise.all([document.fonts.load('italic 600 40px ' + titleFont), document.fonts.load('400 40px ' + handFont), document.fonts.load('700 40px ' + handFont), document.fonts.load('700 40px ' + uiFont)]).catch(function () {}) : 0; })
      .then(function () {
        var c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k);
        var ctx = c.getContext('2d'); ctx.scale(k, k);
        // the snowy street at night
        // the street fills the width along the bottom; the sky above it continues in the sky's own colour
        var sky = '#1B2142', bgH = 0;
        if (imgs.bg) {
          var t = document.createElement('canvas'); t.width = t.height = 1;
          var tc = t.getContext('2d'); tc.drawImage(imgs.bg, 0, 0, imgs.bg.naturalWidth, imgs.bg.naturalHeight * 0.08, 0, 0, 1, 1);
          try { var px = tc.getImageData(0, 0, 1, 1).data; sky = 'rgb(' + px[0] + ',' + px[1] + ',' + px[2] + ')'; } catch (e) { /* keep the default */ }
          bgH = W * imgs.bg.naturalHeight / imgs.bg.naturalWidth;
        }
        ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
        if (imgs.bg) {
          var top = Math.max(0, H - bgH);
          ctx.drawImage(imgs.bg, 0, top, W, bgH);
          var blend = ctx.createLinearGradient(0, top, 0, top + bgH * 0.25);
          blend.addColorStop(0, sky); blend.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = blend; ctx.fillRect(0, top, W, bgH * 0.25);
        }
        var g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, 'rgba(14,20,44,.35)'); g.addColorStop(.5, 'rgba(14,20,44,.1)'); g.addColorStop(1, 'rgba(14,20,44,.35)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = '#F5DDA6'; ctx.shadowColor = 'rgba(242,201,122,.5)'; ctx.shadowBlur = 14;
        ctx.font = 'italic 600 ' + Math.round(bw * 0.085) + 'px ' + titleFont;
        ctx.fillText('Merry Christmas, ' + (cal.to || 'you'), W / 2, head * 0.55);
        ctx.shadowBlur = 0; ctx.fillStyle = '#F0E2C8';
        ctx.font = Math.round(bw * 0.045) + 'px ' + handFont;
        ctx.fillText('with love, from ' + (cal.from || 'someone'), W / 2, head * 0.82);
        var ox = pad, oy = head, col = STRIP_COLORS[d.color];
        [].slice.call(boardEl.querySelectorAll('.xmas-strip')).forEach(function (s, ci) {
          var sw = s.offsetWidth, sh = s.offsetHeight, cx = ox + s.offsetLeft + sw / 2, cy = oy + s.offsetTop + sh / 2 + STRIP_TILT[ci][1];
          ctx.save(); ctx.translate(cx, cy); ctx.rotate(STRIP_TILT[ci][0] * Math.PI / 180);
          ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
          ctx.fillStyle = col[0]; ctx.fillRect(-sw / 2, -sh / 2, sw, sh);
          ctx.shadowColor = 'transparent';
          [].slice.call(s.querySelectorAll('.xmas-frame')).forEach(function (f, ri) {
            var n = ci * 4 + ri + 1, fx = -sw / 2 + f.offsetLeft, fy = -sh / 2 + f.offsetTop, fw = f.offsetWidth, fh = f.offsetHeight, isPhoto = frameSrc(cal, d, n).photo;
            ctx.save(); ctx.beginPath(); ctx.rect(fx, fy, fw, fh); ctx.clip();
            var rg = ctx.createRadialGradient(fx + fw / 2, fy + fh / 2, 0, fx + fw / 2, fy + fh / 2, fw * 0.6);
            rg.addColorStop(0, '#FFF2D0'); rg.addColorStop(1, '#F2CE8E'); ctx.fillStyle = rg; ctx.fillRect(fx, fy, fw, fh);
            drawCover(ctx, imgs['f' + n], fx, fy, fw, fh, !isPhoto, fw * 0.08);
            ctx.restore();
            ctx.font = '700 ' + Math.round(fw * 0.08) + 'px ' + handFont; ctx.textAlign = 'right'; ctx.fillStyle = '#8E2B22';
            ctx.fillText(String(n), fx + fw - 4, fy + fh - 3);
          });
          ctx.restore();
        });
        var cap = boardEl.querySelector('.xmas-caption');
        if (d.caption && cap) {
          ctx.textAlign = 'center'; ctx.fillStyle = '#F5DDA6';
          ctx.font = Math.round(bw * 0.06) + 'px ' + handFont;
          ctx.fillText(d.caption, W / 2, oy + cap.offsetTop + cap.offsetHeight * 0.72, bw);
        }
        var size = bw * 0.17;
        d.stickers.forEach(function (st) {
          var img = imgs['s' + st.s]; if (!img) return;
          ctx.save(); ctx.translate(ox + st.x * bw, oy + st.y * bh); ctx.rotate(st.r * Math.PI / 180);
          ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 3;
          var s = size / Math.max(img.naturalWidth, img.naturalHeight);
          ctx.drawImage(img, -img.naturalWidth * s / 2, -img.naturalHeight * s / 2, img.naturalWidth * s, img.naturalHeight * s);
          ctx.restore();
        });
        // a quiet mark at the foot, so a friend who sees the picture knows where to make one
        ctx.textAlign = 'center'; ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 0;
        ctx.fillStyle = 'rgba(245,221,166,.92)'; ctx.font = 'italic 600 ' + Math.round(bw * 0.04) + 'px ' + titleFont;
        ctx.fillText('✦ The Season of Wonder ✦', W / 2, H - foot * 0.5);
        ctx.fillStyle = 'rgba(240,226,200,.7)'; ctx.font = '700 ' + Math.round(bw * 0.026) + 'px ' + uiFont;
        ctx.fillText('make one for someone · ' + location.host, W / 2, H - foot * 0.2);
        return c;
      });
  }
  function saveStripImage(cal, d, boardEl) {
    return stripImage(cal, d, boardEl).then(function (c) {
      return new Promise(function (resolve) { c.toBlob(resolve, 'image/png'); });
    }).then(function (blob) {
      var name = 'christmas-strip-' + (cal.to || 'you').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.png';
      var file = typeof File === 'function' ? new File([blob], name, { type: 'image/png' }) : null;
      // On phones the share sheet is the way to put it in Photos.
      if (file && navigator.canShare && navigator.canShare({ files: [file] }) && matchMedia('(pointer: coarse)').matches) {
        return navigator.share({ files: [file], title: 'Our Christmas strip' }).catch(function () {});
      }
      var a = h('a', { href: URL.createObjectURL(blob), download: name });
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    });
  }
  function printStripImage(cal, d, boardEl) {
    return stripImage(cal, d, boardEl).then(function (c) {
      var holder = document.getElementById('print');
      holder.innerHTML = '';
      var img = h('img', { class: 'print-img', alt: '' });
      holder.appendChild(img);
      return new Promise(function (r) { img.onload = r; img.src = c.toDataURL('image/png'); });
    }).then(function () { window.print(); });
  }

  // mode 'live': she can make it hers and it is saved; otherwise she (or the creator) only looks.
  function finaleView(cal, mode, onBack) {
    var to = cal.to || 'you', from = cal.from || 'someone', live = mode === 'live';
    var d = stripDesign(cal), saveT, editing = false;
    var statusEl = h('p', { class: 'xmas-status', role: 'status' });
    var fileIn = h('input', { type: 'file', accept: 'image/*', hidden: true }), pickFor = 0;
    var board = stripBoard(cal, d, { develop: true, onChange: changed, onPick: function (n) { pickFor = n; fileIn.value = ''; fileIn.click(); } });
    function say(t) { statusEl.textContent = t; }
    function changed() {
      if (!live) return;
      say('Saving…'); clearTimeout(saveT); saveT = setTimeout(save, 700);
    }
    function save() {
      var body = { frames: d.frames, color: d.color, caption: d.caption, stickers: d.stickers };
      api('PUT', '/api/calendars/' + cal.id + '/strip', body).then(function (r) {
        cal.strip = r.strip;
        say('Saved ✦ ' + from + ' can see it too');
      }, function () {
        say('Couldn’t save just now. Check your connection, then try again.');
      });
    }
    fileIn.addEventListener('change', function () {
      var f = fileIn.files && fileIn.files[0], n = pickFor;
      if (!f || !n) return;
      board.setBusy(n, true); say('Developing your photo…');
      compress(f).then(function (blob) { return api('POST', '/api/calendars/' + cal.id + '/strip/photos', null, null, blob); })
        .then(function (r) { d.frames[n] = r.url; board.setBusy(n, false); changed(); },
          function (e) { board.setBusy(n, false); say(e.status === 429 ? 'That’s a lot of photos! Keep the ones you have.' : 'That photo didn’t work. Try a different one.'); });
    });
    // Her twelve stickers, to stick anywhere on the strip.
    var mine = []; cal.nights.forEach(function (x) { if (x.sticker && mine.indexOf(x.sticker) < 0) mine.push(x.sticker); });
    var swatches = h('div', { class: 'xmas-swatches', role: 'radiogroup', 'aria-label': 'Strip colour' }, Object.keys(STRIP_COLORS).map(function (k) {
      var b = h('button', { type: 'button', class: 'xmas-swatch', role: 'radio', 'aria-checked': String(d.color === k), 'aria-label': STRIP_COLORS[k][2], style: 'background:' + STRIP_COLORS[k][0],
        onclick: function () { d.color = k; [].forEach.call(swatches.children, function (s) { s.setAttribute('aria-checked', String(s === b)); }); board.redraw(); changed(); } });
      return b;
    }));
    var tools = h('div', { class: 'xmas-tools', hidden: true },
      h('div', { class: 'xmas-tool' }, h('span', { class: 'xmas-tool-label', text: 'Strip' }), swatches),
      h('div', { class: 'xmas-tool' }, h('span', { class: 'xmas-tool-label', text: 'Stickers' }),
        h('div', { class: 'xmas-tray' }, mine.map(function (s) {
          return h('button', { type: 'button', class: 'xmas-tray-btn', 'aria-label': 'Add the ' + (STICKERS[s] || s).toLowerCase() + ' sticker', onclick: function () { if (!board.addSticker(s)) say('That’s plenty of stickers ✦'); } },
            h('img', { src: stickerSrc(s), alt: '' }));
        }))),
      h('p', { class: 'xmas-hint', text: 'Tap a frame to put in your own photo · drag stickers to move them, tap one to take it off' }));
    var editBtn = live ? h('button', { type: 'button', class: 'xmas-edit', onclick: function () {
      editing = !editing; board.setEditing(editing); tools.hidden = !editing;
      editBtn.textContent = editing ? 'Done ✓' : '✎ Make it yours';
      if (!editing && saveT) { clearTimeout(saveT); save(); }
    }, text: '✎ Make it yours' }) : null;
    var busy = false;
    function exportWith(fn) { return function () { if (busy) return; busy = true; say('Developing…'); fn(cal, d, board.el).then(function () { say(''); }, function () { say('Couldn’t make the picture. Try again?'); }).then(function () { busy = false; }); }; }
    return h('div', { class: 'dialog xmas-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Merry Christmas' },
      h('div', { class: 'xmas-scene', 'aria-hidden': 'true' }), snowfall(0.35, 2.8, 'xmas-snow'), h('div', { class: 'xmas-glow', 'aria-hidden': 'true' }),
      h('button', { type: 'button', class: 'dialog-close', 'aria-label': 'Close and go back to the booth', html: ICON.close, onclick: onBack }),
      h('div', { class: 'xmas-wrap' },
        h('div', { class: 'xmas-kicker', text: 'twelve nights · twelve frames' }),
        h('h2', { class: 'xmas-title', text: 'Merry Christmas, ' + to }),
        h('div', { class: 'xmas-from', text: 'with love, from ' + from }),
        board.el,
        editBtn, tools, fileIn,
        h('p', { class: 'xmas-note', text: live ? 'Every window is open. Make the strip yours: your own photos, a few words, your stickers. ' + from + ' will see it too.'
          : 'Every window is open. Here they are together, developed into one photo strip to keep.' }),
        statusEl,
        h('div', { class: 'xmas-btns' },
          h('button', { type: 'button', class: 'admit xmas-print', onclick: exportWith(saveStripImage), 'data-autofocus': true },
            h('span', { class: 'admit-main' }, h('span', { class: 'admit-top', text: 'keep it' }), h('span', { class: 'admit-label', text: 'Save as a picture' }))),
          h('div', { class: 'xmas-links' },
            h('button', { type: 'button', class: 'xmas-back', text: 'Print it', onclick: exportWith(printStripImage) }),
            h('span', { 'aria-hidden': 'true', text: '·' }),
            h('button', { type: 'button', class: 'xmas-back', text: 'Back to the booth', onclick: onBack })))));
  }

  // ---------- 4 · Envelope ----------
  function envelope(cal, n, onOpen) {
    var night = cal.nights[n - 1], d = nightDate(cal, n);
    var post = '<svg aria-hidden="true" width="58" height="36" viewBox="0 0 58 36" class="postmark"><circle cx="18" cy="18" r="15" fill="none" stroke="#2E4B6B" stroke-width="1.4"/><path d="M32 10 q6 -4 12 0 t12 0 M32 18 q6 -4 12 0 t12 0 M32 26 q6 -4 12 0 t12 0" fill="none" stroke="#2E4B6B" stroke-width="1.2"/><text x="18" y="21.5" text-anchor="middle" fill="#2E4B6B" font-family="Nunito, sans-serif" font-weight="800" font-size="7">' + MONTHS[d.getMonth()].slice(0, 3).toUpperCase() + ' ' + d.getDate() + '</text></svg>';
    return h('div', { class: 'dialog envelope-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Night ' + n + ' envelope' },
      cozyNight(),
      h('button', { type: 'button', class: 'dialog-close', 'aria-label': 'Close and go back to the booth', html: ICON.close, onclick: closeOverlay }),
      h('div', { class: 'airmail envelope-card' + (n === NIGHTS ? ' eve' : '') },
        h('div', { class: 'stamp' }, h('img', { src: stickerSrc(night.sticker), alt: '' })),
        h('span', { html: post }),
        h('div', { class: 'env-par' }, n === NIGHTS ? (d.getMonth() === 11 && d.getDate() === 24 ? 'Christmas Eve ' : 'The last night ') : 'Par Avion ', h('span', { style: 'color:#2F5A3A', text: '❄' }), ' Night ' + n),
        n === NIGHTS ? h('span', { class: 'wax', 'aria-hidden': 'true', text: '✦' }) : null,
        h('div', { class: 'env-to', text: 'To ' + (cal.to || 'you') }),
        h('div', { class: 'env-sub', text: 'from ' + (cal.from || 'someone') + ' · ' + longDate(d) }),
        h('button', { type: 'button', class: 'env-open', 'data-autofocus': true, onclick: onOpen, text: 'Open the letter' })));
  }

  // ---------- 5 · Letter ----------
  function spotifyEmbed(url) {
    var m = url.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|album|playlist|episode)\/([A-Za-z0-9]+)/);
    return m ? 'https://open.spotify.com/embed/' + m[1] + '/' + m[2] : '';
  }
  function letterView(cal, n, mode, tokens, onBack) {
    var night = cal.nights[n - 1], d = nightDate(cal, n);
    var name = (STICKERS[night.sticker] || 'little').toLowerCase();
    var from = cal.from || 'me', to = cal.to || 'you';
    var media;
    if (night.media === 'song' && night.song) {
      var embed = spotifyEmbed(night.song);
      if (embed) {
        // Cover art on top, Spotify's compact 80px player (drawn at 300px wide, scaled to fit) below.
        var art = h('img', { class: 'song-cover-sticker', src: stickerSrc(night.sticker), alt: '' });
        var frame = h('iframe', { class: 'song-embed', src: embed + '?utm_source=generator&theme=0', title: 'Tonight’s song from ' + from, allow: 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture', loading: 'lazy' });
        var bar = h('div', { class: 'song-bar' }, frame);
        media = h('div', { class: 'song-box' }, h('div', { class: 'song-cover', 'aria-hidden': 'true' }, art), bar);
        songInfo(night.song).then(function (info) { if (info.art) { art.src = info.art; art.className = 'song-cover-img'; } });
        var fit = function () { var w = bar.clientWidth; if (w) { frame.style.transform = 'scale(' + (w / 300) + ')'; bar.style.height = (80 * w / 300) + 'px'; } };
        if (window.ResizeObserver) new ResizeObserver(fit).observe(bar); else setTimeout(fit, 50);
      } else {
        media = h('a', { class: 'song-link', href: night.song, target: '_blank', rel: 'noopener' }, h('img', { src: stickerSrc(night.sticker), alt: '' }), h('span', { text: 'Play tonight’s song on Spotify' }));
      }
    } else if (night.photo) {
      media = h('img', { class: 'letter-photo', src: night.photo, alt: 'A photo ' + from + ' added for night ' + n });
    } else {
      media = h('div', { class: 'letter-sticker' }, h('img', { src: stickerSrc(night.sticker), alt: '' }));
    }
    var reply;
    var noteEl = h('div', { class: 'letter-text' },
      h('span', { class: 'letter-hand', text: 'Dear ' + to + ',' }), '\n',
      night.note || 'A little surprise, just for tonight.', '\n',
      h('span', { class: 'letter-sign', text: 'love, ' + from }));
    var card = h('div', { class: 'letter-card card-in' },
      h('img', { class: 'letter-bottom', src: '/art/letter-card.webp', alt: '', 'aria-hidden': 'true' }),
      h('div', { class: 'letter-caption', text: longDate(d) + ' · ' + article(name) + ' ' + name + ' sticker for your shelf' }),
      h('div', { class: 'flap' },
        h('div', { class: 'flap-front' },
          h('div', { class: 'letter-n', text: two(n) }),
          noteEl),
        h('div', { class: 'flap-back', 'aria-hidden': 'true' },
          h('span', { html: ICON.holly }),
          h('div', { class: 'flap-night', text: 'Night ' + two(n) }),
          h('div', { class: 'flap-for', text: 'for ' + to }))),
      h('div', { class: 'letter-media' }, media));
    var dialog = h('div', { class: 'dialog letter-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Night ' + n + ' letter' },
      cozyNight(),
      h('button', { type: 'button', class: 'dialog-close', 'aria-label': 'Close and go back to the booth', html: ICON.close, onclick: onBack }),
      h('div', { class: 'letter-wrap' },
        card,
        reply = replyBox(cal, n, mode, tokens),
        ticket('button', { type: 'button', class: 'ticket late', onclick: onBack, 'data-autofocus': true }, 'Back to the booth', ICON.back, true)));
    // On a phone the reply card sits below the letter: a pill at the bottom points to it until it is in view.
    if (!(cal.replies && cal.replies[n]) && window.IntersectionObserver) {
      var pill = h('button', { type: 'button', class: 'write-pill late', hidden: true, onclick: function () {
        reply.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
        var ta = reply.querySelector('textarea'); if (ta) setTimeout(function () { ta.focus({ preventScroll: true }); }, 350);
      } }, h('span', { html: ICON.bubble }), 'Write back to ' + from);
      dialog.appendChild(pill);
      var io = new IntersectionObserver(function (es) { pill.hidden = es[0].isIntersecting; }, { root: dialog, threshold: 0.6 });
      requestAnimationFrame(function () { io.observe(reply); });
    }
    // Long notes shrink to fit the top half of the card.
    // Short notes are written big, on every other ruled line; longer ones shrink onto every line.
    requestAnimationFrame(function () {
      function fits() { return noteEl.scrollHeight <= noteEl.clientHeight + 1; }
      function set(size, lh) { noteEl.style.setProperty('--note', size); noteEl.style.setProperty('--lh', lh); }
      var steps = [[22, 34.2], [19, 34.2], [13.6, 17.1]];
      for (var i = 0; i < steps.length; i++) { set(steps[i][0], steps[i][1]); if (fits()) return; }
      var size = 13.6;
      while (!fits() && size > 9.5) { size -= 0.4; set(size, size * 1.26); }
      if (!fits()) noteEl.classList.add('scrolls');
    });
    return dialog;
  }
  function replyBox(cal, n, mode, tokens) {
    var wrap = h('div', { class: 'reply late' });
    var from = cal.from || 'them';
    var reply = cal.replies && cal.replies[n];
    var editing = false, timer;
    function nextLine() {
      if (n === NIGHTS) return 'That was the last night ♡';
      return n + 1 <= cal.unlocked ? 'Night ' + (n + 1) + ' is open too.' : 'Night ' + (n + 1) + ' opens tomorrow.';
    }
    function leftMs() { return reply ? Date.parse(reply.at) + (cal.replyEditMs || 300000) - Date.now() : 0; }
    function draw() {
      clearInterval(timer);
      wrap.innerHTML = '';
      if (reply && !editing) {
        wrap.appendChild(h('div', { class: 'reply-sent', text: '✓ Sent to ' + from + ' · your reply for night ' + n + '. ' + nextLine() }));
        wrap.appendChild(h('div', { class: 'reply-quote', text: reply.text }));
        if (tokens[n] && leftMs() > 0) {
          var edit = h('button', { type: 'button', class: 'reply-edit', onclick: function () { editing = true; draw(); } });
          var tick = function () {
            var ms = leftMs();
            if (ms <= 0) { clearInterval(timer); edit.remove(); return; }
            var s = Math.ceil(ms / 1000);
            edit.textContent = 'Edit reply · ' + Math.floor(s / 60) + ':' + two(s % 60) + ' left';
          };
          tick(); timer = setInterval(function () { if (!wrap.isConnected) return clearInterval(timer); tick(); }, 1000);
          wrap.appendChild(edit);
        }
        return;
      }
      var ta = h('textarea', { id: 'reply', class: 'reply-input', rows: 2, maxlength: 500, placeholder: 'Write a little note back to ' + from + '…' });
      if (editing && reply) ta.value = reply.text;
      var err = h('div', { class: 'reply-err', role: 'alert' });
      var send = h('button', { type: 'button', class: 'reply-send', text: 'Send', onclick: function () {
        var text = ta.value.trim();
        if (!text) { err.textContent = 'Write something before sending.'; ta.focus(); return; }
        if (mode === 'demo') { toast('This is a sample. Make one for someone ♡'); return; }
        if (mode === 'preview') { toast('Preview · replies are not sent'); return; }
        send.disabled = true; send.textContent = 'Sending…'; err.textContent = '';
        var req = editing
          ? api('PUT', '/api/calendars/' + cal.id + '/replies/' + n, { text: text, token: tokens[n] })
          : api('POST', '/api/calendars/' + cal.id + '/replies', { night: n, text: text });
        req.then(function (r) {
          reply = r.reply; cal.replies = cal.replies || {}; cal.replies[n] = r.reply;
          if (r.token) { tokens[n] = r.token; store.set('adv-reply-' + cal.id, tokens); }
          editing = false; draw();
        }).catch(function (e) {
          send.disabled = false; send.textContent = 'Send';
          err.textContent = e.status === 403 || e.status === 409 ? e.message : 'Could not send. Check your connection and try again.';
        });
      } });
      wrap.appendChild(h('label', { for: 'reply', class: 'reply-label' }, h('span', { html: ICON.bubble }), 'Write back to ' + from));
      wrap.appendChild(h('div', { class: 'reply-hint', text: 'One reply per night · you can edit it for 5 minutes after sending' }));
      wrap.appendChild(h('div', { class: 'reply-line' }, ta, send));
      wrap.appendChild(err);
    }
    draw();
    return wrap;
  }

  // ---------- creator pages: shared ----------
  function pageHead(title, sub) {
    return h('header', { class: 'page-head' + (sub ? ' page-head-sub' : '') }, h('h1', { class: 'page-title', text: title }), sub ? h('div', { class: 'page-sub', text: sub }) : null);
  }
  // step: 1..3, ids: {id, key} or null for a calendar that does not exist yet
  function steps(step, ids) {
    var defs = [[1, 'who & when', 'setup'], [2, 'the 12 nights', 'edit'], [3, 'send', 'share']];
    if (ids) defs.push([4, 'replies', 'replies']);
    var nav = h('nav', { class: 'steps', 'aria-label': 'Steps' });
    defs.forEach(function (d) {
            var cur = d[0] === step, done = d[0] < step;
      var attrs = { class: 'step' + (cur ? ' current' : ''), 'aria-current': cur ? 'step' : null };
      var dot = h('span', { class: 'step-dot', html: d[0] === 4 ? ICON.bubble : null, text: d[0] === 4 ? null : done ? '✓' : String(d[0]), 'aria-hidden': 'true' });
      nav.appendChild(ids ? h('a', Object.assign({ href: '#/' + d[2] + '/' + ids.id + '/' + ids.key }, attrs), dot, d[1]) : h('span', attrs, dot, d[1]));
    });
    var all = store.get('adv-mine', []);
    if (!all.length) return nav;
    return [h('a', { class: 'mine-link', href: '#/mine', text: all.length > 1 ? '← My calendars (' + all.length + ')' : '← My calendars' }), nav];
  }
  var CAT = '/stickers/cat.webp';
  function remember(id, key, to) {
    var mine = store.get('adv-mine', []).filter(function (m) { return m.id !== id; });
    mine.unshift({ id: id, key: key, to: to || '' });
    store.set('adv-mine', mine.slice(0, 50));
  }
  function forget(id) { store.set('adv-mine', store.get('adv-mine', []).filter(function (m) { return m.id !== id; })); }
  function loadOwned(id, key, then) {
    api('GET', '/api/calendars/' + id, null, key).then(function (cal) {
      if (!cal.nights || cal.nights.some(function (x) { return x.locked; })) throw Object.assign(new Error('key'), { status: 403 });
      if (!store.get('adv-mine', []).some(function (m) { return m.id === id && m.to === (cal.to || ''); })) {
        var keep = store.get('adv-mine', []), at = keep.findIndex(function (m) { return m.id === id; });
        if (at >= 0) { keep[at].to = cal.to || ''; keep[at].key = key; store.set('adv-mine', keep); } else remember(id, key, cal.to);
      }
      then(cal);
    }).catch(function (e) {
      errorScreen('oh no', e.status === 404 ? 'This calendar does not exist anymore.' : e.status === 403 ? 'This private link is not valid. Check that it was copied in full.' : 'Could not load the calendar. Check your connection and try again.',
        h('a', { class: 'btn-red', href: '#/', text: 'Go home' }));
    });
  }
  function endText(start) { return 'Ends ' + shortDate(addDays(parseDay(start), NIGHTS - 1)) + ' · unlocks at midnight their time ·'; }

  // ---------- 6 · Setup: who & when ----------
  function viewSetup(id, key) {
    if (id) return loadOwned(id, key, function (cal) { drawSetup(cal, { id: id, key: key }); });
    drawSetup({ to: '', from: '', start: defaultStart(), tz: TIMEZONES[0][0], paper: 'cream' }, null);
  }
  function drawSetup(cal, ids) {
    function field(idAttr, label, input) { return h('div', null, h('label', { for: idAttr, class: 'field-label', text: label }), input); }
    var to = h('input', { id: 'f-to', class: 'field', maxlength: 40, placeholder: 'Their name', autocomplete: 'off' }); to.value = cal.to || '';
    var from = h('input', { id: 'f-from', class: 'field', maxlength: 40, placeholder: 'Your name', autocomplete: 'name' }); from.value = cal.from || '';
    var start = h('input', { id: 'f-start', class: 'field', type: 'date' }); start.value = cal.start || defaultStart();
    var tz = h('select', { id: 'f-tz', class: 'field field-select' }, TIMEZONES.map(function (t) { return h('option', { value: t[0], text: t[1] }); })); tz.value = cal.tz || TIMEZONES[0][0];
    var endEl = h('span', { text: endText(start.value) + ' ' });
    start.addEventListener('change', function () { if (/^\d{4}-\d{2}-\d{2}$/.test(start.value)) endEl.textContent = endText(start.value) + ' '; });
    var paper = paperOf(cal.paper);
    var swatches = h('div', { class: 'swatches', role: 'radiogroup', 'aria-labelledby': 'paper-label' });
    function drawSwatches() {
      swatches.innerHTML = '';
      PAPERS.forEach(function (p) {
        swatches.appendChild(h('button', { type: 'button', role: 'radio', class: 'swatch', 'aria-checked': String(p[0] === paper), onclick: function () {
          paper = p[0]; document.body.setAttribute('data-paper', paper); drawSwatches();
        } }, h('span', { class: 'swatch-dot', 'data-swatch': p[0], 'aria-hidden': 'true' }), h('span', { class: 'swatch-name', text: p[1] })));
      });
    }
    drawSwatches();
    var err = h('div', { class: 'form-err', role: 'alert' });
    var next = h('button', { type: 'button', class: 'btn-red btn-next', onclick: go }, 'Next: write the 12 nights', h('span', { html: ICON.next }));
    function go() {
      var data = { to: to.value.trim(), from: from.value.trim(), start: start.value, tz: tz.value, paper: paper };
      if (!data.to) { err.textContent = 'Add who this calendar is for.'; to.focus(); return; }
      if (!data.from) { err.textContent = 'Add your name so they know who it’s from.'; from.focus(); return; }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(data.start)) { err.textContent = 'Pick the date night 1 opens.'; start.focus(); return; }
      err.textContent = ''; next.disabled = true;
      var req;
      if (ids) {
        req = api('GET', '/api/calendars/' + ids.id, null, ids.key).then(function (full) {
          return api('PUT', '/api/calendars/' + ids.id, Object.assign({ nights: full.nights }, data), ids.key);
        }).then(function () { return ids; });
      } else {
        var nights = DEFAULT_STICKERS.map(function (k) { return { note: '', sticker: k, media: 'photo', photo: '', song: '' }; });
        req = api('POST', '/api/calendars', Object.assign({ nights: nights }, data)).then(function (r) { return { id: r.id, key: r.editKey }; });
      }
      req.then(function (x) { remember(x.id, x.key, data.to); location.hash = '#/edit/' + x.id + '/' + x.key; })
        .catch(function () { next.disabled = false; err.textContent = 'Could not save. Check your connection and try again.'; });
    }
    mount(h('div', { class: 'page setup' },
      pageHead('Make one'),
      steps(1, ids),
      h('div', { class: 'setup-body' },
        h('p', { class: 'setup-q', text: 'Who is this for, and when should night 1 open?' }),
        h('div', { class: 'setup-grid' },
          field('f-to', 'For', to), field('f-from', 'From', from),
          field('f-start', 'Night 1 opens', start), field('f-tz', 'Their time zone', tz)),
        h('details', { class: 'how' },
          h('summary', null, endEl, h('span', { class: 'how-link', text: 'How it works' })),
          h('div', { class: 'how-body', text: 'Each night unlocks at midnight their time. Missed nights stay open, and they can reply once to each night they open.' })),
        h('div', { id: 'paper-label', class: 'field-label paper-label', text: 'Paper' }),
        h('div', { class: 'paper-hint', text: 'The colour of the pages, the sticker shelf and their reply card.' }),
        swatches,
        err),
      h('div', { class: 'setup-foot' },
        h('img', { class: 'cat', src: CAT, alt: 'A Christmas cat wrapped in lights' }),
        next)), 'page-view', paper);
  }

  // ---------- image compression (smaller uploads) ----------
  function compress(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        var max = 1080, w = img.naturalWidth, hh = img.naturalHeight, s = Math.min(1, max / Math.max(w, hh));
        var c = document.createElement('canvas');
        c.width = Math.round(w * s); c.height = Math.round(hh * s);
        var ctx = c.getContext('2d');
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        (function tryQ(q) {
          c.toBlob(function (b) {
            if (!b) return reject(new Error('decode'));
            if (b.size > 450000 && q > .5) return tryQ(q - .1);
            resolve(b);
          }, 'image/jpeg', q);
        })(.8);
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('decode')); };
      img.src = url;
    });
  }
  var songInfoCache = {};
  function songInfo(url) {
    if (!songInfoCache[url]) {
      songInfoCache[url] = fetch('https://open.spotify.com/oembed?url=' + encodeURIComponent(url))
        .then(function (r) { if (!r.ok) throw new Error('oembed'); return r.json(); })
        .then(function (j) { return { title: j.title || 'Spotify song', art: j.thumbnail_url || '' }; })
        .catch(function () { return { title: 'Spotify song', art: '' }; });
    }
    return songInfoCache[url];
  }

  // ---------- 7 · Editor: the 12 nights ----------
  function viewEditor(id, key) {
    loadOwned(id, key, function (cal) {
      var ids = { id: id, key: key };
      var data = { to: cal.to, from: cal.from, start: cal.start || defaultStart(), tz: cal.tz, paper: paperOf(cal.paper), nights: cal.nights };
      var opened = cal.opened || {}, replies = cal.replies || {};
      var cur = 0, filter = 'all', saveTimer, saving = false, dirty = false;
      var savedEl = h('div', { class: 'saved', text: 'All changes saved' });
      function save() {
        clearTimeout(saveTimer);
        if (saving) { dirty = true; return Promise.resolve(); }
        saving = true; savedEl.className = 'saved'; savedEl.textContent = 'Saving…';
        return api('PUT', '/api/calendars/' + id, data, key).then(function () {
          saving = false; remember(id, key, data.to);
          if (dirty) { dirty = false; return save(); }
          savedEl.textContent = 'All changes saved';
        }).catch(function (e) {
          saving = false;
          savedEl.textContent = e.status === 403 ? 'This private link is not valid.' : 'Not saved yet. Check your connection.';
          throw e;
        });
      }
      function changed() { savedEl.className = 'saved'; savedEl.textContent = 'Editing…'; clearTimeout(saveTimer); saveTimer = setTimeout(function () { save().catch(function () {}); }, 700); }
      var name = data.to || 'They';
      function written(i) { return !!data.nights[i].note.trim(); }
      function hasPhoto(i) { return data.nights[i].media !== 'song' && !!data.nights[i].photo; }
      function matches(i, f) { f = f || filter; return f === 'all' || (f === 'empty' && !written(i)) || (f === 'photo' && hasPhoto(i)) || (f === 'replies' && !!replies[i + 1]); }
      function locked(i) { return !!opened[i + 1]; }

      var body = h('div', { class: 'editor-body' });
      function draw() {
        var done = 0, photos = 0, replyCount = 0;
        for (var i = 0; i < NIGHTS; i++) { if (written(i)) done++; if (hasPhoto(i)) photos++; if (replies[i + 1]) replyCount++; }
        var visible = []; for (var j = 0; j < NIGHTS; j++) if (matches(j)) visible.push(j);
        body.innerHTML = '';
        add(body, [
          h('div', { class: 'summary' },
            h('div', { class: 'summary-text' }, h('span', { class: 'summary-names', text: 'For ' + (data.to || '…') + ' · from ' + (data.from || '…') }), h('br'),
              shortDate(parseDay(data.start)) + ' – ' + shortDate(addDays(parseDay(data.start), NIGHTS - 1)) + ' · ' + tzName(data.tz) + ' time'),
            h('a', { class: 'summary-edit', href: '#/setup/' + id + '/' + key, text: 'Edit' })),
          h('div', { class: 'windows-head' },
            h('span', { class: 'windows-count', text: '12 WINDOWS · ' + done + ' of 12 written' }),
            h('button', { type: 'button', class: 'fill-ideas', text: 'Fill empty with ideas', onclick: fillIdeas })),
          h('div', { class: 'progress' }, h('div', { style: 'width:' + Math.round(done / 12 * 100) + '%' })),
          h('a', { class: 'reply-banner', href: '#/replies/' + id + '/' + key },
            h('span', { html: ICON.bubble20 }), h('span', { class: 'grow', text: replyCount ? name + ' wrote back on ' + replyCount + (replyCount === 1 ? ' night' : ' nights') : 'No replies yet. ' + name + '’s notes back to you will show up here.' }), h('span', { class: 'see', text: 'Replies ›' })),
          h('div', { class: 'filters', role: 'group', 'aria-label': 'Show nights' }, [['all', 'All 12'], ['empty', 'Empty · ' + (12 - done)], ['photo', 'With photo · ' + photos], ['replies', 'Replies · ' + replyCount]].map(function (d) {
            return h('button', { type: 'button', class: 'chip', 'aria-pressed': String(filter === d[0]), text: d[1], onclick: function () {
              filter = d[0];
              for (var i = 0; i < NIGHTS; i++) if (matches(i, d[0])) { cur = i; break; }
              draw();
            } });
          })),
          h('div', { class: 'strip-grid', role: 'group', 'aria-label': 'Choose a night to edit' }, data.nights.map(function (x, i) {
            return h('button', { type: 'button', class: 'tile' + (i === cur ? ' current' : '') + (matches(i) ? '' : ' dim'), 'aria-current': i === cur ? 'true' : 'false',
              'aria-label': 'Night ' + (i + 1) + (written(i) ? ', written' : ', empty') + (replies[i + 1] ? ', ' + name + ' replied' : ''), onclick: function () { cur = i; draw(); } },
              h('img', { src: stickerSrc(x.sticker), alt: '' }), h('span', { class: 'tile-n', text: String(i + 1) }),
              written(i) ? null : h('span', { class: 'tile-empty', 'aria-hidden': 'true' }),
              replies[i + 1] ? h('span', { class: 'tile-replied', 'aria-hidden': 'true' }) : null);
          })),
          visible.length ? null : h('div', { class: 'no-match', text: 'Nothing here. Every night already has a note ♡' }),
          nightCard(cur, visible)
        ]);
      }
      function go(dir, visible) {
        var list = visible.length ? visible : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
        var at = list.indexOf(cur); if (at < 0) at = 0;
        cur = list[(at + dir + list.length) % list.length]; draw();
      }
      function nightCard(i, visible) {
        var night = data.nights[i], n = i + 1, isLocked = locked(i), reply = replies[n];
        var ta = h('textarea', { class: 'field note-field', rows: 4, maxlength: 800, 'aria-label': 'Note for night ' + n, placeholder: 'A note, a memory, or a tiny mission', disabled: isLocked });
        ta.value = night.note;
        ta.addEventListener('input', function () {
          var before = !!night.note.trim(); night.note = ta.value; changed();
          if (before !== !!night.note.trim()) { var pos = ta.selectionStart; draw(); var again = body.querySelector('.note-field'); again.focus(); again.setSelectionRange(pos, pos); }
        });
        var media = h('div', { class: 'media' });
        function drawMedia(busy, msg) {
          media.innerHTML = '';
          var isSong = night.media === 'song';
          add(media, [
            h('div', { id: 'media-label', class: 'media-label', text: 'The picture corner of the card' }),
            h('div', { class: 'media-hint', text: 'One per night: a photo in the frame, or a Spotify song they can play.' }),
            h('div', { class: 'media-tabs', role: 'radiogroup', 'aria-labelledby': 'media-label' },
              h('button', { type: 'button', role: 'radio', class: 'media-tab photo-tab', 'aria-checked': String(!isSong), disabled: isLocked, onclick: function () { night.media = 'photo'; drawMedia(); changed(); draw(); }, html: ICON.photo + 'Photo' }),
              h('button', { type: 'button', role: 'radio', class: 'media-tab song-tab', 'aria-checked': String(isSong), disabled: isLocked, onclick: function () { night.media = 'song'; drawMedia(); changed(); draw(); }, html: ICON.song + 'Spotify song' }))
          ]);
          if (!isSong) {
            var input = h('input', { type: 'file', accept: 'image/*', hidden: true, disabled: isLocked });
            input.addEventListener('change', function () {
              var f = input.files && input.files[0];
              if (!f) return;
              drawMedia(true);
              compress(f).then(function (blob) { return api('POST', '/api/calendars/' + id + '/photos', null, key, blob); })
                .then(function (r) { night.photo = r.url; drawMedia(); changed(); draw(); })
                .catch(function (e) { drawMedia(false, e.message === 'decode' ? 'That photo format is not supported here. Try a JPEG or PNG.' : e.status === 413 ? 'That photo is too large.' : e.status === 429 ? 'This calendar has reached its photo limit.' : 'Upload failed. Try again.'); });
            });
            if (night.photo) {
              media.appendChild(h('div', { class: 'photo-card' },
                h('div', { class: 'photo-thumb' }, h('img', { src: night.photo, alt: 'Photo for night ' + n })),
                h('div', { class: 'grow' },
                  h('div', { class: 'photo-added', text: busy ? 'Uploading…' : 'Photo added' }),
                  h('div', { class: 'photo-sub', text: 'It goes in the card’s photo frame.' }),
                  isLocked ? null : h('label', { class: 'photo-change' }, 'Change photo', input)),
                isLocked ? null : h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Remove photo', html: ICON.close, onclick: function () { night.photo = ''; drawMedia(); changed(); draw(); } })));
            } else {
              media.appendChild(h('label', { class: 'upload' + (isLocked ? ' disabled' : '') },
                h('span', { html: ICON.photo24 }), busy ? 'Uploading…' : 'Upload a photo',
                h('span', { class: 'upload-sub', text: 'JPEG or PNG · square looks best' }), input));
            }
          } else {
            var song = h('input', { id: 'f-song', class: 'field song-field', type: 'url', inputmode: 'url', placeholder: 'https://open.spotify.com/…', disabled: isLocked });
            song.value = night.song || '';
            var songErr = h('div', { class: 'song-err', role: 'alert' });
            var songCard = h('div');
            function drawSong() {
              var v = song.value.trim();
              songErr.textContent = v && !SPOTIFY_RE.test(v) ? 'That doesn’t look like a Spotify link. Copy it from Spotify with Share › Copy link.' : '';
              songCard.innerHTML = '';
              if (!night.song) return;
              var art = h('img', { src: CAT, alt: '' }), title = h('div', { class: 'song-title', text: 'Spotify song' });
              songCard.appendChild(h('div', { class: 'song-card' },
                h('div', { class: 'song-art', 'aria-hidden': 'true' }, art),
                h('div', { class: 'grow' }, title, h('div', { class: 'song-from', text: 'from Spotify' }), h('div', { class: 'song-ready', text: '✓ Player ready for night ' + n })),
                isLocked ? null : h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Remove song', html: ICON.close, onclick: function () { night.song = ''; song.value = ''; drawSong(); changed(); } })));
              songInfo(night.song).then(function (info) { title.textContent = info.title; if (info.art) { art.src = info.art; art.className = 'cover'; } });
            }
            song.addEventListener('input', function () {
              var v = song.value.trim();
              night.song = SPOTIFY_RE.test(v) ? v : '';
              drawSong(); changed();
            });
            add(media, [h('div', { class: 'song-hint', text: 'Paste a Spotify song, album or playlist link. They get a little player. If they aren’t signed in to Spotify, they hear a 30-second preview.' }), song, songErr, songCard]);
            drawSong();
          }
          if (msg) media.appendChild(h('div', { class: 'song-err', text: msg }));
        }
        drawMedia();
        return h('div', { class: 'night-card' },
          h('div', { class: 'night-nav' },
            h('button', { type: 'button', class: 'nav-btn', 'aria-label': 'Previous night', html: ICON.prev18, onclick: function () { go(-1, visible); } }),
            h('div', { class: 'night-head' }, h('div', { class: 'night-title', text: 'Night ' + n }), h('div', { class: 'night-date', text: shortDate(addDays(parseDay(data.start), i)) })),
            h('button', { type: 'button', class: 'nav-btn', 'aria-label': 'Next night', html: ICON.next18, onclick: function () { go(1, visible); } })),
          reply ? h('div', { class: 'night-reply' },
            h('div', { class: 'night-reply-head' }, h('b', { text: name + ' wrote back' }), h('span', { text: replyTime(reply.at, data.tz).replace(',', ' ·') })),
            h('div', { class: 'night-reply-text', text: reply.text })) : null,
          isLocked ? h('div', { class: 'locked-note' }, h('span', { html: ICON.lock }), name + ' has opened this night, so it can’t be changed.') : null,
          ta,
          h('div', { class: 'sticker-label', text: 'Sticker' }),
          h('div', { class: 'picker', role: 'group', 'aria-label': 'Sticker for night ' + n }, STICKER_KEYS.map(function (k) {
            return h('button', { type: 'button', class: 'pick', 'aria-label': STICKERS[k], 'aria-pressed': String(night.sticker === k), disabled: isLocked, onclick: function () { night.sticker = k; changed(); draw(); } }, h('img', { src: stickerSrc(k), alt: '' }));
          })),
          media);
      }
      function fillIdeas() {
        var filled = 0;
        data.nights.forEach(function (x, i) { if (!x.note.trim() && !locked(i)) { x.note = IDEAS[i]; filled++; } });
        if (!filled) { toast('Every night already has a note ♡'); return; }
        changed(); draw();
        toast('Filled ' + filled + ' empty night' + (filled > 1 ? 's' : '') + '. Edit them to make them yours.');
      }
      function next() {
        var empty = data.nights.map(function (x, i) { return x.note.trim() || locked(i) ? 0 : i + 1; }).filter(Boolean);
        if (empty.length) {
          savedEl.className = 'saved err';
          savedEl.textContent = (empty.length === 1 ? 'Night ' + empty[0] + ' is' : 'Nights ' + empty.join(', ') + ' are') + ' still empty. Write something, or tap Fill empty with ideas.';
          cur = empty[0] - 1; filter = 'all'; draw(); body.querySelector('.note-field').focus();
          return;
        }
        save().then(function () { location.hash = '#/share/' + id + '/' + key; }).catch(function () {});
      }
      function preview() { save().then(function () { location.hash = '#/preview/' + id + '/' + key; }).catch(function () {}); }
      draw();
      mount(h('div', { class: 'page editor' },
        pageHead('Make one'), steps(2, ids), body,
        h('div', { class: 'editor-foot' },
          h('img', { class: 'cat cat-float', src: CAT, alt: 'A Christmas cat wrapped in lights' }),
          savedEl,
          h('div', { class: 'foot-btns' },
            h('button', { type: 'button', class: 'btn-line', text: 'Preview', onclick: preview }),
            h('button', { type: 'button', class: 'btn-red', text: 'Next: send ›', onclick: next })))), 'page-view', data.paper);
    });
  }

  // ---------- 8 · Share: All Wrapped ----------
  function viewShare(id, key) {
    loadOwned(id, key, function (cal) {
      var base = location.origin + location.pathname;
      var link = base + '#/c/' + id, privateLink = base + '#/edit/' + id + '/' + key;
      var name = cal.to || 'They';
      var email = h('input', { id: 'f-email', class: 'field', type: 'email', autocomplete: 'email', placeholder: 'you@example.com' });
      var shareOff = !!cal.shareOff;
      var offBtn = h('button', { type: 'button', class: 'link-quiet', onclick: function () {
        if (!shareOff && !window.confirm('Turn off the share link? ' + name + ' won’t be able to open the calendar until you turn it back on.')) return;
        api('POST', '/api/calendars/' + id + '/share', { on: shareOff }, key).then(function (r) {
          shareOff = r.shareOff; drawOff();
          toast(shareOff ? 'The share link is off.' : 'The share link works again.');
        }).catch(function () { toast('Could not change the link. Try again.'); });
      } });
      function drawOff() { offBtn.textContent = shareOff ? 'Turn the share link back on' : 'Turn off the share link'; }
      drawOff();
      mount(h('div', { class: 'page share' },
        pageHead('All Wrapped', 'ready to send'),
        steps(3, { id: id, key: key }),
        h('div', { class: 'share-body' },
          h('div', { class: 'airmail share-card' },
            h('div', { class: 'stamp' }, h('img', { src: stickerSrc('gift'), alt: '' })),
            h('div', { class: 'share-par', text: 'PAR AVION' }),
            h('div', { class: 'share-to', text: 'To ' + (cal.to || 'you') }),
            h('div', { class: 'share-sub', text: '12 letters inside, from ' + (cal.from || 'me') })),
          h('p', { class: 'share-lead', text: 'The first window lights up on ' + shortDate(parseDay(cal.start)) + '. Anyone with this link can open it. Inside, ' + (cal.to || 'they') + ' can tap “Remind me nightly” to get an 8pm reminder each night.' }),
          h('div', { class: 'linkbox', text: link }),
          h('div', { class: 'share-btns' },
            h('button', { type: 'button', class: 'btn-red', text: 'Share…', onclick: function () {
              if (navigator.share) navigator.share({ title: 'The Season of Wonder', text: 'I made you a 12-night advent calendar ♡ One window lights up each night. Tap “Remind me nightly” inside so you don’t miss one.', url: link }).catch(function () {});
              else copy(link, 'Link copied. Paste it into WeChat or any chat.');
            } }),
            h('button', { type: 'button', class: 'btn-line', text: 'Copy link', onclick: function () { copy(link, 'Link copied. Paste it into WeChat or any chat.'); } }),
            h('a', { class: 'btn-line', href: '#/preview/' + id + '/' + key, text: 'Preview it' })),
          h('div', { class: 'paper-note' },
            'Keep your private link. It’s where you’ll read ' + name + '’s replies, one per night as they’re opened, and edit nights ' + name + ' hasn’t opened yet. Don’t send this one.', h('br'),
            h('button', { type: 'button', class: 'paper-link', text: 'Copy private link', onclick: function () { copy(privateLink, 'Private link copied. Keep it somewhere safe.'); } }),
            ' · ', h('a', { class: 'paper-link', href: '#/replies/' + id + '/' + key, text: 'Read ' + name + '’s replies' })),
          h('div', { class: 'email-block' },
            h('label', { for: 'f-email', class: 'field-label tight', text: 'Email me my private link (optional), so I can’t lose it' }),
            h('div', { class: 'email-row' }, email,
              h('button', { type: 'button', class: 'btn-line btn-small', text: 'Send', onclick: function () {
                var to = email.value.trim();
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) { toast('Type your email address first.'); email.focus(); return; }
                // Opens your own mail app with the link filled in; nothing is sent through this site.
                location.href = 'mailto:' + encodeURIComponent(to) + '?subject=' + encodeURIComponent('My private link: twelve nights for ' + (cal.to || 'you')) +
                  '&body=' + encodeURIComponent('Keep this link to read replies and edit nights that haven’t been opened yet. Don’t share it.\n\n' + privateLink);
              } }))),
          offBtn)), 'page-view', cal.paper);
    });
  }

  // ---------- 9 · Her replies ----------
  function viewReplies(id, key) {
    loadOwned(id, key, function (cal) {
      var name = cal.to || 'They';
      var unlocked = cal.unlocked, past = [], future = [], replied = 0, openedCount = 0;
      for (var n = 1; n <= NIGHTS; n++) {
        var date = shortDate(nightDate(cal, n)), r = cal.replies[n], isOpen = !!cal.opened[n];
        if (r) replied++;
        if (isOpen) openedCount++;
        if (n <= unlocked) {
          var tonight = n === unlocked && !isOpen;
          past.push(h('li', { class: r ? 'reply-card' : tonight ? 'reply-row tonight' : 'reply-row' },
            h('div', { class: 'reply-top' }, h('span', { class: 'reply-n', text: 'Night ' + n }), h('span', { class: 'reply-date', text: date + (tonight ? ' · tonight' : '') })),
            r ? [h('p', { class: 'reply-body', text: r.text }), h('div', { class: 'reply-by', text: '— ' + name + ' · ' + replyTime(r.at, cal.tz) })]
              : h('div', { class: 'reply-status', text: tonight ? 'Waiting for ' + (cal.to || 'them') + ' to open it' : isOpen ? 'Opened · no reply' : 'Not opened yet' })));
        } else {
          future.push(h('div', { class: 'future' }, h('div', { class: 'future-n', text: 'Night ' + n }), h('div', { class: 'future-date', text: 'opens ' + date })));
        }
      }
      past.reverse();
      // The Christmas strip she made from the twelve nights.
      function stripSection() {
        if (!cal.strip) return unlocked >= NIGHTS ? h('p', { class: 'strip-wait', text: 'When ' + name + ' makes the Christmas strip hers, it shows up here ✦' }) : null;
        var d = stripDesign(cal), board = stripBoard(cal, d, { light: true, onChange: function () {} }), busy = false;
        var btn = h('button', { type: 'button', class: 'btn-line', text: 'Save as a picture', onclick: function () {
          if (busy) return; busy = true; btn.textContent = 'Developing…';
          saveStripImage(cal, d, board.el).catch(function () { toast('Couldn’t make the picture. Try again?'); }).then(function () { busy = false; btn.textContent = 'Save as a picture'; });
        } });
        return h('section', { class: 'replies-strip' },
          h('div', { class: 'to-come', text: (cal.to ? cal.to + '’s Christmas strip' : 'The Christmas strip').toUpperCase() }),
          h('div', { class: 'replies-strip-stage' }, board.el),
          h('div', { class: 'replies-strip-foot' }, h('span', { text: 'made ' + replyTime(cal.strip.savedAt, cal.tz) }), btn));
      }
      var nextLine = unlocked === 0 ? 'night 1 opens ' + shortDate(nightDate(cal, 1))
        : unlocked < NIGHTS ? (cal.opened[unlocked] ? 'night ' + (unlocked + 1) + ' opens tomorrow' : 'night ' + unlocked + ' opens tonight') : 'every night is open';
      mount(h('div', { class: 'page replies' },
        h('header', { class: 'page-head page-head-replies' }, h('h1', { class: 'page-title', text: name + '’s replies' })),
        steps(4, { id: id, key: key }),
        h('div', { class: 'replies-sum' },
          h('div', { class: 'replies-num', text: String(replied) }),
          h('div', { class: 'replies-text' }, (replied === 1 ? 'reply' : 'replies') + ' so far', h('br'), h('span', { text: openedCount + ' of 12 nights opened · ' + nextLine }))),
        past.length ? h('ol', { class: 'replies-list' }, past) : null,
        future.length ? [h('div', { class: 'to-come', text: 'STILL TO COME' }), h('div', { class: 'future-grid' }, future)] : null,
        stripSection(),
        h('div', { class: 'replies-btns' },
          h('a', { class: 'btn-line', href: '#/edit/' + id + '/' + key, text: 'Edit future nights' }),
          h('a', { class: 'btn-red', href: '#/preview/' + id + '/' + key, text: cal.to ? 'View ' + cal.to + '’s calendar' : 'View the calendar' }))), 'page-view', cal.paper);
    });
  }

  // ---------- My calendars: every calendar made (or opened with its private link) on this device ----------
  function viewMine() {
    var list = h('div', { class: 'mine-list' }), addErr = h('div', { class: 'form-err', role: 'alert' });
    var paste = h('input', { id: 'f-paste', class: 'field', placeholder: 'Paste a private link (…/#/edit/…)', autocomplete: 'off' });
    function statusLine(cal) {
      if (cal.shareOff) return 'Share link is off';
      if (!cal.start) return 'Not set up yet';
      var replies = Object.keys(cal.replies || {}).length, opened = Object.keys(cal.opened || {}).length;
      var tail = ' · ' + opened + ' opened · ' + replies + (replies === 1 ? ' reply' : ' replies');
      if (cal.unlocked === 0) return 'Night 1 opens ' + shortDate(parseDay(cal.start));
      if (cal.unlocked < NIGHTS) return 'Night ' + cal.unlocked + ' of 12' + tail;
      return 'All 12 nights open' + tail + (cal.strip ? ' · strip made ✦' : '');
    }
    function card(m) {
      var el = h('article', { class: 'mine-card loading' }, h('div', { class: 'mine-to', text: m.to ? 'For ' + m.to : 'A calendar' }), h('div', { class: 'mine-status', text: 'Loading…' }));
      api('GET', '/api/calendars/' + m.id, null, m.key).then(function (cal) {
        if (!cal.nights || cal.nights.some(function (x) { return x.locked; })) throw Object.assign(new Error('key'), { status: 403 });
        var replies = Object.keys(cal.replies || {}).length, link = location.origin + location.pathname + '#/c/' + m.id;
        if (cal.to !== m.to) remember(m.id, m.key, cal.to);
        el.className = 'mine-card';
        el.innerHTML = '';
        add(el, [
          h('div', { class: 'mine-top' },
            h('div', null,
              h('div', { class: 'mine-to', text: 'For ' + (cal.to || 'someone') }),
              h('div', { class: 'mine-from', text: 'from ' + (cal.from || 'you') + (cal.start ? ' · ' + shortDate(parseDay(cal.start)) + ' – ' + shortDate(nightDate(cal, NIGHTS)) : '') })),
            h('img', { class: 'mine-stamp', src: stickerSrc(cal.nights[0].sticker), alt: '' })),
          h('div', { class: 'mine-status', text: statusLine(cal) }),
          h('div', { class: 'mine-btns' },
            h('a', { class: 'btn-line mine-btn', href: '#/edit/' + m.id + '/' + m.key, text: 'Edit' }),
            h('a', { class: 'btn-line mine-btn', href: '#/replies/' + m.id + '/' + m.key, text: replies ? 'Replies (' + replies + ')' : 'Replies' }),
            h('button', { type: 'button', class: 'btn-line mine-btn', text: 'Copy link', onclick: function () { copy(link, 'Link for ' + (cal.to || 'them') + ' copied.'); } }))]);
      }).catch(function (e) {
        el.className = 'mine-card gone';
        el.innerHTML = '';
        add(el, [h('div', { class: 'mine-to', text: m.to ? 'For ' + m.to : 'A calendar' }),
          h('div', { class: 'mine-status', text: e.status === 404 ? 'This calendar doesn’t exist anymore.' : e.status === 403 ? 'This private link doesn’t work anymore.' : 'Couldn’t load it. Check your connection.' }),
          e.status === 404 || e.status === 403 ? h('button', { type: 'button', class: 'paper-link', text: 'Take it off this list', onclick: function () { forget(m.id); draw(); } }) : null]);
      });
      return el;
    }
    function draw() {
      var mine = store.get('adv-mine', []);
      list.innerHTML = '';
      if (!mine.length) add(list, h('div', { class: 'mine-empty' }, h('img', { class: 'cat', src: CAT, alt: '' }), h('p', { text: 'No calendars on this device yet. Make one, or paste a private link below if you made it somewhere else.' })));
      mine.forEach(function (m) { list.appendChild(card(m)); });
    }
    function addFromLink() {
      var m = paste.value.match(/#\/(?:edit|setup|share|replies|preview)\/([A-Za-z0-9]{10})\/([A-Za-z0-9]{24})/);
      if (!m) { addErr.textContent = 'That isn’t a private link. It looks like …/#/edit/ followed by two codes.'; return; }
      addErr.textContent = 'Checking…';
      api('GET', '/api/calendars/' + m[1], null, m[2]).then(function (cal) {
        if (!cal.nights || cal.nights.some(function (x) { return x.locked; })) throw new Error('key');
        remember(m[1], m[2], cal.to); paste.value = ''; addErr.textContent = ''; draw(); toast('Added ' + (cal.to ? 'the calendar for ' + cal.to : 'it') + '.');
      }).catch(function () { addErr.textContent = 'That link didn’t open a calendar. Check it was copied in full.'; });
    }
    paste.addEventListener('keydown', function (e) { if (e.key === 'Enter') addFromLink(); });
    draw();
    mount(h('div', { class: 'page mine' },
      pageHead('My calendars', 'saved on this device'),
      h('div', { class: 'mine-body' },
        h('a', { class: 'btn-red mine-new', href: '#/new', text: '+ Make a new calendar' }),
        list,
        h('details', { class: 'how mine-add' },
          h('summary', null, h('span', { class: 'how-link', text: 'Made one on another phone or laptop?' })),
          h('div', { class: 'how-body' },
            h('label', { for: 'f-paste', class: 'field-label tight', text: 'Paste its private link to add it here' }),
            h('div', { class: 'mine-paste' }, paste, h('button', { type: 'button', class: 'btn-line', text: 'Add', onclick: addFromLink })),
            addErr)),
        h('p', { class: 'mine-note', text: 'This list lives in this browser only. Keep each private link somewhere safe too.' }))), 'page-view', 'cream');
  }

  // ---------- recipient flow ----------
  function recipient(id) {
    api('GET', '/api/calendars/' + id).then(function (cal) {
      var seen = store.get('adv-seen-' + id, false);
      var anyOpened = Object.keys(cal.opened || {}).length > 0;
      var returning = seen || anyOpened;
      store.set('adv-seen-' + id, true);
      function calendar() { viewCalendar(cal, 'live'); }
      var all = Object.keys(cal.opened || {}).length >= NIGHTS;
      if (isChristmas(cal) || all) {
        viewWelcome((all ? 'Your photo strip is ready, ' : 'Merry Christmas, ') + (cal.to || 'you') + ' ✦\ntap to step inside', 'Merry Christmas. Step inside', function () {
          viewCalendar(cal, 'live', { finale: all });
        }, 'Merry<br> Christmas');
        return;
      }
      if (returning) {
        var waiting = cal.unlocked > 0 && !cal.opened[cal.unlocked];
        viewWelcome('Welcome back, ' + (cal.to || 'you') + '\n' + (waiting ? 'night ' + cal.unlocked + ' is waiting ✦' : 'tap to step inside'),
          'Welcome back. Go straight to tonight’s frame', calendar);
      } else {
        viewWelcome('Tap anywhere to begin', 'The season of wonder. Enter the twelve-night advent calendar', function () { viewBooth(calendar); });
      }
    }).catch(function (e) {
      errorScreen('oh no', e.status === 410 ? 'This calendar’s link has been turned off.' : e.status === 404 ? 'This calendar could not be found. Check that the link was copied in full.' : 'Could not load the calendar. Check your connection and try again.',
        e.status === 410 || e.status === 404 ? null : h('button', { type: 'button', class: 'btn-red', text: 'Try again', onclick: route }));
    });
  }
  function previewCalendar(id, key) {
    loadOwned(id, key, function (cal) { viewCalendar(cal, 'preview'); });
  }
  // The home page shows a sample booth: nights 1–5 opened, night 6 tonight.
  function demoCalendar() {
    var start = addDays(new Date(), -5);
    var nights = DEFAULT_STICKERS.map(function (k, i) { return { note: IDEAS[i], sticker: k, media: 'photo', photo: i === 5 ? '/art/sample-photo.webp' : '', song: '' }; });
    var opened = {}; for (var n = 1; n <= 5; n++) opened[n] = new Date().toISOString();
    return { id: 'demo', to: 'Maya', from: 'Hazel', start: ymd(start), tz: TIMEZONES[0][0], unlocked: 6, nights: nights, opened: opened,
      replies: { 1: { text: 'I did! Cocoa date on Friday? I’ll bring the marshmallows ☕', at: addDays(start, 0).toISOString() }, 4: { text: 'Snow on every rooftop. Sending you the view right now ❄', at: addDays(start, 3).toISOString() } },
      replyEditMs: 0 };
  }
  function home() {
    viewWelcome('Tap anywhere to begin', 'The season of wonder. Enter the twelve-night advent calendar', function () {
      viewBooth(function () { viewCalendar(demoCalendar(), 'demo'); });
    });
  }

  // ---------- router ----------
  function route() {
    // ids and keys are letters and digits; drop punctuation a chat app glued on (a trailing '.', ')' or quote)
    var p = location.hash.replace(/^#\/?/, '').split('/').map(function (x) { return x.replace(/[^A-Za-z0-9]/g, ''); });
    if (p[0] === 'c' && p[1]) return recipient(p[1]);
    if (p[0] === 'preview' && p[1] && p[2]) return previewCalendar(p[1], p[2]);
    if (p[0] === 'new') return viewSetup();
    if (p[0] === 'mine') return viewMine();
    if (p[0] === 'setup' && p[1] && p[2]) return viewSetup(p[1], p[2]);
    if (p[0] === 'edit' && p[1] && p[2]) return viewEditor(p[1], p[2]);
    if (p[0] === 'share' && p[1] && p[2]) return viewShare(p[1], p[2]);
    if (p[0] === 'replies' && p[1] && p[2]) return viewReplies(p[1], p[2]);
    return home();
  }
  window.addEventListener('hashchange', route);
  route();
})();
