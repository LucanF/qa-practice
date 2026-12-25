// Small helpers for writing missions. The shape is explained in CONTRIBUTING.md.
export const COURSES = {
  prog: ['Programming fundamentals', 'Fundamentele programării'],
  logic: ['Mathematical logic', 'Logică computațională'],
  data: ['Data structures and algorithms', 'Structuri de date și algoritmi'],
  oop: ['Object-oriented programming', 'Programare orientată obiect'],
  arch: ['Computer architecture', 'Arhitectura sistemelor de calcul'],
};
/** The card "At university": the term, its Romanian name, the course, one short text, one exam question. */
export const uni = (term, ro, course, say, q, a) => ({ term, ro, course: COURSES[course], say, q, a });
/** A guess: code, options, the index of the right one, why. The options are the exact output, so they can be tested. */
export const look = (code, options, a, why, more = {}) => ({ code: full(code), options, a, why, ...more });
/** Short snippets may leave out "void main()". */
export function full(code) {
  const t = code.replace(/^\n+|\s+$/g, '');
  return /\bmain\s*\(/.test(t) ? t : `void main() {\n${t.split('\n').map((l) => (l ? `    ${l}` : l)).join('\n')}\n}`;
}
const tidy = (step) => step && { ...step, ...(step.code !== undefined && { code: full(step.code) }), ...(step.starter !== undefined && { starter: full(step.starter) }), solution: full(step.solution) };
export const mission = (id, title, min, concept, m) => ({ id: `code-${id}`, title, min, concept, kind: 'guided', ...m, change: tidy(m.change), write: tidy(m.write) });
export const project = (id, title, min, m) => ({ id: `code-${id}`, title, min, kind: 'project', ...m, steps: m.steps.map((s) => ({ ...s, ...(s.prepare && { prepare: full(s.prepare) }), solution: full(s.solution) })), starter: full(m.starter) });
