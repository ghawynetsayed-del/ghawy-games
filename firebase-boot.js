/* ==========================================================================
   firebase-boot.js — the membership backend.
   Replaces the old /api worker with Firebase Authentication + Firestore and
   answers the same seven requests store.js already spoke:
     GET /me · POST /register · POST /login · POST /logout
     POST /scores · PATCH /me · GET /leaderboard?game=
   Guests never touch it: store.js only asks once a session exists.
   ========================================================================== */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js';
import {
  getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut,
  sendEmailVerification, sendPasswordResetEmail, updateProfile
} from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js';
import {
  getFirestore, doc, getDoc, setDoc, deleteDoc, collection, getDocs, query, orderBy, limit
} from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js';

var app = initializeApp(window.GGFirebaseConfig);
var auth = getAuth(app);
var db = getFirestore(app);

function fail(code) { var e = new Error(code); e.code = code; return e; }

function translate(e) {
  var c = (e && e.code) || '';
  if (c === 'auth/email-already-in-use') return fail('email_taken');
  if (c === 'auth/invalid-email') return fail('bad_email');
  if (c === 'auth/weak-password') return fail('weak_password');
  if (c === 'auth/too-many-requests') return fail('too_many');
  if (c === 'auth/network-request-failed' || !navigator.onLine) return fail('offline');
  if (/invalid-credential|wrong-password|user-not-found|invalid-login-credentials/.test(c)) return fail('bad_credentials');
  if (c === 'permission-denied') return fail('unauthorized');
  return fail('server_error');
}

function lowerGame(id) {
  var list = window.GAMES || [];
  for (var i = 0; i < list.length; i++) if (list[i].id === id) return !!list[i].lower;
  return false;
}

function now() { return new Date().toISOString(); }

async function readProfile() {
  var u = auth.currentUser;
  if (!u) return { user: null, scores: {} };
  try { await u.reload(); } catch (e) { /* offline: use what we have */ }
  var snap = await getDoc(doc(db, 'users', u.uid));
  var d = snap.exists() ? snap.data() : {};
  if (!snap.exists() && u.emailVerified) {
    /* the rules only allow creating the profile once the address is confirmed,
       so a brand-new player gets theirs here the first time they come back */
    var first = {
      displayName: u.displayName || 'لاعب',
      leaderboardOptIn: true,
      createdAt: now(),
      updatedAt: now()
    };
    try {
      await setDocFlex(doc(db, 'users', u.uid), first);
      d = first;
    } catch (e) { /* stay without a profile; the sheet can still create one */ }
  }
  var scores = {};
  try {
    var qs = await getDocs(collection(db, 'users', u.uid, 'scores'));
    qs.forEach(function (s) { var v = s.data(); if (typeof v.best === 'number') scores[s.id] = v.best; });
  } catch (e) { /* scores stay local for this visit */ }
  return {
    user: {
      name: d.displayName || u.displayName || '',
      avatar: d.avatar || 'a1',
      emailVerified: !!u.emailVerified,
      leaderboardOptIn: !!d.leaderboardOptIn,
      email: u.email || ''
    },
    scores: scores
  };
}

// Some rule sets allow an avatar field and some do not. Try the full document,
// then fall back to the same document without avatar so either ruleset works.
async function setDocFlex(ref, data) {
  try { await setDoc(ref, data); return true; }
  catch (e) {
    var d2 = {};
    for (var k in data) { if (k !== 'avatar') d2[k] = data[k]; }
    await setDoc(ref, d2);
    return false;
  }
}

async function register(d) {
  var cred;
  try { cred = await createUserWithEmailAndPassword(auth, d.email, d.password); }
  catch (e) { throw translate(e); }
  var u = cred.user;
  try {
    await updateProfile(u, { displayName: d.name });
    await setDocFlex(doc(db, 'users', u.uid), {
      displayName: d.name,
      avatar: d.avatar || 'a1',
      leaderboardOptIn: !!d.leaderboardOptIn,
      createdAt: now(),
      updatedAt: now()
    });
    await sendEmailVerification(u);
  } catch (e) { /* the profile can be completed after the address is confirmed */ }
  return readProfile();
}


// The email_verified claim only reaches a fresh ID token: after the player
// confirms their address the cached token still says unverified, and the rules
// reject the first write. Reload the user and force a token refresh first.
async function freshUser() {
  var u = auth.currentUser;
  if (!u) return null;
  try { await u.reload(); } catch (e) { /* offline: keep what we have */ }
  try { await u.getIdToken(true); } catch (e) { /* same */ }
  return auth.currentUser || u;
}

