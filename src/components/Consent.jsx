// Shown before the Google sign-in, and to people who signed in before this text existed. Saying no costs nothing.
import { useEffect, useRef, useState } from 'react';

export default function Consent({ kind, onAgree, onDecline }) {
  const ref = useRef(null);
  const [yes, setYes] = useState(false);
  useEffect(() => { ref.current.showModal(); }, []);
  return (
    <dialog ref={ref} className="consent" aria-labelledby="consent-title" onCancel={(e) => { e.preventDefault(); onDecline(); }}>
      <h2 id="consent-title">{kind === 'returning' ? 'Something new about your data' : 'Save your progress?'}</h2>
      <p>With a Google sign-in your progress follows you to other devices. This is what we store:</p>
      <ul>
        <li><b>Your progress:</b> missions done, answers, and which ideas need another look.</li>
        <li><b>Counts per module:</b> runs, hints and opened solutions. They show us which lessons are too hard.</li>
        <li><b>From Google:</b> your name, e-mail address and photo, for the sign-in only.</li>
      </ul>
      <p><b>Cookies and storage:</b> only what the sign-in needs. No ads, no tracking, no selling of data. Your code stays in this browser, unless you ask the AI tutor: then the question and the code on the screen go to the AI provider.</p>
      <p className="note">You can delete it all in your profile, at any time. Without a sign-in everything works too, and is saved in this browser only.</p>
      <label className="check"><input type="checkbox" checked={yes} onChange={(e) => setYes(e.target.checked)} /> <span>I am 16 or older, and I agree to the <a href="#/terms" target="_blank" rel="noreferrer">Terms of use</a> and the <a href="#/privacy" target="_blank" rel="noreferrer">Privacy and cookies</a> page.</span></label>
      <div className="actions">
        <button className="btn" disabled={!yes} onClick={onAgree}>{kind === 'returning' ? 'Agree and keep syncing' : 'Agree and continue with Google'}</button>
        <button className="btn ghost" onClick={onDecline}>{kind === 'returning' ? 'No, sign me out' : 'Not now'}</button>
      </div>
    </dialog>
  );
}
