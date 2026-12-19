// Every lab, game or challenge whose completion is stored in progress.labs.
// The Stats page builds its "Labs & games" section from this list, so a new lab
// shows up in Stats as soon as it is added here. Each item needs a unique id and a group.
import { LAB_TASKS } from '../terminal/tasks.js';

export const OWASP_GAMES = [
  { id: 'owasp-game-idor', title: 'Peek at the order', tag: 'A01' },
  { id: 'owasp-game-sqli', title: 'Log in without a password', tag: 'A05' },
  { id: 'owasp-game-xss', title: 'Hijack the reviews', tag: 'A05' },
  { id: 'owasp-game-sorter', title: 'Triage the bug reports', tag: 'All' },
];

export const ACTIVITIES = [
  { name: 'Terminal Lab', icon: '💻', href: '#/terminal', items: LAB_TASKS },
  { name: 'OWASP games', icon: '🛡️', href: '#/owasp', items: OWASP_GAMES.map((g) => ({ ...g, group: 'Badges' })) },
];