async function saveScore(d) {
  var u = await freshUser();
  if (!u) throw fail('unauthorized');
  if (!u.emailVerified) throw fail('unverified');
  var lower = lowerGame(d.game);
  var ref = doc(db, 'users', u.uid, 'scores', d.game);
  var cur = await getDoc(ref);
  var prev = cur.exists() ? cur.data().best : null;
  var best = prev;
  if (typeof prev !== 'number' || (lower ? d.value < prev : d.value > prev)) {
    await setDoc(ref, { best: d.value, updatedAt: now() });
    best = d.value;
  }
  var p = await getDoc(doc(db, 'users', u.uid));
  var prof = p.exists() ? p.data() : {};
  if (prof.leaderboardOptIn) {
    await setDocFlex(doc(db, 'leaderboards', d.game, 'entries', u.uid), {
      displayName: prof.displayName || u.displayName || '',
      avatar: prof.avatar || 'a1',
      best: best,
      updatedAt: now()
    });
  }
  return { best: best };
}

async function patchProfile(d) {
  var u = await freshUser();
  if (!u) throw fail('unauthorized');
  var ref = doc(db, 'users', u.uid);
  var snap = await getDoc(ref);
  var cur = snap.exists() ? snap.data() : {};
  var next = {
    displayName: typeof d.name === 'string' ? d.name : (cur.displayName || u.displayName || ''),
    avatar: typeof d.avatar === 'string' ? d.avatar : (cur.avatar || 'a1'),
    leaderboardOptIn: typeof d.leaderboardOptIn === 'boolean' ? d.leaderboardOptIn : !!cur.leaderboardOptIn,
    createdAt: cur.createdAt || now(),
    updatedAt: now()
  };
  await setDocFlex(ref, next);
  if (typeof d.name === 'string') { try { await updateProfile(u, { displayName: d.name }); } catch (e) {} }

  /* One read of the player's own scores instead of one read per game. */
  var mineSnap = await getDocs(collection(db, 'users', u.uid, 'scores'));
  var mine = {};
  mineSnap.forEach(function (s) { mine[s.id] = s.data(); });

  if (!next.leaderboardOptIn) {
    /* turning the board off clears the rows this player already has */
    var all = window.GAMES || [];
    for (var i = 0; i < all.length; i++) {
      try { await deleteDoc(doc(db, 'leaderboards', all[i].id, 'entries', u.uid)); } catch (e) {}
    }
  } else {
    for (var gid in mine) {
      if (!Object.prototype.hasOwnProperty.call(mine, gid)) continue;
      try {
        await setDocFlex(doc(db, 'leaderboards', gid, 'entries', u.uid), {
          displayName: next.displayName,
          avatar: next.avatar,
          best: mine[gid].best,
          updatedAt: now()
        });
      } catch (e) { /* one stale row is not worth failing the save */ }
    }
  }
  return readProfile();
}

async function board(game) {
  var u = auth.currentUser;
  if (!u) throw fail('unauthorized');
  var lower = lowerGame(game);
  var snap = await getDocs(query(
    collection(db, 'leaderboards', game, 'entries'),
    orderBy('best', lower ? 'asc' : 'desc'),
    limit(100)
  ));
  var rows = [];
  snap.forEach(function (s) {
    var v = s.data();
    rows.push({ uid: s.id, name: v.displayName || '', avatar: v.avatar || 'a1', value: v.best });
  });
  var top = rows.slice(0, 10).map(function (r, i) {
    return { rank: i + 1, name: r.name, avatar: r.avatar, value: r.value, mine: r.uid === u.uid };
  });
  var myIndex = -1;
  for (var i = 0; i < rows.length; i++) if (rows[i].uid === u.uid) myIndex = i;
  return {
    game: game,
    top: top,
    me: myIndex >= 0 ? { rank: myIndex + 1, value: rows[myIndex].value } : null,
    total: rows.length
  };
}

async function request(method, path, data) {
  try {
    if (path === '/me' && method === 'GET') return await readProfile();
    if (path === '/register') return await register(data || {});
    if (path === '/login') {
      try { await signInWithEmailAndPassword(auth, data.email, data.password); }
      catch (e) { throw translate(e); }
      return await readProfile();
    }
    if (path === '/logout') { await signOut(auth); return { ok: true }; }
    if (path === '/scores') return await saveScore(data || {});
    if (path === '/me' && method === 'PATCH') return await patchProfile(data || {});
    if (path.indexOf('/leaderboard') === 0) {
      var g = (path.split('game=')[1] || '');
      return await board(decodeURIComponent(g));
    }
    if (path === '/reset') {
      try { await sendPasswordResetEmail(auth, data.email); }
      catch (e) { throw translate(e); }
      return { ok: true };
    }
    if (path === '/verify') {
      var u = auth.currentUser;
      if (!u) throw fail('unauthorized');
      await sendEmailVerification(u);
      return { ok: true };
    }
    throw fail('server_error');
  } catch (e) {
    throw (e && e.code) ? e : translate(e);
  }
}

window.GGFb.request = request;
if (window.__ggfbResolve) window.__ggfbResolve();

