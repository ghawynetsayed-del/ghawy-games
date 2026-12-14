/* Ghawy Games — extras, one small file shared by the home page and every game:
   the daily challenge, the share sheet, the per-game best and the leaderboard.
   Nothing here changes how a game plays; the games stay self-contained.
   The share sheet reuses the site's own .sheet component (see account.js). */
(function () {
  var BASE = 'https://ghawy-games.pages.dev';
  var games = window.GAMES || [];
  var byId = {};
  for (var i = 0; i < games.length; i++) byId[games[i].id] = games[i];

  function ar(n) { return (window.GG && GG.ar) ? GG.ar(n) : String(n); }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------------------------------------------------------------- counting
     Arabic counts a noun in four ways: 1 is singular, 2 is the dual, 3-10 take
     the plural, and 11 and up go back to the singular (١١ محاولة, ٧ محاولات).
     A unit with no entry here is left as it is written in the manifest. */
  var PLURALS = {
    'محاولة': ['محاولة', 'محاولتين', 'محاولات'],
    'حركة': ['حركة', 'حركتين', 'حركات'],
    'نقطة': ['نقطة', 'نقطتين', 'نقاط'],
    'ضربة': ['ضربة', 'ضربتين', 'ضربات'],
    'خطوة': ['خطوة', 'خطوتين', 'خطوات'],
    'كلمة': ['كلمة', 'كلمتين', 'كلمات'],
    'هدف': ['هدف', 'هدفين', 'أهداف'],
    'إجابة': ['إجابة', 'إجابتين', 'إجابات'],
    'بالون': ['بالون', 'بالونين', 'بالونات'],
    'لوح': ['لوح', 'لوحين', 'ألواح'],
    'قطعة': ['قطعة', 'قطعتين', 'قطع'],
    'ثمرة': ['ثمرة', 'ثمرتين', 'ثمار'],
    'حاجز': ['حاجز', 'حاجزين', 'حواجز'],
    'متاهة': ['متاهة', 'متاهتين', 'متاهات'],
    'تبادل': ['تبادل', 'تبادلين', 'تبادلات'],
    'سلة': ['سلة', 'سلتين', 'سلال'],
    'مفتاح': ['مفتاح', 'مفتاحين', 'مفاتيح'],
    'أنبوب': ['أنبوب', 'أنبوبين', 'أنابيب'],
    'فوز': ['فوز', 'فوزين', 'فوزات']
  };

  function toNumber(v) {
    if (typeof v === 'number') return v;
    var s = String(v === null || v === undefined ? '' : v)
      .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); })
      .replace(/[^0-9.-]/g, '');
    return s === '' ? NaN : Number(s);
  }

  /* ' ٩ محاولات', ' ٢ محاولتين', ' ١٢ محاولة' — or ' ٣٠ ث' for a unit we do not inflect */
  function unitFor(value, unit) {
    if (!unit) return '';
    var forms = PLURALS[unit];
    if (!forms) return ' ' + unit;
    var n = toNumber(value);
    if (isNaN(n)) return ' ' + unit;
    var word = n === 2 ? forms[1] : (n >= 3 && n <= 10 ? forms[2] : forms[0]);
    return ' ' + word;
  }

  /* ---------------------------------------------------------- daily challenge
     One game for everybody, changing at midnight in Cairo. The date is read in
     Cairo's calendar whatever the visitor's own timezone, so a given day is the
     same challenge for every player. */
  function cairoDay() {
    try {
      return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit'
      }).format(new Date());
    } catch (err) {
      var d = new Date();
      return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    }
  }
  function dayIndex() {
    var s = cairoDay();
    var t = Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
    return Math.round((t - Date.UTC(2026, 11, 8)) / 86400000);
  }
  function dailyGame() {
    if (!games.length) return null;
    var n = games.length;
    return games[((dayIndex() % n) + n) % n];
  }
  window.GGDAILY = { game: dailyGame, day: cairoDay, index: dayIndex };

  /* ------------------------------------------------------------- share sheet */
  var sheet = null, sheetText = '';

  function buildSheet() {
    if (sheet) return sheet;
    sheet = document.createElement('div');
    sheet.className = 'sheet';
    sheet.id = 'ggShareSheet';
    sheet.hidden = true;
    sheet.innerHTML =
      '<div class="sheet__scrim" data-close></div>' +
      '<div class="sheet__panel" role="dialog" aria-modal="true" aria-labelledby="ggShareTitle">' +
        '<div class="sheet__head">' +
          '<h2 id="ggShareTitle">شارك نتيجتك</h2>' +
          '<button class="iconbtn" type="button" data-close aria-label="إغلاق">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
            'stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
          '</button>' +
        '</div>' +
        '<div class="sheet__body">' +
          '<p class="sharetext" id="ggShareText"></p>' +
          '<div class="shareacts">' +
            '<button class="btn" type="button" id="ggWa">واتساب</button>' +
            '<button class="btn" type="button" id="ggTg">تليجرام</button>' +
            '<button class="btn btn--ghost" type="button" id="ggCopy">انسخ النص</button>' +
          '</div>' +
          '<p class="sharenote" id="ggNote" hidden>تم النسخ</p>' +
        '</div>' +
      '</div>';
    document.body.appendChild(sheet);

    sheet.addEventListener('click', function (ev) {
      if (ev.target.closest('[data-close]')) closeSheet();
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && !sheet.hidden) closeSheet();
    });
    sheet.querySelector('#ggWa').addEventListener('click', function () {
      window.open('https://wa.me/?text=' + encodeURIComponent(sheetText), '_blank', 'noopener');
    });
    sheet.querySelector('#ggTg').addEventListener('click', function () {
      var url = sheetUrl();
      window.open('https://t.me/share/url?url=' + encodeURIComponent(url) +
                  '&text=' + encodeURIComponent(sheetText.replace(url, '').trim()),
                  '_blank', 'noopener');
    });
    sheet.querySelector('#ggCopy').addEventListener('click', function () { copy(sheetText); });
    return sheet;
  }

  function sheetUrl() {
    var m = sheetText.match(/https:\/\/\S+/);
    return m ? m[0] : BASE + '/';
  }

  function copy(text) {
    var note = sheet.querySelector('#ggNote');
    function done() {
      if (note) { note.hidden = false; setTimeout(function () { note.hidden = true; }, 1600); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, legacy);
    } else {
      legacy();
    }
    function legacy() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); } catch (e) {}
      document.body.removeChild(ta);
    }
  }

  function closeSheet() {
    if (!sheet) return;
    sheet.hidden = true;
    document.documentElement.classList.remove('sheet-open');
  }

  function showSheet(text) {
    buildSheet();
    sheetText = text;
    sheet.querySelector('#ggShareText').textContent = text;
    sheet.hidden = false;
    document.documentElement.classList.add('sheet-open');
  }

  function openShare(text) {
    sheetText = text;
    /* a real share sheet where the device has one */
    if (navigator.share) {
      navigator.share({ title: 'Ghawy Games', text: text }).catch(function () { showSheet(text); });
      return;
    }
    showSheet(text);
  }

  /* ------------------------------------------------------------ share texts */
  function gameText(g, value) {
    var label = g.bestLabel || 'نتيجتي';
    var unit = unitFor(value, g.unit);
    var url = BASE + '/games/' + g.id + '/';
    var head = value
      ? 'لعبت ' + g.title + ' على Ghawy Games — ' + label + ': ' + value + unit
      : 'لعبت ' + g.title + ' على Ghawy Games';
    return head + '\nجرّبها من هنا: ' + url;
  }

  function dailyText(g, value) {
    var label = g.bestLabel || 'نتيجتي';
    var unit = unitFor(value, g.unit);
    var url = BASE + '/daily/';
    var head = value
      ? 'تحدي Ghawy Games النهاردة: ' + g.title + ' — ' + label + ': ' + value + unit
      : 'تحدي Ghawy Games النهاردة: ' + g.title;
    return head + '\nالعب نفس التحدي: ' + url;
  }
  window.GGSHARE = { game: gameText, daily: dailyText, open: openShare, sheet: showSheet };

  /* -------------------------------------------------------------- game page */
  var m = location.pathname.match(/\/games\/([a-z0-9]+)\//);
  var gid = m ? m[1] : null;
  var g = gid ? byId[gid] : null;

  function bestOf(id) {
    try {
      if (window.Store && Store.best && Store.best.get) {
        var v = Store.best.get(id);
        return (v === null || v === undefined || isNaN(v)) ? null : v;
      }
    } catch (e) {}
    return null;
  }

  function scoreFromPanel(panel) {
    var el = panel.querySelector('.panel__score b');
    var v = el ? el.textContent.trim() : '';
    return (v && v !== '—') ? v : null;
  }

  function shareNow(value) {
    var v = value || (g ? bestOf(g.id) : null);
    openShare(gameText(g, v === null ? null : ar(v)));
  }

  /* the end-of-game panel gets a share button next to "لعبة جديدة" */
  function watchPanel() {
    var ov = document.getElementById('overlay');
    if (!ov) return;
    function inject() {
      var panel = ov.querySelector('.panel');
      if (!panel || panel.querySelector('.js-sharebtn')) return;
      var acts = panel.querySelector('.panel__actions');
      if (!acts) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn btn--ghost btn--sm js-sharebtn';
      b.textContent = 'شارك النتيجة';
      b.addEventListener('click', function () { shareNow(scoreFromPanel(panel)); });
      acts.appendChild(b);
    }
    new MutationObserver(inject).observe(ov, { childList: true, subtree: true });
    inject();
  }

  function showBest() {
    var el = document.getElementById('seoBest');
    if (!el) return;
    function paint() {
      var b = bestOf(g.id);
      el.textContent = (b === null) ? '—' : ar(b) + unitFor(b, g.unit);
    }
    paint();
    if (window.Store && Store.ready) Store.ready(paint);
    /* a finished round writes a record through Store.best.set: repaint then,
       so this line is right without reloading the page */
    document.addEventListener('gg:best', paint);
  }

  function loadBoard() {
    var box = document.getElementById('lb');
    var list = document.getElementById('lbList');
    if (!box || !list) return;
    fetch('/api/leaderboard?game=' + encodeURIComponent(g.id), { credentials: 'same-origin' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || !d.top || !d.top.length) return;
        list.innerHTML = d.top.slice(0, 5).map(function (row) {
          return '<li><span class="lb__n">' + esc(row.name) + '</span>' +
                 '<b>' + ar(row.value) + unitFor(row.value, g.unit) + '</b></li>';
        }).join('');
        box.hidden = false;
      })
      .catch(function () {});
  }

  /* the share button and the daily note live in the readable block, not in the
     game's own topbar, so the topbar stays exactly as the game designed it */
  function seoExtras() {
    var sec = document.getElementById('gameinfo');
    if (!sec) return;

    var line = sec.querySelector('.bestline');
    if (line && !sec.querySelector('.js-seo-share')) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn btn--ghost btn--sm js-seo-share';
      b.textContent = 'شارك نتيجتك';
      b.addEventListener('click', function () { shareNow(); });
      line.parentNode.insertBefore(b, line.nextSibling);
    }

    var dg = dailyGame();
    if (dg && g && dg.id === g.id && !sec.querySelector('.js-daily-note')) {
      var note = document.createElement('p');
      note.className = 'dailynote js-daily-note';
      note.innerHTML = '<b>تحدي اليوم</b> — اللعبة دي هي تحدي النهاردة، وكل اللاعبين بيلعبوا نفس التحدي. ' +
        '<a href="index.html">شوف تحدي اليوم</a>';
      var h2 = sec.querySelector('h2');
      if (h2) sec.insertBefore(note, h2); else sec.appendChild(note);
    }
  }

  /* ------------------------------------------------------------- home page */
  function homeDaily() {
    var el = document.getElementById('dailyGame');
    if (!el) return;
    var dg = dailyGame();
    if (!dg) return;
    el.textContent = 'النهاردة: ' + dg.title + ' — نفس اللعبة لكل اللاعبين';
  }

  /* the games save through Store.best.set; wrap it once so every save on the
     page announces itself, and anything showing a best score can repaint */
  function watchBest() {
    if (!window.Store || !Store.best || Store.best.__ggWatched) return;
    var save = Store.best.set;
    Store.best.set = function () {
      var record = save.apply(this, arguments);
      try { document.dispatchEvent(new CustomEvent('gg:best')); } catch (e) {}
      return record;
    };
    Store.best.__ggWatched = true;
  }

  function start() {
    if (g) {
      watchBest();
      watchPanel();
      showBest();
      loadBoard();
      seoExtras();
    }
    homeDaily();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
