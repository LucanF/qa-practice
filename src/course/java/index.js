import c1 from './ch1.js';
import c2 from './ch2.js';
import c3 from './ch3.js';
import c4 from './ch4.js';
import c5 from './ch5.js';
import c6 from './ch6.js';
import c7 from './ch7.js';
import c8 from './ch8.js';
import c9 from './ch9.js';
import c10 from './ch10.js';

export default {
  id: 'java', name: 'Java', icon: '☕', href: '#/java', lang: 'java',
  tagline: 'From the first line to a JUnit, REST Assured and Selenium suite. Real Java, compiled in your browser.',
  chapters: [
    { name: 'First steps', about: 'Variables, text, decisions, loops', missions: c1 },
    { name: 'Numbers and money', about: 'int, long, BigDecimal, rounding', missions: c2 },
    { name: 'Collections', about: 'List, Map, Set, text files', missions: c3 },
    { name: 'Objects', about: 'Classes, interfaces, enums, records', missions: c4 },
    { name: 'When things break', about: 'Exceptions, null, stack traces', missions: c5 },
    { name: 'Modern Java', about: 'Lambdas, streams, dates', missions: c6 },
    { name: 'JUnit 5', about: 'Your tests hunt planted bugs', missions: c7 },
    { name: 'API tests', about: 'REST Assured', missions: c8 },
    { name: 'UI tests', about: 'Selenium, waits, Page Objects', missions: c9 },
    { name: 'On the job', about: 'Logs, reviews, flaky tests, the final', missions: c10 },
  ],
};
