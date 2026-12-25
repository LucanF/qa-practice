import { look, mission, project, uni } from './kit.js';

const J = String.raw;
export default [
mission('steps', 'Count the steps', 6, 'steps', {
  look: look(J`
void main() {
    IO.println(pairs(10));
    IO.println(pairs(100));
}

int pairs(int n) {
    int steps = 0;
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            steps++;
        }
    }
    return steps;
}`, ['10\n100', '20\n200', '100\n10000'], 2, 'Ten times more data, but a **hundred** times more work. That is what a loop in a loop does.'),
  idea: 'Fast or slow is not about seconds. It is about how the work **grows** with the data. Say there are n items:\n\n- O(1): always the same, like `map.get`\n- O(log n): half each time\n- O(n): one loop\n- O(n²): a loop in a loop\n\nThis is [[Big O|big-o]]. Small details do not count, only the shape.',
  change: { task: 'Each pair is compared twice, and each item with itself. Start `j` **after** `i`. For 10 items 45 steps are left.', code: J`
void main() {
    int n = 10;
    int steps = 0;
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            steps++;
        }
    }
    IO.println(steps);
}`, expected: '45', solution: J`
void main() {
    int n = 10;
    int steps = 0;
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            steps++;
        }
    }
    IO.println(steps);
}`, must: [{ re: /for[\s\S]*for/, msg: 'Keep the two loops.' }], hint: '`int j = i + 1`' },
  write: { task: 'Write `boolean hasDouble(List<Integer> numbers)`: is any number there twice? Use **one** loop and a `Set<Integer> seen`. `seen.add(x)` returns `false` when `x` was already in it.', starter: J`
void main() {
    IO.println(hasDouble(List.of(4, 8, 15, 8)));
}`, expected: 'true', checks: 'Lab.check("no doubles", false, () -> hasDouble(List.of(1, 2, 3))); Lab.check("empty", false, () -> hasDouble(List.of())); Lab.check("20,000 numbers", false, () -> { List<Integer> big = new ArrayList<>(); for (int i = 0; i < 20000; i++) big.add(i); return hasDouble(big); });', solution: J`
void main() {
    IO.println(hasDouble(List.of(4, 8, 15, 8)));
}

boolean hasDouble(List<Integer> numbers) {
    Set<Integer> seen = new HashSet<>();
    for (int n : numbers) {
        if (!seen.add(n)) {
            return true;
        }
    }
    return false;
}`, mustNot: [{ re: /for[\s\S]*for/, msg: 'It is right, but with two loops. For 20,000 numbers that is 400 million steps. Use a set.' }], hints: ['Remember what you have seen. For each number: was it there before?', '`if (!seen.add(n)) return true;`'], decoys: ['if (seen.add(n)) {', 'List<Integer> seen = new ArrayList<>();'] },
  work: 'The page is fast with 20 test rows and dead with 20,000 real ones. Ask early how much data there will be, and test with that much.',
  uni: uni('time complexity', 'complexitatea timpului de execuție', 'data', 'Big O keeps the fastest growing part and drops constants. n²/2 − n/2 is O(n²). It says how the work grows, not how long it takes.', 'What is the complexity of one loop after another, both over n items?', 'O(n). n + n = 2n, and the 2 is dropped. Only nested loops multiply.'),
}),

mission('binary-search', 'Cut it in half', 7, 'binary-search', {
  look: look(J`
int n = 1000;
int steps = 0;
while (n > 1) {
    n = n / 2;
    steps++;
}
IO.println(steps);`, ['500', '9', '999'], 1, 'After 9 halvings only 1 of 1,000 is left. For a million it takes 19. Halving is incredibly strong.'),
  idea: 'Open a dictionary in the middle. Is your word before or after? Throw away the wrong half. Repeat.\n\nThat is [[binary search]]. It needs **sorted** data.\n\nKeep two borders, `low` and `high`. Look at the middle: too small, then `low = mid + 1`; too big, then `high = mid - 1`. When the borders cross, it is not there.',
  change: { task: 'The search does not find the **last** number. When `low` and `high` meet, one place is still unchecked. Fix the condition of the loop.', code: J`
void main() {
    IO.println(find(new int[]{2, 5, 8, 12}, 12));
}

int find(int[] a, int x) {
    int low = 0;
    int high = a.length - 1;
    while (low < high) {
        int mid = (low + high) / 2;
        if (a[mid] == x) return mid;
        if (a[mid] < x) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}`, expected: '3', checks: 'Lab.check("not there", -1, () -> find(new int[]{2, 5, 8, 12}, 7)); Lab.check("only one", 0, () -> find(new int[]{4}, 4));', solution: J`
void main() {
    IO.println(find(new int[]{2, 5, 8, 12}, 12));
}

int find(int[] a, int x) {
    int low = 0;
    int high = a.length - 1;
    while (low <= high) {
        int mid = (low + high) / 2;
        if (a[mid] == x) return mid;
        if (a[mid] < x) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}`, hint: 'The loop must also run when `low` and `high` are equal.' },
  write: { task: 'A version of an app is broken. `ok[i]` says if version `i` was fine: first all `true`, then all `false`. Write `int firstBad(boolean[] ok)`: the first broken version, found by halving. If none is broken, return `ok.length`.', starter: J`
void main() {
    IO.println(firstBad(new boolean[]{true, true, true, false, false}));
}`, expected: '3', checks: 'Lab.check("all fine", 2, () -> firstBad(new boolean[]{true, true})); Lab.check("all broken", 0, () -> firstBad(new boolean[]{false, false, false})); Lab.check("empty", 0, () -> firstBad(new boolean[]{})); Lab.check("only the last", 4, () -> firstBad(new boolean[]{true, true, true, true, false}));', solution: J`
void main() {
    IO.println(firstBad(new boolean[]{true, true, true, false, false}));
}

int firstBad(boolean[] ok) {
    int low = 0;
    int high = ok.length;
    while (low < high) {
        int mid = (low + high) / 2;
        if (ok[mid]) {
            low = mid + 1;
        } else {
            high = mid;
        }
    }
    return low;
}`, must: [{ re: /\/\s*2/, msg: 'Right answer. Now cut the search in half each time: `(low + high) / 2`.' }], hints: ['The answer is somewhere from 0 to `ok.length`. These are your borders.', 'If `mid` is fine, the first bad one is after it: `low = mid + 1`. If it is broken, it may be this one: `high = mid`.', 'When the borders meet, you have it: `return low;`'], decoys: ['high = mid - 1;', 'while (low <= high) {'] },
  work: 'This is exactly what `git bisect` does: 1,000 commits, one of them broke the app, and you find it with 10 tests.',
  uni: uni('divide and conquer', 'divide et impera', 'data', 'Split the problem, solve the parts, join the results. Binary search, merge sort and quicksort all belong to this family.', 'Why is the complexity of binary search O(log n)?', 'Each step halves what is left. log₂ n is the number of times you can halve n until 1 remains.'),
}),

mission('sorting', 'Put them in order', 7, 'sorting', {
  look: look(J`
int[] a = {3, 1, 2};
for (int i = 0; i < a.length - 1; i++) {
    if (a[i] > a[i + 1]) {
        int keep = a[i];
        a[i] = a[i + 1];
        a[i + 1] = keep;
    }
}
IO.println(Arrays.toString(a));`, ['[1, 2, 3]', '[1, 3, 2]', '[3, 1, 2]'], 0, 'The 3 is swapped with 1, then with 2, and lands at the end. One pass was enough here. In general it is not.'),
  idea: 'To swap two values you need a third box, or one of them is lost.\n\n[[Bubble sort]]: compare neighbours, swap when they are wrong, walk to the end. The largest is now last. Repeat, and after n − 1 passes everything is in order.\n\nIt is slow, O(n²), but you can see every step. In real work use `Collections.sort` or `list.sort(...)`.',
  change: { task: 'The swap loses a number: the result is `[5, 5]`. Add the third box.', code: J`
int[] a = {9, 5};
a[0] = a[1];
a[1] = a[0];
IO.println(Arrays.toString(a));`, expected: '[5, 9]', solution: J`
int[] a = {9, 5};
int keep = a[0];
a[0] = a[1];
a[1] = keep;
IO.println(Arrays.toString(a));`, hint: 'Save `a[0]` before you write over it.' },
  write: { task: 'Write `void sort(int[] a)` with your own loops. It sorts the array **in place**, from small to large.', starter: J`
void main() {
    int[] a = {5, 2, 9, 1};
    sort(a);
    IO.println(Arrays.toString(a));
}`, expected: '[1, 2, 5, 9]', checks: 'Lab.check("the worst order", "[1, 2, 3, 4]", () -> { int[] a = {4, 3, 2, 1}; sort(a); return Arrays.toString(a); }); Lab.check("equal numbers", "[1, 2, 2]", () -> { int[] a = {2, 1, 2}; sort(a); return Arrays.toString(a); }); Lab.check("empty", "[]", () -> { int[] a = {}; sort(a); return Arrays.toString(a); });', solution: J`
void main() {
    int[] a = {5, 2, 9, 1};
    sort(a);
    IO.println(Arrays.toString(a));
}

void sort(int[] a) {
    for (int pass = 0; pass < a.length; pass++) {
        for (int i = 0; i < a.length - 1; i++) {
            if (a[i] > a[i + 1]) {
                int keep = a[i];
                a[i] = a[i + 1];
                a[i + 1] = keep;
            }
        }
    }
}`, mustNot: [{ re: /Arrays\s*\.\s*sort|Collections/, msg: 'Java can do it for you, of course. This once, do it by hand.' }], hints: ['You have one pass already: it is in the first example of this mission.', 'Put a second loop around it that repeats the pass `a.length` times.'], decoys: ['for (int i = 0; i < a.length; i++) {', 'if (a[i] < a[i + 1]) {'] },
  work: 'You will never write a sort at work. But “sorted” is a rule that you test: equal values, empty list, capital letters, `10` before `9` when numbers are text.',
  uni: uni('sorting algorithms', 'algoritmi de sortare', 'data', 'Bubble, selection and insertion sort are O(n²). Merge sort and quicksort are O(n log n) on average. Java uses a merge sort variant for objects, because it is stable: equal items keep their order.', 'Why can no sort based on comparing be faster than O(n log n)?', 'There are n! possible orders, and each comparison only halves them. log₂(n!) is about n log n.'),
}),

mission('stack', 'Last in, first out', 7, 'stack', {
  look: look(J`
Deque<String> pages = new ArrayDeque<>();
pages.push("home");
pages.push("menu");
pages.push("tea");
IO.println(pages.pop());
IO.println(pages.peek());
IO.println(pages.size());`, ['home\nmenu\n2', 'tea\nmenu\n2', 'tea\nmenu\n3'], 1, '`pop` takes the newest off the pile. `peek` only looks at the top. This is your Back button.'),
  idea: 'A [[stack]] is a pile: `push` puts on top, `pop` takes the top. **Last in, first out.** Undo, the Back button, and the call stack work like this.\n\nA [[queue]] is a line at the till: **first in, first out**. `add` goes to the end, `remove` takes the front.\n\nIn Java, `ArrayDeque` can be both.',
  change: { task: 'Customers should be served in the order they came: `Ana` first. It is a pile now. Make it a line: use `add` instead of `push`.', code: J`
Deque<String> line = new ArrayDeque<>();
line.push("Ana");
line.push("Dan");
IO.println(line.remove());`, expected: 'Ana', solution: J`
Deque<String> line = new ArrayDeque<>();
line.add("Ana");
line.add("Dan");
IO.println(line.remove());`, must: [{ re: /\.\s*add\s*\([\s\S]*\.\s*add\s*\(|addLast[\s\S]*addLast/, msg: 'Use `add` for both, so that everybody goes to the end.' }], hint: 'Two words change.' },
  write: { task: 'Write `boolean balanced(String code)`: does every `(` and `{` have its partner, in the right order? `({})` is fine. `({)}` and `(` are not. Ignore all other characters.', starter: J`
void main() {
    IO.println(balanced("f(x) { }"));
    IO.println(balanced("({)}"));
}`, expected: 'true\nfalse', checks: 'Lab.check("one open", false, () -> balanced("(")); Lab.check("one closed", false, () -> balanced(")")); Lab.check("empty", true, () -> balanced("")); Lab.check("deep", true, () -> balanced("{({()})}"));', solution: J`
void main() {
    IO.println(balanced("f(x) { }"));
    IO.println(balanced("({)}"));
}

boolean balanced(String code) {
    Deque<Character> open = new ArrayDeque<>();
    for (char c : code.toCharArray()) {
        if (c == '(' || c == '{') {
            open.push(c);
        }
        if (c == ')' && (open.isEmpty() || open.pop() != '(')) {
            return false;
        }
        if (c == '}' && (open.isEmpty() || open.pop() != '{')) {
            return false;
        }
    }
    return open.isEmpty();
}`, hints: ['Push every opening one. At a closing one, the top of the pile must be its partner.', 'Three ways to fail: the pile is empty, the wrong partner, or something is left at the end.', '`for (char c : code.toCharArray())` goes through the characters.'], decoys: ['return true;', "if (c == ')' && open.pop() != '(') {"] },
  work: 'The compiler does exactly this when it tells you “reached end of file while parsing”: its pile was not empty at the end.',
  uni: uni('stack and queue', 'stivă și coadă', 'data', 'Abstract data types: they are defined by what you can do with them, not by how they are built. Both can be made with an array or with a linked list.', 'Which one do you need for “breadth-first search”?', 'A queue. With a stack the same algorithm becomes depth-first search.'),
}),

mission('streams', 'Say what, not how', 6, 'streams', {
  look: look(J`
List<Integer> prices = List.of(9, 14, 7, 20);
int sum = prices.stream()
    .filter(p -> p > 8)
    .mapToInt(p -> p * 2)
    .sum();
IO.println(sum);`, ['100', '86', '43'], 1, '7 falls out. 9, 14 and 20 are doubled: 18 + 28 + 40 = 86.', { traced: false }),
  idea: 'You know the loop: go through, choose, change, collect. A [[stream]] says the same as a pipeline:\n\n- `filter(x -> ...)` keeps what fits\n- `map(x -> ...)` changes each one\n- `sorted()`, `limit(3)`, `count()`\n- `toList()` collects\n\n`p -> p > 8` is a [[lambda]]: a small method without a name. Read it as “`p` goes to `p > 8`”.',
  change: { task: 'Print only the names with **more than 3 letters**: `[Mara, Radu]`.', code: J`
List<String> names = List.of("Ana", "Mara", "Dan", "Radu");
IO.println(names.stream().toList());`, expected: '[Mara, Radu]', solution: J`
List<String> names = List.of("Ana", "Mara", "Dan", "Radu");
IO.println(names.stream().filter(n -> n.length() > 3).toList());`, must: [{ re: /\.\s*filter\s*\(/, msg: 'Use `filter`.' }], hint: 'Between `stream()` and `toList()`: `.filter(n -> n.length() > 3)`' },
  write: { task: 'Write `List<String> top(List<Drink> menu)`: the names of all drinks **under 15 lei**, in small letters, sorted from A to Z. Use a stream.', starter: J`
void main() {
    IO.println(top(List.of(new Drink("Tea", 7), new Drink("Latte", 15), new Drink("Juice", 12))));
}

record Drink(String name, int price) { }`, expected: '[juice, tea]', checks: 'Lab.check("nothing fits", List.of(), () -> top(List.of(new Drink("Gold", 99)))); Lab.check("three", List.of("a", "b", "c"), () -> top(List.of(new Drink("C", 1), new Drink("A", 2), new Drink("B", 14))));', solution: J`
void main() {
    IO.println(top(List.of(new Drink("Tea", 7), new Drink("Latte", 15), new Drink("Juice", 12))));
}

record Drink(String name, int price) { }

List<String> top(List<Drink> menu) {
    return menu.stream()
        .filter(d -> d.price() < 15)
        .map(d -> d.name().toLowerCase())
        .sorted()
        .toList();
}`, must: [{ re: /\.\s*stream\s*\(/, msg: 'Right result. Now try it with a stream.' }], hints: ['First choose, then change, then sort, then collect.', '`map` turns a `Drink` into its name: `.map(d -> d.name().toLowerCase())`'], decoys: ['.filter(d -> d.price() <= 15)', '.map(d -> d.price())'] },
  work: 'You will read streams in every modern Java project. You do not have to love them. But now you can translate each one back into a loop.',
  uni: uni('functional programming', 'programare funcțională', 'prog', 'Functions are values that you can pass around, and data is not changed but turned into new data. SQL has the same idea: you say what you want, not how to walk through the rows.', 'Match: `filter`, `map`, `sorted`, `limit` and SQL.', '`WHERE`, the columns after `SELECT`, `ORDER BY`, `LIMIT`.'),
}),

mission('two-sum', 'Checkpoint: the interview question', 10, 'two-sum', {
  look: look(J`
Map<Integer, Integer> seenAt = new HashMap<>();
int[] a = {4, 9, 1, 6};
for (int i = 0; i < a.length; i++) {
    int partner = 10 - a[i];
    if (seenAt.containsKey(partner)) {
        IO.println(seenAt.get(partner) + " and " + i);
    }
    seenAt.put(a[i], i);
}`, ['0 and 3\n1 and 2', '1 and 2\n0 and 3', '4 and 6\n9 and 1'], 1, 'At place 2 the 1 needs a 9, seen at place 1. At place 3 the 6 needs a 4, seen at place 0. One loop, no searching.'),
  idea: 'How to answer a coding question, at work or in an interview:\n\n1. Say it again in your own words.\n2. Make examples, with the strange ones: empty, one, equal.\n3. First the **simple** solution, also a slow one.\n4. Then ask: what do I calculate again and again? Remember it, often in a map.\n5. Test it with your examples.',
  change: { task: 'The simple solution finds an item **with itself**: for `{5, 1}` and 10 it says `0 0`. Fix the start of the second loop. No pair: `none`.', code: J`
void main() {
    IO.println(pair(new int[]{5, 1}, 10));
    IO.println(pair(new int[]{4, 9, 1}, 10));
}

String pair(int[] a, int sum) {
    for (int i = 0; i < a.length; i++) {
        for (int j = 0; j < a.length; j++) {
            if (a[i] + a[j] == sum) return i + " " + j;
        }
    }
    return "none";
}`, expected: 'none\n1 2', solution: J`
void main() {
    IO.println(pair(new int[]{5, 1}, 10));
    IO.println(pair(new int[]{4, 9, 1}, 10));
}

String pair(int[] a, int sum) {
    for (int i = 0; i < a.length; i++) {
        for (int j = i + 1; j < a.length; j++) {
            if (a[i] + a[j] == sum) return i + " " + j;
        }
    }
    return "none";
}`, hint: 'You have seen it in “Count the steps”: `j = i + 1`.' },
  write: { task: 'Now the fast one, with **one** loop and a map. `String pair(int[] a, int sum)` returns the two places, the smaller first (`"1 2"`), or `"none"`.', starter: J`
void main() {
    IO.println(pair(new int[]{4, 9, 1}, 10));
}`, expected: '1 2', checks: 'Lab.check("not with itself", "none", () -> pair(new int[]{5, 1}, 10)); Lab.check("two equal numbers", "0 1", () -> pair(new int[]{5, 5}, 10)); Lab.check("empty", "none", () -> pair(new int[]{}, 10)); Lab.check("negative numbers", "0 2", () -> pair(new int[]{-3, 4, 13}, 10));', solution: J`
void main() {
    IO.println(pair(new int[]{4, 9, 1}, 10));
}

String pair(int[] a, int sum) {
    Map<Integer, Integer> seenAt = new HashMap<>();
    for (int i = 0; i < a.length; i++) {
        int partner = sum - a[i];
        if (seenAt.containsKey(partner)) {
            return seenAt.get(partner) + " " + i;
        }
        seenAt.put(a[i], i);
    }
    return "none";
}`, mustNot: [{ re: /for[\s\S]*for/, msg: 'Correct, but O(n²). Remember what you have seen in a map and use one loop.' }], hints: ['For each number: which partner does it need? `sum - a[i]`.', 'Look for the partner **before** you store the number itself. So it never finds itself.'], decoys: ['seenAt.put(i, a[i]);', 'int partner = a[i] - sum;'] },
  work: 'This is one of the most asked interview questions in the world, and you have solved it twice. Say the slow way first, then improve it. That is what they want to hear.',
  uni: uni('space-time tradeoff', 'compromis spațiu-timp', 'data', 'The map needs extra memory, O(n), and saves time: O(n) instead of O(n²). A cache is the same bargain.', 'Is there a solution without extra memory?', 'If the array is sorted: one finger at each end, and move the one that brings the sum closer. O(n) time, O(1) memory.'),
}),

project('project-log', 'Project: Log detective', 30, {
  goal: 'A tool that reads a server log and says what is going on: which errors, how often, and which page is slow. The log is invented, the skill is not.',
  starter: J`
void main() {
    List<String> log = List.of(
        "10:01 INFO /menu 120",
        "10:02 ERROR /pay 3050",
        "10:02 INFO /menu 90",
        "broken line",
        "10:04 ERROR /pay 2900",
        "10:05 ERROR /login 400");
    IO.println(log.size() + " lines");
}`,
  steps: [
    { title: 'One line becomes an object', task: 'A good line has 4 parts: time, level, page, milliseconds. Write a record `Entry(String time, String level, String page, int ms)` and `Entry parse(String line)`. For a line with another number of parts, or without a number at the end, return `null`.', checks: 'Lab.check("a good line", "/pay 3050 ERROR 10:02", () -> { Entry e = parse("10:02 ERROR /pay 3050"); return e.page() + " " + e.ms() + " " + e.level() + " " + e.time(); }); Lab.check("a broken line", null, () -> parse("broken line")); Lab.check("no number", null, () -> parse("10:02 INFO /menu fast"));', solution: J`
void main() {
    List<String> log = List.of(
        "10:01 INFO /menu 120",
        "10:02 ERROR /pay 3050",
        "10:02 INFO /menu 90",
        "broken line",
        "10:04 ERROR /pay 2900",
        "10:05 ERROR /login 400");
    for (String line : log) {
        IO.println(parse(line));
    }
}

record Entry(String time, String level, String page, int ms) { }

Entry parse(String line) {
    String[] p = line.split(" ");
    if (p.length != 4) {
        return null;
    }
    try {
        return new Entry(p[0], p[1], p[2], Integer.parseInt(p[3]));
    } catch (NumberFormatException e) {
        return null;
    }
}`, hint: 'Shape first (`p.length != 4`), then the type (`parseInt` in a `try`). As in “The messy file”.' },
    { title: 'Count the errors', task: 'Write `Map<String, Integer> errors(List<String> log)`: for each page the number of `ERROR` lines. Skip the broken lines.', checks: 'Lab.check("two pages", Map.of("/pay", 2, "/login", 1), () -> errors(List.of("1 ERROR /pay 1", "2 INFO /pay 1", "3 ERROR /login 1", "x", "4 ERROR /pay 1"))); Lab.check("no errors", Map.of(), () -> errors(List.of("1 INFO /pay 1")));', solution: J`
void main() {
    List<String> log = List.of(
        "10:01 INFO /menu 120",
        "10:02 ERROR /pay 3050",
        "10:02 INFO /menu 90",
        "broken line",
        "10:04 ERROR /pay 2900",
        "10:05 ERROR /login 400");
    IO.println(errors(log));
}

record Entry(String time, String level, String page, int ms) { }

Map<String, Integer> errors(List<String> log) {
    Map<String, Integer> count = new TreeMap<>();
    for (String line : log) {
        Entry e = parse(line);
        if (e != null && e.level().equals("ERROR")) {
            count.put(e.page(), count.getOrDefault(e.page(), 0) + 1);
        }
    }
    return count;
}

Entry parse(String line) {
    String[] p = line.split(" ");
    if (p.length != 4) {
        return null;
    }
    try {
        return new Entry(p[0], p[1], p[2], Integer.parseInt(p[3]));
    } catch (NumberFormatException e) {
        return null;
    }
}`, hint: 'Ask `e != null` **first**. With `&&` Java does not look at the second part when the first is false.' },
    { title: 'Find the slow page', task: 'Write `String slowest(List<String> log)`: the page of the entry with the most milliseconds. If there is no good line, return `none`.', checks: 'Lab.check("the slowest", "/b", () -> slowest(List.of("1 INFO /a 5", "2 INFO /b 900", "3 INFO /c 7"))); Lab.check("nothing to read", "none", () -> slowest(List.of("x"))); Lab.check("0 ms counts too", "/a", () -> slowest(List.of("1 INFO /a 0")));', solution: J`
void main() {
    List<String> log = List.of(
        "10:01 INFO /menu 120",
        "10:02 ERROR /pay 3050",
        "10:02 INFO /menu 90",
        "broken line",
        "10:04 ERROR /pay 2900",
        "10:05 ERROR /login 400");
    IO.println(errors(log));
    IO.println("Slowest: " + slowest(log));
}

record Entry(String time, String level, String page, int ms) { }

String slowest(List<String> log) {
    Entry best = null;
    for (String line : log) {
        Entry e = parse(line);
        if (e != null && (best == null || e.ms() > best.ms())) {
            best = e;
        }
    }
    if (best == null) {
        return "none";
    }
    return best.page();
}

Map<String, Integer> errors(List<String> log) {
    Map<String, Integer> count = new TreeMap<>();
    for (String line : log) {
        Entry e = parse(line);
        if (e != null && e.level().equals("ERROR")) {
            count.put(e.page(), count.getOrDefault(e.page(), 0) + 1);
        }
    }
    return count;
}

Entry parse(String line) {
    String[] p = line.split(" ");
    if (p.length != 4) {
        return null;
    }
    try {
        return new Entry(p[0], p[1], p[2], Integer.parseInt(p[3]));
    } catch (NumberFormatException e) {
        return null;
    }
}`, hint: 'The best so far starts as `null`. A new entry wins when there is no best yet, or when it is slower.' },
    { title: 'The report', task: 'Write `String report(List<String> log)`. The pages with errors, **most errors first**, equal ones from A to Z, and then the slowest page. Every line ends with `\\n`:\n```\n/pay: 2 errors\n/login: 1 errors\nslowest: /pay\n```', checks: 'Lab.check("the report", "/pay: 2 errors\\n/a: 1 errors\\n/b: 1 errors\\nslowest: /pay\\n", () -> report(List.of("1 ERROR /b 1", "1 ERROR /a 1", "2 ERROR /pay 90", "3 ERROR /pay 1"))); Lab.check("no errors", "slowest: /a\\n", () -> report(List.of("1 INFO /a 5")));', solution: J`
void main() {
    List<String> log = List.of(
        "10:01 INFO /menu 120",
        "10:02 ERROR /pay 3050",
        "10:02 INFO /menu 90",
        "broken line",
        "10:04 ERROR /pay 2900",
        "10:05 ERROR /login 400");
    IO.print(report(log));
}

record Entry(String time, String level, String page, int ms) { }

String report(List<String> log) {
    Map<String, Integer> count = errors(log);
    List<String> pages = new ArrayList<>(count.keySet());
    pages.sort((a, b) -> count.get(b) - count.get(a));
    String text = "";
    for (String page : pages) {
        text += page + ": " + count.get(page) + " errors\n";
    }
    return text + "slowest: " + slowest(log) + "\n";
}

String slowest(List<String> log) {
    Entry best = null;
    for (String line : log) {
        Entry e = parse(line);
        if (e != null && (best == null || e.ms() > best.ms())) {
            best = e;
        }
    }
    if (best == null) {
        return "none";
    }
    return best.page();
}

Map<String, Integer> errors(List<String> log) {
    Map<String, Integer> count = new TreeMap<>();
    for (String line : log) {
        Entry e = parse(line);
        if (e != null && e.level().equals("ERROR")) {
            count.put(e.page(), count.getOrDefault(e.page(), 0) + 1);
        }
    }
    return count;
}

Entry parse(String line) {
    String[] p = line.split(" ");
    if (p.length != 4) {
        return null;
    }
    try {
        return new Entry(p[0], p[1], p[2], Integer.parseInt(p[3]));
    } catch (NumberFormatException e) {
        return null;
    }
}`, hint: 'A `TreeMap` gives the pages from A to Z. Then `pages.sort((a, b) -> count.get(b) - count.get(a));` puts the most errors first, and equal ones keep their order.' },
  ],
  work: 'You can now read a file line by line, survive the bad ones, count, sort and report. That is a real tool, and a very good thing to talk about in an interview.',
  more: ['Show the average time per page.', 'Find the minute with the most errors.', 'Say “1 error”, not “1 errors”.'],
}),
];
