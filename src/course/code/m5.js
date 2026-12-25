import { look, mission, project, uni } from './kit.js';

const J = String.raw;
export default [
mission('list', 'Many values, one name', 5, 'list', {
  look: look(J`
List<String> queue = new ArrayList<>();
queue.add("Ana");
queue.add("Dan");
queue.add("Mia");
IO.println(queue.get(1));
IO.println(queue.size());`, ['Ana\n3', 'Dan\n3', 'Dan\n2'], 1, 'Places start at 0, so place 1 is the second person. `size()` counts all of them.'),
  idea: 'A [[list]] keeps many values in order.\n\n- `new ArrayList<>()` makes an empty one\n- `add(x)` puts one at the end\n- `get(0)` reads the first\n- `size()` says how many there are\n\n`<String>` says what is inside. For whole numbers write `List<Integer>`.\n\nThe last place is `size() - 1`.',
  change: { task: 'Print the **last** person in the queue. It must still work when somebody else joins.', code: J`
List<String> queue = new ArrayList<>();
queue.add("Ana");
queue.add("Dan");
queue.add("Mia");
IO.println(queue.get(0));`, expected: 'Mia', solution: J`
List<String> queue = new ArrayList<>();
queue.add("Ana");
queue.add("Dan");
queue.add("Mia");
IO.println(queue.get(queue.size() - 1));`, must: [{ re: /size\s*\(\s*\)\s*-\s*1|getLast\s*\(/, msg: 'Right for three people. Use `queue.size() - 1`, so that it works for any number.' }], hint: 'How many are there? One less is the last place.' },
  write: { task: 'Ask `Item? ` again and again and put each answer into a list. An **empty** answer ends it. Then print how many there are and the first one:\n```\n2 items, first: milk\n```', starter: J`
List<String> items = new ArrayList<>();
String item = IO.readln("Item? ");`, cases: [{ input: ['milk', 'bread', ''], expected: 'Item? milk\nItem? bread\nItem?\n2 items, first: milk' }, { input: ['tea', ''], expected: 'Item? tea\nItem?\n1 items, first: tea' }], solution: J`
List<String> items = new ArrayList<>();
String item = IO.readln("Item? ");
while (!item.equals("")) {
    items.add(item);
    item = IO.readln("Item? ");
}
IO.println(items.size() + " items, first: " + items.get(0));`, hints: ['As long as the answer is not empty: add it, then ask again.', '`while (!item.equals(""))` or `while (!item.isEmpty())`'], decoys: ['while (item != "") {', 'IO.println(items.size() + " items, first: " + items.get(1));'] },
  work: '`IndexOutOfBoundsException: Index 3 out of bounds for length 3` is one of the most seen errors in the world. You can now read it: there are 3, and somebody asked for place 3.',
  uni: uni('array and list', 'tablou și listă', 'data', 'An array has a fixed length and sits in one block of memory, so reading any place is one step. An `ArrayList` is an array that moves into a bigger one when it is full.', 'Why is `get(i)` as fast for place 9000 as for place 0?', 'The address is calculated: start plus 9000 times the size of one item. Nothing has to be searched.'),
}),

mission('for-each', 'One after the other', 5, 'for-each', {
  look: look(J`
List<Integer> prices = List.of(9, 14, 7);
int total = 0;
for (int p : prices) {
    total += p;
}
IO.println(total);`, ['3', '9\n23\n30', '30'], 2, 'Read it as “for each `p` in `prices`”. The box `p` is 9, then 14, then 7. The print is after the loop.'),
  idea: 'When you want **every** value and do not need its place, use the short loop:\n\n```\nfor (int p : prices) { ... }\n```\nRead the `:` as “in”. There is no counter, so there is nothing to get wrong.\n\nUse the long `for` when you need the place, for example to print “1. Ana”.',
  change: { task: 'Count only the prices **above 8**. The program counts all.', code: J`
List<Integer> prices = List.of(9, 14, 7, 8);
int count = 0;
for (int p : prices) {
    count++;
}
IO.println(count);`, expected: '2', solution: J`
List<Integer> prices = List.of(9, 14, 7, 8);
int count = 0;
for (int p : prices) {
    if (p > 8) {
        count++;
    }
}
IO.println(count);`, must: [{ re: /if\s*\(/, msg: 'Let an `if` inside the loop decide.' }], hint: 'An `if` around `count++`. 8 is not above 8.' },
  write: { task: 'Write `int longest(List<String> words)`. It returns the **length** of the longest word. For an empty list it returns 0.', starter: J`
void main() {
    IO.println(longest(List.of("tea", "espresso", "milk")));
}`, checks: 'Lab.check("tea, espresso, milk", 8, () -> longest(List.of("tea", "espresso", "milk"))); Lab.check("the longest is the first", 5, () -> longest(List.of("latte", "tea"))); Lab.check("an empty list", 0, () -> longest(List.of()));', solution: J`
void main() {
    IO.println(longest(List.of("tea", "espresso", "milk")));
}

int longest(List<String> words) {
    int best = 0;
    for (String w : words) {
        if (w.length() > best) {
            best = w.length();
        }
    }
    return best;
}`, hints: ['Keep the best length so far. Start with 0.', 'For each word: is it longer than the best? Then it is the new best.'], decoys: ['if (w.length() < best) {', 'best = words.size();'] },
  work: 'Go through all, keep the best so far: that finds the slowest request, the newest order, the highest score. You will use it for the rest of your life.',
  uni: uni('traversal', 'parcurgere', 'data', 'To traverse means to visit each element once. For a list there is one natural order. For trees and graphs there are several, and each has a name.', 'Why start the search for a maximum with the first element, not with 0?', 'If all numbers are negative, 0 would win although it is not in the list. For lengths 0 is safe.'),
}),

mission('change-list', 'Lists that change', 6, 'change-list', {
  look: look(J`
List<String> todo = new ArrayList<>(List.of("wash", "cook", "read"));
todo.remove("cook");
todo.add(0, "sleep");
IO.println(todo);
IO.println(todo.contains("cook"));`, ['[sleep, wash, read]\nfalse', '[wash, read, sleep]\nfalse', '[sleep, read]\ntrue'], 0, '`remove` closes the gap. `add(0, ...)` puts the new one in front, and all the others move one place.'),
  idea: 'More tools for a list:\n\n- `remove("cook")` removes the first one that is equal\n- `add(0, x)` puts it in front\n- `set(0, x)` replaces\n- `contains(x)` asks if it is there\n\n`List.of(...)` makes a list that **cannot change**. To change it, copy it: `new ArrayList<>(List.of(...))`.',
  change: { task: 'This program crashes with `UnsupportedOperationException`. The list is fixed. Make a copy that can change.', code: J`
List<String> menu = List.of("tea", "cake");
menu.add("soup");
IO.println(menu);`, expected: '[tea, cake, soup]', solution: J`
List<String> menu = new ArrayList<>(List.of("tea", "cake"));
menu.add("soup");
IO.println(menu);`, must: [{ re: /ArrayList/, msg: 'Copy the fixed list into a new `ArrayList`.' }], hint: 'Put `new ArrayList<>( ... )` around `List.of(...)`.' },
  write: { task: 'Write `List<Integer> without(List<Integer> numbers, int bad)`. It returns a **new** list with everything except `bad`. The old list must stay as it is.', starter: J`
void main() {
    IO.println(without(List.of(4, 0, 7, 0), 0));
}`, checks: 'Lab.check("without 0", List.of(4, 7), () -> without(List.of(4, 0, 7, 0), 0)); Lab.check("nothing to remove", List.of(1, 2), () -> without(List.of(1, 2), 9)); Lab.check("all removed", List.of(), () -> without(List.of(5, 5), 5)); Lab.check("the old list stays", List.of(1, 2, 1), () -> { List<Integer> a = new ArrayList<>(List.of(1, 2, 1)); without(a, 1); return a; });', solution: J`
void main() {
    IO.println(without(List.of(4, 0, 7, 0), 0));
}

List<Integer> without(List<Integer> numbers, int bad) {
    List<Integer> result = new ArrayList<>();
    for (int n : numbers) {
        if (n != bad) {
            result.add(n);
        }
    }
    return result;
}`, hints: ['Do not remove from the old list. Start a new empty one and add what you want to keep.', 'Keep a number when `n != bad`.'], decoys: ['if (n == bad) {', 'numbers.remove(n);'] },
  work: 'Removing from a list while you walk through it skips items or crashes with `ConcurrentModificationException`. Building a new list is the calm solution.',
  uni: uni('mutable and immutable', 'mutabil și imutabil', 'oop', 'An immutable object never changes after it is made. `String` is one: `toUpperCase()` gives you a new text. Immutable things can be shared without fear.', 'What does `s.trim();` alone on a line do?', 'Nothing useful. The new text is thrown away. You need `s = s.trim();`.'),
}),

mission('map', 'Look it up', 6, 'map', {
  look: look(J`
Map<String, Integer> prices = new HashMap<>();
prices.put("tea", 7);
prices.put("cake", 14);
prices.put("tea", 8);
IO.println(prices.get("tea"));
IO.println(prices.size());
IO.println(prices.get("soup"));`, ['7\n3\n0', '8\n2\nnull', '8\n3\nnull'], 1, 'Each key is there only once. The second `put` replaces the 7. For a key that is not there you get `null`: nothing.'),
  idea: 'A [[map]] is a phone book: you know the name and get the number.\n\n- `put(key, value)` stores or replaces\n- `get(key)` finds it at once, or gives `null`\n- `getOrDefault(key, 0)` gives 0 instead of `null`\n- `containsKey(key)` asks\n\n`Map<String, Integer>`: the key is text, the value a whole number.',
  change: { task: 'For an unknown drink the program prints `null lei`. Make it print `0 lei`.', code: J`
Map<String, Integer> prices = new HashMap<>();
prices.put("tea", 7);
String drink = IO.readln("Drink? ");
IO.println(prices.get(drink) + " lei");`, cases: [{ input: ['milk'], expected: 'Drink? milk\n0 lei' }, { input: ['tea'], expected: 'Drink? tea\n7 lei' }], solution: J`
Map<String, Integer> prices = new HashMap<>();
prices.put("tea", 7);
String drink = IO.readln("Drink? ");
IO.println(prices.getOrDefault(drink, 0) + " lei");`, hint: 'There is a `get` with a value for “not there”.' },
  write: { task: 'Count votes. Write `Map<String, Integer> count(List<String> votes)`. For `tea, cake, tea` it returns tea → 2 and cake → 1.', starter: J`
void main() {
    IO.println(count(List.of("tea", "cake", "tea")));
}`, checks: 'Lab.check("tea, cake, tea", Map.of("tea", 2, "cake", 1), () -> count(List.of("tea", "cake", "tea"))); Lab.check("no votes", Map.of(), () -> count(List.of())); Lab.check("three times the same", Map.of("a", 3), () -> count(List.of("a", "a", "a")));', solution: J`
void main() {
    IO.println(count(List.of("tea", "cake", "tea")));
}

Map<String, Integer> count(List<String> votes) {
    Map<String, Integer> result = new HashMap<>();
    for (String v : votes) {
        result.put(v, result.getOrDefault(v, 0) + 1);
    }
    return result;
}`, hints: ['For each vote: how many has it so far? Store one more.', '`result.getOrDefault(v, 0) + 1` is the new number.'], decoys: ['result.put(v, 1);', 'result.put(v, result.get(v) + 1);'] },
  work: 'JSON objects, configuration files, web headers: all of them are maps. “Which key is missing?” is a question you will ask every week.',
  uni: uni('hash table', 'tabelă de dispersie', 'data', 'The key is turned into a number, its hash. The number says in which drawer to look. So a map finds one of a million keys in about one step.', 'What happens when two keys land in the same drawer?', 'A collision. Both stay in the drawer, and `equals` decides which one you meant.'),
}),

mission('records', 'Values that belong together', 6, 'records', {
  look: look(J`
void main() {
    Drink a = new Drink("Tea", 7);
    Drink b = new Drink("Tea", 7);
    IO.println(a.name() + " " + a.price());
    IO.println(a.equals(b));
    IO.println(a);
}

record Drink(String name, int price) { }`, ['Tea 7\ntrue\nDrink[name=Tea, price=7]', 'Tea 7\nfalse\nDrink', 'name price\ntrue\nDrink[name=Tea, price=7]'], 0, 'A record brings its own reading methods, its own `equals`, and a readable text when you print it.'),
  idea: 'A name and a price belong together. A [[record]] makes one value of them:\n\n```\nrecord Drink(String name, int price) { }\n```\n`new Drink("Tea", 7)` makes one. `d.price()` reads a part.\n\nNow a list can hold whole drinks: `List<Drink>`. That is better than two lists that must stay in step.',
  change: { task: 'Add a third part to the record: `boolean hot`. Then print `Tea true`.', code: J`
void main() {
    Drink d = new Drink("Tea", 7);
    IO.println(d.name());
}

record Drink(String name, int price) { }`, expected: 'Tea true', solution: J`
void main() {
    Drink d = new Drink("Tea", 7, true);
    IO.println(d.name() + " " + d.hot());
}

record Drink(String name, int price, boolean hot) { }`, must: [{ re: /\.\s*hot\s*\(\s*\)/, msg: 'Read it from the record: `d.hot()`.' }], hint: 'Three places change: the record, the `new`, and the print.' },
  write: { task: 'Write `String cheapest(List<Drink> menu)`. It returns the **name** of the cheapest drink. The list has at least one.', starter: J`
void main() {
    IO.println(cheapest(List.of(new Drink("Latte", 14), new Drink("Tea", 7), new Drink("Juice", 12))));
}

record Drink(String name, int price) { }`, checks: 'Lab.check("the middle one", "Tea", () -> cheapest(List.of(new Drink("Latte", 14), new Drink("Tea", 7), new Drink("Juice", 12)))); Lab.check("the first one", "Water", () -> cheapest(List.of(new Drink("Water", 3), new Drink("Tea", 7)))); Lab.check("only one", "Tea", () -> cheapest(List.of(new Drink("Tea", 7))));', solution: J`
void main() {
    IO.println(cheapest(List.of(new Drink("Latte", 14), new Drink("Tea", 7), new Drink("Juice", 12))));
}

record Drink(String name, int price) { }

String cheapest(List<Drink> menu) {
    Drink best = menu.get(0);
    for (Drink d : menu) {
        if (d.price() < best.price()) {
            best = d;
        }
    }
    return best.name();
}`, hints: ['The “best so far” is a whole `Drink` this time. Start with the first one.', 'Compare `d.price() < best.price()`, and return `best.name()`.'], decoys: ['Drink best = 0;', 'if (d.price() > best.price()) {'] },
  work: 'A test user, an order, an answer from an API: a small record gives such data a shape and a name. The typing mistakes move from the run to the compiler.',
  uni: uni('composite data type', 'tip de date compus', 'data', 'C calls it `struct`, databases call it a row, Java calls it a record. It joins several fields of different types into one value.', 'What is the difference between a list and a record?', 'A list has any number of values of the same type. A record has a fixed set of named parts, and their types can differ.'),
}),

mission('word-count', 'Checkpoint: the busiest word', 8, 'word-count', {
  look: look(J`
String text = "to be or not to be";
String[] words = text.split(" ");
IO.println(words.length);
IO.println(words[words.length - 1]);`, ['6\nbe', '18\ne', '5\nbe'], 0, '`split(" ")` cuts the text at every space and gives you an array with 6 words. The last one is at `length - 1`.'),
  idea: '`split(" ")` makes an [[array]] of words. An array is a list with a fixed length. It uses `words[0]` and `words.length`, with no brackets after `length`.\n\nThe short loop works on it too: `for (String w : words)`.\n\nThen: count with a map, find the best with a loop. You know every piece of this.',
  change: { task: '`Tea` and `tea` are counted as two words. Make the whole text small letters **before** it is cut.', code: J`
Map<String, Integer> count = new TreeMap<>();
for (String w : "Tea or tea".split(" ")) {
    count.put(w, count.getOrDefault(w, 0) + 1);
}
IO.println(count);`, expected: '{or=1, tea=2}', solution: J`
Map<String, Integer> count = new TreeMap<>();
for (String w : "Tea or tea".toLowerCase().split(" ")) {
    count.put(w, count.getOrDefault(w, 0) + 1);
}
IO.println(count);`, must: [{ re: /toLowerCase/, msg: 'Use `toLowerCase()`.' }], hint: 'You can chain it: `"...".toLowerCase().split(" ")`.' },
  write: { task: 'Write `String busiest(String text)`. It returns the word that appears most often, in small letters. If two are equal, the one that came **first** in the text wins.', starter: J`
void main() {
    IO.println(busiest("Tea is tea and cake is cake but tea wins"));
}`, checks: 'Lab.check("tea wins", "tea", () -> busiest("Tea is tea and cake is cake but tea wins")); Lab.check("a tie: the first one", "b", () -> busiest("b a a b")); Lab.check("one word", "hi", () -> busiest("Hi"));', solution: J`
void main() {
    IO.println(busiest("Tea is tea and cake is cake but tea wins"));
}

String busiest(String text) {
    String[] words = text.toLowerCase().split(" ");
    Map<String, Integer> count = new HashMap<>();
    for (String w : words) {
        count.put(w, count.getOrDefault(w, 0) + 1);
    }
    String best = words[0];
    for (String w : words) {
        if (count.get(w) > count.get(best)) {
            best = w;
        }
    }
    return best;
}`, hints: ['Two loops, one after the other: first count everything, then look for the best.', 'In the second loop go through `words` again, not through the map. So you keep the order of the text.', 'With `>` the earlier word stays when two are equal.'], decoys: ['if (count.get(w) >= count.get(best)) {', 'count.put(w, 1);'] },
  work: 'Change “word” to “error message” and you have a tool that says which error appears most in a log. You will build it in module 8.',
  uni: uni('frequency table', 'vector de frecvență', 'data', 'Count first, decide later. One pass over the data to count, one to find the answer: 2n steps, instead of comparing every word with every other.', 'Why does a `HashMap` not keep the order in which you added things?', 'It sorts the keys into drawers by hash. `LinkedHashMap` keeps the order of adding, `TreeMap` keeps the keys sorted.'),
}),

project('project-barber', 'Project: Barber bookings', 25, {
  goal: 'The brain of a booking page: which hours are free, who comes when, and never two people at the same time. The shop and the people are invented.',
  starter: J`
void main() {
    IO.println("Snip & Go");
}`,
  steps: [
    { title: 'The free hours', task: 'Write `List<Integer> freeHours(Map<Integer, String> book)`. The shop is open from **9 to 16** (the last cut starts at 16). An hour is free when it is not a key in `book`.', checks: 'Lab.check("an empty book", List.of(9, 10, 11, 12, 13, 14, 15, 16), () -> freeHours(new TreeMap<>())); Lab.check("9 and 12 are taken", List.of(10, 11, 13, 14, 15, 16), () -> freeHours(new TreeMap<>(Map.of(9, "Ana", 12, "Dan"))));', solution: J`
void main() {
    IO.println("Snip & Go");
    Map<Integer, String> book = new TreeMap<>();
    book.put(10, "Ana");
    IO.println("Free: " + freeHours(book));
}

List<Integer> freeHours(Map<Integer, String> book) {
    List<Integer> free = new ArrayList<>();
    for (int h = 9; h <= 16; h++) {
        if (!book.containsKey(h)) {
            free.add(h);
        }
    }
    return free;
}`, hint: 'Loop from 9 to 16 and add the hour when `!book.containsKey(h)`.' },
    { title: 'Book it', task: 'Write `boolean reserve(Map<Integer, String> book, int hour, String name)`. If the hour is free **and** inside the opening hours, store it and return `true`. If not, change nothing and return `false`.', checks: 'Lab.check("a free hour", true, () -> reserve(new TreeMap<>(), 9, "Ana")); Lab.check("it is stored", "Ana", () -> { Map<Integer, String> b = new TreeMap<>(); reserve(b, 9, "Ana"); return b.get(9); }); Lab.check("already taken", "false Ana", () -> { Map<Integer, String> b = new TreeMap<>(Map.of(9, "Ana")); boolean ok = reserve(b, 9, "Dan"); return ok + " " + b.get(9); }); Lab.check("too early", false, () -> reserve(new TreeMap<>(), 8, "Ana")); Lab.check("too late", false, () -> reserve(new TreeMap<>(), 17, "Ana")); Lab.check("the last hour", true, () -> reserve(new TreeMap<>(), 16, "Ana"));', solution: J`
void main() {
    IO.println("Snip & Go");
    Map<Integer, String> book = new TreeMap<>();
    IO.println(reserve(book, 10, "Ana"));
    IO.println(reserve(book, 10, "Dan"));
    IO.println("Free: " + freeHours(book));
}

boolean reserve(Map<Integer, String> book, int hour, String name) {
    if (!freeHours(book).contains(hour)) {
        return false;
    }
    book.put(hour, name);
    return true;
}

List<Integer> freeHours(Map<Integer, String> book) {
    List<Integer> free = new ArrayList<>();
    for (int h = 9; h <= 16; h++) {
        if (!book.containsKey(h)) {
            free.add(h);
        }
    }
    return free;
}`, hint: 'You already have the answer to “is it free?”: `freeHours(book).contains(hour)`.' },
    { title: 'The plan for the wall', task: 'Write `String plan(Map<Integer, String> book)`. It returns one line for each booking, each ended with `\\n`:\n```\n9:00 Ana\n12:00 Dan\n```\nWithout bookings it returns `No bookings\\n`.', checks: 'Lab.check("two bookings", "9:00 Ana\\n12:00 Dan\\n", () -> plan(new TreeMap<>(Map.of(12, "Dan", 9, "Ana")))); Lab.check("nobody", "No bookings\\n", () -> plan(new TreeMap<>()));', solution: J`
void main() {
    IO.println("Snip & Go");
    Map<Integer, String> book = new TreeMap<>();
    reserve(book, 12, "Dan");
    reserve(book, 9, "Ana");
    IO.print(plan(book));
}

String plan(Map<Integer, String> book) {
    if (book.isEmpty()) {
        return "No bookings\n";
    }
    String text = "";
    for (int h : book.keySet()) {
        text += h + ":00 " + book.get(h) + "\n";
    }
    return text;
}

boolean reserve(Map<Integer, String> book, int hour, String name) {
    if (!freeHours(book).contains(hour)) {
        return false;
    }
    book.put(hour, name);
    return true;
}

List<Integer> freeHours(Map<Integer, String> book) {
    List<Integer> free = new ArrayList<>();
    for (int h = 9; h <= 16; h++) {
        if (!book.containsKey(h)) {
            free.add(h);
        }
    }
    return free;
}`, hint: '`for (int h : book.keySet())` goes through the hours. A `TreeMap` keeps them sorted.' },
    { title: 'Make it a program', task: 'In `main`, ask `Hour? `. An empty answer prints the plan and ends. For a number ask `Name? ` and answer `Booked` or `Sorry, not free`. Then ask for the next hour.', cases: [{ input: ['12', 'Dan', '9', 'Ana', '12', 'Mia', ''], expected: 'Snip & Go\nHour? 12\nName? Dan\nBooked\nHour? 9\nName? Ana\nBooked\nHour? 12\nName? Mia\nSorry, not free\nHour?\n9:00 Ana\n12:00 Dan' }, { input: [''], expected: 'Snip & Go\nHour?\nNo bookings' }], solution: J`
void main() {
    IO.println("Snip & Go");
    Map<Integer, String> book = new TreeMap<>();
    String hour = IO.readln("Hour? ");
    while (!hour.isEmpty()) {
        String name = IO.readln("Name? ");
        if (reserve(book, Integer.parseInt(hour), name)) {
            IO.println("Booked");
        } else {
            IO.println("Sorry, not free");
        }
        hour = IO.readln("Hour? ");
    }
    IO.print(plan(book));
}

String plan(Map<Integer, String> book) {
    if (book.isEmpty()) {
        return "No bookings\n";
    }
    String text = "";
    for (int h : book.keySet()) {
        text += h + ":00 " + book.get(h) + "\n";
    }
    return text;
}

boolean reserve(Map<Integer, String> book, int hour, String name) {
    if (!freeHours(book).contains(hour)) {
        return false;
    }
    book.put(hour, name);
    return true;
}

List<Integer> freeHours(Map<Integer, String> book) {
    List<Integer> free = new ArrayList<>();
    for (int h = 9; h <= 16; h++) {
        if (!book.containsKey(h)) {
            free.add(h);
        }
    }
    return free;
}`, hint: 'Ask once before the loop and once at its end, as in the shopping list.' },
  ],
  work: 'Double booking is the classic bug of every booking page. You solved it in one place, `reserve`, and you have a check for it.',
  more: ['Cancel a booking by name.', 'Two barbers: each has their own book.', 'A long cut that takes two hours in a row.'],
}),
];
