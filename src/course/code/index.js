import m1 from './m1.js';
import m2 from './m2.js';
import m3 from './m3.js';
import m4 from './m4.js';
import m5 from './m5.js';
import m6 from './m6.js';
import m7 from './m7.js';
import m8 from './m8.js';
import p1 from './play/m1.js';
import p2 from './play/m2.js';
import p3 from './play/m3.js';
import p4 from './play/m4.js';
import p5 from './play/m5.js';
import p6 from './play/m6.js';
import p7 from './play/m7.js';
import p8 from './play/m8.js';

/** Adds the "Play" screens, about two minutes, in front of the lessons that have them. */
const withPlay = (missions, play) => missions.map((m) => (play[m.id] ? { ...m, play: play[m.id], min: m.min + 2 } : m));

/** "Programming from zero". Each module ends with a checkpoint, and four of them with a project. */
export default {
  id: 'code',
  name: 'Programming from zero',
  icon: '🌱',
  href: '#/code',
  lang: 'java',
  tagline: 'Never written code? Start here. You guess, see it run step by step, change it, and then write your own.',
  chapters: [
    { name: 'Your first program', about: 'Print, variables, types, input, errors', missions: withPlay(m1, p1) },
    { name: 'Decisions', about: 'if, else, and, or, switch', missions: withPlay(m2, p2) },
    { name: 'Loops', about: 'while, for, totals, searching', missions: withPlay(m3, p3) },
    { name: 'Methods', about: 'Give code a name, pass values, write tests', missions: withPlay(m4, p4) },
    { name: 'Collections', about: 'Lists, maps, records', missions: withPlay(m5, p5) },
    { name: 'Objects', about: 'Classes, private, exceptions, interfaces', missions: withPlay(m6, p6) },
    { name: 'Inside the computer', about: 'References, the stack, bits, decimals', missions: withPlay(m7, p7) },
    { name: 'Algorithms', about: 'Steps, searching, sorting, interview questions', missions: withPlay(m8, p8) },
  ],
};
