const J = String.raw;
export default [
{ id: 'java-lists', title: 'Lists', min: 5, kind: 'code',
  idea: J`An array has a fixed size. A ${'`List`'} grows. The ${'`<String>`'} part says what is inside.

${'```'}
import java.util.*;

List<String> tags = new ArrayList<>();
tags.add("smoke");
tags.get(0);            // "smoke"
tags.size();            // 1
tags.contains("smoke"); // true
for (String t : tags) { ... }
${'```'}
${'`List.of("a", "b")`'} makes a fixed list that cannot be changed. For numbers write ${'`List<Integer>`'}: collections hold objects, not ${'`int`'}.`,
  task: J`Test names in our suite start with their area, like ${'`"card: block"`'}. Finish ${'`Suite.pick(names, area)`'}: return a new list with only the names that start with the area, in the same order.`,
  starter: J`import java.util.*;

class Suite {
    static List<String> pick(List<String> names, String area) {
        List<String> result = new ArrayList<>();

        return result;
    }
}`,
  solution: J`import java.util.*;

class Suite {
    static List<String> pick(List<String> names, String area) {
        List<String> result = new ArrayList<>();
        for (String name : names) {
            if (name.startsWith(area)) result.add(name);
        }
        return result;
    }
}`,
  checks: J`var all = List.of("card: block", "login: wrong pin", "card: top up", "report: cards");
Lab.check("pick card", List.of("card: block", "card: top up"), () -> Suite.pick(all, "card"));
Lab.check("pick login", List.of("login: wrong pin"), () -> Suite.pick(all, "login"));
Lab.check("nothing matches", List.of(), () -> Suite.pick(all, "map"));`,
  hints: ['Loop over names, and add to result when the condition is true.', 'String has a method called startsWith.'],
  why: 'This is how a runner picks a smoke suite: filter by a tag, then run what is left.' },

{ id: 'java-maps', title: 'Maps: count things', min: 6, kind: 'code',
  idea: J`A ${'`Map`'} links a key to a value, like a JavaScript object, but with types.

${'```'}
Map<String, Integer> stock = new HashMap<>();
stock.put("soup", 4);
stock.get("soup");             // 4
stock.get("cake");             // null!
stock.getOrDefault("cake", 0); // 0

for (Map.Entry<String, Integer> e : stock.entrySet()) {
    System.out.println(e.getKey() + " = " + e.getValue());
}
${'```'}`,
  task: J`Finish ${'`Results.count(statuses)`'}. For ${'`["PASS", "FAIL", "PASS"]`'} it returns a map with PASS → 2 and FAIL → 1.`,
  starter: J`import java.util.*;

class Results {
    static Map<String, Integer> count(List<String> statuses) {
        Map<String, Integer> counts = new HashMap<>();

        return counts;
    }
}`,
  solution: J`import java.util.*;

class Results {
    static Map<String, Integer> count(List<String> statuses) {
        Map<String, Integer> counts = new HashMap<>();
        for (String s : statuses) {
            counts.put(s, counts.getOrDefault(s, 0) + 1);
        }
        return counts;
    }
}`,
  checks: J`Lab.check("two PASS, one FAIL", Map.of("PASS", 2, "FAIL", 1), () -> Results.count(List.of("PASS", "FAIL", "PASS")));
Lab.check("three kinds", Map.of("PASS", 1, "SKIP", 1, "FAIL", 1), () -> Results.count(List.of("SKIP", "PASS", "FAIL")));
Lab.check("empty list", Map.of(), () -> Results.count(List.of()));`,
  hints: ['For each status: read the old count, add one, put it back.', 'The first time there is no old count. getOrDefault(s, 0) helps.'],
  why: 'Counting with a map is one of the most common Java interview tasks (count letters, find duplicates). Practise it until it is boring.' },

{ id: 'java-sets', title: 'Sets: find duplicates', min: 5, kind: 'code',
  idea: J`A ${'`Set`'} holds each value once. ${'`add`'} returns ${'`false`'} when the value was already there. That small detail finds duplicates in one line:

${'```'}
Set<String> seen = new HashSet<>();
seen.add("a"); // true, new
seen.add("a"); // false, already there
${'```'}
${'`HashSet`'} has no order. ${'`LinkedHashSet`'} keeps insertion order. ${'`TreeSet`'} sorts.`,
  task: J`Some customers were charged twice. Finish ${'`Payments.duplicates(ids)`'}: return the payment ids that appear more than once, each listed **once**, in the order in which the duplicate shows up.`,
  starter: J`import java.util.*;

class Payments {
    static List<String> duplicates(List<String> ids) {
        Set<String> seen = new HashSet<>();
        Set<String> twice = new LinkedHashSet<>();

        return new ArrayList<>(twice);
    }
}`,
  solution: J`import java.util.*;

class Payments {
    static List<String> duplicates(List<String> ids) {
        Set<String> seen = new HashSet<>();
        Set<String> twice = new LinkedHashSet<>();
        for (String id : ids) {
            if (!seen.add(id)) twice.add(id);
        }
        return new ArrayList<>(twice);
    }
}`,
  checks: J`Lab.check("p2 twice", List.of("p2"), () -> Payments.duplicates(List.of("p1", "p2", "p3", "p2")));
Lab.check("p1 three times is listed once", List.of("p1"), () -> Payments.duplicates(List.of("p1", "p1", "p1")));
Lab.check("two duplicates in order", List.of("b", "a"), () -> Payments.duplicates(List.of("a", "b", "b", "a")));
Lab.check("no duplicates", List.of(), () -> Payments.duplicates(List.of("p1", "p2")));`,
  hints: ['seen.add(id) returns false when the id was already seen.', 'The ! means "not".'],
  why: 'Double payments are a top-severity bug. A quick check like this over an export is real evidence for your report.' },

{ id: 'java-parse', title: 'Read a CSV line', min: 6, kind: 'code',
  idea: J`Files and exports arrive as text. ${'`split`'} cuts text into an array, and ${'`Integer.parseInt`'} turns text into a number.

${'```'}
String[] p = "ana;42".split(";");
p[0];                          // "ana"
int n = Integer.parseInt(p[1]); // 42
${'```'}
${'`parseInt("4x")`'} throws a ${'`NumberFormatException`'}. You will handle that in a later chapter.`,
  task: J`Each line looks like ${'`"2027-01-18;LUNCH;3500"`'} (date; type; bani). Finish ${'`Export.sum(lines, type)`'}: add up the amounts of that type. Skip blank lines.`,
  starter: J`import java.util.*;

class Export {
    static int sum(List<String> lines, String type) {
        int total = 0;

        return total;
    }
}`,
  solution: J`import java.util.*;

class Export {
    static int sum(List<String> lines, String type) {
        int total = 0;
        for (String line : lines) {
            if (line.isBlank()) continue;
            String[] p = line.split(";");
            if (p[1].equals(type)) total += Integer.parseInt(p[2].trim());
        }
        return total;
    }
}`,
  checks: J`var lines = List.of("2027-01-18;LUNCH;3500", "2027-01-18;GIFT;10000", "", "2027-01-19;LUNCH;2250");
Lab.check("LUNCH", 5750, () -> Export.sum(lines, "LUNCH"));
Lab.check("GIFT", 10000, () -> Export.sum(lines, "GIFT"));
Lab.check("a type that is not there", 0, () -> Export.sum(lines, "TRAVEL"));`,
  hints: ['continue jumps to the next round of the loop.', 'Compare the type with equals, not ==.', 'line.isBlank() is true for an empty line.'],
  why: 'Comparing an exported file with what the screen shows is a classic manual task that you can now automate in ten lines.' },

{ id: 'java-remove-loop', title: 'Bug hunt: removing in a loop', min: 5, kind: 'code', bug: true,
  idea: J`You cannot remove items from a list while a for-each loop walks over it. Java throws a ${'`ConcurrentModificationException`'}, or worse, silently skips an item.

Two clean ways:
- build a **new** list with what you want to keep
- ${'`list.removeIf(x -> condition)`'}

The ${'`x -> condition`'} part is a lambda, the same idea as an arrow function in TypeScript.`,
  task: J`**Bug report NIB-260:** "Clearing expired vouchers crashes." Fix ${'`dropExpired`'}: remove every voucher that ends with ${'`"-EXP"`'} and return the list.`,
  starter: J`import java.util.*;

class Vouchers {
    static List<String> dropExpired(List<String> vouchers) {
        for (String v : vouchers) {
            if (v.endsWith("-EXP")) vouchers.remove(v);
        }
        return vouchers;
    }
}`,
  solution: J`import java.util.*;

class Vouchers {
    static List<String> dropExpired(List<String> vouchers) {
        vouchers.removeIf(v -> v.endsWith("-EXP"));
        return vouchers;
    }
}`,
  checks: J`Lab.check("two expired in a row", List.of("A", "D"), () -> Vouchers.dropExpired(new ArrayList<>(List.of("A", "B-EXP", "C-EXP", "D"))));
Lab.check("expired is second to last (no crash, but wrong before)", List.of("A", "C"), () -> Vouchers.dropExpired(new ArrayList<>(List.of("A", "B-EXP", "C"))));
Lab.check("all expired", List.of(), () -> Vouchers.dropExpired(new ArrayList<>(List.of("A-EXP", "B-EXP"))));`,
  hints: ['removeIf does the loop for you.', 'vouchers.removeIf(v -> v.endsWith("-EXP"));'],
  why: 'Notice that the crash depends on the position of the item. "Sometimes it crashes" often has an exact rule behind it. Finding that rule makes a great bug report.' },
];
