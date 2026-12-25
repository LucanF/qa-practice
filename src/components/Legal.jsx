// Terms of use, and privacy with cookies. Plain words, one screen each.
import { CONSENT_VERSION } from '../lib/consent.js';

const ISSUES = 'https://github.com/LucanF/qa-practice/issues';
const Contact = () => <>Write to us with an <a href={ISSUES}>issue on GitHub</a>. Issues are public, so please leave out personal details: we will find a private way to go on.</>;

export function Terms() {
  return (
    <article className="legal">
      <h2>Terms of use</h2>
      <p className="note">Version {CONSENT_VERSION}</p>
      <h3>What this is</h3>
      <p>QA Practice is a free, open-source site for learning to test and to program. It is a hobby project, not a school. It gives no diploma, and it is not affiliated with ISTQB® or any company.</p>
      <h3>What you can do</h3>
      <p>Learn, play, break the practice apps, and use the code under the MIT licence. The hacking missions are for the practice sites inside this course only. Do not try them on other people’s systems.</p>
      <h3>What we ask</h3>
      <ul>
        <li>Do not attack this site, its servers or other learners.</li>
        <li>Do not use the AI tutor for anything but this course, and do not send it personal or secret data.</li>
        <li>Use an account only if you are 16 or older.</li>
      </ul>
      <h3>What we cannot promise</h3>
      <p>We work carefully, but there may be mistakes in the lessons. The AI tutor can be wrong. The site may change, pause or lose data, so download your progress in your profile if it matters to you. As far as the law allows, we are not liable for damage that comes from using a free site. Your rights as a consumer stay as they are.</p>
      <h3>Ending it</h3>
      <p>You can stop at any time and delete your account in your profile. We may block accounts that harm the site or other people.</p>
      <h3>Changes and contact</h3>
      <p>If these terms change in a way that matters, you will be asked again. <Contact /></p>
    </article>
  );
}

export function Privacy() {
  return (
    <article className="legal">
      <h2>Privacy and cookies</h2>
      <p className="note">Version {CONSENT_VERSION}</p>
      <h3>Without a sign-in</h3>
      <p>Your progress, your code and your settings stay in this browser (local storage). We cannot see them. There are no ads and no analytics. As with every website, the host (Vercel) sees technical data such as the IP address, to deliver the pages and to keep them safe.</p>
      <h3>With a Google sign-in</h3>
      <div className="table-wrap"><table>
        <thead><tr><th>What</th><th>Why</th></tr></thead>
        <tbody>
          <tr><td>User number, name, e-mail address and photo link from Google</td><td>To sign you in and show your profile</td></tr>
          <tr><td>Progress: missions, answers, days, and which ideas need another look</td><td>To bring it to your other devices, and to plan your daily check</td></tr>
          <tr><td>Counts per module: missions done, runs, hints, opened solutions</td><td>To find the lessons that are too hard, and improve them</td></tr>
          <tr><td>When you agreed, and to which version</td><td>To prove your consent</td></tr>
        </tbody>
      </table></div>
      <p>The basis is your consent. The data is stored with Google Firebase. Only you and the maintainer of this project can read it. Nobody buys it, and nobody gets it for advertising. Your code is not part of it.</p>
      <h3>The AI tutor</h3>
      <p>Only when you ask it something: your question, the code on the screen, the last result and the mission go through Vercel to an AI provider (Anthropic), which writes the answer. We do not store the conversation. Please do not type personal data there.</p>
      <h3>Cookies and storage</h3>
      <ul>
        <li><b>Needed:</b> local storage for progress and settings, and browser storage that keeps you signed in (Firebase).</li>
        <li><b>From Google:</b> the sign-in window is a Google page and uses Google’s own cookies.</li>
        <li><b>Ads and tracking:</b> none.</li>
      </ul>
      <h3>How long, and your rights</h3>
      <p>We keep the data until you delete it. In your <a href="#/profile">profile</a> you can download it, or delete it together with your account: that also takes back your consent. You can also ask us to show or correct it, and you can complain to your data protection authority (in Romania: ANSPDCP).</p>
      <h3>Contact</h3>
      <p><Contact /></p>
    </article>
  );
}
