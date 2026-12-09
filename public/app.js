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
  function snow(kinds) { return kinds.map(function (k) { return h('div', { class: 'snow-' + k, 'aria-hidden': 'true' }); }); }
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
  var SKATERS = [
    // top, width, height, x0, x1, duration, delay, feet rank (wide screens), frames: [src, w, h, sheetW, speed, delay, left, bottom]
    [498, 41.7, 62, 490.4, 30.7, 26, -9.1, 0, [['skater-far', 41.7, 62, 166.8, 1.5]]],
    [508, 149.8, 104, -77.4, 490.4, 21, -11.55, 0.27, [['skater-pair-a', 82.7, 104, 330.8, 1.4, 0, 0, 0], ['skater-pair-b', 77, 98, 308, 1.4, -0.35, 72.8, 2]]],
    [555, 71.8, 100, 0.6, 490.4, 14, -2.1, 0.49, [['skater-mid', 71.8, 100, 287.2, 1.2]]],
    [584, 91.2, 118, 490.4, -18.8, 19, -11.4, 0.74, [['skater-near', 91.2, 118, 364.8, 1.5]]],
    [594, 137.9, 158, -65.5, 490.4, 17, -5.1, 1, [['skater-front', 137.9, 158, 551.6, 1.6]]]
  ];
  var TWINKLES = [[261.9, 346.4, 5, -.19, 2.24], [254.9, 354.1, 6, -.10, 2.12], [268.1, 295.4, 8, -.15, 2.28], [294.3, 468, 5, -1.5, 2.08], [225.8, 473.2, 6, -.75, 1.77], [273.4, 305.7, 6, -.27, 2.29], [264.9, 319.9, 5, -1.47, 2.34], [280.5, 379.1, 7, -1.21, 2.71], [265.3, 353.3, 6, -1.82, 1.89], [280.3, 394.3, 7, -1.9, 1.95], [233, 472.9, 8, -.43, 2.01], [270.6, 465.3, 5, -1.99, 2.29], [258.5, 453, 7, -1.55, 2.3], [300, 371.2, 7, -1.23, 2.4], [282.5, 293.6, 8, -.74, 2.06], [237.1, 412.2, 8, -.92, 2.33], [259.4, 378.5, 7, -.34, 1.9], [300.5, 359.5, 5, -.43, 2.08], [261.4, 335.9, 8, -2.25, 1.93], [269.5, 362.7, 8, -2.49, 1.78], [269.5, 317.1, 6, -.03, 2.6], [271.1, 318.3, 6, -1.09, 2.04], [313.3, 393.7, 5, -1.19, 2.65], [298.6, 467.4, 8, -1.03, 2.07], [272.3, 376.7, 6, -.18, 1.85], [274, 314.9, 5, -.27, 2.28], [227.8, 476.1, 6, -1.07, 2.2], [241, 476.1, 6, -1.9, 2.2], [254.2, 476.1, 6, -1.23, 2.2], [267.3, 476.1, 6, -.14, 2.2], [280.5, 476.1, 6, -.42, 2.2], [293.7, 476.1, 6, -.75, 2.2], [306.9, 476.1, 6, -1.27, 2.2], [320.1, 476.1, 6, -1.91, 2.2], [333.3, 476.1, 6, -1.2, 2.2]];
  function viewWelcome(tapText, label, onEnter) {
    var scene = h('div', { class: 'stage welcome-scene', 'aria-hidden': 'true' },
      h('img', { class: 'stage-img', src: '/art/rink.webp', alt: '' }),
      h('span', { class: 'glow', style: box(16.5, 362.7, 109.9, 120.9) }),
      h('span', { class: 'glow', style: box(494.5, 379.1, 68.1, 109.9) + 'animation-delay:-2s' }),
      SKATERS.map(function (s) {
        return h('div', { class: 'skater', style: 'top:' + u(s[0]) + ';--t:' + s[0] + ';--w:' + s[1] + ';--h:' + s[2] + ';--k:' + s[7] + ';--x0:' + u(s[3]) + ';--x1:' + u(s[4]) + ';animation-duration:' + s[5] + 's;animation-delay:' + s[6] + 's' },
          h('span', { class: 'shadow' }),
          s[8].map(function (f) {
            var frames = h('span', { class: 'frames', style: '--fw:' + f[1] + ';--fh:' + f[2] + ';--sheet:' + f[3] + ';background-image:url(/art/' + f[0] + '.webp);animation-duration:' + f[4] + 's' + (f[5] ? ';animation-delay:' + f[5] + 's' : '') });
            return s[8].length > 1 ? h('span', { class: 'frame-slot', style: '--fl:' + f[6] + ';--fb:' + f[7] }, frames) : frames;
          }));
      }),
      h('span', { class: 'star', style: 'left:' + u(247.9) + ';top:' + u(228.7) }),
      TWINKLES.map(function (t) { return h('span', { class: 'tw', style: 'left:' + u(t[0]) + ';top:' + u(t[1]) + ';width:' + u(t[2]) + ';height:' + u(t[2]) + ';animation-delay:' + t[3] + 's;animation-duration:' + t[4] + 's' }); }));
    var tap = h('a', { href: '#', class: 'screen welcome', 'aria-label': label, onclick: function (e) { e.preventDefault(); onEnter(); } },
      scene, snow(['s', 'b']),
      h('div', { class: 'welcome-shade', 'aria-hidden': 'true' }),
      h('h1', { class: 'welcome-title', html: 'The season<br> of wonder' }),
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
        ? ticket('button', { type: 'button', onclick: onEnter }, 'Step inside', ICON.next)
        : h('button', { type: 'button', class: 'hint hand-hint', onclick: toggle, text: 'Tap the curtain to peek inside' }));
    }
    function toggle() { open = !open; draw(); }
    door.addEventListener('click', toggle);
    mount(h('div', { class: 'screen booth', style: '--bg:url(/art/booth-open.webp)' },
      h('div', { class: 'stage', style: '--shift:-43.15', 'aria-hidden': 'false' },
        h('img', { class: 'stage-img', src: '/art/booth-open.webp', alt: '', 'aria-hidden': 'true' }),
        floor,
        h('img', { class: 'stage-img', src: '/art/booth-closed.webp', alt: '', 'aria-hidden': 'true' }),
        glow,
        h('div', { class: 'curtain', 'aria-hidden': 'true', style: box(311, 339, 129.7, 261) }, strips),
        h('div', { class: 'booth-sign', style: box(299.5, 253.9, 142.9, 35.2) }, h('span', { class: 'sign-star', text: '★' }), 'Santa’s Snapshots', h('span', { class: 'sign-star', text: '★' })),
        door),
      snow(['s', 'm', 'b']), foot), 'stage-view');
    draw();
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
        var m = Math.ceil(ms / 60000), hh = Math.floor(m / 60);
        left.textContent = hh ? hh + 'h ' + (m % 60) + 'm' : m + 'm';
      }
      tick(); soonTimer = setInterval(function () { if (!left.isConnected) return clearInterval(soonTimer); tick(); }, 30000);
      return soonEl = h('div', { class: 'soon', role: 'status', style: 'left:' + u(150) + ';top:' + u(578) + ';width:' + u(262) },
        h('div', { class: 'soon-title', text: unlocked === 0 ? 'See you on ' + shortDate(nightDate(cal, 1)) : 'See you tomorrow' }),
        h('div', { class: 'soon-time' }, left, h('span', { class: 'soon-to', text: ' to go' })));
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
        finale ? h('button', { type: 'button', class: 'finale', 'aria-label': 'Merry Christmas. Print the photo strip', style: box(204.4, 571.5, 155, 82.4), onclick: printStrip },
          h('span', { class: 'finale-merry', text: 'Merry' }), h('span', { class: 'finale-xmas', text: 'Christmas' }), h('span', { class: 'finale-tap', text: '✦ tap to print ✦' })) : null,
        finale ? null : countdown(),
        toastEl = h('div', { class: 'stage-toast', role: 'status', hidden: true, style: 'left:' + u(120) + ';top:' + u(560) + ';width:' + u(322) }),
        h('section', { class: 'shelf', style: 'left:' + u(93.4) + ';top:' + u(693.4) + ';width:' + u(375.8) },
          h('div', { class: 'shelf-head' },
            h('span', { class: 'shelf-count', text: 'your stickers · ' + openedCount() + ' of 12' }),
            finale || mode === 'demo' ? h('a', { class: 'shelf-make', href: '#/new', text: 'Make one for someone ♡' })
              : cal.unlocked < NIGHTS ? h('a', { class: 'shelf-make', href: '/api/calendars/' + cal.id + '/reminders.ics', 'aria-label': 'Add a reminder for each night to my calendar', text: '⏰ Remind me nightly' }) : null),
          h('div', { class: 'shelf-grid' }, (function () {
            var out = [];
            for (var s = 1; s <= NIGHTS; s++) (function (s) {
              out.push(opened[s]
                ? h('button', { type: 'button', class: 'slot' + (s === fresh ? ' fresh' : ''), 'aria-label': 'Reread night ' + s, onclick: function () { openLetter(s); } }, h('img', { src: stickerSrc(cal.nights[s - 1].sticker), alt: '' }))
                : h('div', { class: 'slot-empty', text: String(s) }));
            })(s);
            return out;
          })())));
      mount(h('div', { class: 'screen inside', style: '--bg:url(/art/booth-inside.webp)' }, stage, dateChip()), 'stage-view', cal.paper);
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
    function printStrip() {
      var sheet = h('div', { class: 'print-sheet' },
        h('h1', { text: 'Twelve nights for ' + (cal.to || 'you') }),
        h('div', { class: 'print-from', text: 'from ' + (cal.from || 'someone') }),
        h('div', { class: 'print-strips' }, [0, 1, 2].map(function (col) {
          return h('div', { class: 'print-strip' }, [1, 2, 3, 4].map(function (row) {
            var n = col * 4 + row, x = cal.nights[n - 1];
            return h('figure', null,
              x.photo ? h('img', { src: x.photo, alt: '' }) : h('img', { class: 'print-sticker', src: stickerSrc(x.sticker), alt: '' }),
              h('figcaption', { text: 'Night ' + n + ' · ' + shortDate(nightDate(cal, n)) }));
          }));
        })));
      var holder = document.getElementById('print');
      holder.innerHTML = ''; holder.appendChild(sheet);
      var imgs = [].slice.call(sheet.querySelectorAll('img'));
      Promise.all(imgs.map(function (i) { return i.complete ? 0 : new Promise(function (r) { i.onload = i.onerror = r; }); })).then(function () { window.print(); });
    }
    render();
    if (ctx && ctx.openNight) tap(ctx.openNight);
  }

  // ---------- 4 · Envelope ----------
  function envelope(cal, n, onOpen) {
    var night = cal.nights[n - 1], d = nightDate(cal, n);
    var post = '<svg aria-hidden="true" width="58" height="36" viewBox="0 0 58 36" class="postmark"><circle cx="18" cy="18" r="15" fill="none" stroke="#2E4B6B" stroke-width="1.4"/><path d="M32 10 q6 -4 12 0 t12 0 M32 18 q6 -4 12 0 t12 0 M32 26 q6 -4 12 0 t12 0" fill="none" stroke="#2E4B6B" stroke-width="1.2"/><text x="18" y="21.5" text-anchor="middle" fill="#2E4B6B" font-family="Nunito, sans-serif" font-weight="800" font-size="7">' + MONTHS[d.getMonth()].slice(0, 3).toUpperCase() + ' ' + d.getDate() + '</text></svg>';
    return h('div', { class: 'dialog envelope-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Night ' + n + ' envelope' },
      h('img', { class: 'dialog-bg', src: '/art/booth-inside.webp', alt: '', 'aria-hidden': 'true', style: 'filter:blur(2px)' }),
      h('div', { class: 'dialog-shade', style: 'background:rgba(30,26,20,0.68)', 'aria-hidden': 'true' }),
      h('button', { type: 'button', class: 'dialog-close', 'aria-label': 'Close and go back to the booth', html: ICON.close, onclick: closeOverlay }),
      h('div', { class: 'airmail envelope-card' },
        h('div', { class: 'stamp' }, h('img', { src: stickerSrc(night.sticker), alt: '' })),
        h('span', { html: post }),
        h('div', { class: 'env-par' }, 'Par Avion ', h('span', { style: 'color:#2F5A3A', text: '❄' }), ' Night ' + n),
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
      h('img', { class: 'dialog-bg', src: '/art/booth-inside.webp', alt: '', 'aria-hidden': 'true', style: 'filter:blur(3px)' }),
      h('div', { class: 'dialog-shade', style: 'background:rgba(18,28,56,0.78)', 'aria-hidden': 'true' }),
      h('button', { type: 'button', class: 'dialog-close', 'aria-label': 'Close and go back to the booth', html: ICON.close, onclick: onBack }),
      h('div', { class: 'letter-wrap' },
        card,
        replyBox(cal, n, mode, tokens),
        ticket('button', { type: 'button', class: 'ticket late', onclick: onBack, 'data-autofocus': true }, 'Back to the booth', ICON.back, true)));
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
    var nav = h('nav', { class: 'steps', 'aria-label': 'Steps' });
    defs.forEach(function (d) {
            var cur = d[0] === step, done = d[0] < step;
      var attrs = { class: 'step' + (cur ? ' current' : ''), 'aria-current': cur ? 'step' : null };
      var dot = h('span', { class: 'step-dot', text: done ? '✓' : String(d[0]), 'aria-hidden': 'true' });
      nav.appendChild(ids ? h('a', Object.assign({ href: '#/' + d[2] + '/' + ids.id + '/' + ids.key }, attrs), dot, d[1]) : h('span', attrs, dot, d[1]));
    });
    return nav;
  }
  var CAT = '/stickers/cat.webp';
  function remember(id, key, to) {
    var mine = store.get('adv-mine', []).filter(function (m) { return m.id !== id; });
    mine.unshift({ id: id, key: key, to: to || '' });
    store.set('adv-mine', mine.slice(0, 20));
  }
  function loadOwned(id, key, then) {
    api('GET', '/api/calendars/' + id, null, key).then(function (cal) {
      if (!cal.nights || cal.nights.some(function (x) { return x.locked; })) throw Object.assign(new Error('key'), { status: 403 });
      then(cal);
    }).catch(function (e) {
      errorScreen('oh no', e.status === 404 ? 'This calendar does not exist anymore.' : e.status === 403 ? 'This private link is not valid. Check that it was copied in full.' : 'Could not load the calendar. Check your connection and try again.',
        h('a', { class: 'btn-red', href: '#/', text: 'Go home' }));
    });
  }
  function endText(start) { return 'Ends ' + shortDate(addDays(parseDay(start), NIGHTS - 1)) + ' · unlocks at midnight her time ·'; }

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
      if (!data.from) { err.textContent = 'Add your name so she knows who it is from.'; from.focus(); return; }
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
          field('f-start', 'Night 1 opens', start), field('f-tz', 'Her time zone', tz)),
        h('details', { class: 'how' },
          h('summary', null, endEl, h('span', { class: 'how-link', text: 'How it works' })),
          h('div', { class: 'how-body', text: 'Each night unlocks at midnight her time. Missed nights stay open, and she can reply once to each night she opens.' })),
        h('div', { id: 'paper-label', class: 'field-label paper-label', text: 'Paper' }),
        h('div', { class: 'paper-hint', text: 'The colour of the pages, the sticker shelf and her reply card.' }),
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
      var name = data.to || 'She';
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
          replyCount ? h('button', { type: 'button', class: 'reply-banner', onclick: function () { for (var i = 0; i < NIGHTS; i++) if (replies[i + 1]) { filter = 'replies'; cur = i; draw(); return; } } },
            h('span', { html: ICON.bubble20 }), h('span', { class: 'grow', text: name + ' wrote back on ' + replyCount + (replyCount === 1 ? ' night' : ' nights') }), h('span', { class: 'see', text: 'See ›' })) : null,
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
            add(media, [h('div', { class: 'song-hint', text: 'Paste a Spotify song, album or playlist link. She gets a little player. If she isn’t signed in to Spotify, she hears a 30-second preview.' }), song, songErr, songCard]);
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
      var name = cal.to || 'her';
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
            'Keep your private link. It’s where you’ll read ' + name + '’s replies, one per night as she opens them, and edit nights she hasn’t opened yet. Don’t send this one.', h('br'),
            h('button', { type: 'button', class: 'paper-link', text: 'Copy private link', onclick: function () { copy(privateLink, 'Private link copied. Keep it somewhere safe.'); } }),
            ' · ', h('a', { class: 'paper-link', href: '#/replies/' + id + '/' + key, text: 'See her replies' })),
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
      var name = cal.to || 'Her';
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
              : h('div', { class: 'reply-status', text: tonight ? 'Waiting for her to open it' : isOpen ? 'Opened · no reply' : 'Not opened yet' })));
        } else {
          future.push(h('div', { class: 'future' }, h('div', { class: 'future-n', text: 'Night ' + n }), h('div', { class: 'future-date', text: 'opens ' + date })));
        }
      }
      past.reverse();
      var nextLine = unlocked === 0 ? 'night 1 opens ' + shortDate(nightDate(cal, 1))
        : unlocked < NIGHTS ? (cal.opened[unlocked] ? 'night ' + (unlocked + 1) + ' opens tomorrow' : 'night ' + unlocked + ' opens tonight') : 'every night is open';
      mount(h('div', { class: 'page replies' },
        h('header', { class: 'page-head page-head-replies' }, h('h1', { class: 'page-title', text: name + '’s replies' })),
        h('div', { class: 'replies-sum' },
          h('div', { class: 'replies-num', text: String(replied) }),
          h('div', { class: 'replies-text' }, (replied === 1 ? 'reply' : 'replies') + ' so far', h('br'), h('span', { text: openedCount + ' of 12 nights opened · ' + nextLine }))),
        past.length ? h('ol', { class: 'replies-list' }, past) : null,
        future.length ? [h('div', { class: 'to-come', text: 'STILL TO COME' }), h('div', { class: 'future-grid' }, future)] : null,
        h('div', { class: 'replies-btns' },
          h('a', { class: 'btn-line', href: '#/edit/' + id + '/' + key, text: 'Edit future nights' }),
          h('a', { class: 'btn-red', href: '#/preview/' + id + '/' + key, text: 'View her calendar' }))), 'page-view', cal.paper);
    });
  }

  // ---------- recipient flow ----------
  function recipient(id) {
    api('GET', '/api/calendars/' + id).then(function (cal) {
      var seen = store.get('adv-seen-' + id, false);
      var anyOpened = Object.keys(cal.opened || {}).length > 0;
      var returning = seen || anyOpened;
      store.set('adv-seen-' + id, true);
      function calendar() { viewCalendar(cal, 'live'); }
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
    var p = location.hash.replace(/^#\/?/, '').split('/');
    if (p[0] === 'c' && p[1]) return recipient(p[1]);
    if (p[0] === 'preview' && p[1] && p[2]) return previewCalendar(p[1], p[2]);
    if (p[0] === 'new') return viewSetup();
    if (p[0] === 'setup' && p[1] && p[2]) return viewSetup(p[1], p[2]);
    if (p[0] === 'edit' && p[1] && p[2]) return viewEditor(p[1], p[2]);
    if (p[0] === 'share' && p[1] && p[2]) return viewShare(p[1], p[2]);
    if (p[0] === 'replies' && p[1] && p[2]) return viewReplies(p[1], p[2]);
    return home();
  }
  window.addEventListener('hashchange', route);
  route();
})();
