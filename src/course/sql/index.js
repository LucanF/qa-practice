import play from './play.js';

const T = String.raw;
export const SCHEMA = [
  ['merchants', 'id, name, city'],
  ['cards', 'id, owner, status, balance'],
  ['payments', 'id, card_id, merchant_id, amount, status, paid_on'],
  ['refunds', 'id, payment_id, amount'],
];
const BASE = `
CREATE TABLE merchants (id INTEGER PRIMARY KEY, name TEXT, city TEXT);
CREATE TABLE cards (id INTEGER PRIMARY KEY, owner TEXT, status TEXT, balance INTEGER);
CREATE TABLE payments (id INTEGER PRIMARY KEY, card_id INTEGER, merchant_id INTEGER, amount INTEGER, status TEXT, paid_on TEXT);
CREATE TABLE refunds (id INTEGER PRIMARY KEY, payment_id INTEGER, amount INTEGER);
INSERT INTO merchants VALUES (1,'Bistro Verde','Cluj'),(2,'Taco Loco','Cluj'),(3,'Zama','Iasi'),(4,'Supa Bar','Iasi'),(5,'Night Bar',NULL);
INSERT INTO cards VALUES (1,'Ana','ACTIVE',240),(2,'Bogdan','BLOCKED',15),(3,'Carmen','ACTIVE',0),(4,'Dan','ACTIVE',500),(5,'Elena','CLOSED',30),(6,'Florin','ACTIVE',75);
INSERT INTO payments VALUES
 (101,1,1,38,'OK','2027-01-18'),(102,1,2,42,'OK','2027-01-19'),(103,2,1,25,'FAILED','2027-01-19'),(104,4,3,120,'OK','2027-01-19'),
 (105,4,3,120,'OK','2027-01-19'),(106,6,4,18,'OK','2027-01-20'),(107,1,4,33,'REFUNDED','2027-01-20'),(108,2,2,60,'OK','2027-01-21'),
 (109,4,1,95,'OK','2027-01-21'),(110,6,1,22,'FAILED','2027-01-21');
INSERT INTO refunds VALUES (1,107,33),(2,104,20);
`;
const MORE = `
INSERT INTO merchants VALUES (6,'Pasta Mia','Arad');
INSERT INTO cards VALUES (7,'Gabi','ACTIVE',900),(8,'Horia','BLOCKED',3),(9,'Ioana','ACTIVE',12);
INSERT INTO payments VALUES (111,7,6,210,'OK','2027-01-20'),(112,8,6,14,'FAILED','2027-01-22'),(113,7,6,210,'OK','2027-01-20'),(114,9,2,51,'REFUNDED','2027-01-22'),(115,8,1,77,'OK','2027-01-19'),(116,2,3,9,'OK','2027-01-18');
INSERT INTO refunds VALUES (3,111,210);
`;
export const DATA = [BASE, BASE + MORE];

