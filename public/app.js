(function () {
  'use strict';
  var ART = window.ADV_ART;
  var NIGHTS = 12;
  var app = document.getElementById('app');
  var overlay = document.getElementById('overlay');

  // Three four-cut photo strips inside the booth: [night, left%, top%, width%, height%]
  var LAYOUT = [[7, 25.8, 38.3, 13.7, 6.1], [3, 45.8, 38.3, 12.4, 6.1], [11, 65.3, 38.3, 11.8, 6.1],
    [5, 25.8, 45, 13.7, 6.1], [10, 45.8, 45, 12.4, 6.1], [2, 65.3, 45, 11.8, 6.1],
    [8, 25.8, 51.8, 13.7, 6.1], [1, 45.8, 51.8, 12.4, 6.1], [4, 65.3, 51.8, 11.8, 6.1],
    [12, 25.8, 58.5, 13.7, 6.1], [9, 45.8, 58.5, 12.4, 6.1], [6, 65.3, 58.5, 11.8, 6.1]];
  var TREE_LIGHTS = [[5, 31], [8, 35], [4, 39], [9, 43], [5, 48], [10, 51], [5, 54]];
  var HOUSE_GLOWS = [[24, 9, 50, 16], [13, 36, 4, 34], [87, 36, 4, 34]];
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
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  // ---------- helpers ----------
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      var v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k === 'html') el.innerHTML = v; // static markup only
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
  function mount(node) { var isCalendar = node.classList.contains('calendar-page'); app.classList.toggle('full-bleed', node.classList.contains('intro') || isCalendar); app.classList.toggle('calendar-mode', isCalendar); document.body.classList.toggle('calendar-view', isCalendar); document.body.classList.toggle('celebrating', isCalendar && !!node.querySelector('.building.celebrating')); app.innerHTML = ''; app.appendChild(node); window.scrollTo(0, 0); }
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
  };
  var toastTimer;
  function toast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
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

  // ---------- dates ----------
  function parseDay(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function today() { var d = window.__ADV_TODAY ? parseDay(window.__ADV_TODAY) : new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function defaultStart() {
    var t = today(), dec13 = new Date(t.getFullYear(), 11, 13);
    return ymd(t <= dec13 ? dec13 : t);
  }
  function nightDate(cal, n) { return addDays(parseDay(cal.start || defaultStart()), n - 1); }
  function shortDate(d) { return MONTHS[d.getMonth()].slice(0, 3) + ' ' + d.getDate(); }
  function longDate(d) { return MONTHS[d.getMonth()].toLowerCase() + ' ' + d.getDate(); }
  // How many nights are unlocked today (0..12)
  function unlockedCount(cal) {
    var diff = Math.round((today() - parseDay(cal.start || defaultStart())) / 86400000);
    return Math.max(0, Math.min(NIGHTS, diff + 1));
  }

  // ---------- atmosphere ----------
  function addSnow(count, extra) {
    var box = document.getElementById('snow');
    if (extra && box.querySelector('.finale-flake')) return;
    for (var i = 0; i < count; i++) {
      var sz = (1.5 + Math.random() * (extra ? 3.5 : 2.8)).toFixed(1);
      box.appendChild(h('div', { class: 'flake' + (extra ? ' finale-flake' : ''), style: 'left:' + (Math.random() * 100).toFixed(1) + '%;width:' + sz + 'px;height:' + sz + 'px;animation-duration:' + (7 + Math.random() * 11).toFixed(1) + 's;animation-delay:-' + (Math.random() * 18).toFixed(1) + 's' }));
    }
  }
  addSnow(34, false);

  // ---------- shared pieces ----------
  function header(title, kicker) {
    return h('header', { class: 'top' }, h('h1', { class: 'title', text: title }), kicker ? h('div', { class: 'kicker', text: kicker }) : null);
  }
  // states: { n: 'open' | 'ready' | 'locked' }, stickers: { n: key }
  function building(states, stickers, onTap, onCelebrate, celebrating) {
    var grid = h('div', { class: 'grid' });
    LAYOUT.forEach(function (x) {
      var n = x[0], st = states[n] || 'locked';
      var b = h('button', {
        class: 'win ' + st, 'data-n': n,
        'aria-label': 'Photo frame ' + n + (st === 'open' ? ', opened' : st === 'ready' ? ', ready to open' : ', locked'),
        style: 'left:' + x[1] + '%;top:' + x[2] + '%;width:' + x[3] + '%;height:' + x[4] + '%',
        onclick: function () { onTap && onTap(n, b); }
      },
        h('div', { class: 'glass' },
          h('div', { class: 'lit', html: ART.STICKERS[stickers[n]] || ART.STICKERS.gift }),
          st === 'open' ? null : h('div', { class: 'shutter' }, h('span', { text: String(n) }))));
      grid.appendChild(b);
    });
    var greeting = h(onCelebrate ? 'button' : 'div', onCelebrate
      ? { class: 'wall-greeting', type: 'button', 'aria-label': 'Merry Christmas. Light up the photo booth', 'aria-pressed': celebrating ? 'true' : 'false', onclick: onCelebrate }
      : { class: 'wall-greeting', 'aria-hidden': 'true' },
      h('span', { class: 'wall-greeting-top', text: 'Merry' }),
      h('span', { class: 'wall-greeting-bottom', text: 'Christmas' }));
    return h('div', { class: 'building photo-booth' + (celebrating ? ' celebrating' : '') },
      HOUSE_GLOWS.map(function (x) { return h('span', { class: 'house-glow', style: 'left:' + x[0] + '%;top:' + x[1] + '%;width:' + x[2] + '%;height:' + x[3] + '%' }); }),
      TREE_LIGHTS.map(function (x, i) { return h('span', { class: 'tree-light', style: 'left:' + x[0] + '%;top:' + x[1] + '%;--delay:' + (i % 5) * .16 + 's;--bulb:' + ['#ffdb83', '#ef9b76', '#f7ebce', '#a9d3b8'][i % 4] }); }),
      h('span', { class: 'tree-star', 'aria-hidden': 'true' }),
      grid, greeting);
  }
  var overlayOnClose;
  function closeOverlay() { overlay.innerHTML = ''; document.body.style.overflow = ''; var fn = overlayOnClose; overlayOnClose = null; if (fn) fn(); }
  function showOverlay(node, onClose) {
    overlayOnClose = onClose || null;
    overlay.innerHTML = '';
    var ov = h('div', { class: 'ov', role: 'dialog', 'aria-modal': 'true', onclick: function (e) { if (e.target === ov) closeOverlay(); } }, h('div', { class: 'inner' }, node));
    overlay.appendChild(ov); document.body.style.overflow = 'hidden';
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeOverlay(); });

  function envelope(cal, n, onOpen) {
    var d = nightDate(cal, n);
    return h('div', { class: 'env' },
      h('div', { class: 'stamp', html: ART.STICKERS[cal.nights[n - 1].sticker] }),
      h('div', { class: 'post', html: '<svg width="58" height="36" viewBox="0 0 58 36"><circle cx="18" cy="18" r="15" fill="none" stroke="#2E4B6B" stroke-width="1.4"/><path d="M32 10 q6 -4 12 0 t12 0 M32 18 q6 -4 12 0 t12 0 M32 26 q6 -4 12 0 t12 0" fill="none" stroke="#2E4B6B" stroke-width="1.2"/><text x="18" y="21" font-size="7.5" text-anchor="middle" fill="#2E4B6B" font-family="Lora,serif">' + MONTHS[d.getMonth()].slice(0, 3).toUpperCase() + ' ' + d.getDate() + '</text></svg>' }),
      h('div', { class: 'par', text: 'PAR AVION · NIGHT ' + n }),
      h('div', { class: 'to', text: 'To ' + (cal.to || 'you') }),
      h('div', { class: 'sub', text: 'photo frame ' + n + ', the season of wonder' }),
      h('button', { class: 'btn primary block', style: 'margin-top:20px', onclick: onOpen, text: 'Open the letter' }));
  }
  function photoBlock(night) {
    if (!night.photo) return null;
    var img = h('img', { src: night.photo, alt: night.caption || 'A photo for you', loading: 'lazy' });
    if (night.frame === 'oval') return h('div', { class: 'oval' }, img);
    return h('div', { class: 'polaroid' }, h('div', { class: 'tape' }), img, night.caption ? h('div', { class: 'cap', text: night.caption }) : null);
  }
  function letter(cal, n, actionLabel, onAction, reply) {
    var night = cal.nights[n - 1];
    var name = ART.NAMES[night.sticker] || 'little';
    return h('div', { class: 'letter' },
      h('img', { class: 'corner-angel', src: '/decor/angel-front.webp', alt: '', 'aria-hidden': 'true' }),
      night.photo ? photoBlock(night) : h('div', { class: 'big', html: ART.STICKERS[night.sticker] }),
      h('div', { class: 'meta', text: 'night ' + n + ' · ' + longDate(nightDate(cal, n)) + ' · a ' + name + ' sticker for your shelf' }),
      h('p', { class: 'salutation', text: 'Dear ' + (cal.to || 'you') + ',' }),
      h('div', { class: 'note', text: night.note || 'A little surprise, just for tonight.' }),
      h('div', { class: 'sign', text: 'love, ' + (cal.from || 'me') }),
      reply,
      h('button', { class: 'btn primary block', style: 'margin-top:10px', onclick: onAction, text: actionLabel }));
  }

  // ---------- recipient view ----------
  function viewCalendar(id, preview) {
    api('GET', '/api/calendars/' + id).then(function (cal) {
      var openedKey = 'adv-opened-' + id;
      var opened = preview ? {} : store.get(openedKey, {});
      var unlocked = preview ? NIGHTS : unlockedCount(cal);
      var finaleKey = 'adv-finale-' + id;
      var celebrating = preview ? false : store.get(finaleKey, false);
      var opening = false;
      if (celebrating) addSnow(50, true);
      var stickers = {};
      cal.nights.forEach(function (x, i) { stickers[i + 1] = x.sticker; });
      function openedToday() { return !preview && Object.keys(opened).some(function (n) { return opened[n] === ymd(today()); }); }
      function replyPanel(n) {
        var name = h('input', { class: 'reply-input', maxlength: 40, placeholder: 'Your name (optional)', 'aria-label': 'Your name' });
        name.value = cal.to || '';
        var message = h('textarea', { class: 'reply-input reply-text', rows: 3, maxlength: 500, placeholder: 'Write a little note back…', 'aria-label': 'Your reply' });
        var feedback = h('div', { class: 'reply-feedback', role: 'status', 'aria-live': 'polite', text: preview ? 'Preview only — your note will not be sent.' : '' });
        var send = h('button', { type: 'button', class: 'btn primary block', text: preview ? 'Send note (preview)' : 'Send note', onclick: function () {
          var text = message.value.trim();
          if (!text) { feedback.textContent = 'Write a note before sending.'; message.focus(); return; }
          send.disabled = true; send.textContent = 'Sending…'; feedback.textContent = '';
          api('POST', '/api/calendars/' + id + '/messages', { night: n, name: name.value.trim(), text: text }).then(function () {
            message.value = '';
            feedback.textContent = 'Your note was sent ♡';
            send.textContent = 'Sent';
          }).catch(function (e) {
            feedback.textContent = e.status === 429 ? e.message : 'Could not send your note. Please try again.';
            send.disabled = false; send.textContent = 'Send note';
          });
        } });
        if (preview) { name.disabled = true; message.disabled = true; send.disabled = true; }
        return h('section', { class: 'reply-panel' },
          h('div', { class: 'reply-heading', text: 'a note back ♡' }),
          h('p', { class: 'reply-hint', text: 'Send a little message to ' + (cal.from || 'your friend') + '.' }),
          name, message, send, feedback);
      }

      function render() {
        var states = {};
        for (var n = 1; n <= NIGHTS; n++) states[n] = opened[n] ? 'open' : n <= unlocked && !openedToday() ? 'ready' : 'locked';
        var count = Object.keys(opened).length;
        var status;
        if (preview) status = 'Preview: every photo frame is unlocked. Tap Merry Christmas to see the finale. Nothing is saved.';
        else if (unlocked === 0) {
          var days = Math.round((parseDay(cal.start) - today()) / 86400000);
          status = 'The first photo frame lights up ' + (days === 1 ? 'tomorrow' : 'in ' + days + ' days') + ', ' + shortDate(parseDay(cal.start)) + '.';
        } else if (celebrating) status = 'The lights are shining. Merry Christmas ♡';
        else if (unlocked === NIGHTS && opened[12]) status = 'Tap Merry Christmas for one last surprise.';
        else status = 'Night ' + unlocked + ' of 12' + (openedToday() ? ' · see you tomorrow night' : ' · open one photo frame today');

        var slots = h('div', { class: 'slots' });
        for (var s = 1; s <= NIGHTS; s++) {
          (function (s) {
            slots.appendChild(opened[s]
              ? h('button', { class: 'slot has', html: ART.STICKERS[stickers[s]], 'aria-label': 'Reread night ' + s, onclick: function () { reread(s); } })
              : h('div', { class: 'slot', text: String(s) }));
          })(s);
        }
        mount(h('div', { class: 'calendar-page' },
          header('the season of wonder', 'twelve nights for ' + (cal.to || 'you')),
          h('p', { class: 'status', text: status }),
          building(states, stickers, tap, celebrate, celebrating),
          h('section', { class: 'shelf' },
            h('div', { class: 'head' }, h('span', { class: 'hand', text: 'your stickers' }), h('span', { class: 'count', text: count + ' of 12' })),
            slots),
          h('footer', { class: 'foot' },
            h('div', { class: 'hand', text: 'from ' + (cal.from || 'someone') + ' ♡' }),
            preview ? h('a', { class: 'link', href: '#/', text: 'Back' }) : h('a', { class: 'link', href: '#/', text: 'Make one for a friend' }))));
      }
      function reread(n) {
        showOverlay(letter(cal, n, 'Close', closeOverlay, replyPanel(n)));
      }
      function tap(n, el) {
        if (opening) return;
        if (opened[n]) return reread(n);
        if (n > unlocked) { toast('Photo frame ' + n + ' lights up on ' + shortDate(nightDate(cal, n))); return; }
        if (openedToday()) { toast('One new photo frame each day. Come back tomorrow ♡'); return; }
        opening = true;
        el.classList.add('swinging');
        setTimeout(function () {
          showOverlay(envelope(cal, n, function () {
            if (!preview) { opened[n] = ymd(today()); store.set(openedKey, opened); }
            showOverlay(letter(cal, n, preview ? 'Close' : 'Back to calendar', closeOverlay, replyPanel(n)), function () { opening = false; render(); });
          }), function () { opening = false; render(); });
        }, 650);
      }
      function celebrate() {
        if (!preview && unlocked < NIGHTS) { toast('The Christmas lights shine on ' + shortDate(nightDate(cal, NIGHTS))); return; }
        if (!preview && !opened[12]) { toast('Open photo frame 12 first to light up the booth.'); return; }
        if (celebrating) return;
        celebrating = true;
        if (!preview) store.set(finaleKey, true);
        addSnow(50, true);
        app.querySelector('.building').classList.add('celebrating');
        app.querySelector('.wall-greeting').setAttribute('aria-pressed', 'true');
        app.querySelector('.status').textContent = 'The lights are shining. Merry Christmas ♡';
        document.body.classList.add('celebrating');
      }
      render();
    }).catch(function (e) {
      mount(h('div', null, header('oh no', ''), h('p', { class: 'hero-note', text: e.status === 404 ? 'This calendar could not be found. Check that the link was copied in full.' : 'Could not load the calendar. Check your connection and try again.' }),
        h('div', { class: 'pad' }, h('button', { class: 'btn block', onclick: function () { route(); }, text: 'Try again' }))));
    });
  }

  // ---------- landing ----------
  function viewBoothPassage(onEnter) {
    var entered = false;
    var timer;
    function finish() {
      if (entered) return;
      entered = true;
      clearTimeout(timer);
      onEnter();
    }
    mount(h('button', { class: 'intro booth-passage', type: 'button', 'aria-label': 'Enter the Christmas photo booth', onclick: finish },
      h('span', { class: 'passage-hint', text: 'Step inside…' })));
    timer = setTimeout(finish, window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 100 : 1050);
  }
  function viewIntro(onEnter) {
    var skaters = ['cream', 'olive', 'tan', 'charcoal', 'burgundy', 'navy'].map(function (name) {
      return h('span', { class: 'rink-skater rink-skater-' + name },
        h('span', { class: 'rink-skater-frame' }));
    });
    mount(h('button', { class: 'intro', type: 'button', 'aria-label': 'The season of wonder. Enter the twelve-night photo calendar', onclick: function () { viewBoothPassage(onEnter); } },
      h('span', { class: 'rink-scene', 'aria-hidden': 'true' }, skaters),
      h('span', { class: 'intro-title', text: 'The season of wonder' }),
      h('span', { class: 'intro-enter', text: 'Tap anywhere to begin' })));
  }

  function viewLanding() {
    var states = {}, stickers = {};
    [1, 2, 4, 7, 9].forEach(function (n) { states[n] = 'open'; });
    DEFAULT_STICKERS.forEach(function (k, i) { stickers[i + 1] = k; });
    var mine = store.get('adv-mine', []);
    mount(h('div', { class: 'calendar-page' },
      header('the season of wonder', 'a twelve night advent calendar'),
      h('p', { class: 'hero-note', text: 'Write twelve little letters, add stickers and photos, and send one link. A new photo frame lights up for them each night before Christmas.' }),
      building(states, stickers, function () { location.hash = '#/new'; }),
      h('div', { class: 'shelf' },
        h('a', { class: 'btn primary block', href: '#/new', text: 'Make one for someone ♡' }),
        mine.length ? h('div', { class: 'mine' },
          h('div', { class: 'hand', style: 'font-size:26px;color:var(--gold)', text: 'your calendars' }),
          mine.map(function (m) { return h('a', { href: '#/edit/' + m.id + '/' + m.key }, h('span', { text: 'For ' + (m.to || 'someone') }), h('span', { class: 'link', text: 'edit' })); })) : null),
      h('div', { class: 'foot' })));
  }

  function remember(id, key, to) {
    var mine = store.get('adv-mine', []).filter(function (m) { return m.id !== id; });
    mine.unshift({ id: id, key: key, to: to || '' });
    store.set('adv-mine', mine.slice(0, 20));
  }

  function createNew() {
    mount(h('p', { class: 'loading', text: 'Building your calendar…' }));
    var nights = [];
    for (var i = 0; i < NIGHTS; i++) nights.push({ note: '', sticker: DEFAULT_STICKERS[i], photo: '', frame: 'polaroid', caption: '' });
    api('POST', '/api/calendars', { to: '', from: '', start: defaultStart(), nights: nights }).then(function (r) {
      remember(r.id, r.editKey, '');
      location.replace('#/edit/' + r.id + '/' + r.editKey);
    }).catch(function () {
      mount(h('div', null, header('oh no', ''), h('p', { class: 'hero-note', text: 'Could not start a new calendar. Check your connection and try again.' }),
        h('div', { class: 'pad' }, h('button', { class: 'btn block', onclick: createNew, text: 'Try again' }))));
    });
  }

  // ---------- image compression ----------
  function compress(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        var max = 1280, w = img.naturalWidth, hgt = img.naturalHeight, s = Math.min(1, max / Math.max(w, hgt));
        var c = document.createElement('canvas');
        c.width = Math.round(w * s); c.height = Math.round(hgt * s);
        var ctx = c.getContext('2d');
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        (function tryQ(q) {
          c.toBlob(function (b) {
            if (!b) return reject(new Error('encode'));
            if (b.size > 1500000 && q > .5) return tryQ(q - .15);
            resolve(b);
          }, 'image/jpeg', q);
        })(.82);
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('decode')); };
      img.src = url;
    });
  }

  // ---------- editor ----------
  function viewEditor(id, key) {
    api('GET', '/api/calendars/' + id).then(function (cal) {
      var data = { to: cal.to, from: cal.from, start: cal.start || defaultStart(), nights: cal.nights };
      var saveTimer, saving = false, dirty = false;
      var savedEl = h('div', { class: 'saved', text: 'All changes saved' });
      function save() {
        clearTimeout(saveTimer);
        if (saving) { dirty = true; return Promise.resolve(); }
        saving = true; savedEl.textContent = 'Saving…';
        return api('PUT', '/api/calendars/' + id, data, key).then(function () {
          saving = false; remember(id, key, data.to);
          if (dirty) { dirty = false; return save(); }
          savedEl.textContent = 'All changes saved';
        }).catch(function (e) {
          saving = false;
          savedEl.textContent = e.status === 403 ? 'This edit link is not valid.' : 'Not saved yet. Check your connection.';
          throw e;
        });
      }
      function changed() { savedEl.textContent = 'Editing…'; clearTimeout(saveTimer); saveTimer = setTimeout(function () { save().catch(function () {}); }, 700); }

      var errEl = h('div', { class: 'err', role: 'alert' });
      var cards = h('div');
      var noteFields = [];
      var inboxList = h('div', { class: 'inbox-list', 'aria-live': 'polite', text: 'Loading notes…' });
      function loadMessages() {
        return api('GET', '/api/calendars/' + id + '/messages', null, key).then(function (result) {
          inboxList.innerHTML = '';
          if (!result.messages.length) {
            inboxList.appendChild(h('p', { class: 'inbox-empty', text: 'No notes yet. Replies to your letters will appear here.' }));
            return;
          }
          result.messages.forEach(function (message) {
            var date = new Date(message.createdAt);
            var dateLabel = isNaN(date.getTime()) ? '' : shortDate(date);
            inboxList.appendChild(h('article', { class: 'inbox-note' },
              h('div', { class: 'inbox-meta' },
                h('strong', { text: message.name || cal.to || 'a friend' }),
                h('span', { text: 'Night ' + message.night + (dateLabel ? ' · ' + dateLabel : '') })),
              h('p', { text: message.text }),
              h('button', { type: 'button', class: 'link', text: 'Delete note', onclick: function () {
                if (!window.confirm('Delete this note?')) return;
                api('DELETE', '/api/calendars/' + id + '/messages/' + message.id, null, key).then(loadMessages).catch(function () {
                  toast('Could not delete the note. Try again.');
                });
              } })));
          });
        }).catch(function (e) {
          inboxList.textContent = e.status === 403 ? 'This edit link is not valid.' : 'Could not load notes. Try Refresh.';
        });
      }
      var inbox = h('section', { class: 'inbox' },
        h('div', { class: 'sectionhead' },
          h('span', { text: 'NOTES BACK TO YOU' }),
          h('button', { type: 'button', class: 'link', onclick: loadMessages, text: 'Refresh' })),
        inboxList);

      function nightCard(i) {
        var night = data.nights[i], n = i + 1;
        var ta = h('textarea', { class: 'field', rows: 3, maxlength: 800, placeholder: 'A note, a memory, or a tiny mission', 'aria-label': 'Note for night ' + n });
        ta.value = night.note;
        ta.addEventListener('input', function () { night.note = ta.value; errEl.textContent = ''; changed(); });
        noteFields[i] = ta;

        var picker = h('div', { class: 'picker', role: 'group', 'aria-label': 'Sticker for night ' + n });
        ART.KEYS.forEach(function (k) {
          picker.appendChild(h('button', { type: 'button', html: ART.STICKERS[k], 'aria-label': ART.NAMES[k], 'aria-pressed': String(night.sticker === k), onclick: function () {
            night.sticker = k;
            [].forEach.call(picker.children, function (b) { b.setAttribute('aria-pressed', String(b === this)); }, this);
            changed();
          } }));
        });

        var photoArea = h('div');
        function drawPhoto(busy, msg) {
          photoArea.innerHTML = '';
          var input = h('input', { type: 'file', accept: 'image/*' });
          input.addEventListener('change', function () {
            var f = input.files && input.files[0];
            if (!f) return;
            drawPhoto(true);
            compress(f).then(function (blob) {
              return api('POST', '/api/calendars/' + id + '/photos', null, key, blob);
            }).then(function (r) {
              night.photo = r.url; drawPhoto(); changed();
            }).catch(function (e) {
              drawPhoto(false, e.message === 'decode' ? 'That photo format is not supported here. Try a JPG or PNG.' : e.status === 413 ? 'That photo is too large.' : 'Upload failed. Try again.');
            });
          });
          var row = h('div', { class: 'photo-row' },
            h('label', { class: 'upload' }, busy ? 'Uploading…' : (night.photo ? 'Change photo' : '＋ Upload a photo'), input),
            night.photo ? h('img', { class: 'thumb', src: night.photo, alt: '' }) : null,
            night.photo ? h('button', { type: 'button', class: 'link', text: 'Remove', onclick: function () { night.photo = ''; drawPhoto(); changed(); } }) : null);
          photoArea.appendChild(row);
          if (msg) photoArea.appendChild(h('div', { class: 'err', text: msg }));
          if (night.photo) {
            var seg = h('div', { class: 'seg' });
            [['polaroid', 'Polaroid'], ['oval', 'Gold oval']].forEach(function (f) {
              seg.appendChild(h('button', { type: 'button', 'aria-pressed': String(night.frame === f[0]), text: f[1], onclick: function () { night.frame = f[0]; drawPhoto(); changed(); } }));
            });
            var frameRow = h('div', { class: 'photo-row' }, h('span', { class: 'hint', style: 'margin:0', text: 'Frame' }), seg);
            photoArea.appendChild(frameRow);
            if (night.frame === 'polaroid') {
              var cap = h('input', { class: 'field', maxlength: 40, placeholder: 'Caption under the photo (optional)', 'aria-label': 'Photo caption for night ' + n, style: 'margin-top:10px' });
              cap.value = night.caption;
              cap.addEventListener('input', function () { night.caption = cap.value; changed(); });
              photoArea.appendChild(cap);
            }
          }
        }
        drawPhoto();

        return h('div', { class: 'card' },
          h('div', { class: 'row' }, h('b', { text: 'Night ' + n }), h('i', { text: shortDate(addDays(parseDay(data.start), i)) })),
          ta, h('div', { class: 'hint', text: 'Sticker' }), picker, photoArea);
      }
      function drawCards() { cards.innerHTML = ''; for (var i = 0; i < NIGHTS; i++) cards.appendChild(nightCard(i)); }

      var to = h('input', { class: 'field', maxlength: 40, placeholder: 'Their name', id: 'f-to' }); to.value = data.to;
      var from = h('input', { class: 'field', maxlength: 40, placeholder: 'Your name', id: 'f-from' }); from.value = data.from;
      var start = h('input', { class: 'field', type: 'date', id: 'f-start' }); start.value = data.start;
      to.addEventListener('input', function () { data.to = to.value; errEl.textContent = ''; changed(); });
      from.addEventListener('input', function () { data.from = from.value; errEl.textContent = ''; changed(); });
      start.addEventListener('change', function () {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(start.value)) return;
        data.start = start.value; endHint.textContent = endText(); drawCards(); changed();
      });
      function endText() { return 'One photo frame lights up each night, ending ' + shortDate(addDays(parseDay(data.start), NIGHTS - 1)) + '.'; }
      var endHint = h('div', { class: 'hint', text: endText() });

      function fillIdeas() {
        var filled = 0;
        data.nights.forEach(function (x, i) { if (!x.note.trim()) { x.note = IDEAS[i]; filled++; } });
        if (!filled) { toast('Every night already has a note'); return; }
        drawCards(); changed(); errEl.textContent = '';
        toast('Filled ' + filled + ' empty night' + (filled > 1 ? 's' : '') + '. Edit them to make them yours.');
      }
      function validate() {
        if (!data.to.trim()) { errEl.textContent = 'Add who this calendar is for.'; to.focus(); return false; }
        if (!data.from.trim()) { errEl.textContent = 'Add your name so they know who it is from.'; from.focus(); return false; }
        var empty = data.nights.map(function (x, i) { return x.note.trim() ? 0 : i + 1; }).filter(Boolean);
        if (empty.length) {
          errEl.textContent = (empty.length === 1 ? 'Night ' + empty[0] + ' is' : 'Nights ' + empty.join(', ') + ' are') + ' still empty. Write something, or tap Fill empty with ideas.';
          noteFields[empty[0] - 1].focus(); return false;
        }
        return true;
      }
      function finish() {
        if (!validate()) return;
        save().then(function () { location.hash = '#/share/' + id + '/' + key; }).catch(function () { errEl.textContent = 'Could not save. Check your connection and try again.'; });
      }
      function preview() {
        save().then(function () { location.hash = '#/c/' + id + '/preview'; }).catch(function () { errEl.textContent = 'Could not save. Check your connection and try again.'; });
      }

      drawCards();
      mount(h('div', null,
        header('make one ♡', 'a twelve night calendar'),
        h('div', { class: 'editor-cat-wrap' }, h('img', { class: 'editor-cat', src: '/stickers/cat.webp', alt: 'A Christmas cat wrapped in lights' })),
        h('div', { class: 'pad' },
          inbox,
          h('label', { class: 'lbl', for: 'f-to', text: 'For' }), to,
          h('label', { class: 'lbl', for: 'f-from', text: 'From' }), from,
          h('label', { class: 'lbl', for: 'f-start', text: 'Night 1 opens on' }), start, endHint,
          h('div', { class: 'sectionhead' }, h('span', { text: '12 PHOTO FRAMES' }), h('button', { type: 'button', class: 'link', onclick: fillIdeas, text: 'Fill empty with ideas' })),
          cards),
        h('div', { class: 'savebar' }, savedEl, errEl,
          h('div', { class: 'btns' },
            h('button', { type: 'button', class: 'btn', onclick: preview, text: 'Preview' }),
            h('button', { type: 'button', class: 'btn primary', onclick: finish, text: 'Create link' })))));
      loadMessages();
    }).catch(function (e) {
      mount(h('div', null, header('oh no', ''), h('p', { class: 'hero-note', text: e.status === 404 ? 'This calendar does not exist anymore.' : 'Could not load the calendar. Check your connection.' }),
        h('div', { class: 'pad' }, h('a', { class: 'btn block', href: '#/', text: 'Go home' }))));
    });
  }

  // ---------- share ----------
  function viewShare(id, key) {
    api('GET', '/api/calendars/' + id).then(function (cal) {
      var base = location.origin + location.pathname;
      var link = base + '#/c/' + id;
      var editLink = base + '#/edit/' + id + '/' + key;
      function copy(text, msg) {
        var done = function () { toast(msg); };
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
        else { fallbackCopy(text); done(); }
      }
      function fallbackCopy(text) {
        var t = h('textarea', { style: 'position:fixed;opacity:0' }); t.value = text; document.body.appendChild(t); t.select();
        try { document.execCommand('copy'); } catch (e) { /* ignore */ }
        t.remove();
      }
      var shareBtn = navigator.share ? h('button', { class: 'btn primary', text: 'Share…', onclick: function () {
        navigator.share({ title: 'The Season of Wonder', text: 'I made you a 12-night advent calendar ♡ One photo frame lights up each night.', url: link }).catch(function () {});
      } }) : null;
      mount(h('div', null,
        header('all wrapped ♡', 'ready to send'),
        h('div', { class: 'pad' },
          h('div', { class: 'env', style: 'margin:6px 8px 22px' },
            h('div', { class: 'stamp', html: ART.STICKERS.gift }),
            h('div', { class: 'par', text: 'PAR AVION' }),
            h('div', { class: 'to', text: 'To ' + (cal.to || 'you') }),
            h('div', { class: 'sub', text: '12 letters inside, from ' + (cal.from || 'me') })),
          h('p', { class: 'hero-note', style: 'margin:0 0 16px', text: 'The first photo frame lights up on ' + shortDate(parseDay(cal.start)) + '. Anyone with this link can open it.' }),
          h('div', { class: 'linkbox', text: link }),
          h('div', { class: 'stack', style: 'margin-top:12px' },
            shareBtn,
            h('button', { class: 'btn' + (shareBtn ? '' : ' primary'), text: 'Copy link', onclick: function () { copy(link, 'Link copied. Paste it into WeChat or any chat.'); } }),
            h('a', { class: 'btn', href: '#/c/' + id + '/preview', text: 'Preview it' })),
          h('div', { class: 'paper', style: 'margin-top:22px' },
            'Keep your private edit link to change notes or photos later. Do not send this one.', h('br'),
            h('button', { class: 'link', text: 'Copy edit link', onclick: function () { copy(editLink, 'Edit link copied. Keep it somewhere safe.'); } }),
            ' · ', h('a', { class: 'link', href: '#/edit/' + id + '/' + key, text: 'Keep editing' })))));
    }).catch(function () { location.hash = '#/edit/' + id + '/' + key; });
  }

  // ---------- router ----------
  var firstScreen = true;
  function route() {
    closeOverlay();
    var p = location.hash.replace(/^#\/?/, '').split('/');
    if (firstScreen) {
      firstScreen = false;
      if (!['edit', 'share', 'new'].includes(p[0])) return viewIntro(route);
    }
    if (p[0] === 'c' && p[1]) return viewCalendar(p[1], p[2] === 'preview');
    if (p[0] === 'edit' && p[1] && p[2]) return viewEditor(p[1], p[2]);
    if (p[0] === 'share' && p[1] && p[2]) return viewShare(p[1], p[2]);
    if (p[0] === 'new') return createNew();
    return viewLanding();
  }
  window.addEventListener('hashchange', route);
  route();
})();
