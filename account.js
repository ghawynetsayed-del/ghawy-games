/* ==========================================================================
   account.js — sign in, profile and leaderboards.
   The markup lives here, not in the pages: the home page and the five games
   include this file and nothing else has to know an account exists.
   All network calls go through store.js; this file only draws and listens.
   ========================================================================== */
(function () {
  var AVATARS = [
    { id: 'a1', bg: '#F7E4DA', fg: '#B1462A', d: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>' },
    { id: 'a2', bg: '#F3E8D2', fg: '#B07C24', d: '<path d="M15.6 3.6a8.6 8.6 0 1 0 4.8 12.2A9 9 0 0 1 15.6 3.6Z"/>' },
    { id: 'a3', bg: '#F4E6C8', fg: '#A9791F', d: '<path d="M12 3.4l2.5 5.1 5.6.8-4 3.9 1 5.6-5.1-2.7-5.1 2.7 1-5.6-4-3.9 5.6-.8z"/>' },
    { id: 'a4', bg: '#E9F0E7', fg: '#47664F', d: '<path d="M12 3.2l6.4 8.8L12 20.8 5.6 12z"/>' },
    { id: 'a5', bg: '#F2E7D7', fg: '#6E5C4C', d: '<circle cx="12" cy="12" r="7.2"/><circle cx="12" cy="12" r="2.6"/>' },
    { id: 'a6', bg: '#E4EFE2', fg: '#3F6B4A', d: '<path d="M19.4 4.6C11 4.6 5 8.3 5 14.4c0 2 .8 3.6 2 4.8C9.4 14 13 11.4 17 10.3c-3.4 1.6-6 4.4-7.4 8.9 1 .4 2 .6 3.1.6 5 0 6.7-6.4 6.7-15.2Z"/>' },
    { id: 'a7', bg: '#E3ECEF', fg: '#3D6B78', d: '<path d="M3 9.4c2.2 0 2.2 2 4.4 2s2.2-2 4.4-2 2.2 2 4.4 2 2.2-2 4.4-2"/><path d="M3 15.4c2.2 0 2.2 2 4.4 2s2.2-2 4.4-2 2.2 2 4.4 2 2.2-2 4.4-2"/>' },
    { id: 'a8', bg: '#EDE6DC', fg: '#6E5C4C', d: '<path d="M3 19l5.5-9 3.2 5 2.3-3.4L21 19z"/>' },
    { id: 'a9', bg: '#F9E7E0', fg: '#A8452C', d: '<circle cx="12" cy="12" r="2.2"/><circle cx="12" cy="6.6" r="2.6"/><circle cx="12" cy="17.4" r="2.6"/><circle cx="6.6" cy="12" r="2.6"/><circle cx="17.4" cy="12" r="2.6"/>' },
    { id: 'a10', bg: '#EAE7F0', fg: '#5B5478', d: '<path d="M12 3.2l7.2 4.2v9.2L12 20.8 4.8 16.6V7.4z"/>' },
    { id: 'a11', bg: '#FBEED3', fg: '#96631A', d: '<path d="M13.4 3L6 13.4h4.6L10.2 21l7.4-10.6h-4.7z"/>' },
    { id: 'a12', bg: '#E6E9E4', fg: '#47664F', d: '<circle cx="12" cy="12" r="7.6"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/>' }
  ];

  var COPY = {
    bad_email: 'البريد الإلكتروني غير صحيح.',
    email_taken: 'هذا البريد مسجّل من قبل. سجّل الدخول به.',
    bad_name: 'الاسم الظاهر لازم من حرفين إلى ٢٠: حروف أو أرقام أو شرطة سفلية.',
    weak_password: 'كلمة المرور لازم ٨ أحرف على الأقل.',
    bad_credentials: 'البريد أو كلمة المرور غير صحيحة.',
    bad_avatar: 'اختر صورة من المجموعة.',
    too_many: 'محاولات كثيرة. جرّب بعد ربع ساعة.',
    unauthorized: 'انتهت الجلسة. سجّل الدخول من جديد.',
    no_db: 'الحسابات غير مفعّلة على هذا الإصدار بعد.',
    offline: 'لا يوجد اتصال. جرّب مرة أخرى.',
    network: 'تعذّر الاتصال بالخادم. جرّب مرة أخرى.',
    unverified: 'أكّد بريدك الأول من الرسالة اللي بعتناها، وبعدها تتحفظ نتايجك وتظهر في المتصدرين.',
    server_error: 'صار خطأ عندنا. جرّب مرة أخرى.',
    nothing_to_update: 'لا يوجد تغيير.'
  };

  var sheet, sheetTitle, sheetBody;
  var onClose = null;

  function ar(n) { return window.GG ? window.GG.ar(n) : String(n); }

  function avatar(id, size) {
    var a = null;
    for (var i = 0; i < AVATARS.length; i++) if (AVATARS[i].id === id) a = AVATARS[i];
    if (!a) a = AVATARS[0];
    var s = size || 40;
    return '<span class="ava" style="--ava-bg:' + a.bg + ';--ava-fg:' + a.fg + ';width:' + s + 'px;height:' + s + 'px">' +
      '<svg viewBox="0 0 24 24" width="' + Math.round(s * 0.56) + '" height="' + Math.round(s * 0.56) + '" fill="none" ' +
      'stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      a.d + '</svg></span>';
  }

  function gameMeta(id) {
    var list = window.GAMES || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return { id: id, title: id, unit: '', lower: false };
  }

  function show(value, unit, lower) {
    if (value === null || value === undefined) return '—';
    return ar(value) + (unit ? ' ' + unit : '');
  }

  function message(code) {
    return COPY[code] || COPY.network;
  }

  /* ----------------------------------------------------------------- sheet */

  function injectSheet() {
    if (sheet) return;
    sheet = document.createElement('div');
    sheet.className = 'sheet';
    sheet.id = 'ggSheet';
    sheet.hidden = true;
    sheet.innerHTML =
      '<div class="sheet__scrim" data-close></div>' +
      '<div class="sheet__panel" role="dialog" aria-modal="true" aria-labelledby="ggSheetTitle">' +
        '<div class="sheet__head">' +
          '<h2 id="ggSheetTitle"></h2>' +
          '<button class="iconbtn" type="button" data-close aria-label="إغلاق">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
          '</button>' +
        '</div>' +
        '<div class="sheet__body"></div>' +
      '</div>';
    document.body.appendChild(sheet);
    sheetTitle = sheet.querySelector('#ggSheetTitle');
    sheetBody = sheet.querySelector('.sheet__body');
    sheet.addEventListener('click', function (e) {
      if (e.target.closest('[data-close]')) close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !sheet.hidden) close();
    });
  }

  function open(title, html) {
    injectSheet();
    sheetTitle.textContent = title;
    sheetBody.innerHTML = html;
    sheet.hidden = false;
    document.documentElement.classList.add('sheet-open');
    var first = sheetBody.querySelector('input');
    if (!first) {
      first = sheet.querySelector('.sheet__panel');
      first.setAttribute('tabindex', '-1');
    }
    if (first) setTimeout(function () { try { first.focus(); } catch (e) {} }, 40);
    return sheetBody;
  }

  function close() {
    if (!sheet || sheet.hidden) return;
    sheet.hidden = true;
    document.documentElement.classList.remove('sheet-open');
    if (onClose) { var fn = onClose; onClose = null; fn(); }
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ------------------------------------------------------------------ auth */

  var draft = { email: '', name: '', avatar: 'a1' };

  function authHTML(register) {
    var options = '';
    for (var i = 0; i < AVATARS.length; i++) {
      var a = AVATARS[i];
      options += '<button type="button" class="ava-btn' + (a.id === draft.avatar ? ' is-on' : '') +
        '" data-avatar="' + a.id + '" role="radio" aria-checked="' + (a.id === draft.avatar ? 'true' : 'false') +
        '" aria-label="صورة ' + (i + 1) + '">' + avatar(a.id, 44) + '</button>';
    }
    return '' +
      '<div class="seg">' +
        '<button type="button" class="seg__b' + (register ? '' : ' is-on') + '" data-mode="login">دخول</button>' +
        '<button type="button" class="seg__b' + (register ? ' is-on' : '') + '" data-mode="register">حساب جديد</button>' +
      '</div>' +
      '<form class="form" novalidate>' +
        '<label class="field"><span class="field__k">البريد الإلكتروني</span>' +
          '<input name="email" type="email" dir="ltr" inputmode="email" autocomplete="email" maxlength="254" ' +
          'value="' + esc(draft.email) + '" placeholder="name@example.com"></label>' +
        '<label class="field"><span class="field__k">كلمة المرور</span>' +
          '<input name="password" type="password" dir="ltr" maxlength="128" ' +
          'autocomplete="' + (register ? 'new-password' : 'current-password') + '" placeholder="٨ أحرف على الأقل"></label>' +
        (register
          ? '<label class="field"><span class="field__k">الاسم الظاهر</span>' +
            '<input name="name" type="text" dir="auto" maxlength="20" value="' + esc(draft.name) +
            '" placeholder="الاسم الذي يظهر في المتصدرين"></label>' +
            '<div class="field"><span class="field__k">الصورة</span>' +
            '<div class="avatars" role="radiogroup" aria-label="اختر صورة">' + options + '</div></div>' +
            '<label class="field field--check"><input name="lb" type="checkbox" checked> ' +
            '<span class="field__k">أظهر اسمي في المتصدرين (الاسم الظاهر فقط، بدون بريد)</span></label>'
          : '') +
        '<p class="form__err" hidden></p>' +
        '<button class="btn" type="submit">' + (register ? 'إنشاء الحساب' : 'دخول') + '</button>' +
        '<p class="form__note">' +
          (register
            ? 'هنبعتلك رسالة تأكيد على بريدك. بعد ما تأكده بتتحفظ نتايجك في حسابك وتظهر في المتصدرين.'
            : '<button type="button" class="linkbtn" data-reset>نسيت كلمة المرور؟</button>') +
        '</p>' +
      '</form>';
  }

  function openAuth(mode) {
    var register = mode !== 'login';
    var body = open(register ? 'حساب جديد' : 'دخول', authHTML(register));

    body.addEventListener('click', function (e) {
      var tab = e.target.closest('[data-mode]');
      if (tab) {
        var mail = body.querySelector('[name=email]');
        var nick = body.querySelector('[name=name]');
        if (mail) draft.email = mail.value;
        if (nick) draft.name = nick.value;
        openAuth(tab.getAttribute('data-mode'));
        return;
      }
      var pick = e.target.closest('[data-avatar]');
      if (pick) {
        draft.avatar = pick.getAttribute('data-avatar');
        var all = body.querySelectorAll('[data-avatar]');
        for (var i = 0; i < all.length; i++) {
          var on = all[i] === pick;
          all[i].classList.toggle('is-on', on);
          all[i].setAttribute('aria-checked', on ? 'true' : 'false');
        }
      }
    });


    var resetBtn = body.querySelector('[data-reset]');
    if (resetBtn) resetBtn.addEventListener('click', function () {
      var form2 = body.querySelector('form');
      var email2 = (form2.email.value || '').trim();
      var err2 = form2.querySelector('.form__err');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email2)) {
        err2.textContent = COPY.bad_email;
        err2.hidden = false;
        return;
      }
      err2.hidden = false;
      err2.textContent = 'لحظة…';
      Store.auth.reset(email2).then(function () {
        err2.textContent = 'بعتنالك لينك استعادة على ' + email2 + '. افتح بريدك وكمّل من هناك.';
      }).catch(function (e) {
        err2.textContent = message(e && e.code);
      });
    });
    var form = body.querySelector('form');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = form.email.value.trim();
      var password = form.password.value;
      var name = register ? form.name.value.trim() : '';
      var err = form.querySelector('.form__err');
      var btn = form.querySelector('button[type=submit]');

      function fail(text) {
        err.textContent = text;
        err.hidden = false;
        btn.disabled = false;
        btn.textContent = register ? 'إنشاء الحساب' : 'دخول';
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return fail(COPY.bad_email);
      if (Array.from(password).length < 8) return fail(COPY.weak_password);
      if (register && Array.from(name).length < 2) return fail(COPY.bad_name);

      err.hidden = true;
      btn.disabled = true;
      btn.textContent = 'لحظة…';

      var optIn = !!(form.lb && form.lb.checked);
      var call = register
        ? Store.auth.register(email, password, name, draft.avatar, optIn)
        : Store.auth.login(email, password);

      call.then(function () {
        draft.name = '';
        close();
      }).catch(function (e) {
        fail(message(e && e.code));
      });
    });
  }

  /* --------------------------------------------------------------- profile */

  function profileHTML() {
    var u = Store.auth.user();
    if (!u) return '';
    var games = window.GAMES || [];
    var rows = '';
    for (var i = 0; i < games.length; i++) {
      var g = games[i];
      var best = Store.best.get(g.id);
      rows += '<li class="list__row">' +
        '<span class="list__k">' + esc(g.title) + '</span>' +
        '<span class="list__v">' + show(best, g.unit, g.lower) + '</span>' +
        '<button type="button" class="linkbtn" data-board="' + g.id + '">المتصدرون</button>' +
        '</li>';
    }
    var options = '';
    for (var j = 0; j < AVATARS.length; j++) {
      var a = AVATARS[j];
      options += '<button type="button" class="ava-btn' + (a.id === u.avatar ? ' is-on' : '') +
        '" data-avatar="' + a.id + '" role="radio" aria-checked="' + (a.id === u.avatar ? 'true' : 'false') +
        '" aria-label="صورة ' + (j + 1) + '">' + avatar(a.id, 44) + '</button>';
    }
    return '' +
      '<div class="prof">' + avatar(u.avatar, 64) +
        '<div class="prof__who"><b class="prof__name">' + esc(u.name) + '</b>' +
        '<span class="prof__meta" dir="ltr">' + esc(u.email) + '</span></div>' +
      '</div>' +
      '<h3 class="sheet__sub">أفضل نتائجك</h3>' +
      '<ul class="list">' + rows + '</ul>' +
      '<h3 class="sheet__sub">تعديل الحساب</h3>' +
      '<form class="form" novalidate>' +
        '<label class="field"><span class="field__k">الاسم الظاهر</span>' +
          '<input name="name" type="text" dir="auto" maxlength="20" value="' + esc(u.name) + '"></label>' +
        '<div class="field"><span class="field__k">الصورة</span>' +
          '<div class="avatars" role="radiogroup" aria-label="اختر صورة">' + options + '</div></div>' +
        '<p class="form__msg" hidden></p>' +
        '<button class="btn btn--sm" type="submit">حفظ</button>' +
      '</form>' +
      '<button type="button" class="btn btn--ghost btn--sm sheet__foot-btn" data-logout>تسجيل الخروج</button>';
  }

  function openProfile() {
    var body = open('حسابي', profileHTML());
    var chosen = Store.auth.user().avatar;

    body.addEventListener('click', function (e) {
      var pick = e.target.closest('[data-avatar]');
      if (pick) {
        chosen = pick.getAttribute('data-avatar');
        var all = body.querySelectorAll('[data-avatar]');
        for (var i = 0; i < all.length; i++) {
          all[i].classList.toggle('is-on', all[i] === pick);
        }
        return;
      }
      var board = e.target.closest('[data-board]');
      if (board) { openBoard(board.getAttribute('data-board')); return; }
      if (e.target.closest('[data-logout]')) {
        e.target.closest('[data-logout]').disabled = true;
        Store.auth.logout().then(function () { close(); });
      }
    });

    var form = body.querySelector('form');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = form.querySelector('.form__msg');
      var name = form.name.value.trim();
      var patch = {};
      var u = Store.auth.user();
      if (name && name !== u.name) patch.name = name;
      if (chosen && chosen !== u.avatar) patch.avatar = chosen;
      if (!Object.keys(patch).length) {
        msg.textContent = COPY.nothing_to_update;
        msg.hidden = false;
        return;
      }
      Store.auth.update(patch).then(function () {
        openProfile();
      }).catch(function (err) {
        msg.textContent = message(err && err.code);
        msg.hidden = false;
      });
    });
  }

  /* ----------------------------------------------------------- leaderboard */

  function boardRows(data) {
    var g = gameMeta(data.game);
    var user = Store.auth.user();
    var html = '<ol class="board">';
    if (!data.top.length) {
      html += '<li class="board__empty">لا أحد على اللوحة بعد. العب مرة واحدة وكن الأول.</li>';
    }
    for (var i = 0; i < data.top.length; i++) {
      var row = data.top[i];
      var mine = !!row.mine;
      html += '<li class="board__row' + (mine ? ' is-me' : '') + '">' +
        '<span class="board__rank">' + ar(row.rank) + '</span>' +
        avatar(row.avatar, 30) +
        '<span class="board__name">' + esc(row.name) + '</span>' +
        '<span class="board__val">' + show(row.value, g.unit, g.lower) + '</span>' +
        '</li>';
    }
    html += '</ol>';

    if (user && data.me && !data.top.some(function (r) { return r.mine; })) {
      html += '<div class="board__mine">' +
        '<span class="board__rank">' + ar(data.me.rank) + '</span>' +
        avatar(user.avatar, 30) +
        '<span class="board__name">' + esc(user.name) + '</span>' +
        '<span class="board__val">' + show(data.me.value, g.unit, g.lower) + '</span>' +
        '</div>';
    }

    var total = data.total || 0;
    if (user) {
      html += '<p class="board__note">' +
        (data.me
          ? 'ترتيبك ' + ar(data.me.rank) + ' من ' + ar(total) + '.'
          : 'لم تسجّل نتيجة في هذه اللعبة بعد.') +
        '</p>';
    } else {
      html += '<div class="board__invite">' +
        '<p class="board__note">نتيجتك محفوظة على هذا الجهاز فقط. سجّل لتحفظها وتظهر هنا.</p>' +
        '<button type="button" class="btn btn--sm" data-register>إنشاء حساب</button>' +
        '</div>';
    }
    return html;
  }

  function openBoard(gameId) {
    var g = gameMeta(gameId);
    var body = open('المتصدرون', '<p class="sheet__lead">' + esc(g.title) + ' · أفضل عشر نتائج</p>' +
      '<div class="board__wrap" data-board-body><p class="board__note">جارٍ التحميل…</p></div>');
    var slot = body.querySelector('[data-board-body]');

    body.addEventListener('click', function (e) {
      if (e.target.closest('[data-register]')) openAuth('register');
    });

    function paint() {
      Store.board(gameId).then(function (data) {
        slot.innerHTML = boardRows(data);
      }).catch(function (err) {
        var code = err && err.code;
        slot.innerHTML = '<p class="board__note">' +
          (code === 'no_db' || code === 'http_503'
            ? COPY.no_db
            : (location.protocol === 'file:' ? 'المتصدرون يعملون على الموقع المنشور فقط.' : COPY.network)) +
          '</p>';
      });
    }

    paint();
    Store.ready(function () { if (slot.isConnected) paint(); });
  }

  /* ---------------------------------------------------------------- mounts */

  function paintHome() {
    var chip = document.getElementById('player');
    var guest = document.getElementById('guest');
    var user = Store.auth.user();

    if (chip) {
      if (user) {
        chip.hidden = false;
        chip.innerHTML = avatar(user.avatar, 26) + '<span class="player__name">' + esc(user.name) + '</span>';
      } else {
        chip.hidden = true;
        chip.innerHTML = '';
      }
    }
    if (guest) guest.hidden = !!user;
  }

  function mountHome() {
    var chip = document.getElementById('player');
    if (chip) chip.addEventListener('click', function () {
      if (Store.auth.user()) openProfile(); else openAuth('register');
    });
    var guestBtn = document.getElementById('guestBtn');
    if (guestBtn) guestBtn.addEventListener('click', function () { openAuth('register'); });
    var loginBtn = document.getElementById('loginBtn');
    if (loginBtn) loginBtn.addEventListener('click', function () { openAuth('login'); });
    paintHome();
    Store.ready(paintHome);
    Store.auth.onChange(paintHome);
  }

  function mountGame(gameId) {
    var bar = document.querySelector('.topbar');
    if (!bar) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'iconbtn iconbtn--trophy';
    btn.id = 'boardBtn';
    btn.setAttribute('aria-label', 'المتصدرون');
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" ' +
      'stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8v5a4 4 0 0 1-8 0z"/>' +
      '<path d="M8 5.5H5.6a2.4 2.4 0 0 0 2.4 4M16 5.5h2.4a2.4 2.4 0 0 1-2.4 4"/>' +
      '<path d="M12 13v3M9.4 20h5.2l-.7-2.6H10.1z"/></svg>';
    btn.addEventListener('click', function () { openBoard(gameId); });
    var stats = bar.querySelector('.stats');
    if (stats) bar.insertBefore(btn, stats); else bar.appendChild(btn);
  }

  function start() {
    injectSheet();
    var m = location.pathname.match(/\/games\/([a-z0-9]+)(?:\/|\/index\.html)?$/i);
    if (m && gameMeta(m[1]).id === m[1]) mountGame(m[1]);
    else mountHome();
  }

  window.Account = {
    openAuth: openAuth,
    openProfile: openProfile,
    openBoard: openBoard,
    close: close
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
