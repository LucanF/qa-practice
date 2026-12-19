import { useAccount, syncAvailable } from '../lib/sync.js';

const LABEL = { syncing: 'Syncing…', synced: 'Synced', error: 'Sync failed' };

export default function Account() {
  const { user, status, signIn, signOut } = useAccount();
  if (!syncAvailable || status === 'loading') return null;
  if (!user) {
    return (
      <div className="account">
        <button onClick={() => signIn().catch((e) => console.error(e))} title="Optional: sync your progress across devices">
          Sign in with Google
        </button>
      </div>
    );
  }
  return (
    <div className="account">
      {user.photoURL && <img src={user.photoURL} alt="" referrerPolicy="no-referrer" />}
      <span>{LABEL[status] || ''}</span>
      <button onClick={signOut}>Sign out</button>
    </div>
  );
}
