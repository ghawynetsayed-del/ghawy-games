/* ==========================================================================
   Ghawy Games — shell behaviour
   One place for: the light/night switch, the start screen, the celebratory
   result screen, the 1080x1350 share card, and the per-device play counter
   the cards use for their "most played" state.

   Games keep their own engines. They call:
     GGShell.intro({...})  instead of building their opening panel
     GGShell.end({...})    instead of building their result panel
   ========================================================================== */
(function () {
  /* Polish layer: one stylesheet loaded after the base CSS on every page.
     Kept here so a single file carries the visual refinements; delete the
     file and the site falls back to the base design. */
  var link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'polish.css';
  link.setAttribute('data-polish', '1');
  if (!document.querySelector('link[data-polish]')) document.head.appendChild(link);
  if (document.querySelector('.gallery')) document.documentElement.classList.add('is-home');
  document.addEventListener('DOMContentLoaded', function () {
    var main = document.querySelector('main.shell');
    if (main && document.querySelector('.gallery')) main.classList.add('shell--home');
  });
})();

(function () {
  var THEME_KEY = 'gg.theme';
  var PLAYS_KEY = 'gg.plays';

  /* ------------------------------------------------------------------ theme */
  function read(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function write(key, val) {
    try { localStorage.setItem(key, val); } catch (e) {}
  }
  function applyTheme(theme) {
    var night = theme === 'night';
    document.documentElement.setAttribute('data-theme', night ? 'night' : 'light');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', night ? '#180e2e' : '#f6f2ff');
    var buttons = document.querySelectorAll('[data-theme-toggle]');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute('aria-pressed', night ? 'true' : 'false');
      buttons[i].setAttribute('aria-label', night ? 'الوضع النهاري' : 'الوضع الليلي');
      var day = buttons[i].querySelector('.ico-sun');
      var moon = buttons[i].querySelector('.ico-moon');
      if (day) day.hidden = !night;
      if (moon) moon.hidden = night;
    }
  }
  function currentTheme() {
    return document.documentElement.getAttribute('data-theme') === 'night' ? 'night' : 'light';
  }
  function toggleTheme() {
    var next = currentTheme() === 'night' ? 'light' : 'night';
    write(THEME_KEY, next);
    applyTheme(next);
  }
  function initTheme() {
    applyTheme(read(THEME_KEY) === 'night' ? 'night' : 'light');
    var buttons = document.querySelectorAll('[data-theme-toggle]');
    for (var i = 0; i < buttons.length; i++) {
      if (buttons[i].__ggBound) continue;
      buttons[i].__ggBound = true;
      buttons[i].addEventListener('click', toggleTheme);
    }
  }

  /* ------------------------------------------------------------ play counts */
  function playsAll() {
    try {
      var raw = read(PLAYS_KEY);
      var out = raw ? JSON.parse(raw) : {};
      return (out && typeof out === 'object') ? out : {};
    } catch (e) { return {}; }
  }
  function bumpPlays(id) {
    if (!id) return;
    var all = playsAll();
    all[id] = (parseInt(all[id], 10) || 0) + 1;
    write(PLAYS_KEY, JSON.stringify(all));
  }
  function mostPlayed() {
    var all = playsAll(), bestId = null, bestN = 0;
    for (var k in all) {
      if (!Object.prototype.hasOwnProperty.call(all, k)) continue;
      var n = parseInt(all[k], 10) || 0;
      if (n > bestN) { bestN = n; bestId = k; }
    }
    return bestN >= 2 ? bestId : null;
  }

  /* ------------------------------------------------------------------ utils */
  function ar(n) { return (window.GG && GG.ar) ? GG.ar(n) : String(n); }
  function unit(n, word) {
    if (window.GG && GG.plural) return GG.plural(n, word);
    return word || '';
  }
  function overlay() { return document.getElementById('overlay'); }
  function close() {
    var ov = overlay();
    if (!ov) return;
    ov.hidden = true;
    ov.innerHTML = '';
  }
  function sparks() {
    var out = '';
    for (var i = 1; i <= 4; i++) {
      out += '<span class="spark spark--' + i + '" style="--dx:' + (i % 2 ? 1 : -1) * (18 + i * 9) + 'px;--dy:' +
        (-58 - i * 14) + 'px;top:' + (38 + i * 9) + '%;' + (i % 2 ? 'left:16%' : 'right:16%') + '"></span>';
    }
    return out;
  }

  /* ========================================================= game metadata
     Everything the chrome says about a game lives in manifest.js: its
     design category (which drives the colour), the word its score is counted
     in, its best-result label, what the result screen says, and how the round
     ends. A page passes only its id and its numbers; anything the manifest
     leaves out falls back to a neutral default, never to a wrong colour or a
     wrong plural. */
  var CAT_LABEL = {
    words: 'كلمات', mind: 'ذكاء', memory: 'ذاكرة',
    speed: 'سرعة', numbers: 'أرقام', challenge: 'تحدّي'
  };
  var CAT_INK = {
    words: '#B65F35', mind: '#54766B', memory: '#6B5578',
    speed: '#8A7520', numbers: '#3F6A80', challenge: '#A64B39'
  };
  var CAT_INK_NIGHT = {
    words: '#E79164', mind: '#7BA695', memory: '#A38CB0',
    speed: '#E0D27A', numbers: '#74A6C0', challenge: '#C96E5A'
  };
  var END_EYEBROW = { board: 'خلصت اللوحة', time: 'انتهى الوقت' };
  var FALLBACK = { unit: 'نتيجة', phrase: 'عاش يا غاوي', eyebrow: 'خلصت الجولة' };

  function manifestEntry(id) {
    var list = window.GAMES;
    if (!list || !list.length || !id) return null;
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].id === id) return list[i];
    }
    return null;
  }
  /* one game's presentation data with the defaults filled in, safe for any id */
  function meta(id) {
    var e = manifestEntry(id) || {};
    var cat = CAT_LABEL[e.cat] ? e.cat : null;
    return {
      id: id || '',
      known: !!manifestEntry(id),
      title: e.title || '',
      cat: cat,
      catLabel: cat ? CAT_LABEL[cat] : '',
      unit: e.unit || FALLBACK.unit,
      bestLabel: e.bestLabel || 'أفضل نتيجة',
      phrase: e.resultSentence || FALLBACK.phrase,
      recordPhrase: e.recordSentence || e.resultSentence || FALLBACK.phrase,
      eyebrow: END_EYEBROW[e.endCondition] || FALLBACK.eyebrow
    };
  }

  /* ------------------------------------------------------------- start screen */
  function intro(o) {
    o = o || {};
    var ov = overlay();
    if (!ov) return;
    ov.hidden = false;
    ov.innerHTML =
      '<div class="result__card">' +
        '<p class="result__eyebrow">' + (o.eyebrow || 'جولة جديدة') + '</p>' +
        '<h2 class="result__phrase">' + (o.title || 'يلا نبدأ') + '</h2>' +
        (o.text ? '<p class="result__note">' + o.text + '</p>' : '') +
        (o.best !== null && o.best !== undefined && o.best !== ''
          ? '<p class="result__unit">' + (o.bestLabel || 'أفضل نتيجة') + ' <b>' + ar(o.best) +
            (o.unit ? ' ' + unit(o.best, o.unit) : '') + '</b></p>'
          : '') +
        '<div class="result__acts">' +
          '<button class="btn2" type="button" id="ggStart">' + (o.startLabel || 'يلا نبدأ') + '</button>' +
          '<a class="btn2 btn2--ghost" href="' + (o.backHref || 'index.html') + '">كل الألعاب</a>' +
        '</div>' +
      '</div>';
    var btn = document.getElementById('ggStart');
    if (btn) btn.addEventListener('click', function () {
      close();
      if (typeof o.onStart === 'function') o.onStart();
    });
  }

  /* ------------------------------------------------------------ result screen */
  function end(o) {
    o = o || {};
    var ov = overlay();
    if (!ov) return;
    var m = meta(o.id);
    var cat = o.category || m.cat;
    var catLabel = o.categoryLabel || m.catLabel;
    var unitW = o.unit || m.unit;
    var record = !!o.record;
    var phrase = o.phrase || (record ? m.recordPhrase : m.phrase);
    var unitWord = unit(o.value, unitW);
    ov.hidden = false;
    ov.innerHTML =
      '<div class="result__card">' +
        sparks() +
        '<p class="result__eyebrow">' + (o.eyebrow || m.eyebrow) + '</p>' +
        '<h2 class="result__phrase">' + phrase + '</h2>' +
        '<div class="result__value">' + ar(o.value) + '</div>' +
        '<div class="result__unit">' + (unitWord || (o.unitLabel || '')) + '</div>' +
        '<p class="result__note">' + (o.note ||
          (record ? 'أفضل نتيجة ليك لحد دلوقتي.' : 'أفضل نتيجة ليك ' + ar(o.best) + ' ' + unit(o.best, unitW) + '.')) + '</p>' +
        '<div class="result__acts">' +
          '<button class="btn2" type="button" id="ggAgain">جولة كمان؟</button>' +
          '<div class="result__row">' +
            '<button class="btn2 btn2--ghost" type="button" id="ggShare">ورّيه شطارتك</button>' +
            '<a class="btn2 btn2--ghost" href="' + (o.backHref || 'index.html') + '">كل الألعاب</a>' +
          '</div>' +
        '</div>' +
      '</div>';
    var again = document.getElementById('ggAgain');
    if (again) again.addEventListener('click', function () {
      close();
      if (typeof o.onAgain === 'function') o.onAgain();
    });
    var share = document.getElementById('ggShare');
    if (share) share.addEventListener('click', function () {
      openShare({
        id: o.id, title: o.gameTitle || m.title, category: cat, categoryLabel: catLabel,
        value: o.value, unit: unitW, label: o.bestLabel || m.bestLabel,
        phrase: record ? 'كسرت رقمي على Ghawy Games' : m.phrase
      });
    });
  }

  /* ============================================================ share card
     1080x1350, drawn once on demand: wordmark, category, game name, the
     result, an Egyptian line and the game's own link. */
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawCard(o) {
    var W = 1080, H = 1350;
    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    var ctx = c.getContext('2d');
    var night = currentTheme() === 'night';
    var paper = night ? '#180e2e' : '#f6f2ff';
    var surface = night ? '#241D16' : '#FFFDF8';
    var ink = night ? '#F6EADA' : '#241B14';
    var ink2 = night ? '#C7B4A0' : '#6E5C4C';
    var line = night ? '#362A20' : '#E8DBC9';
    var primary = night ? '#E0704E' : '#B1462A';
    var cat = (o.category && (night ? CAT_INK_NIGHT[o.category] : CAT_INK[o.category])) || o.catInk || primary;

    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, W, H);

    /* a soft sun of the category colour behind the top corner */
    var g = ctx.createRadialGradient(W * 0.86, H * 0.08, 20, W * 0.86, H * 0.08, 620);
    g.addColorStop(0, hexA(cat, night ? 0.22 : 0.18));
    g.addColorStop(1, hexA(cat, 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    /* the printed frame */
    ctx.strokeStyle = line;
    ctx.lineWidth = 2;
    roundRect(ctx, 48, 48, W - 96, H - 96, 40);
    ctx.stroke();
    ctx.strokeStyle = hexA(cat, 0.35);
    ctx.lineWidth = 1;
    roundRect(ctx, 66, 66, W - 132, H - 132, 30);
    ctx.stroke();

    /* wordmark */
    ctx.textAlign = 'right';
    ctx.fillStyle = primary;
    ctx.font = '800 64px Cairo, sans-serif';
    ctx.fillText('غاوي', W - 110, 190);
    ctx.fillStyle = ink2;
    ctx.font = '700 24px Cairo, sans-serif';
    ctx.fillText('Ghawy Games', W - 110, 232);

    /* category chip */
    var chipText = o.categoryLabel || '';
    ctx.font = '700 26px Cairo, sans-serif';
    var chipW = ctx.measureText(chipText).width + 66;
    ctx.fillStyle = hexA(cat, night ? 0.2 : 0.14);
    roundRect(ctx, W - 110 - chipW, 268, chipW, 54, 27);
    ctx.fill();
    ctx.fillStyle = cat;
    ctx.beginPath();
    ctx.arc(W - 110 - chipW + 30, 295, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.textAlign = 'right';
    ctx.fillText(chipText, W - 132, 304);

    /* game name */
    ctx.textAlign = 'center';
    ctx.fillStyle = ink;
    ctx.font = '800 76px Cairo, sans-serif';
    ctx.fillText(o.title || '', W / 2, 470);

    /* the number */
    ctx.fillStyle = cat;
    ctx.font = '800 250px Cairo, sans-serif';
    ctx.fillText(ar(o.value), W / 2, 760);

    ctx.fillStyle = ink2;
    ctx.font = '700 40px Cairo, sans-serif';
    ctx.fillText((o.unit ? unit(o.value, o.unit) : ''), W / 2, 828);

    /* the Egyptian line */
    ctx.fillStyle = ink;
    ctx.font = '700 44px Cairo, sans-serif';
    ctx.fillText(o.phrase || 'عاش يا غاوي', W / 2, 930);

    /* label + link */
    ctx.fillStyle = ink2;
    ctx.font = '600 30px Cairo, sans-serif';
    ctx.fillText((o.label || 'نتيجتي') + ': ' + ar(o.value) + (o.unit ? ' ' + unit(o.value, o.unit) : ''), W / 2, 1030);

    ctx.fillStyle = surface;
    roundRect(ctx, 150, 1100, W - 300, 96, 48);
    ctx.fill();
    ctx.strokeStyle = line;
    ctx.lineWidth = 2;
    roundRect(ctx, 150, 1100, W - 300, 96, 48);
    ctx.stroke();
    ctx.fillStyle = primary;
    ctx.font = '700 32px Cairo, sans-serif';
    ctx.fillText(o.url || 'ghawy-games.pages.dev', W / 2, 1160);

    return c;
  }

  function hexA(hex, a) {
    var h = String(hex || '#B1462A').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
  }

  function gameUrl(id) {
    return 'https://ghawynetsayed-del.github.io/ghawy-games/' + id + '.html';
  }

  function shareText(o) {
    var url = gameUrl(o.id);
    var head = (o.label || 'نتيجتي') + ': ' + ar(o.value) + (o.unit ? ' ' + unit(o.value, o.unit) : '') +
      ' في ' + o.title + ' على Ghawy Games.';
    var challenge = 'تقدر تكسر رقمي؟';
    return head + '\n' + challenge + '\n' + url;
  }

  function openShare(o) {
    /* one sheet at a time: the account/board sheet must not sit under this one */
    try { if (window.AccountUI && AccountUI.close) AccountUI.close(); } catch (e) {}
    var text = shareText(o);
    var sheet = document.getElementById('ggShareSheet');
    if (!sheet) {
      sheet = document.createElement('div');
      sheet.className = 'sheet2';
      sheet.id = 'ggShareSheet';
      sheet.hidden = true;
      document.body.appendChild(sheet);
    }
    sheet.hidden = false;
    sheet.innerHTML =
      '<div class="sheet2__panel" role="dialog" aria-modal="true" aria-label="شارك نتيجتك">' +
        '<div class="sheet2__head">' +
          '<h2 class="sheet2__title">شارك نتيجتك</h2>' +
          '<button class="iconbtn2" type="button" data-close aria-label="إغلاق">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
          '</button>' +
        '</div>' +
        '<img class="sheet2__card" id="ggShareImg" alt="بطاقة نتيجتك" />' +
        '<div class="sheet2__acts">' +
          '<button class="btn2" type="button" id="ggSave">احفظ البطاقة</button>' +
          '<div class="sheet2__row">' +
            '<button class="btn2 btn2--ghost" type="button" id="ggWa">واتساب</button>' +
            '<button class="btn2 btn2--ghost" type="button" id="ggTg">تليجرام</button>' +
            '<button class="btn2 btn2--ghost" type="button" id="ggCopy">انسخ النص</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    sheet.addEventListener('click', function (ev) {
      if (ev.target.closest('[data-close]') || ev.target === sheet) sheet.hidden = true;
    });

    var url = gameUrl(o.id);
    sheet.querySelector('#ggWa').addEventListener('click', function () {
      window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
    });
    sheet.querySelector('#ggTg').addEventListener('click', function () {
      window.open('https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' +
        encodeURIComponent(text.replace(url, '').trim()), '_blank', 'noopener');
    });
    sheet.querySelector('#ggCopy').addEventListener('click', function () {
      if (navigator.clipboard) navigator.clipboard.writeText(text);
    });

    var fonts = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
    fonts.then(function () {
      var canvas = drawCard(o);
      var img = sheet.querySelector('#ggShareImg');
      var data = canvas.toDataURL('image/png');
      img.src = data;
      sheet.querySelector('#ggSave').addEventListener('click', function () {
        var a = document.createElement('a');
        a.href = data;
        a.download = 'ghawy-' + o.id + '.png';
        document.body.appendChild(a);
        a.click();
        a.remove();
      });
    });
  }

  /* -------------------------------------------------------------------- boot */
  /* the category, its label and the play counter all come from the manifest;
     a page only says which game it is: data-shell-game="memory" */
  function paintShell() {
    var wrap = document.querySelector('[data-shell-game]');
    if (!wrap) return false;
    var m = meta(wrap.getAttribute('data-shell-game'));
    var cat = wrap.getAttribute('data-cat') || m.cat;
    if (cat) wrap.classList.add('cat-' + cat);
    var labels = wrap.querySelectorAll('[data-cat-label]');
    for (var i = 0; i < labels.length; i++) {
      if (m.catLabel) labels[i].textContent = m.catLabel;
    }
    return true;
  }
  /* every shell page gets a working share button, even the games that build
     their own start and result panels: it shares the best score the device
     already has for that game. A page that wants to share a live round binds
     its own handler and marks the button data-share-own. */
  function bindShare() {
    var wrap = document.querySelector('[data-shell-game]');
    if (!wrap) return;
    var btn = wrap.querySelector('[data-share]');
    if (!btn || btn.__ggBound || btn.hasAttribute('data-share-own')) return;
    btn.__ggBound = true;
    var gid = wrap.getAttribute('data-shell-game');
    btn.addEventListener('click', function () {
      var m = meta(gid);
      var best = null;
      try { best = (window.Store && Store.best && Store.best.get) ? Store.best.get(gid) : null; } catch (e) { best = null; }
      openShare({
        id: gid, title: m.title, category: m.cat, categoryLabel: m.catLabel,
        value: (best === null || best === undefined) ? 0 : best, unit: m.unit,
        label: m.bestLabel, phrase: m.phrase
      });
    });
  }
  /* After a round the player sees their score and, right there, the standings.
     Games build their own result panels, so this watches the overlay instead of
     every game having to know a leaderboard exists. */
  function boardAfterRound() {
    var wrap = document.querySelector('[data-shell-game]');
    if (!wrap) return;
    var gid = wrap.getAttribute('data-shell-game');
    function add() {
      var ov = document.getElementById('overlay');
      if (!ov || ov.hidden || !ov.firstChild) return;
      if (ov.querySelector('[data-board-after]')) return;
      var acts = ov.querySelector('.panel__actions') || ov.querySelector('.result__acts');
      if (!acts) return;
      var shareB = document.createElement('button');
      shareB.type = 'button';
      shareB.className = 'btn btn--ghost';
      shareB.setAttribute('data-share-after', '1');
      shareB.style.marginTop = '8px';
      shareB.textContent = 'شارك نتيجتك';
      shareB.addEventListener('click', function () {
        var m = meta(gid), best = null;
        try { best = (window.Store && Store.best && Store.best.get) ? Store.best.get(gid) : null; } catch (e) { best = null; }
        openShare({
          id: gid, title: m.title, category: m.cat, categoryLabel: m.catLabel,
          value: (best === null || best === undefined) ? 0 : best, unit: m.unit,
          label: m.bestLabel, phrase: m.phrase
        });
      });
      acts.appendChild(shareB);

      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn';
      b.setAttribute('data-board-after', '1');
      b.style.background = '#F1ECFA';
      b.style.color = '#24145D';
      b.style.marginTop = '8px';
      b.textContent = 'شوف المتصدرين';
      b.addEventListener('click', function () {
        if (window.AccountUI) AccountUI.openBoard(gid);
      });
      acts.appendChild(b);
    }
    var mo = new MutationObserver(add);
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
    add();
  }

  function boot() {
    initTheme();
    if (paintShell()) {
      bindShare();
      boardAfterRound();
      /* the shell owns sharing on these pages, so drop the old in-block button */
      dropStaleShare();
      setTimeout(dropStaleShare, 0);
    }
  }
  /* this file loads at the end of the body, after the shell markup, so the
     colour is on before the game's own script paints the start screen */
  paintShell();
  function dropStaleShare() {
    var stale = document.querySelectorAll('.js-seo-share');
    for (var i = 0; i < stale.length; i++) stale[i].remove();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  /* Account + leaderboard entry points. Games only know their own id; the
     account UI, Firebase and the board button are wired from here so no game
     file has to change. */
  (function mountAccount() {
    var wrap = document.querySelector('[data-shell-game]');
    if (!wrap) return;
    var gid = wrap.getAttribute('data-shell-game');
    if (!gid) return;

    function addBtn() {
      var bar = document.querySelector('.shell__bar');
      if (!bar || document.getElementById('boardBtn')) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'iconbtn2';
      b.id = 'boardBtn';
      b.setAttribute('aria-label', 'المتصدرون');
      b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" '
        + 'stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8v5a4 4 0 0 1-8 0z"/>'
        + '<path d="M8 5.5H5.6a2.4 2.4 0 0 0 2.4 4M16 5.5h2.4a2.4 2.4 0 0 1-2.4 4"/>'
        + '<path d="M12 13v3M9.4 20h5.2l-.7-2.6H10.1z"/></svg>';
      b.addEventListener('click', function () {
        if (window.AccountUI) AccountUI.openBoard(gid);
      });
      var acts = bar.querySelector('.shell__acts');
      if (acts) acts.insertBefore(b, acts.firstChild); else bar.appendChild(b);

      var chip = document.createElement('button');
      chip.type = 'button';
      chip.id = 'acctBtn';
      chip.setAttribute('aria-label', 'تسجيل الدخول أو حساب جديد');
      if (acts) acts.insertBefore(chip, b); else bar.appendChild(chip);
    }

    function load(src, type, next) {
      var old = document.querySelector('script[data-acct="' + src + '"]');
      if (old) { next(); return; }
      var s = document.createElement('script');
      s.src = src;
      s.setAttribute('data-acct', src);
      if (type) s.type = type;
      s.onload = next;
      s.onerror = next;
      document.body.appendChild(s);
    }

    addBtn();
    if (window.AccountUI) return;
    load('firebase-config.js', null, function () {
      load('firebase-boot.js', 'module', function () {
        load('account-ui.js', null, addBtn);
      });
    });
  })();

  window.GGShell = {
    theme: { init: initTheme, toggle: toggleTheme, current: currentTheme },
    plays: { bump: bumpPlays, most: mostPlayed, all: playsAll },
    meta: meta,
    intro: intro,
    end: end,
    close: close,
    share: openShare,
    card: drawCard
  };
})();

