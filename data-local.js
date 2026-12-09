/* HappyHearts EMR — practice mode: same functions as data-firebase.js, kept in this browser only (open the page with ?demo). */
export function makeDB() {
  const KEY = 'hhemr-demo-db';
  let st; try { st = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { st = {}; }
  const cols = () => (st.cols = st.cols || {}), users = () => (st.users = st.users || {});
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} fire(); };
  const subs = new Set(), userCbs = new Set();
  let me = null; try { me = JSON.parse(sessionStorage.getItem(KEY + '-me')); } catch (e) {}
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const match = (o, f) => f.every(([a, op, b]) => { const v = o[a];
    return op === '==' ? v === b : op === '>=' ? v >= b : op === '<=' ? v <= b : op === 'array-contains' ? Array.isArray(v) && v.includes(b) : false; });
  const list = (col, f, lim) => { const all = Object.entries(cols()[col] || {}).map(([id, d]) => ({ id, ...JSON.parse(JSON.stringify(d)) })).filter(o => match(o, f || [])); return lim ? all.slice(0, lim) : all; };
  function fire() { subs.forEach(s => s()); }
  addEventListener('storage', e => { if (e.key === KEY) { try { st = JSON.parse(e.newValue) || {}; } catch (x) {} fire(); } });
  const setMe = u => { me = u; try { sessionStorage.setItem(KEY + '-me', JSON.stringify(u)); } catch (e) {} userCbs.forEach(cb => cb(u)); };
  const err = m => Object.assign(new Error(m), { code: m });
  return {
    kind: 'local',
    onUser: cb => { userCbs.add(cb); setTimeout(() => cb(me), 0); return () => userCbs.delete(cb); },
    async signIn(e, p) { const u = users()[String(e).toLowerCase()]; if (!u || u.pw !== p) throw err('auth/invalid-credential'); setMe({ uid: u.uid, email: e }); },
    async signUp(e, p) { e = String(e).toLowerCase(); if (users()[e]) throw err('auth/email-already-in-use'); if (String(p).length < 6) throw err('auth/weak-password'); const u = { uid: uid(), pw: p }; users()[e] = u; save(); setMe({ uid: u.uid, email: e }); return { uid: u.uid }; },
    async signOut() { setMe(null); },
    async resetPw() {},
    async createAccount(e, p) { e = String(e).toLowerCase(); if (users()[e]) throw err('auth/email-already-in-use'); if (String(p).length < 6) throw err('auth/weak-password'); const u = { uid: uid(), pw: p }; users()[e] = u; save(); return u.uid; },
    async changePw(o, n) { const e = me && me.email, u = e && users()[e]; if (!u) throw err('auth/no-user'); if (u.pw !== o) throw err('auth/invalid-credential'); u.pw = n; save(); },
    async setPwFor(e, o, n) { const u = users()[String(e).toLowerCase()]; if (!u || u.pw !== o) throw err('auth/invalid-credential'); u.pw = n; save(); },
    watch(col, f, cb, er, lim) { const s = () => cb(list(col, f, lim)); subs.add(s); setTimeout(s, 0); return () => subs.delete(s); },
    watchDoc(col, id, cb) { const s = () => { const d = (cols()[col] || {})[id]; cb(d ? { id, ...JSON.parse(JSON.stringify(d)) } : null); }; subs.add(s); setTimeout(s, 0); return () => subs.delete(s); },
    async get(col, id) { const d = (cols()[col] || {})[id]; return d ? { id, ...JSON.parse(JSON.stringify(d)) } : null; },
    async find(col, f, lim) { return list(col, f, lim); },
    async set(col, id, data, merge = true) { const c = cols()[col] = cols()[col] || {}; c[id] = merge ? Object.assign(c[id] || {}, JSON.parse(JSON.stringify(data))) : JSON.parse(JSON.stringify(data)); save(); },
    async del(col, id) { delete (cols()[col] || {})[id]; save(); },
    newId: () => uid()
  };
}
