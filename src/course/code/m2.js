import { look, mission, uni } from './kit.js';

const J = String.raw;
export default [
mission('compare', 'Yes or no questions', 4, 'compare', {
  look: look(J`
int age = 18;
IO.println(age > 18);
IO.println(age >= 18);
IO.println(age != 18);`, ['true\ntrue\nfalse', 'false\ntrue\nfalse', 'false\ntrue\ntrue'], 1, '18 is not greater than 18, so the first line is false. `>=` also accepts equal. `!=` means “is different from”.'),
  idea: 'A comparison is a question with the answer `true` or `false`. That answer is a [[boolean]].\n\n- `==` is equal, `!=` is different\n- `>` and `<`\n- `>=` and `<=` also accept equal\n\n`=` puts a value in a box. `==` asks. Mixing them up happens to everybody.',
  change: { task: 'Children **under 12** travel free. A child of 12 pays. The program says that a child of 12 travels free. Fix the comparison.', code: J`
int age = Integer.parseInt(IO.readln("Age? "));
boolean free = age <= 12;
IO.println("Free: " + free);`, cases: [{ input: ['12'], expected: 'Age? 12\nFree: false' }, { input: ['11'], expected: 'Age? 11\nFree: true' }], solution: J`
int age = Integer.parseInt(IO.readln("Age? "));
boolean free = age < 12;
IO.println("Free: " + free);`, hint: '“Under 12” does not include 12.' },
  write: { task: 'A parcel fits in the locker when it is **at most 60 cm** long. Ask `Length? ` and print `Fits: true` or `Fits: false`. Put the answer in a boolean called `fits`.', starter: J`
int length = Integer.parseInt(IO.readln("Length? "));`, cases: [{ input: ['60'], expected: 'Length? 60\nFits: true' }, { input: ['61'], expected: 'Length? 61\nFits: false' }], solution: J`
int length = Integer.parseInt(IO.readln("Length? "));
boolean fits = length <= 60;
IO.println("Fits: " + fits);`, must: [{ re: /boolean\s+fits\s*=/, msg: 'Store the answer first: `boolean fits = ...`.' }], hints: ['“At most 60” means 60 is still fine.', 'No `if` is needed. The comparison already gives true or false.'], decoys: ['boolean fits = length < 60;', 'boolean fits = length = 60;'] },
  work: '“Under 12”, “up to 12” and “from 12” are three different rules. Half of all discussions about a bug are about one of these words.',
  uni: uni('relational operators', 'operatori relaționali', 'logic', 'A comparison turns values into a truth value. Everything a computer decides comes down to such a yes or no.', 'Write the opposite of `a < b` without `!`.', '`a >= b`. The opposite of “less” is not “greater”: equal must go somewhere.'),
}),

mission('if', 'Two roads', 5, 'if', {
  look: look(J`
int cups = 9;
if (cups >= 10) {
    IO.println("One free coffee");
}
IO.println("Thank you");`, ['One free coffee\nThank you', 'Thank you', 'One free coffee'], 1, '9 is not enough, so Java skips the block in the braces. The last line is outside the block. It always runs.'),
  idea: 'With `if` a program can skip lines. The block in `{ }` runs only when the condition is `true`.\n\n```\nif (cups >= 10) {\n    ...   // yes\n} else {\n    ...   // no\n}\n```\nExactly one of the two blocks runs. What comes after the braces runs in both cases.',
  change: { task: 'The door is always open. Add an `else`, so that at 22 the program prints `Closed`.', code: J`
int hour = Integer.parseInt(IO.readln("Hour? "));
if (hour < 20) {
    IO.println("Open");
}`, cases: [{ input: ['22'], expected: 'Hour? 22\nClosed' }, { input: ['9'], expected: 'Hour? 9\nOpen' }], solution: J`
int hour = Integer.parseInt(IO.readln("Hour? "));
if (hour < 20) {
    IO.println("Open");
} else {
    IO.println("Closed");
}`, hint: 'After the closing brace: `else { ... }`. There is no condition after `else`.' },
  write: { task: 'Delivery costs 15 lei. From **100 lei** it is free. Ask `Order? ` and print what the customer pays, for example `Pay: 65` for 50 and `Pay: 100` for 100.', starter: J`
int order = Integer.parseInt(IO.readln("Order? "));
int delivery = 15;`, cases: [{ input: ['50'], expected: 'Order? 50\nPay: 65' }, { input: ['100'], expected: 'Order? 100\nPay: 100' }, { input: ['99'], expected: 'Order? 99\nPay: 114' }], solution: J`
int order = Integer.parseInt(IO.readln("Order? "));
int delivery = 15;
if (order >= 100) {
    delivery = 0;
}
IO.println("Pay: " + (order + delivery));`, hints: ['Change `delivery` inside the `if`. Print once, at the end.', '“From 100” includes 100.'], decoys: ['if (order > 100) {', 'IO.println("Pay: " + order + delivery);'] },
  work: 'Test an `if` twice: once for yes, once for no. If you test only the happy road, the other one breaks on a Friday.',
  uni: uni('selection', 'structura alternativă', 'prog', 'Sequence, selection and repetition are the three building blocks of structured programming. A theorem from 1966 (Böhm and Jacopini) shows that they are enough for any algorithm.', 'How many tests cover both branches of `if (a) { x } else { y }`?', 'Two: one where `a` is true and one where it is false. This is called branch coverage.'),
}),

mission('bounds', 'The order matters', 6, 'bounds', {
  look: look(J`
int points = 95;
if (points >= 50) {
    IO.println("Pass");
} else if (points >= 90) {
    IO.println("Excellent");
} else {
    IO.println("Try again");
}`, ['Excellent', 'Pass\nExcellent', 'Pass'], 2, 'Java takes the **first** condition that is true and skips the rest. 95 is at least 50, so nobody ever reaches “Excellent”.'),
  idea: '`else if` makes a chain. Java goes from top to bottom, takes the **first** true one, and leaves.\n\nSo the strictest rule goes first: 90 before 50.\n\nTest every edge with three values: just below, exactly on it, just above. For 50 these are 49, 50 and 51. Bugs live on [[edges|boundary]].',
  change: { task: 'Nobody can get “Excellent”. Put the conditions in the right order.', code: J`
int points = Integer.parseInt(IO.readln("Points? "));
if (points >= 50) {
    IO.println("Pass");
} else if (points >= 90) {
    IO.println("Excellent");
} else {
    IO.println("Try again");
}`, cases: [{ input: ['90'], expected: 'Points? 90\nExcellent' }, { input: ['89'], expected: 'Points? 89\nPass' }, { input: ['49'], expected: 'Points? 49\nTry again' }], solution: J`
int points = Integer.parseInt(IO.readln("Points? "));
if (points >= 90) {
    IO.println("Excellent");
} else if (points >= 50) {
    IO.println("Pass");
} else {
    IO.println("Try again");
}`, hint: 'Ask the strict question first.' },
  write: { task: 'Bus tickets. Ask `Age? ` and print:\n- under 7: `Free`\n- 7 to 17: `Half`\n- 18 to 64: `Full`\n- 65 and older: `Half`', starter: J`
int age = Integer.parseInt(IO.readln("Age? "));`, cases: [{ input: ['6'], expected: 'Age? 6\nFree' }, { input: ['7'], expected: 'Age? 7\nHalf' }, { input: ['17'], expected: 'Age? 17\nHalf' }, { input: ['18'], expected: 'Age? 18\nFull' }, { input: ['65'], expected: 'Age? 65\nHalf' }], solution: J`
int age = Integer.parseInt(IO.readln("Age? "));
if (age < 7) {
    IO.println("Free");
} else if (age < 18) {
    IO.println("Half");
} else if (age < 65) {
    IO.println("Full");
} else {
    IO.println("Half");
}`, hints: ['Go from young to old with `<`. Then each condition needs only one number.', 'The second condition is `age < 18`. Java comes there only when the age is not under 7.'], decoys: ['} else if (age <= 18) {'] },
  work: 'Checking 6, 7, 17, 18, 64 and 65 is a technique with a name. Testers call it boundary value analysis, and they use it every day.',
  uni: uni('boundary value analysis', 'analiza valorilor limită', 'prog', 'Split the input into groups that behave the same, then test the edges of each group. Here there are four groups and three edges: 7, 18 and 65.', 'Which values test the edge “7 to 17: Half” best?', '6 and 7 on one side, 17 and 18 on the other.'),
}),

mission('logic', 'And, or, not', 5, 'logic', {
  look: look(J`
boolean member = true;
int cups = 4;
IO.println(member && cups >= 10);
IO.println(member || cups >= 10);
IO.println(!member);`, ['true\ntrue\nfalse', 'false\ntrue\nfalse', 'false\nfalse\nfalse'], 1, '`&&` needs both, and 4 cups are not enough. `||` needs only one. `!` turns true into false.'),
  idea: 'Join questions:\n\n- `a && b`: **and**. True when both are true.\n- `a || b`: **or**. True when at least one is true.\n- `!a`: **not**. Turns the answer around.\n\n“Between 10 and 20” is `x >= 10 && x <= 20`. Java cannot read `10 <= x <= 20`.',
  change: { task: 'You get in with a ticket **or** when you are on the guest list. The program asks for both. Change one thing.', code: J`
boolean ticket = IO.readln("Ticket? ").equals("yes");
boolean guest = IO.readln("Guest list? ").equals("yes");
IO.println("Come in: " + (ticket && guest));`, cases: [{ input: ['no', 'yes'], expected: 'Ticket? no\nGuest list? yes\nCome in: true' }, { input: ['no', 'no'], expected: 'Ticket? no\nGuest list? no\nCome in: false' }], solution: J`
boolean ticket = IO.readln("Ticket? ").equals("yes");
boolean guest = IO.readln("Guest list? ").equals("yes");
IO.println("Come in: " + (ticket || guest));`, hint: 'One of the two is enough. Which operator says “or”?' },
  write: { task: 'The café has a lunch menu **from 12 to 14**, both included, but **not on Sunday**. Ask `Hour? ` and `Day? `, then print `Lunch: true` or `Lunch: false`.', starter: J`
int hour = Integer.parseInt(IO.readln("Hour? "));
boolean sunday = IO.readln("Day? ").equals("Sunday");`, cases: [{ input: ['12', 'Monday'], expected: 'Hour? 12\nDay? Monday\nLunch: true' }, { input: ['14', 'Friday'], expected: 'Hour? 14\nDay? Friday\nLunch: true' }, { input: ['15', 'Friday'], expected: 'Hour? 15\nDay? Friday\nLunch: false' }, { input: ['13', 'Sunday'], expected: 'Hour? 13\nDay? Sunday\nLunch: false' }, { input: ['11', 'Monday'], expected: 'Hour? 11\nDay? Monday\nLunch: false' }], solution: J`
int hour = Integer.parseInt(IO.readln("Hour? "));
boolean sunday = IO.readln("Day? ").equals("Sunday");
boolean lunch = hour >= 12 && hour <= 14 && !sunday;
IO.println("Lunch: " + lunch);`, hints: ['Three conditions, and all of them must be true.', '“Not on Sunday” is `!sunday`.'], decoys: ['boolean lunch = 12 <= hour <= 14 && !sunday;', 'boolean lunch = hour >= 12 || hour <= 14 && !sunday;'] },
  work: 'When a rule has “and” and “or” in one sentence, ask what belongs together. People read it in two ways, and both are sure.',
  uni: uni("De Morgan's laws", 'legile lui De Morgan', 'logic', '`!(a && b)` is the same as `!a || !b`. And `!(a || b)` is the same as `!a && !b`. When “not” goes into the brackets, and becomes or.', 'Simplify `!(age >= 18 && ticket)`.', '`age < 18 || !ticket`: too young, or no ticket.'),
}),

mission('text-equal', 'The == trap', 5, 'text-equal', {
  look: look(J`
String answer = IO.readln("Continue? ");
IO.println(answer == "yes");
IO.println(answer.equals("yes"));`, ['Continue? yes\ntrue\ntrue', 'Continue? yes\nfalse\ntrue', 'Continue? yes\nfalse\nfalse'], 1, '`==` asks if both are the **same object** in memory. They are two texts with the same letters. `equals` compares the letters.', { q: 'You type `yes`. What is on the screen?', input: ['yes'] }),
  idea: 'For numbers, use `==`. For text, use `equals`.\n\nA `String` is an [[object]], and `==` on objects asks: is this the very same one? `a.equals(b)` asks: do they have the same letters?\n\n`equalsIgnoreCase` also accepts `YES`. `trim()` removes spaces at both ends.',
  change: { task: 'The right password is `latte`, and the program refuses it. Fix the comparison.', code: J`
String word = IO.readln("Password? ");
if (word == "latte") {
    IO.println("Welcome");
} else {
    IO.println("Wrong password");
}`, cases: [{ input: ['latte'], expected: 'Password? latte\nWelcome' }, { input: ['mocha'], expected: 'Password? mocha\nWrong password' }], solution: J`
String word = IO.readln("Password? ");
if (word.equals("latte")) {
    IO.println("Welcome");
} else {
    IO.println("Wrong password");
}`, hint: 'Write `word.equals("latte")` between the brackets of the `if`.' },
  write: { task: 'People type “yes” in many ways: `YES`, `yes `, ` Yes`. Ask `Milk? `. For all of these print `With milk`, for anything else `Black`.', starter: J`
String answer = IO.readln("Milk? ");`, cases: [{ input: ['YES'], expected: 'Milk? YES\nWith milk' }, { input: [' Yes '], expected: 'Milk?  Yes\nWith milk' }, { input: ['no'], expected: 'Milk? no\nBlack' }], solution: J`
String answer = IO.readln("Milk? ");
if (answer.trim().equalsIgnoreCase("yes")) {
    IO.println("With milk");
} else {
    IO.println("Black");
}`, hints: ['First remove the spaces, then compare without looking at capitals.', 'You can chain calls: `answer.trim().equalsIgnoreCase("yes")`'], decoys: ['if (answer.trim() == "yes") {'] },
  work: 'This bug is nasty, because `==` sometimes works by luck in a small test and fails with real data. Interviewers ask about it all the time.',
  uni: uni('reference equality and value equality', 'egalitate de referință și de valoare', 'oop', 'A variable of an object type does not hold the object. It holds a reference, like an address. `==` compares the addresses, `equals` compares what lives there.', 'Why does `"yes" == "yes"` give true in Java?', 'Java keeps one shared copy of texts that are written in the code. It is called the string pool. Typed text is a new object.'),
}),

mission('switch', 'Checkpoint: the ticket machine', 7, 'switch', {
  look: look(J`
String size = "L";
int price = switch (size) {
    case "S" -> 8;
    case "M" -> 10;
    case "L" -> 12;
    default -> 0;
};
IO.println(price);`, ['12', '8\n10\n12', '0'], 0, 'A `switch` looks for the one case that fits and gives its value. Nothing else runs.'),
  idea: 'When you compare one value with a list of fixed answers, `switch` is easier to read than many `else if`.\n\n```\nint price = switch (size) {\n    case "S" -> 8;\n    default -> 0;\n};\n```\n`default` catches everything else. Two cases can share a line: `case "Sat", "Sun" -> 0;`',
  change: { task: 'Add the size **XL** for 15 lei.', code: J`
String size = IO.readln("Size? ");
int price = switch (size) {
    case "S" -> 8;
    case "L" -> 12;
    default -> 0;
};
IO.println("Price: " + price);`, cases: [{ input: ['XL'], expected: 'Size? XL\nPrice: 15' }, { input: ['S'], expected: 'Size? S\nPrice: 8' }, { input: ['?'], expected: 'Size? ?\nPrice: 0' }], solution: J`
String size = IO.readln("Size? ");
int price = switch (size) {
    case "S" -> 8;
    case "L" -> 12;
    case "XL" -> 15;
    default -> 0;
};
IO.println("Price: " + price);`, hint: 'One new `case` line above `default`.' },
  write: { task: 'Cinema. Ask `Type? ` and `Day? `. Prices: `adult` 30, `student` 20, `child` 15. On `Tuesday` everything is 5 lei cheaper. Print `Price: ...`. For an unknown type print `Unknown ticket`, on every day.', starter: J`
String type = IO.readln("Type? ");
String day = IO.readln("Day? ");`, cases: [{ input: ['adult', 'Monday'], expected: 'Type? adult\nDay? Monday\nPrice: 30' }, { input: ['student', 'Tuesday'], expected: 'Type? student\nDay? Tuesday\nPrice: 15' }, { input: ['child', 'Friday'], expected: 'Type? child\nDay? Friday\nPrice: 15' }, { input: ['dog', 'Tuesday'], expected: 'Type? dog\nDay? Tuesday\nUnknown ticket' }], solution: J`
String type = IO.readln("Type? ");
String day = IO.readln("Day? ");
int price = switch (type) {
    case "adult" -> 30;
    case "student" -> 20;
    case "child" -> 15;
    default -> 0;
};
if (price == 0) {
    IO.println("Unknown ticket");
} else {
    if (day.equals("Tuesday")) {
        price = price - 5;
    }
    IO.println("Price: " + price);
}`, hints: ['First the price with a `switch`. Let `default` give 0.', 'Then ask: is the price 0? Only in the `else` look at the day.', 'Text is compared with `equals`: `day.equals("Tuesday")`.'], decoys: ['if (day == "Tuesday") {'] },
  work: 'The rule “unknown ticket on Tuesday” is where such code breaks: 0 minus 5 is a price of -5. Combinations of two rules deserve their own test.',
  uni: uni('decision table', 'tabelă de decizie', 'logic', 'Write every combination of conditions as a column, with its result below. Four ticket types and two kinds of day give eight combinations. No case is forgotten.', 'How many combinations do three yes or no conditions have?', 'Eight: 2 × 2 × 2. With each new condition the number doubles.'),
}),
];
