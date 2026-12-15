/* ==========================================================================
   store.js — the one place the site remembers anything about a player.

   Two backends, one surface. Signed in, the server owns the profile and the
   best scores (see _worker.js); signed out, the same data lives in
   localStorage on this device. No page or game asks which one is in use:
   they call Store.best.get / set and Store.player.get / set as before.

   Reads stay synchronous (they come from an in-memory cache that is filled
   from localStorage immediately and from the server a moment later), so the
   five games did not have to change. Anything that shows a best score and
   wants the server value should refresh inside Store.ready(fn).
   ========================================================================== */
/* --------------------------------------------------------------------------
   Membership. The Firebase layer is an ES module, and this file is a classic
   script, so the module is pulled in with a dynamic import here instead of a
   script tag on every game page. The stub resolves when the module is ready,
   or after a short grace period, so a blocked CDN leaves a normal guest site.
   -------------------------------------------------------------------------- */
(function () {
  if (window.GGFb) return;
  if (typeof location === 'undefined' || location.protocol === 'file:') return;
  var settle = null;
  window.GGFb = {
    ready: new Promise(function (res) { settle = res; }),
    request: null
  };
  setTimeout(function () { if (settle) settle(); }, 6000);
  import('./firebase-config.js')
    .then(function () { return import('./firebase-boot.js'); })
    .catch(function () { if (settle) settle(); });
})();

