// All games of the app. A new game needs a line here, a page in App.jsx, and nothing else: menu, home page, map and stats read this list.
import { GAME as night, LEVELS as nightLevels } from './night/levels.js';
import { GAME as lineup, LEVELS as lineupLevels } from './lineup/levels.js';
import { GAME as defense, LEVELS as defenseLevels } from './defense/levels.js';

export const GAMES = [{ ...night, levels: nightLevels }, { ...lineup, levels: lineupLevels }, { ...defense, levels: defenseLevels }];
