/* HappyHearts EMR — data layer on Firebase (Auth + Firestore with offline cache). */
import { initializeApp, deleteApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged, createUserWithEmailAndPassword, sendPasswordResetEmail,
  updatePassword, reauthenticateWithCredential, EmailAuthProvider }
  from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, collection, doc, getDoc, getDocs, setDoc, deleteDoc,
  onSnapshot, query, where, limit } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

export function makeDB(cfg) {
  const app = initializeApp(cfg), auth = getAuth(app);
  let fs;
  /* offline: everything read is kept on the device; changes made offline are sent when the internet is back */
  try { fs = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) }); }
  catch (e) { fs = initializeFirestore(app, {}); }
  const q = (col, f = [], lim) => { const c = [collection(fs, col)]; f.forEach(([a, op, b]) => c.push(where(a, op, b))); if (lim) c.push(limit(lim)); return query(...c); };
  const rows = s => s.docs.map(d => ({ id: d.id, ...d.data() }));
  return {
    kind: 'firebase',
    onUser: cb => onAuthStateChanged(auth, u => cb(u ? { uid: u.uid, email: u.email } : null)),
    signIn: (e, p) => signInWithEmailAndPassword(auth, e, p),
    signUp: (e, p) => createUserWithEmailAndPassword(auth, e, p).then(c => ({ uid: c.user.uid })),
    signOut: () => signOut(auth),
    resetPw: e => sendPasswordResetEmail(auth, e),
    /* makes a staff login without logging the admin out (uses a second, temporary connection) */
    async createAccount(e, p) {
      const a2 = initializeApp(cfg, 'mk' + Date.now()), au = getAuth(a2);
      try { const c = await createUserWithEmailAndPassword(au, e, p); return c.user.uid; }
      finally { await signOut(au).catch(() => {}); await deleteApp(a2).catch(() => {}); }
    },
    /* change my own PIN (the PIN is the login password) */
    async changePw(oldPw, newPw) {
      const u = auth.currentUser; if (!u) throw new Error('Not logged in');
      await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, oldPw));
      await updatePassword(u, newPw);
    },
    /* admin: set another person's PIN, using their current PIN, on a second temporary connection */
    async setPwFor(e, oldPw, newPw) {
      const a2 = initializeApp(cfg, 'pw' + Date.now()), au = getAuth(a2);
      try { const c = await signInWithEmailAndPassword(au, e, oldPw); await updatePassword(c.user, newPw); }
      finally { await signOut(au).catch(() => {}); await deleteApp(a2).catch(() => {}); }
    },
    watch: (col, f, cb, err, lim) => onSnapshot(q(col, f, lim), s => cb(rows(s)), err),
    watchDoc: (col, id, cb, err) => onSnapshot(doc(fs, col, id), d => cb(d.exists() ? { id: d.id, ...d.data() } : null), err),
    get: async (col, id) => { const d = await getDoc(doc(fs, col, id)); return d.exists() ? { id: d.id, ...d.data() } : null; },
    find: async (col, f, lim) => rows(await getDocs(q(col, f, lim))),
    set: (col, id, data, merge = true) => setDoc(doc(fs, col, id), data, { merge }),
    del: (col, id) => deleteDoc(doc(fs, col, id)),
    newId: col => doc(collection(fs, col)).id
  };
}