(function () {
  var NS = 'gg.';
  var cache = { best: {}, player: { name: '', avatar: '' } };
  var user = null;
  var loaded = false;
  var ready = false;
  var hydrating = null;
  var waiters = [];
  var watchers = [];

  function load() {
    if (loaded) return;
    loaded = true;
    try {
      var rawBest = localStorage.getItem(NS + 'best');
      if (rawBest) {
        var parsed = JSON.parse(rawBest);
        if (parsed && typeof parsed === 'object') {
          for (var k in parsed) {
            if (!Object.prototype.hasOwnProperty.call(parsed, k)) continue;
            var n = parseInt(parsed[k], 10);
            if (!isNaN(n)) cache.best[k] = n;
          }
        }
      }

      /* scores written by the first build, one key per game */
      for (var i = 0; i < localStorage.length; i++) {
        var key = localStorage.key(i);
        if (!key || key.indexOf(NS + 'best.') !== 0) continue;
        var id = key.slice((NS + 'best.').length);
        var v = parseInt(localStorage.getItem(key), 10);
        if (!isNaN(v) && cache.best[id] === undefined) cache.best[id] = v;
      }

      var rawPlayer = localStorage.getItem(NS + 'player');
      if (rawPlayer) {
        var p = JSON.parse(rawPlayer);
        if (p && typeof p === 'object') {
          cache.player.name = typeof p.name === 'string' ? p.name : '';
          cache.player.avatar = typeof p.avatar === 'string' ? p.avatar : '';
        }
      }
    } catch (e) {
      /* storage blocked: the in-memory cache still works for this visit */
    }
  }

  function flush() {
    try {
      localStorage.setItem(NS + 'best', JSON.stringify(cache.best));
      localStorage.setItem(NS + 'player', JSON.stringify(cache.player));
    } catch (e) { /* nothing to do; the value stays in memory */ }
  }

  /* ------------------------------------------------------------ the server */

  /* The membership backend (firebase-boot.js) answers the same requests this
     file always made. No backend, or a blocked one, simply means guest play. */
  function api(method, path, data) {
    if (location.protocol === 'file:') return Promise.reject(fail('offline'));
    var fb = window.GGFb;
    if (!fb) return Promise.reject(fail('no_db'));
    return fb.ready.then(function () {
      if (!fb.request) throw fail('no_db');
      return fb.request(method, path, data);
    });
  }

  function fail(code) {
    var e = new Error(code);
    e.code = code;
    return e;
  }

  function adoptUser(u) {
    user = u || null;
    if (user) {
      cache.player.name = user.name;
      cache.player.avatar = user.avatar;
    }
  }

  function adoptScores(scores) {
    if (!scores) return false;
    var changed = false;
    for (var k in scores) {
      if (!Object.prototype.hasOwnProperty.call(scores, k)) continue;
      if (cache.best[k] !== scores[k]) { cache.best[k] = scores[k]; changed = true; }
    }
    return changed;
  }

  function announce() {
    for (var i = 0; i < watchers.length; i++) {
      try { watchers[i](user); } catch (e) { /* a broken listener is not fatal */ }
    }
  }

  /* memory is the only game where a smaller number is better; the manifest says
     so too, and this reads it when the page has loaded it. */
  function lowerGame(id) {
    var list = window.GAMES || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return !!list[i].lower;
    return false;
  }

  /* Guest scores earned on this device are pushed up to the account once, so
     "sign up to keep your score" is true rather than a figure of speech. */
  function carryLocalScores(serverScores) {
    var sends = [];
    for (var k in cache.best) {
      if (!Object.prototype.hasOwnProperty.call(cache.best, k)) continue;
      var local = cache.best[k];
      var remote = serverScores ? serverScores[k] : undefined;
      if (remote === undefined || (lowerGame(k) ? local < remote : local > remote)) {
        sends.push([k, local]);
      }
    }
    for (var i = 0; i < sends.length; i++) {
      api('POST', '/scores', { game: sends[i][0], value: sends[i][1] }).catch(function () {});
    }
  }

  function hydrate() {
    if (hydrating) return hydrating;
    load();
    hydrating = api('GET', '/me').then(function (out) {
      adoptUser(out.user);
      if (out.user) carryLocalScores(out.scores);
      adoptScores(out.scores);
      flush();
    }).catch(function () {
      /* offline, file://, or no API deployed yet: stay a guest */
    }).then(function () {
      ready = true;
      var queued = waiters.slice();
      waiters.length = 0;
      for (var i = 0; i < queued.length; i++) {
        try { queued[i](); } catch (e) { /* ignore */ }
      }
    });
    return hydrating;
  }

  function afterAuth(out) {
    adoptUser(out.user);
    adoptScores(out.scores);
    flush();
    ready = true;
    announce();
    return out.user;
  }

  window.Store = {
    /* Kept async so the server-backed version can fetch the profile first. */
    init: function () {
      load();
      return hydrate().then(function () { return window.Store.player.get(); });
    },

    /* Runs fn once the profile has been loaded (or failed to load). */
    ready: function (fn) {
      if (typeof fn !== 'function') return;
      if (ready) { fn(); return; }
      waiters.push(fn);
      hydrate();
    },

    best: {
      get: function (id) {
        load();
        return cache.best[id] === undefined ? null : cache.best[id];
      },

      /* lower: true when fewer is better (memory). Returns true on a new record. */
      set: function (id, value, opts) {
        load();
        /* the manifest says which games are lower-is-better, so no game has to
           remember to pass the flag itself */
        var lower = !!(opts && opts.lower) || lowerGame(id);
        var cur = cache.best[id];
        var record = cur === undefined || (lower ? value < cur : value > cur);
        if (record) {
          cache.best[id] = value;
          flush();
        }
        /* always ask the server: a guest is refused and ignored, and a player
           whose profile is still loading still gets the score through */
        if (true) {
          /* the server keeps the best of what it has seen; a slow network never
             blocks the game, and the next load reconciles the two */
          api('POST', '/scores', { game: id, value: value }).then(function (out) {
            /* a slower reply can arrive after a newer one: only adopt the
               server's number when it is actually better than what we show */
            var cur2 = cache.best[id];
            var lower2 = lowerGame(id);
            var better = typeof out.best === 'number' &&
              (cur2 === undefined || (lower2 ? out.best < cur2 : out.best > cur2));
            if (better) {
              cache.best[id] = out.best;
              flush();
            }
          }).catch(function () { /* keep the local value */ });
        }
        return record;
      }
    },

    player: {
      get: function () {
        load();
        return { name: cache.player.name, avatar: cache.player.avatar };
      },
      set: function (p) {
        load();
        if (p && typeof p.name === 'string') cache.player.name = p.name;
        if (p && typeof p.avatar === 'string') cache.player.avatar = p.avatar;
        flush();
        if (user && p) {
          var patch = {};
          if (typeof p.name === 'string') patch.name = p.name;
          if (typeof p.avatar === 'string') patch.avatar = p.avatar;
          if (patch.name === undefined && patch.avatar === undefined) return;
          api('PATCH', '/me', patch).then(function (out) {
            adoptUser(out.user);
            flush();
            announce();
          }).catch(function () { /* the local copy stands */ });
        }
      }
    },

    auth: {
      user: function () { load(); return user; },
      isGuest: function () { load(); return !user; },

      register: function (email, password, name, avatar, leaderboardOptIn) {
        return api('POST', '/register', {
          email: email, password: password, name: name, avatar: avatar,
          leaderboardOptIn: !!leaderboardOptIn
        }).then(afterAuth);
      },
      login: function (email, password) {
        return api('POST', '/login', { email: email, password: password }).then(afterAuth);
      },
      logout: function () {
        return api('POST', '/logout', {}).catch(function () { /* end locally anyway */ }).then(function () {
          user = null;
          announce();
        });
      },
      update: function (patch) {
        return api('PATCH', '/me', patch).then(function (out) {
          adoptUser(out.user);
          flush();
          announce();
          return out.user;
        });
      },

      reset: function (email) {
        return api('POST', '/reset', { email: email });
      },

      verify: function () {
        return api('POST', '/verify', {});
      },

      /* fn(user) runs on every sign in, sign out and profile change. */
      onChange: function (fn) {
        if (typeof fn === 'function') watchers.push(fn);
      }
    },

    /* Leaderboard for one game: top ten plus the signed-in player's own rank. */
    board: function (game) {
      return api('GET', '/leaderboard?game=' + encodeURIComponent(game));
    }
  };
})();

