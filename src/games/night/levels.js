// The levels of "Silk's Night Shift".
// Map: # wall, . floor, o bug, E door, L locked door, a b c lasers, and ^ > v < is Silk with the way she looks.
// All nights of a level are played by the same program. par is the size of a short solution (see sizeOf in play.js).
const J = String.raw;

export const COMMANDS = {
  'move()': 'One tile forward.',
  'turnLeft()': 'Turn left on the spot.',
  'turnRight()': 'Turn right on the spot.',
  'grab()': 'Catch the bug on this tile. With no bug here, the alarm goes off.',
  'pause()': 'Do nothing for a moment.',
  'open(code)': 'Open the locked door in front of Silk with a number.',
  'wallAhead()': 'True when a wall or a locked door is right in front.',
  'onBug()': 'True when a bug sits on this tile.',
  'atExit()': 'True when Silk stands in the door.',
  'laserAhead()': 'True when the next tile would burn you now.',
};

export const LEVELS = [
  {
    id: 'night-1', title: 'First steps', idea: 'commands', learn: 'print', par: 8,
    brief: 'You do not steer Silk with keys. You write Java, and she does what it says. Catch the bug, then go out of the green door.',
    adds: ['move()', 'turnLeft()', 'turnRight()', 'grab()'],
    nights: [['#######', '#>.o..#', '#####.#', '#####E#']],
    starter: J`void main() {
    move();
    move();
}`,
    solution: J`void main() {
    move();
    move();
    grab();
    move();
    move();
    turnRight();
    move();
    move();
}`,
    hints: ['Press Run first. Silk stops on the bug. What should she do there?', 'After `grab()` she needs two more steps. Then `turnRight()`, because the door is below her.'],
  },
  {
    id: 'night-2', title: 'The long shelf', idea: 'for', learn: 'for', par: 4,
    brief: 'Eight bugs in a row. You could write 17 lines. Or you write a loop, and Java does the boring part.',
    adds: [],
    nights: [['###########', '#>ooooooooE', '###########']],
    starter: J`void main() {
    for (int i = 0; i < 3; i++) {
        move();
        grab();
    }
}`,
    solution: J`void main() {
    for (int i = 0; i < 8; i++) {
        move();
        grab();
    }
    move();
}`,
    hints: ['The `3` says how often the loop goes round. How many bugs are there?', 'The door is one tile after the last bug, and there is no bug in it. That last step belongs after the loop.'],
  },
  {
    id: 'night-3', title: 'Lights out', idea: 'while', learn: 'while', par: 6,
    brief: 'Three nights, one program. The corridors are never the same length, so counting does not help. Ask instead: is there a wall ahead?',
    adds: ['wallAhead()'],
    nights: [
      ['#########', '####E####', '####.####', '####.####', '#>..o####', '#########'],
      ['#########', '#######E#', '#######.#', '#######.#', '#>.....o#', '#########'],
      ['#########', '##E######', '##.######', '##.######', '#>o######', '#########'],
    ],
    starter: J`void main() {
    while (!wallAhead()) {
        move();
    }
}`,
    solution: J`void main() {
    while (!wallAhead()) {
        move();
    }
    grab();
    turnLeft();
    while (!wallAhead()) {
        move();
    }
}`,
    hints: ['`!` means "not". The loop walks as long as there is no wall. Where does Silk stand when it ends?', 'Catch the bug, turn left, and use the same loop once more.'],
  },
  {
    id: 'night-4', title: 'No false alarms', idea: 'if', learn: 'if', par: 4,
    brief: 'The bugs hide in other places every night. `grab()` on an empty tile sets off the alarm. So look first, then grab.',
    adds: ['onBug()', 'atExit()'],
    nights: [
      ['###########', '#>.o..oo..E', '###########'],
      ['###########', '#>oo...o.oE', '###########'],
      ['###########', '#>...o....E', '###########'],
    ],
    starter: J`void main() {
    while (!atExit()) {
        move();
        grab();
    }
}`,
    solution: J`void main() {
    while (!atExit()) {
        move();
        if (onBug()) {
            grab();
        }
    }
}`,
    hints: ['Run it and watch the first empty tile. `grab()` should only happen sometimes.', 'Put it inside `if (onBug()) { ... }`.'],
  },
  {
    id: 'night-5', title: 'Red light', idea: 'a loop in a loop', learn: 'nested', par: 6,
    brief: 'Lasers go on and off. Wait in front of one as long as it is dangerous, then step. Testers know this: wait for the right moment, never for a fixed time.',
    adds: ['laserAhead()', 'pause()'],
    nights: [
      ['###########', '#>.a.o.b..E', '###########'],
      ['###########', '#>b.oc..a.E', '###########'],
      ['###########', '#>.oc..b.oE', '###########'],
    ],
    starter: J`void main() {
    while (!atExit()) {
        move();
        if (onBug()) {
            grab();
        }
    }
}`,
    solution: J`void main() {
    while (!atExit()) {
        while (laserAhead()) {
            pause();
        }
        move();
        if (onBug()) {
            grab();
        }
    }
}`,
    hints: ['Silk must wait **before** `move()`.', 'One `pause()` is not always enough. Use `while`, not `if`: `while (laserAhead()) { pause(); }`'],
  },
  {
    id: 'night-6', title: 'The vault', idea: 'a variable that counts', learn: 'total', par: 8,
    brief: 'The door is locked. Its code is the number of bugs in the corridor, and that changes every night. Count while you catch, then `open(count)`.',
    adds: ['open(code)'],
    nights: [
      ['##########', '#>o.oo..oL', '##########'],
      ['##########', '#>..o....L', '##########'],
      ['##########', '#>oooo.ooL', '##########'],
    ],
    starter: J`void main() {
    int count = 0;
    while (!wallAhead()) {
        move();
        if (onBug()) {
            grab();
        }
    }
    open(count);
    move();
}`,
    solution: J`void main() {
    int count = 0;
    while (!wallAhead()) {
        move();
        if (onBug()) {
            grab();
            count++;
        }
    }
    open(count);
    move();
}`,
    hints: ['Watch `count` under the picture while Silk walks. It never changes.', '`count++` adds one. It belongs next to `grab()`, inside the same braces.'],
  },
  {
    id: 'night-7', title: 'Teach her a trick', idea: 'your own method', learn: 'method', par: 18,
    brief: 'Three bugs sit in side rooms. Going in, catching and coming back is always the same. Write it once, give it a name, and call it like any other command.',
    adds: [],
    nights: [['#########', '##o#o##o#', '#>......E', '#########']],
    starter: J`void main() {
    move();
    fetch();
}

// Go into the room on the left, catch the bug,
// come back, and look the same way as before.
void fetch() {
    turnLeft();
    move();
    grab();
}`,
    solution: J`void main() {
    move();
    fetch();
    move();
    move();
    fetch();
    move();
    move();
    move();
    fetch();
    move();
}

void fetch() {
    turnLeft();
    move();
    grab();
    turnRight();
    turnRight();
    move();
    turnLeft();
}`,
    hints: ['Finish `fetch()` first. After `grab()`: turn round, which is two turns, take one step, and turn left.', 'Then `main` is easy: two steps and `fetch()`, three steps and `fetch()`, one step to the door.'],
  },
  {
    id: 'night-8', title: 'The maze', idea: 'an algorithm', learn: 'while', par: 7,
    brief: 'Three mazes, one program. The old trick: keep one hand on the right wall and never let go. It leads out of every maze like these.',
    adds: [],
    nights: [
      ['#########', '#o..#..>#', '###.#.###', '#...#..o#', '#.#####.#', '#.......E', '#########'],
      ['#########', '#v#o....#', '#.#.###.#', '#...#...#', '#.###.###', '#o#.....E', '#########'],
      ['#########', '#o....#>#', '#.###.#.#', '#.#.....#', '#.#####.#', '#...o.#.E', '#########'],
    ],
    starter: J`void main() {
    while (!atExit()) {
        // Is the way on the right free? Go there.
        // If not, turn left until the way is free.
        move();
    }
}`,
    solution: J`void main() {
    while (!atExit()) {
        turnRight();
        while (wallAhead()) {
            turnLeft();
        }
        move();
        if (onBug()) {
            grab();
        }
    }
}`,
    hints: ['Before every step, turn right. That is the hand on the wall.', 'If there is a wall now, turn left, and look again: `while (wallAhead()) { turnLeft(); }`', 'After `move()`, the two lines from "No false alarms" catch the bugs on the way.'],
  },
];

export const GAME = { id: 'night', name: "Silk's Night Shift", icon: '🕷️', href: '#/night' };
export const starsOf = (p, id) => (p.labs?.[id] ? p.stats?.[id]?.stars || 1 : 0);
