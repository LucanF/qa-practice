// The cases of "The Lineup": clues in words, a query in SQL, and the people who fit stay in the light.
// Every case is played in two cities with other people, so a name typed by hand catches nobody in the second one.
const S = String.raw;

const PEOPLE = {
  // id, name, hat, coat, glasses, height
  Cluj: [
    [1, 'Ana', 'red', 'blue', 'no', 164], [2, 'Bogdan', 'blue', 'grey', 'yes', 178], [3, 'Carmen', null, 'green', 'no', 170], [4, 'Dan', 'red', 'blue', 'yes', 183],
    [5, 'Elena', 'blue', 'red', 'yes', 168], [6, 'Horia', 'green', 'grey', 'no', 186], [7, 'Ioana', null, 'blue', 'yes', 172], [8, 'Maria', 'red', 'green', 'no', 166],
    [9, 'Mihai', 'blue', 'grey', 'yes', 191], [10, 'Mircea', null, 'grey', 'yes', 175], [11, 'Oana', 'red', 'red', 'no', 160], [12, 'Tudor', 'blue', 'green', 'no', 180],
  ],
  Iasi: [
    [1, 'Alex', 'blue', 'green', 'yes', 181], [2, 'Bianca', 'red', 'blue', 'no', 188], [3, 'Cezar', 'red', 'grey', 'no', 176], [4, 'Diana', 'green', 'blue', 'yes', 169],
    [5, 'Emil', null, 'blue', 'no', 184], [6, 'Mara', 'blue', 'red', 'yes', 167], [7, 'Luca', 'red', 'blue', 'no', 171], [8, 'Mirela', 'red', 'green', 'no', 174],
    [9, 'Monica', null, 'grey', 'no', 162], [10, 'Paul', null, 'red', 'yes', 179], [11, 'Radu', 'blue', 'grey', 'yes', 182], [12, 'Matei', 'blue', 'green', 'yes', 173],
  ],
};
export const CITIES = Object.keys(PEOPLE);
const TABLES = {
  suspects: ['id', 'name', 'hat', 'coat', 'glasses', 'height'],
  visits: ['suspect_id', 'room', 'at'],
  transfers: ['suspect_id', 'lei'],
};

const value = (v) => (v === null ? 'NULL' : typeof v === 'number' ? v : `'${v}'`);
/** Everything about one case in one city: { suspects: { cols, data }, visits?, transfers? } */
export const filesOf = (level, city) => Object.fromEntries(Object.entries({ suspects: PEOPLE[city], ...level.files?.[city] }).map(([name, data]) => [name, { cols: TABLES[name], data }]));
export const scriptOf = (level, city) => Object.entries(filesOf(level, city)).map(([name, t]) => `CREATE TABLE ${name} (${t.cols.map((c) => `${c} ${/id$|height|lei/.test(c) ? 'INTEGER' : 'TEXT'}`).join(', ')});\n${t.data.map((r) => `INSERT INTO ${name} VALUES (${r.map(value).join(', ')});`).join('\n')}`).join('\n');
export const peopleIn = (city) => PEOPLE[city].map((r) => Object.fromEntries(TABLES.suspects.map((c, i) => [c, r[i]])));

