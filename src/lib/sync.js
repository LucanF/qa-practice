// Optional Google sign-in + Firestore sync. Enabled only when VITE_FIREBASE_* variables are set.
import { useEffect, useRef, useState } from 'react';
import { progress, mergeProgress } from './progress.js';
import { consentGiven, dropConsent, giveConsent, readConsent } from './consent.js';
import { moduleSummary } from '../course/code/learn.js';

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const syncAvailable = Boolean(config.apiKey && config.projectId);

let services = null;
async function getServices() {
  if (!services) {
    services = (async () => {
      const [{ initializeApp }, auth, store] = await Promise.all([
        import('firebase/app'),
        import('firebase/auth'),
        import('firebase/firestore'),
      ]);
      const app = initializeApp(config);
      const authInstance = auth.getAuth(app);
      const db = store.getFirestore(app);
      if (import.meta.env.VITE_FIREBASE_EMULATOR) { // tests only, see README
        auth.connectAuthEmulator(authInstance, 'http://localhost:9099', { disableWarnings: true });
        store.connectFirestoreEmulator(db, 'localhost', 8080);
      }
      return { auth, store, authInstance, db };
    })();
  }
  return services;
}

/** What is stored for one person: the progress, counts per module, and what they agreed to. Never code, never a name. */
const record = (data) => ({ data: JSON.stringify({ ...data, modules: moduleSummary(data), consent: readConsent() }), updatedAt: data.updatedAt || Date.now() });

let pushTimer = null;
function schedulePush(uid) {
  progress.setChangeHandler((data) => {
    clearTimeout(pushTimer);
    pushTimer = setTimeout(async () => {
      const { store, db } = await getServices();
      await store.setDoc(store.doc(db, 'progress', uid), record(data));
    }, 1500);
  });
}

async function pullAndMerge(uid) {
  const { store, db } = await getServices();
  const ref = store.doc(db, 'progress', uid);
  const snap = await store.getDoc(ref);
  const remote = snap.exists() ? JSON.parse(snap.data().data) : null;
  const merged = remote ? mergeProgress(progress.get(), remote) : progress.get();
  progress.replace(merged);
  await store.setDoc(ref, record(merged));
}

/** A fresh proof of who is signed in, for our own API. */
export async function idToken() {
  const { authInstance } = await getServices();
  return authInstance.currentUser?.getIdToken();
}

export function useAccount() {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState(syncAvailable ? 'loading' : 'off');
  // null | 'new' (wants to sign in) | 'returning' (is signed in, but has not seen this text yet)
  const [asking, setAsking] = useState(null);
  const user$ = useRef(null);

  const sync = async (u) => {
    setStatus('syncing');
    try {
      await pullAndMerge(u.uid);
      schedulePush(u.uid);
      setStatus('synced');
    } catch (e) {
      console.error(e);
      setStatus('error');
    }
  };

  useEffect(() => {
    if (!syncAvailable) return undefined;
    let unsubscribe = () => {};
    getServices().then(({ auth, authInstance }) => {
      unsubscribe = auth.onAuthStateChanged(authInstance, async (u) => {
        setUser(u);
        user$.current = u;
        if (u) {
          // Nothing leaves this browser before the person has agreed.
          if (consentGiven()) await sync(u);
          else { setStatus('waiting'); setAsking('returning'); }
        } else {
          progress.setChangeHandler(null);
          setStatus('signed-out');
        }
      });
    });
    return () => unsubscribe();
  }, []);

  const signOut = async () => {
    const { auth, authInstance } = await getServices();
    clearTimeout(pushTimer);
    progress.setChangeHandler(null);
    await auth.signOut(authInstance);
  };
  const askSignIn = () => setAsking('new');
  const agree = async () => {
    giveConsent();
    setAsking(null);
    if (user$.current) { await sync(user$.current); return; }
    const { auth, authInstance } = await getServices();
    try { await auth.signInWithPopup(authInstance, new auth.GoogleAuthProvider()); } catch (e) { dropConsent(); if (!/popup-closed|cancelled/.test(e.code || '')) console.error(e); }
  };
  const decline = async () => {
    setAsking(null);
    if (user$.current) await signOut();
  };
  /** Empties the record, deletes the account (name, e-mail, photo) and signs out. The progress in this browser stays. */
  const forget = async () => {
    const { auth, authInstance, store, db } = await getServices();
    const u = authInstance.currentUser;
    clearTimeout(pushTimer);
    progress.setChangeHandler(null);
    await store.setDoc(store.doc(db, 'progress', u.uid), { data: '{}', updatedAt: Date.now() });
    try { await auth.deleteUser(u); } catch (e) {
      // Google wants to see the person again when the sign-in is old.
      if (e.code !== 'auth/requires-recent-login') throw e;
      await auth.reauthenticateWithPopup(u, new auth.GoogleAuthProvider());
      await auth.deleteUser(u);
    }
    dropConsent();
  };
  return { user, status, asking, askSignIn, agree, decline, signOut, forget };
}
