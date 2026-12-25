// What a person agreed to before signing in. A new version of the text asks again.
const KEY = 'qa-practice-consent';
export const CONSENT_VERSION = '2026-12-25';

export function consentGiven() {
  try { return JSON.parse(localStorage.getItem(KEY))?.v === CONSENT_VERSION; } catch { return false; }
}
export function giveConsent() {
  const c = { v: CONSENT_VERSION, at: Date.now() };
  try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* private mode */ }
  return c;
}
export function readConsent() {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
}
export function dropConsent() {
  try { localStorage.removeItem(KEY); } catch { /* private mode */ }
}