const LOOK = ['SELECT', 'FROM', 'WHERE'];
export const LEVELS = [
  {
    id: 'lineup-1', title: 'The green hat', idea: 'WHERE', learn: 'sql-select', words: LOOK,
    brief: 'The cake is gone. The camera saw one thing: a **green hat**. Ask the database who wears one. Everybody who fits stays in the light.',
    starter: S`SELECT name
FROM suspects;`,
    solution: S`SELECT name
FROM suspects
WHERE hat = 'green';`,
    hints: ['Press Run first. Without a question, everybody fits.', 'Add a line: `WHERE hat = ...`. Text stands between single quotes.'],
  },
  {
    id: 'lineup-2', title: 'Three clues', idea: 'AND', learn: 'sql-and-null', words: ['AND', '>', '<'],
    brief: 'A bike was stolen. The witness remembers a **red hat**, a **blue coat**, and somebody **taller than 175 cm**.',
    starter: S`SELECT name
FROM suspects
WHERE hat = 'red';`,
    solution: S`SELECT name
FROM suspects
WHERE hat = 'red'
  AND coat = 'blue'
  AND height > 175;`,
    hints: ['Every clue makes the list shorter. Join them with `AND`.', 'Numbers have no quotes: `AND height > 175`'],
  },
  {
    id: 'lineup-3', title: 'Nothing on the head', idea: 'NULL and OR', learn: 'sql-and-null', words: ['IS NULL', 'OR', '(', ')'],
    brief: 'The thief wore **no hat**: that field is empty. The coat was **red or green**. The witness is colour-blind.',
    starter: S`SELECT name
FROM suspects
WHERE hat = NULL;`,
    solution: S`SELECT name
FROM suspects
WHERE hat IS NULL
  AND (coat = 'red' OR coat = 'green');`,
    hints: ['Nothing is equal to NULL, not even NULL. Write `hat IS NULL`.', 'Put brackets around the two colours. Without them, everybody in a green coat fits, with or without a hat.'],
  },
  {
    id: 'lineup-4', title: 'The torn note', idea: 'LIKE', learn: 'sql-dates', words: ['LIKE', '%'],
    brief: 'A torn note is signed **M . . . a**. The middle is missing. Next to it: a pair of **glasses**.',
    starter: S`SELECT name
FROM suspects
WHERE name LIKE 'M%';`,
    solution: S`SELECT name
FROM suspects
WHERE name LIKE 'M%a'
  AND glasses = 'yes';`,
    hints: ['`%` stands for any text, also for none. `\'M%\'` starts with M. What about the end?', 'The second clue is one more `AND`: `glasses = \'yes\'`'],
  },
  {
    id: 'lineup-5', title: 'The high window', idea: 'ORDER BY and LIMIT', learn: 'sql-order', words: ['ORDER BY', 'DESC', 'LIMIT'],
    brief: 'The window is two metres up. Only the **tallest person in a grey coat** could reach it.',
    starter: S`SELECT name, height
FROM suspects
WHERE coat = 'grey';`,
    solution: S`SELECT name, height
FROM suspects
WHERE coat = 'grey'
ORDER BY height DESC
LIMIT 1;`,
    hints: ['Do not write a number of centimetres: in the next city people are not as tall. Sort them.', '`DESC` puts the largest first. `LIMIT 1` keeps only the first row.'],
  },
  {
    id: 'lineup-6', title: 'The door log', idea: 'JOIN', learn: 'sql-join', words: ['JOIN', 'ON', 's.', 'v.'],
    brief: 'Somebody was in the **vault after 22:00**. The door writes a log, but it only knows numbers. The names are in the other table.',
    files: {
      Cluj: { visits: [[3, 'vault', '21:10'], [9, 'kitchen', '22:15'], [5, 'vault', '20:40'], [12, 'vault', '22:35'], [1, 'garage', '23:05'], [7, 'vault', '19:55'], [4, 'kitchen', '21:30']] },
      Iasi: { visits: [[2, 'garage', '22:20'], [6, 'vault', '18:30'], [9, 'vault', '23:10'], [11, 'vault', '21:45'], [1, 'kitchen', '23:40'], [12, 'garage', '20:05']] },
    },
    starter: S`SELECT s.name
FROM suspects s
JOIN visits v ON v.suspect_id = s.id;`,
    solution: S`SELECT s.name
FROM suspects s
JOIN visits v ON v.suspect_id = s.id
WHERE v.room = 'vault'
  AND v.at > '22:00';`,
    hints: ['The join is ready: every visit now has a name. Look at the tab `visits`. Which rows do you want?', "The time is text, but it still compares well: `v.at > '22:00'`"],
  },
  {
    id: 'lineup-7', title: 'Once too often', idea: 'GROUP BY and HAVING', learn: 'sql-having', words: ['GROUP BY', 'HAVING', 'COUNT(*)', '>='],
    brief: 'A good thief comes to look around first. Who was in the **vault three times or more**?',
    files: {
      Cluj: { visits: [[2, 'vault', '10:05'], [8, 'vault', '11:00'], [2, 'kitchen', '12:10'], [8, 'vault', '13:40'], [2, 'vault', '15:20'], [6, 'kitchen', '15:30'], [6, 'kitchen', '16:00'], [6, 'kitchen', '17:30'], [8, 'vault', '18:15'], [10, 'vault', '19:00'], [2, 'garage', '19:30']] },
      Iasi: { visits: [[4, 'vault', '09:10'], [4, 'vault', '10:00'], [3, 'garage', '10:20'], [5, 'vault', '11:30'], [3, 'garage', '12:00'], [5, 'kitchen', '12:45'], [5, 'vault', '14:10'], [3, 'garage', '14:30'], [5, 'vault', '16:20'], [5, 'vault', '18:00'], [4, 'kitchen', '18:30']] },
    },
    starter: S`SELECT s.name, COUNT(*)
FROM suspects s
JOIN visits v ON v.suspect_id = s.id
GROUP BY s.name;`,
    solution: S`SELECT s.name, COUNT(*)
FROM suspects s
JOIN visits v ON v.suspect_id = s.id
WHERE v.room = 'vault'
GROUP BY s.name
HAVING COUNT(*) >= 3;`,
    hints: ['Only the vault counts. `WHERE` stands before `GROUP BY`.', '`HAVING` is a `WHERE` for the piles. It stands after `GROUP BY`: `HAVING COUNT(*) >= 3`'],
  },
  {
    id: 'lineup-8', title: 'Through the window', idea: 'LEFT JOIN', learn: 'sql-left-join', words: ['LEFT JOIN'],
    brief: 'Everybody at the party came in by the door, so everybody is in the log. **Only the thief is not.** Find who is missing.',
    files: {
      Cluj: { visits: [[4, 'hall', '19:02'], [1, 'hall', '19:05'], [12, 'hall', '19:06'], [2, 'hall', '19:11'], [3, 'hall', '19:15'], [9, 'hall', '19:16'], [5, 'hall', '19:20'], [6, 'hall', '19:31'], [11, 'hall', '19:33'], [8, 'hall', '19:40'], [10, 'hall', '19:58'], [4, 'hall', '20:10']] },
      Iasi: { visits: [[7, 'hall', '19:01'], [2, 'hall', '19:04'], [3, 'hall', '19:09'], [11, 'hall', '19:10'], [4, 'hall', '19:12'], [5, 'hall', '19:18'], [6, 'hall', '19:22'], [8, 'hall', '19:25'], [9, 'hall', '19:37'], [10, 'hall', '19:41'], [12, 'hall', '19:50'], [2, 'hall', '20:30']] },
    },
    starter: S`SELECT s.name
FROM suspects s
JOIN visits v ON v.suspect_id = s.id;`,
    solution: S`SELECT s.name
FROM suspects s
LEFT JOIN visits v ON v.suspect_id = s.id
WHERE v.suspect_id IS NULL;`,
    hints: ['A `JOIN` throws away people without a visit. That is exactly the person you want to keep: `LEFT JOIN`.', 'Whoever has no visit now has NULL on the right side. Ask for that.'],
  },
  {
    id: 'lineup-9', title: 'Follow the money', idea: 'everything together', learn: 'sql-final', words: ['IN (', 'SUM(', 'AVG('],
    brief: 'The last case. The thief was in the **vault after 22:00**, and then received **more than 1000 lei in total**, in small pieces. Careful: some people visited twice.',
    files: {
      Cluj: {
        visits: [[1, 'vault', '22:10'], [1, 'vault', '22:50'], [10, 'vault', '22:15'], [7, 'kitchen', '22:30'], [5, 'vault', '20:00'], [11, 'vault', '23:20']],
        transfers: [[1, 400], [10, 450], [7, 900], [1, 300], [10, 350], [5, 1500], [7, 600], [10, 400], [11, 200], [3, 80]],
      },
      Iasi: {
        visits: [[8, 'vault', '23:00'], [3, 'vault', '22:05'], [3, 'vault', '22:25'], [3, 'vault', '23:55'], [1, 'garage', '22:40'], [12, 'vault', '19:15']],
        transfers: [[8, 500], [3, 250], [1, 1200], [8, 260], [12, 990], [12, 990], [8, 300], [3, 350]],
      },
    },
    starter: S`SELECT s.name, SUM(t.lei)
FROM suspects s
JOIN transfers t ON t.suspect_id = s.id
GROUP BY s.name;`,
    solution: S`SELECT s.name, SUM(t.lei)
FROM suspects s
JOIN transfers t ON t.suspect_id = s.id
WHERE s.id IN (
  SELECT suspect_id
  FROM visits
  WHERE room = 'vault' AND at > '22:00'
)
GROUP BY s.name
HAVING SUM(t.lei) > 1000;`,
    hints: ['Do not join `visits` as well: with two visits, all the money counts twice, and you arrest the wrong person.', "First ask who was there: `WHERE s.id IN (SELECT suspect_id FROM visits WHERE room = 'vault' AND at > '22:00')`", 'Then keep only the large piles, at the end: `HAVING SUM(t.lei) > 1000`'],
  },
];

export const GAME = { id: 'lineup', name: 'The Lineup', icon: '🕵️', href: '#/lineup', say: 'SQL. Ask the database, and find the thief.' };
