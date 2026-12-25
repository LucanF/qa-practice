// The "Play" screens of module 5: collections. Kinds in kinds.js.
const J = (s) => s.trim();
export default {
  'code-list': [
    { kind: 'memory', title: 'A queue with numbers', say: 'A [[list]] is a row of places. The first one has the number 0.', code: J(`
List<String> queue = new ArrayList<>();
queue.add("Ana");
queue.add("Dan");
queue.add("Mia");
IO.println(queue.get(1));
IO.println(queue.size());`), steps: [
      { line: 0, q: 'How many people are in a new list?', options: ['0', '1'], a: 0, nudge: 'Nobody has been added yet.', say: 'An empty row, and `queue` points to it.', see: { names: { queue: '#1' }, things: { 1: [] } } },
      { line: 1, q: '`add("Ana")`. Which place does Ana get?', options: ['0', '1'], a: 0, nudge: 'Java starts to count at…', say: 'Place 0.', see: { things: { 1: ['"Ana"'] } } },
      { line: 2, q: '`add("Dan")`. In front of Ana, or behind?', options: ['in front', 'behind'], a: 1, nudge: 'It is a queue. New people go to the end.', say: '`add` always goes to the end. Mia comes next, on place 2.', see: { things: { 1: ['"Ana"', '"Dan"', '"Mia"'] } } },
      { line: 4, q: 'Who is `get(1)`?', options: ['Ana', 'Dan'], a: 1, out: true, nudge: 'Read the small number below the names.', say: 'Place 1 is the **second** person.' },
      { line: 5, q: 'And `size()`?', options: ['3', '2'], a: 0, out: true, nudge: 'Size counts the people. It does not look at the numbers.', say: 'Three people, places 0 to 2.' }] },
    { kind: 'line', title: 'Which places can you open?', say: 'The list has `size() == 4`. Tap every place that exists.', cond: 'i >= 0 && i < 4', v: 'i', from: -1, to: 5, goal: [0, 1, 2, 3], miss: 'Four places, and the first one is 0.', why: 'Place 4 gives the famous `Index 4 out of bounds for length 4`.' },
    { kind: 'knobs', title: 'The last one', say: 'Get the **last** person. It should also work tomorrow, when the queue is longer.', code: 'List<String> q = List.of("Ana", "Dan", "Mia");\nIO.println(q.get({0}));', knobs: [['1', 'q.size() - 2', 'q.size() - 1']], outputs: { 0: 'Dan', 1: 'Dan', 2: 'Mia' }, goal: 'Mia', nudge: { 0: 'Place 1 is the second person.', 1: '3 - 2 = 1. That is one too early.' }, why: 'Three people, last place 2. Always one less than the size.' },
    { kind: 'recap', title: 'The picture, in Java', rows: [{ see: 'An empty row', code: 'new ArrayList<>()' }, { see: 'To the end', code: 'queue.add("Ana");' }, { see: 'The first', code: 'queue.get(0)' }, { see: 'The last', code: 'queue.get(queue.size() - 1)' }] },
  ],

  'code-for-each': [
    { kind: 'boxes', title: 'One after the other', say: 'The belt brings one price after the other. You are the cashier.', code: 'int total = 0;\nfor (int p : List.of(9, 14, 7)) {\n    total += p;\n}\nIO.println(total);', steps: [
      { line: 0, q: 'What is in the jar at the start?', options: ['0', '9'], a: 0, box: 'total', nudge: 'The value stands after the `=`.', say: 'An empty jar.' },
      { line: 1, q: 'The belt starts. What is in `p`?', options: ['0', '9'], a: 1, box: 'p', nudge: '`p` gets the **value** from the list, not its place.', say: 'The first value, right in your hand.' },
      { line: 2, q: 'What is in the jar now?', options: ['9', '14'], a: 0, box: 'total', nudge: '0 + 9.', say: 'Next one, please.' },
      { line: 1, q: 'What is in `p` now?', options: ['14', '1'], a: 0, box: 'p', nudge: 'The next value on the belt.', say: 'Nobody had to count places.' },
      { line: 2, q: 'And in the jar?', options: ['14', '23'], a: 1, box: 'total', nudge: 'There were already 9 in it.', say: 'The 7 comes last. 23 + 7 = 30, and the belt is empty.' },
      { line: 4, q: 'What is printed?', options: ['30', '9, 23, 30'], a: 0, out: true, nudge: 'The print stands after the loop.', say: 'Each value once, in order, and nothing to get wrong.' }] },
    { kind: 'boxes', title: 'King of the hill', say: 'Find the largest. The king stays until somebody **larger** comes.', code: 'int best = 0;\nfor (int n : List.of(5, 3, 8)) {\n    if (n > best) best = n;\n}\nIO.println(best);', steps: [
      { line: 0, q: 'Who is on the hill at the start?', options: ['0', '5'], a: 0, box: 'best', nudge: 'The value stands after the `=`.', say: 'A weak king. Here comes 5.' },
      { line: 2, q: '5 arrives. Who is king now?', options: ['0', '5'], a: 1, box: 'best', nudge: 'Is 5 larger than 0?', say: 'A new king. Here comes 3.' },
      { line: 2, q: '3 arrives. Who is king now?', options: ['5', '3'], a: 0, box: 'best', nudge: 'Is 3 larger than 5?', say: 'The king stays. Here comes 8.' },
      { line: 2, q: '8 arrives. Who is king now?', options: ['5', '8'], a: 1, box: 'best', nudge: 'Is 8 larger than 5?', say: 'And the row is empty.' },
      { line: 4, q: 'What is printed?', options: ['3', '8'], a: 1, out: true, nudge: 'Who is on the hill?', say: 'Slowest request, highest price, newest order: always this game.' }] },
    { kind: 'knobs', title: 'Only some of them', say: 'Count the prices **above 8**. There are two. Set the question.', code: 'int count = 0;\nfor (int p : List.of(9, 14, 7, 8)) {\n    if ({0}) count++;\n}\nIO.println(count);', knobs: [['true', 'p >= 8', 'p > 8']], outputs: { 0: '4', 1: '3', 2: '2' }, goal: '2', nudge: { 0: 'This counts everybody.', 1: 'The 8 is counted too, but 8 is not **above** 8.' }, why: 'A loop, a question, a counter. Half of all reports are made of this.' },
    { kind: 'recap', title: 'The picture, in Java', rows: [{ see: 'For each price in the list', code: 'for (int p : prices)' }, { see: 'Only some', code: 'if (p > 8) count++;' }, { see: 'The king', code: 'if (n > best) best = n;' }, { see: 'When you need the place', code: 'for (int i = 0; …)' }] },
  ],

  'code-change-list': [
    { kind: 'memory', title: 'Move up, please', say: 'Watch the small numbers when somebody leaves the row.', code: J(`
List<String> todo = new ArrayList<>(List.of("wash", "cook", "read"));
todo.remove("cook");
todo.add(0, "sleep");
IO.println(todo);`), steps: [
      { line: 0, q: 'Which place has “read”?', options: ['2', '3'], a: 0, nudge: 'Count from 0.', say: 'Three things, places 0 to 2.', see: { names: { todo: '#1' }, things: { 1: ['"wash"', '"cook"', '"read"'] } } },
      { line: 1, q: '“cook” leaves. Which place has “read” now?', options: ['1', '2'], a: 0, nudge: 'Does the gap stay open?', say: 'The row closes the gap. Everybody behind moves up.', see: { things: { 1: ['"wash"', '"read"'] } } },
      { line: 2, q: '`add(0, "sleep")`. Where does it go?', options: ['to the end', 'to the front'], a: 1, nudge: 'The 0 says which place.', say: 'All the others move back by one.', see: { things: { 1: ['"sleep"', '"wash"', '"read"'] } } },
      { line: 3, q: 'What is printed?', options: ['[sleep, wash, read]', '[wash, read, sleep]'], a: 0, out: true, nudge: 'Read the row from place 0.', say: 'A list keeps its order, and you decide it.' }] },
    { kind: 'knobs', title: 'Printed, or written in pencil?', say: '`List.of` is a printed menu: nobody can add to it. Copy it in pencil, and add the soup.', code: 'List<String> menu = {0};\ntry {\n    menu.add("soup");\n    IO.println(menu);\n} catch (Exception e) {\n    IO.println("printed!");\n}', knobs: [['List.of("tea")', 'new ArrayList<>(List.of("tea"))']], outputs: { 0: 'printed!', 1: '[tea, soup]' }, goal: '[tea, soup]', miss: 'This list can never change. (`try` and `catch` only keep the program alive. You will meet them later.)', why: '`new ArrayList<>( … )` makes a copy that belongs to you.' },
    { kind: 'boxes', title: 'Do not saw off your branch', say: 'Remove every 0 while you walk by place. Watch the second zero.', code: 'List<Integer> a = new ArrayList<>(List.of(0, 0, 7));\nfor (int i = 0; i < a.size(); i++) {\n    if (a.get(i) == 0) a.remove(i);\n}\nIO.println(a);', steps: [
      { line: 1, q: 'Where do you stand first?', options: ['place 0', 'place 1'], a: 0, box: 'i', put: '0', nudge: 'Read the start of the loop.', say: 'There is a 0. Out with it.' },
      { line: 2, q: 'The row moves up. What stands on place 0 now?', options: ['7', 'the second 0'], a: 1, nudge: 'It was on place 1, and moved up by one.', say: 'But the loop goes on to place 1…' },
      { line: 1, q: 'Which one do you look at now?', options: ['the second 0', 'the 7'], a: 1, box: 'i', put: '1', nudge: '`i` is 1. Who stands on place 1?', say: '…and nobody ever looked at the second zero.' },
      { line: 4, q: 'What is printed?', options: ['[7]', '[0, 7]'], a: 1, out: true, nudge: 'One zero was skipped.', say: 'So do not remove while you walk. Build a **new** list with what you want to keep.' }] },
    { kind: 'recap', title: 'The picture, in Java', rows: [{ see: 'Take it out', code: 'todo.remove("cook");' }, { see: 'Put it in front', code: 'todo.add(0, "sleep");' }, { see: 'Is it there?', code: 'todo.contains("cook")' }, { see: 'A copy in pencil', code: 'new ArrayList<>(list)' }] },
  ],

  'code-map': [
    { kind: 'memory', title: 'The price list', say: 'In a [[map]] you do not look by number. You look by **name**.', code: J(`
Map<String, Integer> prices = new HashMap<>();
prices.put("tea", 7);
prices.put("cake", 14);
prices.put("tea", 8);
IO.println(prices.get("tea"));
IO.println(prices.get("soup"));`), steps: [
      { line: 1, q: '`put("tea", 7)`. What is the name to look for?', options: ['tea', '7'], a: 0, nudge: 'First the key, then the value.', say: 'The key is on the left, the value on the right.', see: { names: { prices: '#1' }, things: { 1: { map: { tea: 7 } } } } },
      { line: 2, q: 'Cake comes in. How many lines has the list now?', options: ['1', '2'], a: 1, nudge: 'It is a new name.', say: 'Each name has its own line.', see: { things: { 1: { map: { tea: 7, cake: 14 } } } } },
      { line: 3, q: '`put("tea", 8)`. What happens?', options: ['a second tea', 'tea is 8 now'], a: 1, nudge: 'Each key exists only once.', say: 'The old price is gone. No doubles in a map.', see: { things: { 1: { map: { tea: 8, cake: 14 } } } } },
      { line: 4, q: '`get("tea")`?', options: ['7', '8'], a: 1, out: true, nudge: 'Look at the list on the right.', say: 'Found at once, without a loop.' },
      { line: 5, q: 'And `get("soup")`?', options: ['0', 'null'], a: 1, out: true, nudge: 'Soup is not on the list. 0 would mean: soup is free.', say: '`null` means: there is nothing.' }] },
    { kind: 'sort', title: 'List or map?', say: 'Ask yourself: do I look by **place**, or by **name**?', bins: ['List', 'Map'], about: ['by place, in order', 'by name'], items: [{ text: 'The queue at the till', bin: 0, why: 'Who is first, who is next: that is an order.' }, { text: 'Phone numbers of friends', bin: 1, why: 'You know the name and want the number.' }, { text: 'The steps of a recipe', bin: 0, why: 'First, second, third.' }, { text: 'Price of each drink', bin: 1, why: 'You know the drink and want the price.' }], why: 'If you walk through a list to find one name, you probably wanted a map.' },
    { kind: 'boxes', title: 'Count the votes', say: 'The most useful trick with a map: what was there, plus one.', code: 'Map<String, Integer> votes = new HashMap<>();\nfor (String v : List.of("tea", "tea")) {\n    int before = votes.getOrDefault(v, 0);\n    votes.put(v, before + 1);\n}\nIO.println(votes);', steps: [
      { line: 2, q: 'The first “tea”. It is not in the map yet. What is `before`?', options: ['null', '0'], a: 1, box: 'before', nudge: '`getOrDefault(v, 0)`: if there is nothing, take the 0.', say: 'No crash, just 0.' },
      { line: 3, q: 'What goes into the map for tea?', options: ['0', '1'], a: 1, box: 'tea', nudge: 'Before, plus one.', say: 'One vote.' },
      { line: 2, q: 'The second “tea”. What is `before` now?', options: ['1', '0'], a: 0, box: 'before', nudge: 'Tea is in the map already.', say: 'The map remembers.' },
      { line: 3, q: 'What goes into the map?', options: ['1', '2'], a: 1, box: 'tea', nudge: 'Before, plus one.', say: 'Two votes.' },
      { line: 5, q: 'What is printed?', options: ['{tea=2}', '{tea=1, tea=1}'], a: 0, out: true, nudge: 'Each key exists only once.', say: 'It works the same way for words, errors and orders.' }] },
    { kind: 'recap', title: 'The picture, in Java', rows: [{ see: 'Write a line', code: 'prices.put("tea", 7);' }, { see: 'Look it up', code: 'prices.get("tea")' }, { see: 'Nothing there? Take 0', code: 'prices.getOrDefault("soup", 0)' }, { see: 'One more', code: 'm.put(v, m.getOrDefault(v, 0) + 1);' }] },
  ],

  'code-records': [
    { kind: 'spot', title: 'Two lists out of step', say: 'Names and prices in two lists. Somebody removed a name, and forgot the price.', rows: ['names  = [Tea,  Cake, Soup]', 'prices = [7, |9,| |14,| |18|]', '', 'Coffee (9 lei) is off the menu.'], message: true, asks: [{ q: 'Which price should have gone too? Tap it.', a: '1.1', say: 'Now cake costs 9 and soup 14. Nobody gets an error, and everybody gets the wrong price.', nudge: 'Read the last line.' }] },
    { kind: 'memory', title: 'One thing with two parts', say: 'A [[record]] ties the name and the price together. They can never lose each other.', code: J(`
record Drink(String name, int price) { }

void main() {
    Drink d = new Drink("Tea", 7);
    IO.println(d.price());
    IO.println(d);
}`), steps: [
      { line: 3, q: '`new Drink("Tea", 7)`. What lands in `price`?', options: ['"Tea"', '7'], a: 1, nudge: 'In the same order as in the record: name, then price.', say: 'One card, two parts.', see: { names: { d: '#1' }, things: { 1: { is: 'Drink', name: '"Tea"', price: 7 } } } },
      { line: 4, q: '`d.price()` reads one part. What comes out?', options: ['7', 'Tea 7'], a: 0, out: true, nudge: 'Only the part after the dot.', say: 'The dot means “of this one”.' },
      { line: 5, q: 'And the whole card?', options: ['Drink[name=Tea, price=7]', 'Tea'], a: 0, out: true, nudge: 'A record knows how to show itself.', say: 'Very handy in an error message of a test.' }] },
    { kind: 'sort', title: 'List, map, or record?', say: 'You know three ways to keep things together now. Which one fits?', bins: ['List', 'Map', 'record'], about: ['many of the same', 'name → value', 'one thing, fixed parts'], items: [{ text: 'A user with name, age and city', bin: 2, why: 'One thing with three fixed parts of different types.' }, { text: 'All orders of today', bin: 0, why: 'Many things of the same kind.' }, { text: 'City → number of customers', bin: 1, why: 'You look by name and find a number.' }, { text: 'An answer with status and text', bin: 2, why: 'One thing with two fixed parts.' }], why: 'And they mix: a `List<Drink>` is a list of records. You will see it everywhere.' },
    { kind: 'recap', title: 'The picture, in Java', rows: [{ see: 'The shape of the card', code: 'record Drink(String name, int price) { }' }, { see: 'Fill one in', code: 'new Drink("Tea", 7)' }, { see: 'Read a part', code: 'd.price()' }, { see: 'A pile of cards', code: 'List<Drink>' }] },
  ],

  'code-word-count': [
    { kind: 'memory', title: 'Scissors for text', say: '`split(" ")` cuts at every space and gives you an [[array]].', code: J(`
String text = "to be or not";
String[] words = text.split(" ");
IO.println(words.length);
IO.println(words[words.length - 1]);`), steps: [
      { line: 0, q: 'How many texts are there now?', options: ['1', '4'], a: 0, nudge: 'It is one text. The spaces are characters like all others.', say: 'One long text.', see: { names: { text: '#1' }, things: { 1: ['"to be or not"'] } } },
      { line: 1, q: 'Cut at each space. How many pieces?', options: ['3', '4'], a: 1, nudge: 'Three cuts make…', say: 'Three cuts, four pieces. The old text stays whole.', see: { names: { words: '#2' }, things: { 2: ['"to"', '"be"', '"or"', '"not"'] } } },
      { line: 2, q: '`words.length`?', options: ['4', '12'], a: 0, out: true, nudge: 'It counts the pieces, not the letters.', say: 'For an array: `length` without brackets.' },
      { line: 3, q: 'And the last one?', options: ['or', 'not'], a: 1, out: true, nudge: 'Length minus one is place 3.', say: 'The same rule as in every list.' }] },
    { kind: 'knobs', title: 'Tea is not tea', say: 'For Java, `Tea` and `tea` are two words. Make them one: print **{or=1, tea=2}**.', code: 'Map<String, Integer> m = new TreeMap<>();\nfor (String w : "Tea or tea"{0}.split(" ")) {\n    m.put(w, m.getOrDefault(w, 0) + 1);\n}\nIO.println(m);', knobs: [['', '.trim()', '.toLowerCase()']], outputs: { 0: '{Tea=1, or=1, tea=1}', 1: '{Tea=1, or=1, tea=1}', 2: '{or=1, tea=2}' }, goal: '{or=1, tea=2}', nudge: { 0: 'Three different words. The capital makes the difference.', 1: '`trim` cuts spaces at the ends. The problem is the capital.' }, why: 'First clean, then count. If you do it the other way round, it is too late.' },
    { kind: 'boxes', title: 'Who wins a tie?', say: '`b` and `a` both appear twice. The first one in the text should win.', code: 'Map<String, Integer> count = Map.of("b", 2, "a", 2);\nString best = "b";\nfor (String w : List.of("b", "a")) {\n    if (count.get(w) > count.get(best)) best = w;\n}\nIO.println(best);', steps: [
      { line: 1, q: 'Who is king at the start?', options: ['a', 'b'], a: 1, box: 'best', nudge: 'Read the line.', say: 'The first word of the text.' },
      { line: 3, q: '`a` has 2 as well. Is 2 `>` 2?', options: ['true', 'false'], a: 1, nudge: '2 is not more than 2.', say: 'So the king stays.' },
      { line: 5, q: 'What is printed?', options: ['a', 'b'], a: 1, out: true, nudge: 'Who is still king?', say: 'With `>=` the **last** one would win. One sign decides who wins a tie.' }] },
    { kind: 'recap', title: 'The whole tool', rows: [{ see: 'Clean and cut', code: 'text.toLowerCase().split(" ")' }, { see: 'Count', code: 'm.put(w, m.getOrDefault(w, 0) + 1);' }, { see: 'Look for the king', code: 'if (m.get(w) > m.get(best)) best = w;' }] },
  ],
};
