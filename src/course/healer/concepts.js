// What the course teaches, one entry per idea: a short reference (say), what it builds on (needs),
// and quick questions (asks). The options are exact outputs, and /#/verify runs every one of them.
import { look } from '../code/kit.js';

const J = String.raw;
const c = (name, needs, say, ...asks) => ({ name, needs, say, asks });

export const CONCEPTS = {
  print: c('Printing text and numbers', [], 'Text goes between quotes and is printed as it is. Without quotes Java calculates first. Every instruction ends with `;`.',
    look(J`
IO.println("3 * 3");
IO.println(3 * 3);`, ['9\n9', '3 * 3\n9', '3 * 3\n3 * 3'], 1, 'With quotes it is only text. Without them Java does the sum.'),
    look(J`
IO.println("A");
IO.println("B" + "C");
IO.println("D");`, ['A\nBC\nD', 'A\nB\nC\nD', 'A\nB + C\nD'], 0, 'One `println` is one line, whatever is glued inside it.')),
  variable: c('Variables', ['print'], '`=` puts the value on the right into the box on the left. A new value replaces the old one. The type (`int`) is written only once.',
    look(J`
int a = 5;
int b = a;
a = 9;
IO.println(b);`, ['9', '5', 'a'], 1, '`b` got a copy of 5. Changing `a` later does not touch it.'),
    look(J`
int n = 2;
n = n + 3;
n = n * 2;
IO.println(n);`, ['8', '10', '2'], 1, '2 + 3 = 5, then 5 × 2 = 10. The box keeps only the last value.')),
  type: c('Types', ['variable'], '`int` holds whole numbers, `double` decimals, `String` text, `boolean` true or false. A whole number divided by a whole number stays whole.',
    look(J`
IO.println(9 / 2);
IO.println(9 / 2.0);`, ['4.5\n4.5', '4\n4.5', '5\n4.5'], 1, 'Two whole numbers give a whole number, and the rest is cut off. One decimal number is enough to keep the decimals.'),
    look(J`
double half = 1 / 2;
IO.println(half);`, ['0.5', '0.0', '1'], 1, 'The division happens first, between two whole numbers: 0. Only then does it go into the `double`.')),
  expr: c('Plus with text, remainder, brackets', ['type'], 'As soon as one side of `+` is text, Java glues. It goes from left to right. Brackets go first. `%` is what is left after dividing.',
    look(J`
IO.println(1 + 2 + "3");
IO.println("1" + 2 + 3);`, ['33\n123', '6\n6', '123\n123'], 0, 'First line: 1 + 2 is still numbers, then text. Second line: text from the start, so all is glued.'),
    look(J`
IO.println(17 % 5);
IO.println(20 % 5);`, ['3\n4', '2\n0', '3.4\n4.0'], 1, '17 = 3 × 5 + 2, so 2 is left. 20 divides exactly, so nothing is left.')),
  input: c('Reading what people type', ['type', 'expr'], '`IO.readln` always gives text. `Integer.parseInt(text)` turns it into a number. Before that, `+` glues.',
    look(J`
String typed = "20";
IO.println(typed + 5);
IO.println(Integer.parseInt(typed) + 5);`, ['25\n25', '205\n25', '205\n205'], 1, 'Text + 5 glues. After `parseInt` it is a number, and Java adds.'),
    look(J`
int a = Integer.parseInt("2");
int b = Integer.parseInt("3");
IO.println("Sum " + (a + b));`, ['Sum 23', 'Sum 5', '5'], 1, 'Both are numbers now, and the brackets make Java add first.')),
  error: c('Reading an error message', ['print'], 'An error is an address: file, line, reason. Read the first one only. If the line looks fine, look at the end of the line before.',
    look(J`
String city = "Cluj";
IO.println(City);`, ['It prints Cluj', 'It does not start: line 3 has a problem', 'It prints City'], 1, 'Java sees a difference between `city` and `City`. It says “cannot find symbol” and points to line 3.', { q: 'What happens?', fixed: true, breaks: 3 }),
    look(J`
int a = 1;
int b = 2
int c = 3;`, ['It does not start: line 2 has a problem', 'It does not start: line 3 has a problem', 'It runs'], 1, 'The `;` is missing after `int b = 2`. With `void main()` on line 1, that is line 3.', { q: 'What happens?', fixed: true, breaks: 3 })),
  compare: c('Comparing numbers', ['type'], '`>=` and `<=` accept equal, `>` and `<` do not. `==` asks, `=` stores. “At most 60” is `<= 60`. “Under 12” is `< 12`.',
    look(J`
int age = 65;
IO.println(age > 65);
IO.println(age >= 65);`, ['true\ntrue', 'false\ntrue', 'false\nfalse'], 1, '65 is not greater than 65, but it is greater or equal.'),
    look(J`
int x = 7;
IO.println(x == 8);
IO.println(x != 8);
IO.println(x);`, ['false\ntrue\n7', 'true\nfalse\n8', 'false\ntrue\n8'], 0, 'A comparison only asks. `x` is still 7 afterwards.')),
  if: c('if and else', ['compare'], 'The block runs only when the condition is true, otherwise the `else` block runs. What comes after the braces always runs.',
    look(J`
int n = 4;
if (n > 5) {
    IO.println("big");
} else {
    IO.println("small");
}
IO.println("end");`, ['small', 'big\nend', 'small\nend'], 2, '4 is not above 5, so the `else` runs. The last line is outside both blocks.'),
    look(J`
int price = 20;
if (price > 10) {
    price = price - 5;
}
if (price > 10) {
    price = price - 5;
}
IO.println(price);`, ['15', '10', '20'], 1, 'Two separate `if`: both conditions are true, so 5 goes away twice.')),
  bounds: c('The order of else if, and the edges', ['if'], 'In a chain Java takes the first true condition and skips the rest. Put the strictest one first. Test each edge just below, on it, and just above.',
    look(J`
int t = 30;
if (t > 10) {
    IO.println("mild");
} else if (t > 25) {
    IO.println("hot");
}`, ['hot', 'mild', 'mild\nhot'], 1, '30 is above 10, so the first block wins. “hot” can never be reached.'),
    look(J`
int age = 18;
if (age < 7) IO.println("Free");
else if (age < 18) IO.println("Half");
else IO.println("Full");`, ['Half', 'Full', 'Free'], 1, '18 is not under 18, so it falls through to the last one.')),
  logic: c('And, or, not', ['compare'], '`&&` is true when both are true. `||` is true when at least one is. `!` turns it around. “Between 1 and 5” needs two comparisons with `&&`.',
    look(J`
int h = 9;
IO.println(h >= 10 && h <= 12);
IO.println(h >= 10 || h <= 12);`, ['false\ntrue', 'false\nfalse', 'true\ntrue'], 0, '9 fails the first half. For “and” that is enough to be false, for “or” the second half saves it.'),
    look(J`
boolean open = false;
boolean staff = true;
IO.println(!open && staff);
IO.println(!(open || staff));`, ['true\nfalse', 'false\ntrue', 'true\ntrue'], 0, '`!open` is true and `staff` is true. In the second line the bracket is true, so “not” makes it false.')),
  'text-equal': c('Comparing text', ['compare', 'input'], 'For text use `equals`. `==` asks if both are the same object in memory, not if the letters are equal.',
    look(J`
String a = "te" + "a".trim();
String b = new String("tea");
IO.println(a == b);
IO.println(a.equals(b));`, ['true\ntrue', 'false\ntrue', 'false\nfalse'], 1, 'Two different objects with the same letters. Only `equals` looks at the letters.'),
    look(J`
String s = " Yes ";
IO.println(s.equals("Yes"));
IO.println(s.trim().equalsIgnoreCase("YES"));`, ['true\ntrue', 'false\nfalse', 'false\ntrue'], 2, 'The spaces count for `equals`. `trim()` removes them, and `equalsIgnoreCase` does not look at capitals.')),
  switch: c('switch', ['if', 'text-equal'], 'A `switch` picks the one case that fits. `default` catches everything else. Good for a list of fixed answers.',
    look(J`
String day = "Sun";
String plan = switch (day) {
    case "Sat", "Sun" -> "rest";
    default -> "work";
};
IO.println(plan);`, ['work', 'rest', 'rest\nwork'], 1, 'Two values can share one case. Only one arrow is taken.'),
    look(J`
int code = 404;
String text = switch (code) {
    case 200 -> "ok";
    case 500 -> "server";
    default -> "other";
};
IO.println(text);`, ['server', 'other', 'ok'], 1, 'No case is 404, so `default` answers.')),
  while: c('while', ['if', 'variable'], 'The block repeats as long as the condition is true. Java asks before every round. Something in the block must change the answer, or it never ends.',
    look(J`
int n = 1;
while (n < 10) {
    n = n * 3;
}
IO.println(n);`, ['9', '27', '10'], 1, '1, 3, 9: still under 10, so one more round: 27. Now the answer is no.'),
    look(J`
int n = 5;
while (n < 3) {
    IO.println("in");
    n++;
}
IO.println("out");`, ['in\nout', 'out', 'in'], 1, 'The question comes first. 5 is not under 3, so the block never runs.')),
  for: c('Counting with for', ['while'], '`for (start; question; step)`. From 0 with `<` the number in the middle is the number of rounds.',
    look(J`
for (int i = 2; i < 5; i++) {
    IO.print(i + " ");
}`, ['2 3 4 5', '2 3 4', '3 4 5'], 1, 'It starts at 2 and stops before 5.'),
    look(J`
for (int i = 10; i > 0; i -= 4) {
    IO.print(i + " ");
}`, ['10 6 2', '10 6 2 -2', '10 6'], 0, 'After 2 comes −2, and that is no longer above 0.')),
  total: c('Adding up in a loop', ['for'], 'Make the box for the total before the loop, add inside it, and use it after it.',
    look(J`
int sum = 0;
for (int i = 1; i <= 3; i++) {
    sum = i;
}
IO.println(sum);`, ['6', '3', '0'], 1, '`sum = i` replaces. To add you need `sum += i`.'),
    look(J`
int count = 0;
for (int i = 1; i <= 6; i++) {
    if (i % 2 == 0) count++;
}
IO.println(count);`, ['3', '12', '6'], 0, '2, 4 and 6 are even. We count them, we do not add them.')),
  'off-by-one': c('The first and the last place', ['for'], 'Places go from 0 to `length() - 1`. A loop over all of them uses `<`, never `<=`.',
    look(J`
String s = "java";
IO.println(s.charAt(1));
IO.println(s.charAt(s.length() - 1));`, ['j\na', 'a\na', 'a\nv'], 1, 'Place 1 is the second letter. The last place is 3, one less than the length.'),
    look(J`
int rounds = 0;
for (int i = 3; i <= 7; i++) {
    rounds++;
}
IO.println(rounds);`, ['4', '5', '7'], 1, '3, 4, 5, 6, 7: with both ends included it is 7 − 3 + 1.')),
  nested: c('A loop in a loop', ['for'], 'For each round of the outer loop the inner loop runs completely. The rounds multiply.',
    look(J`
int n = 0;
for (int a = 0; a < 3; a++) {
    for (int b = 0; b < 4; b++) {
        n++;
    }
}
IO.println(n);`, ['7', '12', '4'], 1, '3 times 4 rounds.'),
    look(J`
for (int a = 1; a <= 2; a++) {
    for (int b = 1; b <= a; b++) {
        IO.print(b);
    }
    IO.println();
}`, ['1\n12', '1\n2', '12\n12'], 0, 'The inner loop goes only up to `a`: first 1, then 1 and 2.')),
  search: c('Searching with break', ['for', 'if'], '`break` leaves the loop at once. A boolean remembers if you found it. “Not found” is certain only after the loop.',
    look(J`
for (int i = 5; i < 20; i++) {
    if (i % 6 == 0) {
        IO.println(i);
        break;
    }
}`, ['6', '6\n12\n18', '5'], 0, '6 is the first that fits. After `break` nobody looks at 12.'),
    look(J`
boolean found = false;
for (int i = 1; i <= 3; i++) {
    if (i == 7) found = true;
}
IO.println(found ? "yes" : "no");`, ['yes', 'no', 'no\nno\nno'], 1, 'The loop never meets 7. The answer comes once, after the loop.')),
  method: c('Writing and calling a method', ['print'], 'Write it once next to `main`, and call it with its name and brackets. A method that nobody calls never runs.',
    look(J`
void main() {
    IO.println("a");
    b();
    IO.println("c");
}

void b() { IO.println("b"); }

void d() { IO.println("d"); }`, ['a\nb\nc\nd', 'a\nb\nc', 'a\nc\nb'], 1, 'Nobody calls `d`, so it never runs.'),
    look(J`
void main() {
    two();
    two();
}

void two() {
    IO.print("x");
    IO.print("y");
}`, ['xy', 'xyxy', 'xxyy'], 1, 'Each call runs the whole block from top to bottom.')),
  parameter: c('Parameters', ['method', 'variable'], 'The values of the call go into the parameters by position. The types and the number of values must fit.',
    look(J`
void main() {
    minus(3, 10);
}

void minus(int a, int b) {
    IO.println(a - b);
}`, ['7', '-7', '13'], 1, 'The first value goes into `a`: 3 − 10.'),
    look(J`
void main() {
    int x = 1;
    show(x + 1);
    IO.println(x);
}

void show(int n) {
    IO.println(n);
}`, ['2\n1', '2\n2', '1\n1'], 0, 'Java calculates `x + 1` and passes 2. `x` itself does not change.')),
  return: c('return', ['method', 'parameter'], '`return` hands a value back to the place of the call and ends the method. Print shows it to a person, return gives it to the program.',
    look(J`
void main() {
    int r = f(3);
    IO.println(r + 1);
}

int f(int n) {
    return n * n;
}`, ['9', '10', '9\n10'], 1, '`f` gives back 9 and prints nothing.'),
    look(J`
void main() {
    IO.println(sign(-2));
}

String sign(int n) {
    if (n < 0) return "minus";
    return "plus";
}`, ['minus\nplus', 'minus', 'plus'], 1, 'After the first `return` the method is over.')),
  scope: c('Where a variable lives', ['method', 'variable'], 'A variable is visible only inside the braces where it was made. Every method has its own boxes, even with equal names.',
    look(J`
void main() {
    int n = 1;
    change(n);
    IO.println(n);
}

void change(int n) {
    n = 100;
}`, ['100', '1', '101'], 1, '`change` has its own `n`, a copy.'),
    look(J`
if (true) {
    int a = 1;
}
IO.println(a);`, ['It prints 1', 'It does not start: `a` is not known there', 'It prints 0'], 1, '`a` ended at the closing brace. Make it before the `if`.', { q: 'What happens?', fixed: true, breaks: 5 })),
  test: c('Tests: expected and actual', ['return', 'bounds'], 'Call the code with a known value and compare with what the rule says. The best values are on the edges.',
    look(J`
void main() {
    IO.println(free(100) == true ? "OK" : "FAIL");
    IO.println(free(99) == false ? "OK" : "FAIL");
}

boolean free(int order) {
    return order > 100;
}`, ['OK\nOK', 'FAIL\nOK', 'OK\nFAIL'], 1, 'The rule was “from 100”. `> 100` forgets the edge, and the first test shows it.'),
    look(J`
void main() {
    int got = half(7);
    int want = 3;
    IO.println(got == want ? "OK" : "FAIL: " + got);
}

int half(int n) {
    return n / 2;
}`, ['OK', 'FAIL: 3.5', 'FAIL: 4'], 0, '7 / 2 between whole numbers is 3.')),
  split: c('Small methods that work together', ['return', 'logic'], 'Give each small question its own method. The big one then reads like the rule: `longEnough(p) && hasDigit(p)`.',
    look(J`
void main() {
    IO.println(ok(5) + " " + ok(20));
}

boolean ok(int n) { return positive(n) && small(n); }
boolean positive(int n) { return n > 0; }
boolean small(int n) { return n < 10; }`, ['true true', 'true false', 'false true'], 1, '20 is positive, but not small.'),
    look(J`
void main() {
    IO.println(allEven("2468") + " " + allEven("2478"));
}

boolean allEven(String s) {
    for (int i = 0; i < s.length(); i++) {
        if (s.charAt(i) % 2 != 0) return false;
    }
    return true;
}`, ['true false', 'true true', 'false false'], 0, 'One odd digit is enough for `return false`. `return true` waits until all are seen.')),
  list: c('Lists', ['off-by-one'], '`add` puts one at the end, `get(0)` reads the first, `size()` counts. The last place is `size() - 1`.',
    look(J`
List<Integer> a = new ArrayList<>();
a.add(5);
a.add(8);
IO.println(a.size() + " " + a.get(0));`, ['2 5', '1 5', '2 8'], 0, 'Two items. Place 0 is the first.'),
    look(J`
List<String> a = List.of("x", "y", "z");
IO.println(a.get(a.size() - 1));`, ['y', 'z', '3'], 1, 'Size 3, so the last place is 2.')),
  'for-each': c('For each item', ['list', 'total'], 'Read `for (int p : prices)` as “for each p in prices”. Use it when you want every value and not its place.',
    look(J`
for (String s : List.of("a", "bb", "ccc")) {
    IO.print(s.length() + " ");
}`, ['a bb ccc', '1 2 3', '0 1 2'], 1, '`s` is the text itself. We print its length.'),
    look(J`
int best = 0;
for (int n : List.of(4, 9, 6)) {
    if (n > best) best = n;
}
IO.println(best);`, ['6', '9', '19'], 1, 'Keep the best so far: 4, then 9. 6 does not beat it.')),
  'change-list': c('Changing a list', ['list'], '`remove` closes the gap. `List.of` makes a list that cannot change: copy it with `new ArrayList<>(...)` first.',
    look(J`
List<String> a = new ArrayList<>(List.of("x", "y", "z"));
a.remove("x");
IO.println(a.get(0) + " " + a.size());`, ['x 2', 'y 2', 'y 3'], 1, 'The others move one place to the front.'),
    look(J`
List<String> a = new ArrayList<>(List.of("x"));
a.add(0, "w");
a.set(1, "q");
IO.println(a);`, ['[w, q]', '[w, x, q]', '[q, w]'], 0, '`add(0, …)` puts it in front. `set(1, …)` replaces the x.')),
  map: c('Maps', ['list'], '`put` stores or replaces, `get` finds by key or gives `null`. `getOrDefault(key, 0)` avoids the `null`.',
    look(J`
Map<String, Integer> m = new HashMap<>();
m.put("a", 1);
m.put("a", 5);
IO.println(m.size() + " " + m.get("a"));`, ['2 1', '1 5', '1 6'], 1, 'A key is there only once. The second `put` replaces the value.'),
    look(J`
Map<String, Integer> m = new HashMap<>();
for (String s : List.of("x", "y", "x")) {
    m.put(s, m.getOrDefault(s, 0) + 1);
}
IO.println(m.get("x") + " " + m.get("z"));`, ['2 null', '1 0', '2 0'], 0, 'x came twice. z was never stored, so `get` gives `null`.')),
  records: c('Records', ['parameter', 'list'], 'A record joins values that belong together. Make one with `new`, and read a part with its name and brackets: `d.price()`.',
    look(J`
void main() {
    Point p = new Point(2, 7);
    IO.println(p.y() - p.x());
}

record Point(int x, int y) { }`, ['5', '-5', '9'], 0, '`y` is 7 and `x` is 2.'),
    look(J`
void main() {
    IO.println(new Pet("Rex", 3).equals(new Pet("Rex", 3)));
}

record Pet(String name, int age) { }`, ['false', 'true', 'Rex 3'], 1, 'Two records are equal when all their parts are equal.')),
  'word-count': c('Cut text and count', ['map', 'for-each'], '`split(" ")` cuts text into an array. Count with a map, then look for the best in a second loop.',
    look(J`
String[] p = "a;b;c".split(";");
IO.println(p.length + p[1]);`, ['3b', '5a', '2b'], 0, 'Three parts, and place 1 is the second. Number + text is glued.'),
    look(J`
Map<String, Integer> n = new TreeMap<>();
for (String w : "B b a".toLowerCase().split(" ")) {
    n.put(w, n.getOrDefault(w, 0) + 1);
}
IO.println(n);`, ['{a=1, b=2}', '{B=1, b=1, a=1}', '{b=2, a=1}'], 0, 'Small letters first, so B and b count together. A `TreeMap` keeps the keys sorted.')),
  class: c('Classes and objects', ['method', 'variable'], 'A class is the plan, an object is made from it with `new`. Every object has its own fields.',
    look(J`
void main() {
    Box a = new Box();
    Box b = new Box();
    a.n = 5;
    IO.println(b.n);
}

class Box { int n = 1; }`, ['5', '1', '6'], 1, '`a` and `b` are two boxes. Changing one does not touch the other.'),
    look(J`
void main() {
    Step s = new Step();
    s.go();
    s.go();
    IO.println(s.at);
}

class Step {
    int at = 10;
    void go() { at += 5; }
}`, ['15', '20', '10'], 1, 'The field remembers between the calls: 10, 15, 20.')),
  constructor: c('Constructors and this', ['class', 'parameter'], 'The constructor runs at `new` and fills the fields. `this.ml = ml` means: my field gets the value of the parameter.',
    look(J`
void main() {
    IO.println(new Cat("Tom").name);
}

class Cat {
    String name;
    Cat(String name) { name = name; }
}`, ['Tom', 'null', 'name'], 1, 'Without `this` the parameter is copied into itself. The field stays empty: `null`.'),
    look(J`
void main() {
    Room r = new Room(4, 5);
    IO.println(r.area());
}

class Room {
    int a, b;
    Room(int a, int b) { this.a = a; this.b = b; }
    int area() { return a * b; }
}`, ['20', '0', '9'], 0, 'The constructor filled both fields, so `area` has something to work with.')),
  private: c('Private fields', ['class', 'if'], '`private` closes a field, so that others must use your methods. There you check the rule.',
    look(J`
void main() {
    Tank t = new Tank();
    t.fill(80);
    t.fill(80);
    IO.println(t.level());
}

class Tank {
    private int litres = 0;
    void fill(int n) { if (litres + n <= 100) litres += n; }
    int level() { return litres; }
}`, ['160', '80', '100'], 1, 'The second `fill` would go over 100, so it is refused completely.'),
    look(J`
void main() {
    Score s = new Score();
    s.add(-5);
    s.add(3);
    IO.println(s.get());
}

class Score {
    private int points = 0;
    void add(int n) { if (n > 0) points += n; }
    int get() { return points; }
}`, ['-2', '3', '0'], 1, 'The method lets only positive numbers in.')),
  throw: c('Throwing an exception', ['private', 'if'], '`throw new IllegalArgumentException("...")` stops the method at once. Check first, change afterwards, and say what was wrong.',
    look(J`
void main() {
    try {
        pay(-1);
        IO.println("paid");
    } catch (IllegalArgumentException e) {
        IO.println(e.getMessage());
    }
}

void pay(int n) {
    if (n < 0) throw new IllegalArgumentException("negative: " + n);
    IO.println("ok");
}`, ['ok\npaid', 'negative: -1', 'negative: -1\npaid'], 1, 'After `throw` nothing else in `pay` runs, and “paid” is skipped too.'),
    look(J`
void main() {
    int n = 5;
    try {
        n = check(-3);
    } catch (IllegalArgumentException e) { }
    IO.println(n);
}

int check(int x) {
    if (x < 0) throw new IllegalArgumentException();
    return x;
}`, ['-3', '5', '0'], 1, 'The method never gave a value back, so `n` keeps the old one.')),
  interface: c('Interfaces', ['class'], 'An interface is a promise without code. Every class that `implements` it answers in its own way.',
    look(J`
void main() {
    Shape s = new Square(3);
    IO.println(s.area());
}

interface Shape { int area(); }

class Square implements Shape {
    int a;
    Square(int a) { this.a = a; }
    public int area() { return a * a; }
}`, ['3', '9', '0'], 1, 'The box is a `Shape`, but the object in it is a `Square`, and the object answers.'),
    look(J`
void main() {
    int sum = 0;
    for (Coin c : List.of(new One(), new Five(), new One())) sum += c.value();
    IO.println(sum);
}

interface Coin { int value(); }
class One implements Coin { public int value() { return 1; } }
class Five implements Coin { public int value() { return 5; } }`, ['3', '7', '11'], 1, '1 + 5 + 1. The loop does not need to know which coin it holds.')),
  'objects-together': c('Objects that use each other', ['private', 'records', 'list'], 'Ask: who has the data? That object should do the work. An object can keep a private list of others.',
    look(J`
void main() {
    Team t = new Team();
    t.join("Ana");
    t.join("Dan");
    t.join("Ana");
    IO.println(t.size());
}

class Team {
    private Set<String> names = new HashSet<>();
    void join(String n) { names.add(n); }
    int size() { return names.size(); }
}`, ['3', '2', '1'], 1, 'A set keeps each value only once.'),
    look(J`
void main() {
    Cart c = new Cart();
    c.add(new Line("Tea", 7, 2));
    c.add(new Line("Pie", 10, 1));
    IO.println(c.total());
}

record Line(String name, int price, int pieces) {
    int sum() { return price * pieces; }
}

class Cart {
    private List<Line> lines = new ArrayList<>();
    void add(Line l) { lines.add(l); }
    int total() {
        int t = 0;
        for (Line l : lines) t += l.sum();
        return t;
    }
}`, ['17', '24', '34'], 1, 'Each line knows its own sum: 14 and 10.')),
  reference: c('References', ['list', 'class'], '`b = a` copies the arrow, not the object. Both names show the same thing. A real copy is `new ArrayList<>(a)`.',
    look(J`
List<Integer> a = new ArrayList<>(List.of(1));
List<Integer> b = new ArrayList<>(a);
b.add(2);
IO.println(a.size() + " " + b.size());`, ['2 2', '1 2', '1 1'], 1, 'This time it is a real copy, so `a` does not change.'),
    look(J`
void main() {
    List<String> names = new ArrayList<>();
    fill(names);
    IO.println(names.size());
}

void fill(List<String> list) {
    list.add("Ana");
}`, ['0', '1', 'null'], 1, 'The method got a copy of the arrow, and it points to the same list.')),
  catch: c('try and catch', ['throw', 'input'], 'At the first error Java leaves the `try` and goes to the fitting `catch`. Then the program goes on. Ask for `null` before you use the dot.',
    look(J`
int n = 1;
try {
    n = 2;
    n = Integer.parseInt("x");
    n = 3;
} catch (NumberFormatException e) {
    IO.println("oops");
}
IO.println(n);`, ['oops\n1', 'oops\n2', 'oops\n3'], 1, 'The 2 was stored before the error. The 3 was never reached.'),
    look(J`
String s = null;
if (s == null || s.isEmpty()) {
    IO.println("nothing");
} else {
    IO.println(s.length());
}`, ['It crashes', 'nothing', '0'], 1, 'With `||` Java stops at the first true, so `s.isEmpty()` is never called on `null`.')),
  recursion: c('Recursion', ['return', 'if'], 'A stop for the smallest case, and a step that asks the same question for something smaller. Each call waits for the one inside.',
    look(J`
void main() {
    IO.println(f(4));
}

int f(int n) {
    if (n <= 1) return 1;
    return n * f(n - 1);
}`, ['10', '24', '4'], 1, '4 × 3 × 2 × 1.'),
    look(J`
void main() {
    count(3);
}

void count(int n) {
    if (n == 0) return;
    count(n - 1);
    IO.print(n);
}`, ['321', '123', '0123'], 1, 'The print comes after the inner call, so the smallest one prints first.')),
  binary: c('Bits and overflow', ['type'], 'Each place in binary is worth twice the one to its right. An `int` ends at 2,147,483,647 and then falls over to negative. `long` is bigger.',
    look(J`
IO.println(Integer.toBinaryString(6));
IO.println(Integer.toBinaryString(8));`, ['110\n1000', '101\n1000', '110\n111'], 0, '6 = 4 + 2. 8 is the next power of two, so it needs a new place.'),
    look(J`
int a = 2000000000;
IO.println(a + a > 0);
IO.println(2L * a > 0);`, ['true\ntrue', 'false\ntrue', 'false\nfalse'], 1, '4 billion does not fit into an `int`, so it falls over to negative. With `2L` Java calculates in `long`.')),
  decimals: c('Decimals are almost exact', ['type', 'expr'], 'Never compare doubles with `==`. Count money in whole bani or cents.',
    look(J`
IO.println(0.1 + 0.1 + 0.1 == 0.3);
IO.println(0.5 + 0.25 == 0.75);`, ['true\ntrue', 'false\ntrue', 'false\nfalse'], 1, '0.1 has no end in binary. 0.5 and 0.25 are powers of two, so they are exact.'),
    look(J`
int bani = 1999;
IO.println(bani / 100 + " lei " + bani % 100 + " bani");`, ['19 lei 99 bani', '19.99 lei 0 bani', '20 lei 99 bani'], 0, 'Division for the lei, remainder for the bani, and nothing gets lost.')),
  robust: c('Data that is not clean', ['catch', 'word-count'], 'For each line: is the shape right, is the type right, does the value make sense? Put the `try` inside the loop, and report what you skip.',
    look(J`
int good = 0;
for (String s : List.of("1", "", "3")) {
    if (s.isEmpty()) continue;
    good++;
}
IO.println(good);`, ['1', '2', '3'], 1, '`continue` skips only this round. The loop goes on with "3".'),
    look(J`
IO.println("a;b;c".split(";").length);
IO.println("a".split(";").length);`, ['3\n1', '3\n0', '2\n0'], 0, 'Without a `;` the whole text is one part. So ask for the number of parts before you use `parts[1]`.')),
  steps: c('Counting steps (Big O)', ['nested', 'map'], 'Ask how the work grows with the data. One loop is O(n), a loop in a loop is O(n²), halving is O(log n), a map lookup is O(1).',
    look(J`
int steps = 0;
for (int i = 0; i < 50; i++) steps++;
for (int i = 0; i < 50; i++) steps++;
IO.println(steps);`, ['2500', '100', '50'], 1, 'One after the other adds: O(n). Only loops inside each other multiply.'),
    look(J`
int n = 20;
int steps = 0;
for (int i = 0; i < n; i++) {
    for (int j = i + 1; j < n; j++) steps++;
}
IO.println(steps);`, ['400', '190', '20'], 1, 'n(n − 1) / 2 = 190. Half of n², but still O(n²).')),
  'binary-search': c('Binary search', ['while', 'off-by-one'], 'Sorted data only. Look at the middle, throw away the wrong half, repeat while `low <= high`.',
    look(J`
int low = 0, high = 9;
int mid = (low + high) / 2;
IO.println(mid);
low = mid + 1;
IO.println((low + high) / 2);`, ['4\n7', '5\n7', '4\n6'], 0, '9 / 2 is 4. Then the right half goes from 5 to 9, and its middle is 7.'),
    look(J`
int n = 64;
int steps = 0;
while (n > 1) { n /= 2; steps++; }
IO.println(steps);`, ['32', '6', '63'], 1, '64, 32, 16, 8, 4, 2, 1: six cuts.')),
  sorting: c('Swapping and sorting', ['nested', 'list'], 'A swap needs a third box. After one bubble pass the largest is at the end. In real work use `list.sort` or `Collections.sort`.',
    look(J`
int[] a = {4, 2, 3, 1};
for (int i = 0; i < 3; i++) {
    if (a[i] > a[i + 1]) { int t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; }
}
IO.println(Arrays.toString(a));`, ['[1, 2, 3, 4]', '[2, 3, 1, 4]', '[2, 4, 3, 1]'], 1, 'One pass brings only the largest to its place.'),
    look(J`
List<String> a = new ArrayList<>(List.of("10", "9", "2"));
Collections.sort(a);
IO.println(a);`, ['[2, 9, 10]', '[10, 2, 9]', '[9, 2, 10]'], 1, 'These are texts, so Java sorts letter by letter: “1” comes before “2”.')),
  stack: c('Stack and queue', ['list'], 'A stack is a pile: last in, first out (`push`, `pop`). A queue is a line: first in, first out (`add`, `remove`).',
    look(J`
Deque<Integer> s = new ArrayDeque<>();
s.push(1);
s.push(2);
s.pop();
s.push(3);
IO.println(s.pop() + " " + s.pop());`, ['3 1', '1 3', '3 2'], 0, 'The 2 is gone. On top is 3, and below it is 1.'),
    look(J`
Deque<Integer> q = new ArrayDeque<>();
q.add(1);
q.add(2);
q.add(3);
IO.println(q.remove() + " " + q.size());`, ['3 2', '1 2', '1 3'], 1, 'A line: the first to come is the first to go.')),
  streams: c('Streams and lambdas', ['for-each', 'return'], '`filter` keeps what fits, `map` changes each one, `toList()` collects. `x -> x * 2` is a small method without a name.',
    look(J`
IO.println(List.of(1, 2, 3, 4).stream().filter(n -> n % 2 == 0).map(n -> n * 10).toList());`, ['[20, 40]', '[10, 30]', '[2, 4]'], 0, 'First only the even ones, then each one times 10.'),
    look(J`
IO.println(Stream.of("b", "a", "c").sorted().limit(2).toList());`, ['[b, a]', '[a, b]', '[a, b, c]'], 1, 'Sorted first, then the first two.')),
  'two-sum': c('Remember what you have seen', ['map', 'steps'], 'When a second loop only searches, remember the values in a map or a set instead. Look first, store after.',
    look(J`
Set<Integer> seen = new HashSet<>();
for (int n : new int[]{3, 5, 3}) {
    IO.print(seen.add(n) + " ");
}`, ['true true true', 'true true false', 'false false true'], 1, '`add` answers `false` when the value was already there.'),
    look(J`
Set<Integer> seen = new HashSet<>();
int pairs = 0;
for (int n : new int[]{5, 5, 2}) {
    if (seen.contains(10 - n)) pairs++;
    seen.add(n);
}
IO.println(pairs);`, ['0', '1', '2'], 1, 'The second 5 finds the first one. The first 5 did not find itself, because we look before we store.')),
};
