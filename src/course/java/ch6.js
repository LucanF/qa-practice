const J = String.raw;
export default [
{ id: 'java-lambda', title: 'Lambdas: pass behaviour', min: 5, kind: 'code',
  idea: J`A lambda is a small function you can hand over, like an arrow function in TypeScript but with ${'`->`'}.

${'```'}
import java.util.function.*;

Predicate<String> isP1 = s -> s.startsWith("P1");  // returns boolean
isP1.test("P1-login");                             // true
Function<String, Integer> len = s -> s.length();   // in, out
Supplier<String> today = () -> "Monday";           // only out
${'```'}
${'`String::length`'} is a short form of ${'`s -> s.length()`'} (a method reference).`,
  task: J`Finish ${'`Finder.count(items, rule)`'}: how many items match the rule. Then create the constant ${'`Finder.LONG_NAME`'}: a Predicate that is true for names with **more than 8** characters.`,
  starter: J`import java.util.*;
import java.util.function.*;

class Finder {
    static final Predicate<String> LONG_NAME = s -> false;

    static int count(List<String> items, Predicate<String> rule) {
        return 0;
    }
}`,
  solution: J`import java.util.*;
import java.util.function.*;

class Finder {
    static final Predicate<String> LONG_NAME = s -> s.length() > 8;

    static int count(List<String> items, Predicate<String> rule) {
        int n = 0;
        for (String i : items) {
            if (rule.test(i)) n++;
        }
        return n;
    }
}`,
  checks: J`var names = List.of("Bistro", "Pizza Corner", "Cafe Ana", "Soup Bar 9");
Lab.check("count names that start with P", 1, () -> Finder.count(names, s -> s.startsWith("P")));
Lab.check("count everything", 4, () -> Finder.count(names, s -> true));
Lab.check("8 characters is not long", false, () -> Finder.LONG_NAME.test("Cafe Ana"));
Lab.check("9 characters is long", true, () -> Finder.LONG_NAME.test("Cafe Anaa"));`,
  hints: ['Call a Predicate with rule.test(item).', 's -> s.length() > 8'],
  why: 'Waiting for a condition, retrying, checking that something throws: they all take a lambda. Test frameworks are built on them.' },

{ id: 'java-stream-filter', title: 'Streams: filter and map', min: 6, kind: 'code',
  idea: J`A stream is a pipeline over a collection. You know this from ${'`filter`'} and ${'`map`'} in TypeScript.

${'```'}
List<String> result = users.stream()   // start
    .filter(u -> u.isActive())         // keep some
    .map(u -> u.name())                // turn each into something
    .sorted()                          // order
    .toList();                         // finish
${'```'}
Nothing happens until the last step. The original list does not change.`,
  task: J`Finish ${'`Merchants.openIn(all, city)`'}: the **names** of merchants that are open and in that city, sorted A to Z. Solve it with a stream.`,
  starter: J`import java.util.*;

record Shop(String name, String city, boolean open) {}

class Merchants {
    static List<String> openIn(List<Shop> all, String city) {
        return List.of();
    }
}`,
  solution: J`import java.util.*;

record Shop(String name, String city, boolean open) {}

class Merchants {
    static List<String> openIn(List<Shop> all, String city) {
        return all.stream()
            .filter(s -> s.open() && s.city().equals(city))
            .map(Shop::name)
            .sorted()
            .toList();
    }
}`,
  must: [{ re: /\.stream\(\)/, msg: 'Use a stream in this mission.' }],
  checks: J`var all = List.of(new Shop("Zama", "Cluj", true), new Shop("Bistro", "Cluj", true), new Shop("Closed", "Cluj", false), new Shop("Taco", "Iasi", true));
Lab.check("Cluj", List.of("Bistro", "Zama"), () -> Merchants.openIn(all, "Cluj"));
Lab.check("Iasi", List.of("Taco"), () -> Merchants.openIn(all, "Iasi"));
Lab.check("nobody", List.of(), () -> Merchants.openIn(all, "Arad"));`,
  hints: ['One filter with &&, or two filters. Both are fine.', 'map(s -> s.name()) or map(Shop::name)'],
  why: 'In a UI test you do the same with elements on the page: take all rows, keep the visible ones, read their text, compare with the expected list.' },

{ id: 'java-stream-sum', title: 'Streams: money totals', min: 6, kind: 'code',
  idea: J`For numbers there is ${'`mapToInt(...).sum()`'}. A BigDecimal has no ${'`sum()`'}, so you **reduce**: start with zero and keep adding.

${'```'}
BigDecimal total = items.stream()
    .map(Item::price)
    .reduce(BigDecimal.ZERO, BigDecimal::add);

boolean any = items.stream().anyMatch(i -> i.price().signum() < 0);
Optional<Item> top = items.stream().max(Comparator.comparing(Item::price));
${'```'}`,
  task: J`Finish the two methods with streams:
- ${'`total(txs)`'}: sum of the amounts of all transactions with status ${'`"OK"`'}
- ${'`largestId(txs)`'}: the id of the largest **OK** transaction, or ${'`"none"`'}`,
  starter: J`import java.math.BigDecimal;
import java.util.*;

record Tx(String id, BigDecimal amount, String status) {}

class Day {
    static BigDecimal total(List<Tx> txs) {
        return BigDecimal.ZERO;
    }

    static String largestId(List<Tx> txs) {
        return "none";
    }
}`,
  solution: J`import java.math.BigDecimal;
import java.util.*;

record Tx(String id, BigDecimal amount, String status) {}

class Day {
    static BigDecimal total(List<Tx> txs) {
        return txs.stream()
            .filter(t -> t.status().equals("OK"))
            .map(Tx::amount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    static String largestId(List<Tx> txs) {
        return txs.stream()
            .filter(t -> t.status().equals("OK"))
            .max(Comparator.comparing(Tx::amount))
            .map(Tx::id)
            .orElse("none");
    }
}`,
  checks: J`var txs = List.of(new Tx("a", new BigDecimal("10.10"), "OK"), new Tx("b", new BigDecimal("99.00"), "FAILED"), new Tx("c", new BigDecimal("20.20"), "OK"));
Lab.check("total ignores failed", new BigDecimal("30.30"), () -> Day.total(txs));
Lab.check("total of nothing", BigDecimal.ZERO, () -> Day.total(List.of()));
Lab.check("largest OK", "c", () -> Day.largestId(txs));
Lab.check("largest when nothing is OK", "none", () -> Day.largestId(List.of(new Tx("x", new BigDecimal("1"), "FAILED"))));`,
  hints: ['Both start with the same filter.', 'max returns an Optional. Continue with .map(Tx::id).orElse("none").'],
  why: 'Settlement checks are exactly this: add up what the system says it paid and compare it with the bank file. Failed payments must not be counted.' },

{ id: 'java-grouping', title: 'Streams: group results', min: 6, kind: 'code',
  idea: J`${'`Collectors.groupingBy`'} builds a map from a stream:

${'```'}
import java.util.stream.Collectors;

Map<String, List<Bug>> byArea = bugs.stream()
    .collect(Collectors.groupingBy(Bug::area));

Map<String, Long> howMany = bugs.stream()
    .collect(Collectors.groupingBy(Bug::area, Collectors.counting()));
${'```'}
${'`counting()`'} gives a ${'`Long`'}. ${'`Collectors.joining(", ")`'} glues texts together.`,
  task: J`Finish both methods:
- ${'`openPerArea(bugs)`'}: number of **open** bugs for each area
- ${'`summary(bugs)`'}: the titles of open bugs, sorted, joined with ${'`"; "`'}`,
  starter: J`import java.util.*;
import java.util.stream.Collectors;

record Bug(String title, String area, boolean open) {}

class Triage {
    static Map<String, Long> openPerArea(List<Bug> bugs) {
        return Map.of();
    }

    static String summary(List<Bug> bugs) {
        return "";
    }
}`,
  solution: J`import java.util.*;
import java.util.stream.Collectors;

record Bug(String title, String area, boolean open) {}

class Triage {
    static Map<String, Long> openPerArea(List<Bug> bugs) {
        return bugs.stream()
            .filter(Bug::open)
            .collect(Collectors.groupingBy(Bug::area, Collectors.counting()));
    }

    static String summary(List<Bug> bugs) {
        return bugs.stream()
            .filter(Bug::open)
            .map(Bug::title)
            .sorted()
            .collect(Collectors.joining("; "));
    }
}`,
  checks: J`var bugs = List.of(new Bug("Wrong total", "pay", true), new Bug("Crash on back", "app", true), new Bug("Double charge", "pay", true), new Bug("Typo", "app", false));
Lab.check("open per area", Map.of("pay", 2L, "app", 1L), () -> Triage.openPerArea(bugs));
Lab.check("summary", "Crash on back; Double charge; Wrong total", () -> Triage.summary(bugs));
Lab.check("no bugs", "", () -> Triage.summary(List.of()));`,
  hints: ['filter(Bug::open) keeps the open ones.', 'collect(Collectors.groupingBy(Bug::area, Collectors.counting()))'],
  why: 'This is the "status by area" table from a test report. Ten lines of code instead of twenty minutes in a spreadsheet.' },

{ id: 'java-generics', title: 'Generics', min: 5, kind: 'code',
  idea: J`${'`List<String>`'} uses a type parameter. You can write your own, as in TypeScript:

${'```'}
class Box<T> {
    private final T value;
    Box(T value) { this.value = value; }
    T get() { return value; }
}
static <T> T first(List<T> list) { return list.get(0); }
${'```'}
The ${'`<T>`'} before the return type says: "this method works for any type, call it T".`,
  task: J`Write a generic class ${'`ApiResult<T>`'} with the constructor ${'`(int status, T body)`'} and the methods ${'`status()`'}, ${'`body()`'}, ${'`isOk()`'} (200 to 299) and ${'`bodyOr(T fallback)`'}: the body when it is OK, otherwise the fallback.`,
  starter: J`class ApiResult {

}`,
  solution: J`class ApiResult<T> {
    private final int status;
    private final T body;

    ApiResult(int status, T body) {
        this.status = status;
        this.body = body;
    }

    int status() { return status; }
    T body() { return body; }
    boolean isOk() { return status >= 200 && status < 300; }
    T bodyOr(T fallback) { return isOk() ? body : fallback; }
}`,
  checks: J`Lab.check("a String body", "hi", () -> { ApiResult<String> r = new ApiResult<>(200, "hi"); String s = r.body(); return s; });
Lab.check("an Integer body", 7, () -> { ApiResult<Integer> r = new ApiResult<>(201, 7); int i = r.bodyOr(0); return i; });
Lab.check("fallback on 404", "none", () -> new ApiResult<String>(404, null).bodyOr("none"));
Lab.check("299 is OK", true, () -> new ApiResult<>(299, 1).isOk());
Lab.check("300 is not", false, () -> new ApiResult<>(300, 1).isOk());
Lab.check("status()", 404, () -> new ApiResult<>(404, 1).status());`,
  hints: ['class ApiResult<T> { private final T body; ... }', 'condition ? a : b picks one of two values.'],
  why: 'API client helpers in test projects look like this. One class wraps every response, whatever the body is.' },

{ id: 'java-dates', title: 'Dates', min: 5, kind: 'code',
  idea: J`${'```'}
import java.time.*;
import java.time.temporal.ChronoUnit;

LocalDate d = LocalDate.of(2027, 1, 31);
LocalDate.parse("2027-01-31");
d.plusDays(1);        // 2027-02-01
d.plusMonths(1);      // 2027-02-28, the last day that exists!
d.isAfter(other);
ChronoUnit.DAYS.between(a, b);
${'```'}
Never call ${'`LocalDate.now()`'} deep inside the logic. Pass "today" as a parameter, so a test can choose the day.`,
  task: J`A voucher is valid for 12 months from its issue date. The **last valid day** is issue date + 12 months. Finish:
- ${'`isExpired(issued, today)`'}: true only **after** the last valid day
- ${'`daysLeft(issued, today)`'}: days until the last valid day, never below 0`,
  starter: J`import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

class Voucher {
    static boolean isExpired(LocalDate issued, LocalDate today) {
        return false;
    }

    static long daysLeft(LocalDate issued, LocalDate today) {
        return 0;
    }
}`,
  solution: J`import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

class Voucher {
    static boolean isExpired(LocalDate issued, LocalDate today) {
        return today.isAfter(issued.plusMonths(12));
    }

    static long daysLeft(LocalDate issued, LocalDate today) {
        return Math.max(0, ChronoUnit.DAYS.between(today, issued.plusMonths(12)));
    }
}`,
  checks: J`LocalDate issued = LocalDate.of(2026, 1, 18);
Lab.check("day before the last day", false, () -> Voucher.isExpired(issued, LocalDate.of(2027, 1, 17)));
Lab.check("on the last valid day", false, () -> Voucher.isExpired(issued, LocalDate.of(2027, 1, 18)));
Lab.check("one day later", true, () -> Voucher.isExpired(issued, LocalDate.of(2027, 1, 19)));
Lab.check("7 days left", 7L, () -> Voucher.daysLeft(issued, LocalDate.of(2027, 1, 11)));
Lab.check("never negative", 0L, () -> Voucher.daysLeft(issued, LocalDate.of(2028, 1, 1)));
Lab.check("issued on 29 February", false, () -> Voucher.isExpired(LocalDate.of(2028, 2, 29), LocalDate.of(2029, 2, 28)));`,
  hints: ['today.isAfter(lastDay) is false on the last day itself.', 'Math.max(0, value) stops negative numbers.'],
  why: 'Expiry is full of traps: the last day itself, month ends, 29 February, time zones. Four test ideas you can bring to any refinement.' },

{ id: 'java-sealed', title: 'Modern Java: sealed + switch', min: 6, kind: 'code',
  idea: J`Recent Java (17 to 21) can say "a result is one of exactly these types", and a ${'`switch`'} can take them apart. In TypeScript this is a union type.

${'```'}
sealed interface Shape permits Circle, Square {}
record Circle(int r) implements Shape {}
record Square(int side) implements Shape {}

int width(Shape s) {
    return switch (s) {
        case Circle c -> c.r() * 2;
        case Square q -> q.side();
    };   // no default needed: the compiler knows all cases
}
${'```'}`,
  task: J`Finish ${'`Receipt.text(result)`'}:
- Approved: ${'`"OK, 70 lei left"`'}
- Declined: ${'`"Declined: PIN"`'} (the reason)
- Pending: ${'`"Wait 5 s"`'}`,
  starter: J`sealed interface PayResult permits Approved, Declined, Pending {}
record Approved(int left) implements PayResult {}
record Declined(String reason) implements PayResult {}
record Pending(int seconds) implements PayResult {}

class Receipt {
    static String text(PayResult r) {
        return "";
    }
}`,
  solution: J`sealed interface PayResult permits Approved, Declined, Pending {}
record Approved(int left) implements PayResult {}
record Declined(String reason) implements PayResult {}
record Pending(int seconds) implements PayResult {}

class Receipt {
    static String text(PayResult r) {
        return switch (r) {
            case Approved a -> "OK, " + a.left() + " lei left";
            case Declined d -> "Declined: " + d.reason();
            case Pending p -> "Wait " + p.seconds() + " s";
        };
    }
}`,
  must: [{ re: /\bswitch\s*\(/, msg: 'Use a switch in this mission.' }],
  checks: J`Lab.check("approved", "OK, 70 lei left", () -> Receipt.text(new Approved(70)));
Lab.check("declined", "Declined: PIN", () -> Receipt.text(new Declined("PIN")));
Lab.check("pending", "Wait 5 s", () -> Receipt.text(new Pending(5)));`,
  hints: ['return switch (r) { case Approved a -> ...; ... };'],
  why: 'Many companies still run Java 8 or 11, where this does not exist. On your first day ask: "Which Java version do we use?" It tells you which syntax you will meet.' },
];
