const words = (t) => t.trim().split(/\s+/).filter(Boolean).length;

export const FIELDS = [
  ['title', 'Title', 'What is wrong, and where?', 1], ['steps', 'Steps', 'One action per line, with your test data', 5], ['expected', 'Expected', 'What should happen', 2], ['actual', 'Actual', 'What happens instead', 2],
  ['environment', 'Environment', 'Environment, browser or device', 1], ['build', 'Build', 'Version or build number', 1], ['frequency', 'How often', 'For example 3 of 10', 1],
];

/** Each check: { name, ok, msg }. The checks look for facts, not for perfect English. */
export function checkReport(m, v) {
  const checks = [];
  for (const [key, label] of FIELDS) {
    const text = v[key] || '';
    if (!text.trim()) { checks.push({ name: label, ok: false, msg: 'Still empty.' }); continue; }
    const bad = (m.rules[key] || []).filter((r) => !r.re.test(text)).map((r) => r.tip);
    if (key === 'title' && words(text) > 16) bad.push('Shorten the title to 16 words or fewer.');
    if (key === 'steps' && text.split('\n').filter((l) => l.trim()).length < 2) bad.push('Write one step per line.');
    checks.push({ name: label, ok: !bad.length, msg: bad.join(' ') });
  }
  checks.push({ name: 'Severity', ok: m.severity.includes(v.severity), msg: v.severity ? 'Think about the impact: money, data, how many users?' : 'Choose one.' });
  checks.push({ name: 'Priority', ok: m.priority.includes(v.priority), msg: v.priority ? 'How long could this wait?' : 'Suggest one.' });
  const files = v.files || [];
  const missing = m.good.some((i) => !files.includes(i));
  const extra = files.some((i) => !m.good.includes(i));
  checks.push({ name: 'Evidence', ok: !missing && !extra, msg: missing ? 'Attach everything that proves the bug.' : 'One attachment does not help, or must not be shared.' });
  return checks.map((c) => (c.ok ? { ...c, msg: '' } : c));
}

export function checkMessage(m, text) {
  const n = words(text);
  if (!n) return [{ name: 'Message', ok: false, msg: 'Write your message first.' }];
  return [...m.rules.map((r) => ({ name: `It ${r.ok}`, ok: r.re.test(text), msg: r.re.test(text) ? '' : r.tip })), { name: `Short: ${n} of max. ${m.max} words`, ok: n <= m.max, msg: n <= m.max ? '' : 'Cut it. What can the reader do without?' }];
}
