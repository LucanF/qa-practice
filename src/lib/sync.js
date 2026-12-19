// Optional Google sign-in + Firestore sync. Enabled only when VITE_FIREBASE_* variables are set.
import { useEffect, useState } from 'react';
import { progress, mergeProgress } from './progress.js';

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
      return { auth, store, authInstance: auth.getAuth(app), db: store.getFirestore(app) };
    })();
  }
  return services;
}

let pushTimer = null;
function schedulePush(uid) {
  progress.setChangeHandler((data) => {
    clearTimeout(pushTimer);
    pushTimer = setTimeout(async () => {
      const { store, db } = await getServices();
      await store.setDoc(store.doc(db, 'progress', uid), { data: JSON.stringify(data), updatedAt: data.updatedAt });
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
  await store.setDoc(ref, { data: JSON.stringify(merged), updatedAt: merged.updatedAt || Date.now() });
}

export function useAccount() {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState(syncAvailable ? 'loading' : 'off');

  useEffect(() => {
    if (!syncAvailable) return undefined;
    let unsubscribe = () => {};
    getServices().then(({ auth, authInstance }) => {
      unsubscribe = auth.onAuthStateChanged(authInstance, async (u) => {
        setUser(u);
        if (u) {
          setStatus('syncing');
          try {
            await pullAndMerge(u.uid);
            schedulePush(u.uid);
            setStatus('synced');
          } catch (e) {
            console.error(e);
            setStatus('error');
          }
        } else {
          progress.setChangeHandler(null);
          setStatus('signed-out');
        }
      });
    });
    return () => unsubscribe();
  }, []);

  const signIn = async () => {
    const { auth, authInstance } = await getServices();
    await auth.signInWithPopup(authInstance, new auth.GoogleAuthProvider());
  };
  const signOut = async () => {
    const { auth, authInstance } = await getServices();
    await auth.signOut(authInstance);
  };
  return { user, status, signIn, signOut };
}
