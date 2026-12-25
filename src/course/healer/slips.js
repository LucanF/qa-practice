// Turns a failed run into the idea behind it: a missing semicolon, a loop that goes one too far, == on text …
import { codeOnly } from '../java/harness.js';

const known = (code, name) => new RegExp(`\\b(?:int|double|long|boolean|char|var|String|\\w+(?:<[^>]*>)?(?:\\[\\])?)\\s+${name}\\b\\s*[=;:,)]`).test(code);

const ERRORS = [
  [/unclosed string literal/, 'print'],
  [/';' expected/, 'print'],
  [/symbol:\s+variable (\w+)/, (m, code) => {
    if (known(code, m[1])) return 'scope';
    const twin = code.match(new RegExp(`\\b${m[1]}\\b`, 'gi'))?.some((x) => x !== m[1]);
    return twin ? 'error' : 'variable';
  }],
  [/symbol:\s+method (\w+)/, 'method'],
  [/symbol:\s+class/, 'class'],
  [/String cannot be converted to int/, 'input'],
  [/lossy conversion/, 'type'],
  [/missing return statement|void cannot be dereferenced|'void' type not allowed|void cannot be converted/, 'return'],
  [/unexpected return value/, 'return'],
  [/cannot be applied to given types|actual and formal argument/, 'parameter'],
  [/already defined|might not have been initialized/, 'variable'],
  [/has private access/, 'private'],
  [/does not override abstract|weaker access/, 'interface'],
  [/unreported exception/, 'catch'],
  [/bad operand types|incomparable types/, 'compare'],
  [/incompatible types/, 'type'],
];
const CRASHES = [
  [/NumberFormatException/, 'input'],
  [/IndexOutOfBounds|StringIndex|ArrayIndex/, 'off-by-one'],
  [/NullPointerException/, 'reference'],
  [/StackOverflow/, 'recursion'],
  [/UnsupportedOperation|ConcurrentModification/, 'change-list'],
  [/ran for too long/, 'while'],
];

/** met: the concepts up to this mission. A slip about something that comes later says nothing about the learner. */
export function slipOf(result, code, mission, met) {
  const allow = (id) => (id && (!met || met.includes(id)) ? id : mission.concept || null);
  const clean = codeOnly(code);
  const find = (rules, text) => { for (const [re, id] of rules) { const m = text.match(re); if (m) return allow(typeof id === 'function' ? id(m, clean) : id); } return null; };
  if (result.error) return find(ERRORS, result.error) || (result.mismatch ? allow('parameter') : null);
  if (result.crash) return find(CRASHES, result.crash) || mission.concept || null;
  if (result.checks?.some((c) => c.rule)) return null;
  if (/==\s*""|""\s*==/.test(clean)) return allow('text-equal');
  if (/for\s*\((?:[^()]|\([^()]*\))*\)\s*;/.test(clean)) return allow('for');
  if (/<=\s*\w+\s*\.\s*(length|size)\b/.test(clean)) return allow('off-by-one');
  return mission.concept || null;
}
