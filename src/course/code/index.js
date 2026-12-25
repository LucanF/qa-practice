import m1 from './m1.js';
import m2 from './m2.js';
import m3 from './m3.js';
import m4 from './m4.js';
import m5 from './m5.js';
import m6 from './m6.js';
import m7 from './m7.js';
import m8 from './m8.js';

/** "Programming from zero". Each module ends with a checkpoint, and four of them with a project. */
export default {
  id: 'code',
  name: 'Programming from zero',
  icon: '🌱',
  href: '#/code',
  lang: 'java',
  tagline: 'Never written code? Start here. You guess, see it run step by step, change it, and then write your own.',
  chapters: [
    { name: 'Your first program', about: 'Print, variables, types, input, errors', missions: m1 },
    { name: 'Decisions', about: 'if, else, and, or, switch', missions: m2 },
    { name: 'Loops', about: 'while, for, totals, searching', missions: m3 },
    { name: 'Methods', about: 'Give code a name, pass values, write tests', missions: m4 },
    { name: 'Collections', about: 'Lists, maps, records', missions: m5 },
    { name: 'Objects', about: 'Classes, private, exceptions, interfaces', missions: m6 },
    { name: 'Inside the computer', about: 'References, the stack, bits, decimals', missions: m7 },
    { name: 'Algorithms', about: 'Steps, searching, sorting, interview questions', missions: m8 },
  ],
};
