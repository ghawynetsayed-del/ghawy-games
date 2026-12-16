/* account-ui.js — account chip + sign in / sign up sheet. Self-contained. */
(function () {
  var COPY = {
    bad_email: 'البريد الإلكتروني غير صحيح.',
    email_taken: 'البريد ده مسجّل قبل كده. جرّب تسجيل الدخول.',
    bad_name: 'الاسم الظاهر من حرفين لـ٢٠ حرف.',
    weak_password: 'كلمة السر لازم ٨ حروف على الأقل.',
    bad_credentials: 'البريد أو كلمة السر غلط.',
    unverified: 'أكّد بريدك الأول من الرسالة اللي بعتناها، وبعدها نتايجك تتحفظ.',
    too_many: 'محاولات كتير. جرّب بعد ربع ساعة.',
    unauthorized: 'انتهت الجلسة. سجّل الدخول تاني.',
    no_db: 'الحسابات مش مفعّلة على النسخة دي.',
    offline: 'مفيش اتصال. جرّب تاني.',
    network: 'تعذّر الاتصال بالسيرفر. جرّب تاني.',
    server_error: 'صار خطأ عندنا. جرّب تاني.'
  };
  function msg(e) { var c = e && (e.code || e.message); return COPY[c] || 'صار خطأ. جرّب تاني.'; }

  var CSS = ''
    + '.acct{position:fixed;inset:0;z-index:90;display:none;align-items:flex-end;justify-content:center;background:rgba(23,15,68,.45)}'
    + '.acct[data-open]{display:flex}'
    + '.acct__panel{width:100%;max-width:460px;background:#fff;border-radius:22px 22px 0 0;padding:18px 18px 26px;'
    + 'color:#1E2A32;max-height:92vh;overflow:auto;box-shadow:0 -8px 40px rgba(0,0,0,.18)}'
    + '@media(min-width:640px){.acct{align-items:center}.acct__panel{border-radius:22px}}'
    + '.acct__head{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}'
    + '.acct__title{margin:0;font-size:20px;font-weight:800}'
    + '.acct__x{border:0;background:#F1ECFA;border-radius:12px;width:36px;height:36px;font-size:18px;line-height:1;cursor:pointer}'
    + '.acct__tabs{display:flex;gap:8px;margin:6px 0 14px}'
    + '.acct__tab{flex:1;border:0;background:#F1ECFA;border-radius:12px;padding:10px;font:inherit;font-weight:700;cursor:pointer}'
    + '.acct__tab[aria-selected=true]{background:#2F7D6B;color:#fff}'
    + '.acct label{display:block;font-size:13px;font-weight:700;margin:10px 0 4px;color:#4A3F36}'
    + '.acct input[type=text],.acct input[type=email],.acct input[type=password]{width:100%;box-sizing:border-box;'
    + 'border:1.5px solid #E2D9CB;border-radius:12px;padding:12px;font:inherit;background:#FDFBF7}'
    + '.acct__check{display:flex;align-items:center;gap:8px;margin:12px 0 0;font-size:13px;font-weight:700;color:#4A3F36}'
    + '.acct__go{width:100%;margin-top:16px;border:0;border-radius:14px;padding:14px;font:inherit;font-weight:800;background:#2F7D6B;color:#fff;cursor:pointer}'
    + '.acct__go[disabled]{opacity:.6}'
    + '.acct__link{display:block;width:100%;margin-top:10px;border:0;background:none;font:inherit;font-size:13px;color:#2F7D6B;text-decoration:underline;cursor:pointer}'
    + '.acct__msg{margin:12px 0 0;font-size:13px;font-weight:700;border-radius:12px;padding:10px;background:#FDF0EC;color:#A8452C}'
    + '.acct__msg[data-ok]{background:#EAF3EE;color:#2F7D6B}'
    + '.acct__note{font-size:12px;color:#6B5B4B;margin:12px 0 0;line-height:1.6}'
    + '.acct__who{font-size:15px;font-weight:800;margin:0 0 4px}'
    + '.acct__mail{font-size:13px;color:#6B5B4B;margin:0 0 12px;word-break:break-all}'
    + '.acct__badge{display:inline-block;font-size:12px;font-weight:800;border-radius:999px;padding:4px 10px;margin-inline-start:6px}'
    + '.acct__badge[data-ok]{background:#EAF3EE;color:#2F7D6B}'
    + '.acct__badge[data-no]{background:#FDF0EC;color:#A8452C}'
    + '#acctBtn{display:inline-flex;align-items:center;gap:6px;border:0;background:#F1ECFA;color:#24145D;'
    + 'border-radius:999px;padding:8px 12px;font:inherit;font-size:13px;font-weight:800;cursor:pointer}'
    + '.lb__list{list-style:none;margin:8px 0 0;padding:0}'
    + '.lb__row{display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:12px;background:#FDFBF7;margin-bottom:6px}'
    + '.lb__row[data-mine]{background:#EAF3EE;box-shadow:inset 0 0 0 1.5px #2F7D6B}'
    + '.lb__rank{width:26px;font-weight:800;color:#6B5B4B;font-size:13px;text-align:center}'
    + '.lb__name{flex:1;font-weight:700;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
    + '.lb__val{font-weight:800;font-size:15px;color:#24145D;min-width:32px;text-align:center;flex:0 0 auto}'
    + '.lb__empty{font-size:13px;color:#6B5B4B;margin:12px 0 0;line-height:1.6}'
    + '.acct__sub{margin:0 0 10px;font-size:13px;color:#6B5B4B}'
    + '#acctBtn svg{width:18px;height:18px;flex:0 0 auto}'
    + '#acctBtn span{max-width:86px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}';
  var CSS_DONE = 1;

  var root, panel, tab = 'register', busy = false;

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  function mount() {
    if (root) return;
    var st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);
    root = el('div', 'acct');
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.addEventListener('click', function (e) { if (e.target === root) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    document.body.appendChild(root);
  }

  function open(which) {
    mount();
    if (which) tab = which;
    render();
    root.setAttribute('data-open', '');
    var f = root.querySelector('input');
    if (f) setTimeout(function () { try { f.focus(); } catch (e) {} }, 60);
  }

  function close() { if (root) root.removeAttribute('data-open'); }

  function say(text, ok) {
    var m = root.querySelector('.acct__msg');
    if (!m) return;
    m.textContent = text;
    if (ok) m.setAttribute('data-ok', ''); else m.removeAttribute('data-ok');
    m.hidden = false;
  }

  function render() {
    var u = window.Store && Store.auth.user();
    panel = el('div', 'acct__panel');
    var head = el('div', 'acct__head');
    head.appendChild(el('h2', 'acct__title', u ? 'حسابك' : (tab === 'register' ? 'سجّل حسابك' : 'تسجيل الدخول')));
    var x = el('button', 'acct__x', '✕');
    x.type = 'button';
    x.setAttribute('aria-label', 'إغلاق');
    x.onclick = close;
    head.appendChild(x);
    panel.appendChild(head);
    if (u) renderProfile(u); else renderForms();
    panel.appendChild(el('p', 'acct__note',
      'اللعب من غير حساب شغال عادي، وأفضل نتيجة بتتحفظ على جهازك. الحساب بيخلّي نتيجتك تتحفظ وتظهر في المتصدرين.'));
    root.innerHTML = '';
    root.appendChild(panel);
  }

  function renderProfile(u) {
    panel.appendChild(el('p', 'acct__who', u.name || 'لاعب'));
    panel.appendChild(el('p', 'acct__mail', u.email || ''));
    var st = el('p', 'acct__mail', '');
    st.innerHTML = 'حالة البريد: ' + (u.emailVerified
      ? '<span class="acct__badge" data-ok>متأكد</span>'
      : '<span class="acct__badge" data-no>لسه مش متأكد</span>');
    panel.appendChild(st);
    if (!u.emailVerified) {
      var v = el('button', 'acct__go', 'ابعتلي رسالة تأكيد');
      v.type = 'button';
      v.onclick = function () {
        if (busy) return; busy = true; v.disabled = true;
        Store.auth.verify().then(function () {
          say('بعتنا رسالة التأكيد. افتح اللينك وبعدها ارجع هنا.', true);
        }).catch(function (e) { say(msg(e)); }).then(function () { busy = false; v.disabled = false; });
      };
      panel.appendChild(v);
      panel.appendChild(el('p', 'acct__note',
        'بعد ما تأكّد البريد، النتايج بتتحفظ والمتصدرين بيظهروا.'));
    }
    var out = el('button', 'acct__go', 'تسجيل الخروج');
    out.type = 'button';
    out.style.background = '#F1ECFA';
    out.style.color = '#24145D';
    out.onclick = function () { Store.auth.logout().then(function () { close(); paintChip(); }); };
    panel.appendChild(out);
  }

  function renderForms() {
    var tabs = el('div', 'acct__tabs');
    ['register', 'login'].forEach(function (k) {
      var b = el('button', 'acct__tab', k === 'register' ? 'حساب جديد' : 'دخول');
      b.type = 'button';
      b.setAttribute('aria-selected', String(tab === k));
      b.onclick = function () { tab = k; render(); };
      tabs.appendChild(b);
    });
    panel.appendChild(tabs);

    var form = el('form', '');
    form.setAttribute('novalidate', 'novalidate');
    if (tab === 'register') {
      form.appendChild(lab('الاسم الظاهر', 'name'));
      form.appendChild(inp('name', 'text', 'اسمك اللي هيظهر في المتصدرين'));
    }
    form.appendChild(lab('البريد الإلكتروني', 'email'));
    form.appendChild(inp('email', 'email', 'name@example.com'));
    form.appendChild(lab('كلمة السر', 'password'));
    form.appendChild(inp('password', 'password', '٨ حروف على الأقل'));
    if (tab === 'register') {
      var wrap = el('label', 'acct__check');
      var cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.id = 'acctOpt';
      cb.checked = true;
      wrap.appendChild(cb);
      wrap.appendChild(document.createTextNode('اظهر في المتصدرين'));
      form.appendChild(wrap);
    }
    var go = el('button', 'acct__go', tab === 'register' ? 'اعمل حساب' : 'دخول');
    go.type = 'submit';
    form.appendChild(go);
    form.appendChild(el('p', 'acct__msg', ''));
    form.querySelector('.acct__msg').hidden = true;

    if (tab === 'login') {
      var r = el('button', 'acct__link', 'نسيت كلمة السر؟');
      r.type = 'button';
      r.onclick = function () {
        var email = form.querySelector('#acct-email').value.trim();
        if (!email) { say('اكتب بريدك الأول.'); return; }
        Store.auth.reset(email).then(function () { say('بعتنا رسالة استعادة كلمة السر.', true); })
          .catch(function (e) { say(msg(e)); });
      };
      form.appendChild(r);
    }

    form.onsubmit = function (ev) {
      ev.preventDefault();
      if (busy) return;
      var email = form.querySelector('#acct-email').value.trim();
      var pw = form.querySelector('#acct-password').value;
      var nameEl = form.querySelector('#acct-name');
      var name = nameEl ? nameEl.value.trim() : '';
      var opt = form.querySelector('#acctOpt');
      busy = true; go.disabled = true;
      var p = tab === 'register'
        ? Store.auth.register(email, pw, name, 'a1', opt ? opt.checked : false)
        : Store.auth.login(email, pw);
      p.then(function () {
        paintChip();
        if (tab === 'register') {
          render();
          say('اتعمل الحساب. بعتنا رسالة تأكيد على بريدك — افتح اللينك عشان نتايجك تتحفظ.', true);
        } else { render(); }
      }).catch(function (e) { say(msg(e)); })
        .then(function () { busy = false; go.disabled = false; });
    };
    panel.appendChild(form);
  }

  function lab(text, id) { var l = el('label', '', text); l.setAttribute('for', 'acct-' + id); return l; }
  function inp(id, type, ph) {
    var i = document.createElement('input');
    i.type = type;
    i.id = 'acct-' + id;
    i.placeholder = ph || '';
    if (id === 'email') i.autocomplete = 'email';
    if (id === 'password') i.autocomplete = tab === 'register' ? 'new-password' : 'current-password';
    return i;
  }

  function paintChip() {
    var btn = document.getElementById('acctBtn');
    if (!btn) return;
    var u = window.Store && Store.auth.user();
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" '
      + 'stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8.5" r="3.6"/>'
      + '<path d="M4.5 20c1.4-3.6 4.2-5.4 7.5-5.4s6.1 1.8 7.5 5.4"/></svg>'
      + '<span>' + (u ? (u.name || 'حسابي') : 'دخول') + '</span>';
    btn.setAttribute('aria-label', u ? 'حسابك' : 'تسجيل الدخول أو حساب جديد');
  }

  function whenBackend(cb) {
    var n = 0;
    (function tick() {
      if ((window.GGFb && window.GGFb.request) || n++ > 80) { cb(); return; }
      setTimeout(tick, 50);
    })();
  }

  function start() {
    var btn = document.getElementById('acctBtn');
    if (btn) btn.addEventListener('click', function () {
      var u = window.Store && Store.auth.user();
      open(u ? null : 'register');
    });
    if (!window.Store) return;
    whenBackend(function () {
      Store.ready(paintChip);
      Store.auth.onChange(function () { paintChip(); if (root && root.hasAttribute('data-open')) render(); });
      paintChip();
    });
  }

  /* ------------------------------------------------------------- leaderboard */

  function ar(n) { return (window.GG && GG.ar) ? GG.ar(n) : String(n); }

  function gameInfo(id) {
    var list = window.GAMES || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return { id: id, title: id, unit: '' };
  }

  function openBoard(gid) {
    /* one sheet at a time: close the share sheet if it is open behind this one */
    var ss = document.getElementById('ggShareSheet');
    if (ss) ss.hidden = true;
    mount();
    root.setAttribute('data-open', '');
    /* the profile loads asynchronously: wait for it before deciding whether
       the player is signed in, otherwise a signed-in player sees the guest view */
    if (window.Store && Store.ready) Store.ready(function () { loadBoard(gid); });
    else loadBoard(gid);
  }

  function drawBoard(gid, rows, error) {
    var g = gameInfo(gid);
    var u = window.Store && Store.auth.user();
    var panel = el('div', 'acct__panel');
    var head = el('div', 'acct__head');
    head.appendChild(el('h2', 'acct__title', 'المتصدرون'));
    var x = el('button', 'acct__x', '✕');
    x.type = 'button';
    x.setAttribute('aria-label', 'إغلاق');
    x.onclick = close;
    head.appendChild(x);
    panel.appendChild(head);
    panel.appendChild(el('p', 'acct__sub', g.title + (g.unit ? ' · ' + g.unit : '')));

    if (!u) {
      panel.appendChild(el('p', 'lb__empty', 'المتصدرين بيظهروا للاعبين المسجّلين. سجّل دخولك عشان تشوف ترتيبك وتنافس.'));
      var go = el('button', 'acct__go', 'تسجيل الدخول أو حساب جديد');
      go.type = 'button';
      go.onclick = function () { tab = 'register'; render(); };
      panel.appendChild(go);
      root.innerHTML = '';
      root.appendChild(panel);
      return;
    }

    if (error) {
      panel.appendChild(el('p', 'lb__empty', 'تعذّر تحميل الترتيب. جرّب تاني.'));
    } else if (!rows) {
      panel.appendChild(el('p', 'lb__empty', 'بنجيب الترتيب…'));
    } else if (!rows.top || !rows.top.length) {
      panel.appendChild(el('p', 'lb__empty', 'لسه مفيش حد على المتصدرين في اللعبة دي. العب جولة وسجّل نتيجتك.'));
    } else {
      var ul = el('ul', 'lb__list', '');
      rows.top.forEach(function (r) {
        var li = el('li', 'lb__row', '');
        if (r.mine) li.setAttribute('data-mine', '');
        li.appendChild(el('span', 'lb__rank', String(r.rank)));
        li.appendChild(el('span', 'lb__name', r.name || 'لاعب'));
        li.appendChild(el('span', 'lb__val', ar(r.value)));
        ul.appendChild(li);
      });
      panel.appendChild(ul);
      if (rows.me) {
        panel.appendChild(el('p', 'lb__empty', 'ترتيبك: ' + ar(rows.me.rank) + ' من ' + ar(rows.total) + '.'));
      } else {
        panel.appendChild(el('p', 'lb__empty', 'نتيجتك مش ظاهرة في الترتيب لأنك مقفّل «اظهر في المتصدرين». تقدر تفتحه من حسابك.'));
      }
    }
    root.innerHTML = '';
    root.appendChild(panel);
  }

  function loadBoard(gid) {
    drawBoard(gid, null, null);
    Store.board(gid).then(function (rows) {
      if (root && root.hasAttribute('data-open')) drawBoard(gid, rows, null);
    }).catch(function (e) {
      if (root && root.hasAttribute('data-open')) drawBoard(gid, null, e);
    });
  }

  window.AccountUI = { open: open, openBoard: openBoard, close: close, paint: paintChip };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