const reading = [
{ id: 'sql-select', title: 'Look at the data', min: 3,
  idea: T`SQL reads almost like English. You choose **columns**, a **table** and a **condition**:

${'```'}
SELECT name, city
FROM merchants
WHERE city = 'Cluj';
${'```'}
Text goes in **single** quotes. ${'`SELECT *`'} means all columns.`,
  task: T`Show ${'`owner`'} and ${'`balance`'} of all cards with status ${'`ACTIVE`'}.`,
  starter: 'SELECT *\nFROM cards;', solution: "SELECT owner, balance FROM cards WHERE status = 'ACTIVE';",
  hints: ['Name the two columns instead of the star.', "WHERE status = 'ACTIVE'"],
  why: 'The screen says 200 lei. What does the database say? This one question tells you if the bug is in the frontend or in the backend.' },
{ id: 'sql-order', title: 'Sort and limit', min: 3, ordered: true,
  idea: T`${'`ORDER BY amount DESC`'} sorts from large to small, ${'`ASC`'} (the default) from small to large. ${'`LIMIT 5`'} keeps the first five rows.

Without ORDER BY the order is **not guaranteed**, even if it looks fine today.`,
  task: T`Show ${'`id`'} and ${'`amount`'} of the **3 largest** payments. When amounts are equal, the smaller id comes first.`,
  starter: 'SELECT id, amount\nFROM payments;', solution: 'SELECT id, amount FROM payments ORDER BY amount DESC, id ASC LIMIT 3;',
  hints: ['You can sort by two columns: ORDER BY amount DESC, id'],
  why: '"The list changes its order when I refresh" is a real bug with exactly this cause: a missing or incomplete ORDER BY.' },
{ id: 'sql-and-null', title: 'AND, OR and NULL', min: 4,
  idea: T`${'`NULL`'} means "no value". Nothing is equal to NULL, not even NULL. So ${'`city = NULL`'} never finds anything. Write ${'`city IS NULL`'} or ${'`IS NOT NULL`'}.

With AND and OR together, use brackets: ${'`WHERE a AND (b OR c)`'}. ${'`IN (1, 2)`'} is a short OR.`,
  task: T`Show the ${'`name`'} of merchants that have **no city** or are in ${'`Iasi`'}.`,
  starter: "SELECT name\nFROM merchants\nWHERE city = NULL;", solution: "SELECT name FROM merchants WHERE city IS NULL OR city = 'Iasi';",
  hints: ['IS NULL, not = NULL.', "... OR city = 'Iasi'"],
  why: 'Missing values are a rich source of bugs. Always ask what a screen shows when the field is NULL. Often it is the word "null".' },
{ id: 'sql-dates', title: 'Dates and patterns', min: 4,
  idea: T`Dates written as ${'`YYYY-MM-DD`'} can be compared like numbers:

${'```'}
WHERE paid_on BETWEEN '2027-01-01' AND '2027-01-31'
${'```'}
BETWEEN includes **both** ends. ${'`LIKE "Sup%"`'} finds text that starts with "Sup"; ${'`%`'} stands for anything.`,
  task: T`Show the ${'`id`'} of payments with status ${'`OK`'} from 19 to 20 January 2027, both days included.`,
  starter: 'SELECT id\nFROM payments\nWHERE ', solution: "SELECT id FROM payments WHERE status = 'OK' AND paid_on BETWEEN '2027-01-19' AND '2027-01-20';",
  hints: ["paid_on BETWEEN '2027-01-19' AND '2027-01-20'"],
  why: 'If the column also has a time, BETWEEN ends at midnight and loses the last day. A classic error in monthly reports.' },
];
const summary = [
{ id: 'sql-count', title: 'Count and add up', min: 4,
  idea: T`Aggregate functions turn many rows into one number: ${'`COUNT(*)`'}, ${'`SUM(x)`'}, ${'`AVG(x)`'}, ${'`MIN(x)`'}, ${'`MAX(x)`'}.

${'```'}
SELECT COUNT(*) AS how_many, MAX(balance) AS highest
FROM cards;
${'```'}
${'`AS`'} gives the column a name.`,
  task: T`In one row: the **number** and the **sum** of all payments with status ${'`OK`'}.`,
  starter: 'SELECT COUNT(*) AS how_many\nFROM payments;', solution: "SELECT COUNT(*) AS how_many, SUM(amount) AS total FROM payments WHERE status = 'OK';",
  hints: ['Two columns: COUNT(*) and SUM(amount).'],
  why: 'Write down the numbers before and after your test. The difference should be exactly what you did.' },
{ id: 'sql-group', title: 'Totals per group', min: 5,
  idea: T`${'`GROUP BY`'} makes one result row for each value:

${'```'}
SELECT city, COUNT(*) AS places
FROM merchants
GROUP BY city;
${'```'}
Rule: every column in SELECT is either in the GROUP BY or inside a function.`,
  task: T`For each payment ${'`status`'}: the status and how many payments have it.`,
  starter: 'SELECT status\nFROM payments;', solution: 'SELECT status, COUNT(*) AS how_many FROM payments GROUP BY status;',
  hints: ['SELECT status, COUNT(*) ... GROUP BY status'],
  why: 'One query shows you all statuses that really exist, including the strange one that nobody wrote in the specification.' },
{ id: 'sql-having', title: 'Hunt for duplicates', min: 5,
  idea: T`${'`WHERE`'} filters rows **before** grouping. ${'`HAVING`'} filters the groups **after** it.

${'```'}
SELECT city, COUNT(*)
FROM merchants
GROUP BY city
HAVING COUNT(*) > 1;
${'```'}
You can group by several columns: ${'`GROUP BY a, b, c`'}.`,
  task: T`Customers say they were charged twice. Find payments with the **same card, merchant, amount and day**. Show ${'`card_id, merchant_id, amount, paid_on`'} and the number of times. Only status ${'`OK`'}.`,
  starter: "SELECT card_id, merchant_id, amount, paid_on, COUNT(*) AS times\nFROM payments", solution: "SELECT card_id, merchant_id, amount, paid_on, COUNT(*) AS times FROM payments WHERE status = 'OK' GROUP BY card_id, merchant_id, amount, paid_on HAVING COUNT(*) > 1;",
  hints: ['Group by all four columns.', 'HAVING COUNT(*) > 1'],
  why: 'This is the most useful query in this course. It finds double charges, double registrations and double emails.' },
];
const joins = [
{ id: 'sql-join', title: 'Join two tables', min: 5,
  idea: T`Payments only hold the **id** of the merchant. ${'`JOIN`'} brings the name:

${'```'}
SELECT p.id, m.name
FROM payments p
JOIN merchants m ON m.id = p.merchant_id;
${'```'}
${'`p`'} and ${'`m`'} are short names for the tables. After ${'`ON`'} you say what belongs together.`,
  task: T`Show the payment ${'`id`'}, the ${'`owner`'} of the card and the ${'`amount`'} for all ${'`FAILED`'} payments.`,
  starter: 'SELECT p.id, p.card_id, p.amount\nFROM payments p;', solution: "SELECT p.id, c.owner, p.amount FROM payments p JOIN cards c ON c.id = p.card_id WHERE p.status = 'FAILED';",
  hints: ['JOIN cards c ON c.id = p.card_id'],
  why: '"Payment 103 failed for Bogdan, whose card is BLOCKED" explains itself. A bare id does not.' },
{ id: 'sql-left-join', title: 'Find what is missing', min: 5,
  idea: T`A normal JOIN only shows rows with a partner on both sides. ${'`LEFT JOIN`'} keeps **all** rows of the left table and fills the gaps with NULL.

So "rows without a partner" are easy to find:

${'```'}
... LEFT JOIN orders o ON o.user_id = u.id
WHERE o.id IS NULL
${'```'}`,
  task: T`Show the ${'`owner`'} of every card that has **no payment at all**.`,
  starter: 'SELECT c.owner\nFROM cards c\nJOIN payments p ON p.card_id = c.id;', solution: 'SELECT c.owner FROM cards c LEFT JOIN payments p ON p.card_id = c.id WHERE p.id IS NULL;',
  hints: ['Change JOIN to LEFT JOIN.', 'WHERE p.id IS NULL'],
  why: 'Missing things are hard to see on a screen. After a data migration, this query answers the question: "Did we lose anybody?"' },
{ id: 'sql-integrity', title: 'Rules that are broken', min: 6,
  idea: T`You can turn a business rule into a query that should return **zero rows**. Every row it finds is a bug.

Rule: a refunded payment has status ${'`REFUNDED`'}, and its refunds add up to its amount.

${'`COALESCE(x, 0)`'} replaces NULL with 0.`,
  task: T`Find payments that have a refund row but whose status is **not** ${'`REFUNDED`'}. Show the payment ${'`id`'}, its ${'`status`'}, its ${'`amount`'} and the refund amount.`,
  starter: 'SELECT p.id, p.status, p.amount, r.amount AS refunded\nFROM refunds r', solution: "SELECT p.id, p.status, p.amount, r.amount AS refunded FROM refunds r JOIN payments p ON p.id = r.payment_id WHERE p.status <> 'REFUNDED';",
  hints: ['JOIN payments p ON p.id = r.payment_id', "<> means: not equal"],
  why: 'Is it really a bug? Payment 104 has 120 lei and a refund of 20. Perhaps partial refunds are allowed. Ask before you report: that is good testing too.' },
];
const work = [
{ id: 'sql-blocked', title: 'A bug with evidence', min: 6,
  idea: T`A good bug report has data in it. You combine what you know: join, filter, group.

The order of the parts is always the same: ${'`SELECT, FROM, JOIN, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT`'}.`,
  task: T`Rule: a ${'`BLOCKED`'} card cannot pay. Find the proof that it is broken: show ${'`owner`'}, the merchant ${'`name`'}, ${'`amount`'} and ${'`paid_on`'} of all ${'`OK`'} payments made with a card that is BLOCKED.`,
  starter: 'SELECT c.owner, m.name, p.amount, p.paid_on\nFROM payments p\n', solution: "SELECT c.owner, m.name, p.amount, p.paid_on FROM payments p JOIN cards c ON c.id = p.card_id JOIN merchants m ON m.id = p.merchant_id WHERE c.status = 'BLOCKED' AND p.status = 'OK';",
  hints: ['Two joins, one after the other.', 'Both tables have a status. Write c.status and p.status.'],
  why: 'One open question remains: was the card already blocked on that day? A careful tester writes this in the report.' },
{ id: 'sql-update', title: 'Change test data safely', min: 5, verify: 'SELECT id, status, balance FROM cards ORDER BY id;',
  idea: T`Testers prepare data with ${'`UPDATE`'}. An UPDATE without WHERE changes **every row**. The safe habit:

1. Write the WHERE in a ${'`SELECT`'} first and look at the rows
2. Replace SELECT with ${'`UPDATE ... SET ...`'}
3. Check again

${'```'}
UPDATE cards SET balance = 100 WHERE id = 1;
${'```'}
Only on a **test** database, and only if your team allows it.`,
  task: T`Give Bogdan's card the status ${'`ACTIVE`'} and a balance of ${'`100`'}. Change nothing else.`,
  starter: "SELECT * FROM cards\nWHERE owner = 'Bogdan';", solution: "UPDATE cards SET status = 'ACTIVE', balance = 100 WHERE owner = 'Bogdan';",
  hints: ["SET status = 'ACTIVE', balance = 100", 'Keep the WHERE from the starter.'],
  why: 'Everyone who works with databases knows a story about a missing WHERE. Do not become the main character of one.' },
{ id: 'sql-final', title: 'Final: the daily settlement', min: 10, ordered: true,
  idea: T`The last one. A finance colleague asks: "How much do we owe each merchant?" That is one query with everything in it.

Build it step by step, and run it after each step: first the join, then the filter, then the group.`,
  task: T`For every merchant with at least one ${'`OK`'} payment, show the ${'`name`'}, the **number** of OK payments and the **total minus refunds** of those payments. Largest total first; when equal, by name.

Refunds belong to a payment. Payment 104 has one of 20 lei.`,
  starter: 'SELECT m.name\nFROM payments p\nJOIN merchants m ON m.id = p.merchant_id\n', solution: "SELECT m.name, COUNT(*) AS payments, SUM(p.amount) - SUM(COALESCE(r.amount, 0)) AS owed FROM payments p JOIN merchants m ON m.id = p.merchant_id LEFT JOIN refunds r ON r.payment_id = p.id WHERE p.status = 'OK' GROUP BY m.id, m.name ORDER BY owed DESC, m.name;",
  hints: ['LEFT JOIN refunds, because most payments have none.', 'SUM(p.amount) - SUM(COALESCE(r.amount, 0))', 'ORDER BY 3 DESC, 1 sorts by the third column, then by the first.'],
  why: 'You wrote the same check in Java at the end of the Java track. Two independent ways to the same number: that is how you prove a report is right.' },
];
const all = [reading, summary, joins, work];
all.flat().forEach((m) => Object.assign(m, { kind: 'sql', play: play[m.id], min: m.min + 2 }));
export default {
  id: 'sql', name: 'SQL', icon: '🗄️', href: '#/sql', lang: 'sql',
  tagline: 'Ask the database what really happened. A real SQLite database, right in the page.',
  chapters: [
    { name: 'Read', about: 'SELECT, WHERE, ORDER BY, NULL', missions: reading },
    { name: 'Summarise', about: 'COUNT, GROUP BY, HAVING', missions: summary },
    { name: 'Connect', about: 'JOIN, LEFT JOIN, broken rules', missions: joins },
    { name: 'On the job', about: 'Evidence, test data, the final', missions: work },
  ],
};
