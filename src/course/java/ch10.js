const J = String.raw;
export default [
{ id: 'work-logs', title: 'Read the log for me', min: 8, kind: 'code',
  idea: J`Logs are text with a pattern. A **regular expression** with groups pulls out the parts:

${'```'}
import java.util.regex.*;

Pattern p = Pattern.compile("user=(\\w+) ms=(\\d+)");
Matcher m = p.matcher("INFO user=ana ms=45");
if (m.find()) {
    m.group(1);  // "ana"
    m.group(2);  // "45"
}
${'```'}
In a Java string every backslash is written twice: ${'`"\\d"`'}.`,
  task: J`Lines look like this:
${'```'}
10:02:11 ERROR [pay] order=881 timeout after 5000ms
10:02:12 INFO [pay] order=882 done in 120ms
${'```'}
Finish:
- ${'`failedOrders(lines)`'}: order numbers of ERROR lines, in order, without duplicates
- ${'`slowest(lines)`'}: the largest number of ms in any line (0 if there is none)`,
  starter: J`import java.util.*;
import java.util.regex.*;

class LogReader {
    static List<String> failedOrders(List<String> lines) {
        return List.of();
    }

    static int slowest(List<String> lines) {
        return 0;
    }
}`,
  solution: J`import java.util.*;
import java.util.regex.*;

class LogReader {
    private static final Pattern ORDER = Pattern.compile("order=(\\d+)");
    private static final Pattern MS = Pattern.compile("(\\d+)ms");

    static List<String> failedOrders(List<String> lines) {
        Set<String> result = new LinkedHashSet<>();
        for (String line : lines) {
            Matcher m = ORDER.matcher(line);
            if (line.contains(" ERROR ") && m.find()) result.add(m.group(1));
        }
        return new ArrayList<>(result);
    }

    static int slowest(List<String> lines) {
        int max = 0;
        for (String line : lines) {
            Matcher m = MS.matcher(line);
            if (m.find()) max = Math.max(max, Integer.parseInt(m.group(1)));
        }
        return max;
    }
}`,
  checks: J`var lines = List.of("10:02:11 ERROR [pay] order=881 timeout after 5000ms", "10:02:12 INFO [pay] order=882 done in 120ms", "10:02:13 ERROR [pay] order=881 retry failed", "10:02:14 ERROR [db] connection lost", "10:02:15 ERROR [pay] order=900 refused");
Lab.check("failed orders", List.of("881", "900"), () -> LogReader.failedOrders(lines));
Lab.check("slowest", 5000, () -> LogReader.slowest(lines));
Lab.check("no times in the log", 0, () -> LogReader.slowest(List.of("INFO started")));
Lab.check("empty log", List.of(), () -> LogReader.failedOrders(List.of()));`,
  hints: ['A LinkedHashSet keeps the order and drops duplicates.', 'One ERROR line has no order number. That is why you check m.find().', 'Pattern.compile("(\\\\d+)ms") finds the milliseconds.'],
  why: '"It failed for some orders" becomes "it failed for 881 and 900, both after a 5 second timeout". The second sentence gets fixed today.' },

{ id: 'work-retry', title: 'A retry helper', min: 7, kind: 'code',
  idea: J`Some things need a moment: a payment that settles, an email that arrives. Test projects have a helper that tries again **a limited number of times**.

A ${'`Supplier<Boolean>`'} is a lambda without input that returns true or false:

${'```'}
Retry.until(5, () -> api.status(id).equals("SETTLED"));
${'```'}
Be honest: retry a **condition**, never a whole failing test. That would only hide a bug.`,
  task: J`Finish ${'`Retry.until(int maxTries, Supplier<Boolean> condition)`'}. It calls the condition until it is true and returns **how many tries** it took. If it is still false after maxTries, throw ${'`IllegalStateException`'} with ${'`"still false after 3 tries"`'}. (No sleeping needed here.)`,
  starter: J`import java.util.function.Supplier;

class Retry {
    static int until(int maxTries, Supplier<Boolean> condition) {
        return 0;
    }
}`,
  solution: J`import java.util.function.Supplier;

class Retry {
    static int until(int maxTries, Supplier<Boolean> condition) {
        for (int i = 1; i <= maxTries; i++) {
            if (condition.get()) return i;
        }
        throw new IllegalStateException("still false after " + maxTries + " tries");
    }
}`,
  checks: J`Lab.check("true at once", 1, () -> Retry.until(3, () -> true));
int[] n = {0};
Lab.check("true on the third try", 3, () -> Retry.until(5, () -> ++n[0] == 3));
int[] k = {0};
Lab.check("true on the very last try", 4, () -> Retry.until(4, () -> ++k[0] == 4));
int[] calls = {0};
Lab.checkThrows("gives up", IllegalStateException.class, "still false after 3 tries", () -> Retry.until(3, () -> { calls[0]++; return false; }));
Lab.check("and does not call it more than 3 times", 3, () -> calls[0]);`,
  hints: ['A for loop from 1 to maxTries.', 'condition.get() runs the lambda.', 'If the loop ends without a return, throw.'],
  why: 'In real projects the library Awaitility does this. Now you know what happens inside, including the part that matters: it gives up with a clear message.' },

{ id: 'work-reconcile', title: 'Compare two systems', min: 10, kind: 'code',
  idea: J`**Reconciliation** answers one question: do two systems agree? For payments you compare our database with the bank file.

There are three kinds of difference:
- in ours, missing at the bank
- at the bank, missing in ours
- in both, with a different amount

Put both sides in a ${'`Map`'} by id. Then the lookup is easy.`,
  task: J`Finish ${'`Reconcile.diff(ours, bank)`'} (id → amount in bani). Return one line per problem, **sorted** alphabetically:
${'```'}
p1: missing at bank
p2: amount 500 vs 5000
p9: missing in ours
${'```'}
The first amount is ours, the second is the bank's.`,
  starter: J`import java.util.*;

class Reconcile {
    static List<String> diff(Map<String, Integer> ours, Map<String, Integer> bank) {
        List<String> problems = new ArrayList<>();

        Collections.sort(problems);
        return problems;
    }
}`,
  solution: J`import java.util.*;

class Reconcile {
    static List<String> diff(Map<String, Integer> ours, Map<String, Integer> bank) {
        List<String> problems = new ArrayList<>();
        for (var e : ours.entrySet()) {
            Integer other = bank.get(e.getKey());
            if (other == null) {
                problems.add(e.getKey() + ": missing at bank");
            } else if (!other.equals(e.getValue())) {
                problems.add(e.getKey() + ": amount " + e.getValue() + " vs " + other);
            }
        }
        for (String id : bank.keySet()) {
            if (!ours.containsKey(id)) problems.add(id + ": missing in ours");
        }
        Collections.sort(problems);
        return problems;
    }
}`,
  checks: J`Lab.check("everything agrees", List.of(), () -> Reconcile.diff(Map.of("p1", 100), Map.of("p1", 100)));
Lab.check("all three kinds", List.of("p1: missing at bank", "p2: amount 500 vs 5000", "p9: missing in ours"), () -> Reconcile.diff(Map.of("p1", 100, "p2", 500), Map.of("p2", 5000, "p9", 1)));
Lab.check("large equal amounts are equal", List.of(), () -> Reconcile.diff(Map.of("p1", new Integer(250000)), Map.of("p1", new Integer(250000))));
Lab.check("both empty", List.of(), () -> Reconcile.diff(Map.of(), Map.of()));`,
  hints: ['First loop over ours, then over bank for the ids we do not have.', 'Compare Integer objects with equals, not with ==. The third check is about that.'],
  why: '== on Integer works up to 127 and then stops working. A test with small amounts stays green, and production does not. Always use realistic amounts.' },

{ id: 'work-review', title: 'Code review: find 4 bugs', min: 10, kind: 'code', bug: true,
  idea: J`Testers who read code are worth gold. When you review, look for the usual suspects:

- ${'`==`'} on String or Integer
- ${'`>`'} where the text says "at least"
- integer division
- a ${'`null`'} that nobody expects
- state that is changed **before** the check

You have met every one of them in this course.`,
  task: J`A colleague asks for a review. The specification:
- A coupon works only for orders of **at least** 100 lei
- The code ${'`LUNCH10`'} gives 10%, rounded down to whole lei. Upper or lower case does not matter
- Unknown code or ${'`null`'}: no discount
- Each customer can use a coupon **once**. A failed attempt does not count as used

Fix all four bugs.`,
  starter: J`import java.util.*;

class Coupons {
    private final Set<String> used = new HashSet<>();

    /** Returns the price after the discount. */
    int apply(String customer, String code, int total) {
        if (!used.add(customer)) return total;
        if (total > 100 && code.equals("LUNCH10")) {
            return total - (10 / 100) * total;
        }
        return total;
    }
}`,
  solution: J`import java.util.*;

class Coupons {
    private final Set<String> used = new HashSet<>();

    /** Returns the price after the discount. */
    int apply(String customer, String code, int total) {
        if (total < 100 || !"LUNCH10".equalsIgnoreCase(code)) return total;
        if (!used.add(customer)) return total;
        return total - total * 10 / 100;
    }
}`,
  checks: J`Lab.check("10% off 200", 180, () -> new Coupons().apply("ana", "LUNCH10", 200));
Lab.check("exactly 100 qualifies", 90, () -> new Coupons().apply("ana", "LUNCH10", 100));
Lab.check("99 does not", 99, () -> new Coupons().apply("ana", "LUNCH10", 99));
Lab.check("lower case works", 180, () -> new Coupons().apply("ana", "lunch10", 200));
Lab.check("unknown code", 200, () -> new Coupons().apply("ana", "NOPE", 200));
Lab.check("second use has no discount", 200, () -> { Coupons c = new Coupons(); c.apply("ana", "LUNCH10", 200); return c.apply("ana", "LUNCH10", 200); });
Lab.check("a failed attempt does not burn the coupon", 180, () -> { Coupons c = new Coupons(); c.apply("ana", "TYPO", 200); return c.apply("ana", "LUNCH10", 200); });
Lab.check("another customer can use it too", 180, () -> { Coupons c = new Coupons(); c.apply("ana", "LUNCH10", 200); return c.apply("bob", "LUNCH10", 200); });
Lab.check("null code", 200, () -> new Coupons().apply("ana", null, 200));`,
  hints: ['10 / 100 is 0 in whole numbers. Multiply first.', 'The customer is marked as used before anything is checked. Move that line.', '"LUNCH10".equalsIgnoreCase(code) handles null and lower case.'],
  why: 'In a real review, write each finding as input → expected → actual. "total=100: expected 90, got 100" starts no discussion.' },

{ id: 'work-flaky', title: 'Tests that hurt each other', min: 8, kind: 'tests', bug: true,
  idea: J`"Passes alone, fails in the suite." Usually two tests share data.

Typical causes: a ${'`static`'} field, one user that every test changes, a fixed id that already exists, a wrong assumption about the order.

The cure: every test **creates what it needs**, and cleans up what it shares.`,
  task: J`These tests are bad: the second needs the first one to run before it, and the third fails because of data left behind. ${'`UserStore`'} is a shared, static "database": ${'`add(name)`'}, ${'`count()`'}, ${'`exists(name)`'}, ${'`clear()`'}, ${'`remove(name)`'}.

Make all tests independent, and catch the two bugs. Keep at least three tests.`,
  starter: J`import org.junit.jupiter.api.*;
import static org.junit.jupiter.api.Assertions.*;

class UserStoreTest {
    @Test
    void a_addsAUser() {
        UserStore.add("ana");
        assertTrue(UserStore.exists("ana"));
    }

    @Test
    void b_removesTheUser() {
        assertEquals(1, UserStore.count());
        UserStore.add("bob");
        UserStore.remove("ana");
        assertFalse(UserStore.exists("ana"));
    }

    @Test
    void c_startsEmpty() {
        assertEquals(0, UserStore.count());
    }
}`,
  solution: J`import org.junit.jupiter.api.*;
import static org.junit.jupiter.api.Assertions.*;

class UserStoreTest {
    @BeforeEach
    void cleanStore() {
        UserStore.clear();
    }

    @Test
    void addsAUser() {
        UserStore.add("ana");
        assertTrue(UserStore.exists("ana"));
        assertEquals(1, UserStore.count());
    }

    @Test
    void removesOnlyThatUser() {
        UserStore.add("ana");
        UserStore.add("bob");
        UserStore.remove("ana");
        assertFalse(UserStore.exists("ana"));
        assertTrue(UserStore.exists("bob"));
    }

    @Test
    void addingTwiceKeepsOne() {
        UserStore.add("ana");
        UserStore.add("ana");
        assertEquals(1, UserStore.count());
    }
}`,
  must: [{ re: /@(BeforeEach|AfterEach)/, msg: 'Clean the store in @BeforeEach or @AfterEach.' }, { re: /@Test[\s\S]*@Test[\s\S]*@Test/, msg: 'Keep at least three tests.' }],
  sut: J`import java.util.*;
class UserStore { private static final List<String> all = new ArrayList<>();
  static void add(String n) { if (!all.contains(n) || Lab.bug == 1) all.add(n); }
  static void remove(String n) { if (Lab.bug == 2) all.clear(); else all.remove(n); }
  static int count() { return all.size(); } static boolean exists(String n) { return all.contains(n); } static void clear() { all.clear(); } }`,
  mutants: ['The same user can be added twice', 'Removing one user removes everybody'],
  hints: ['UserStore.clear() in @BeforeEach gives every test an empty store.', 'To catch bug 2, add two users, remove one, and check that the other is still there.'],
  why: 'Teams lose hours each week on tests like these. If you make one suite independent in your first month, people will remember it.' },

{ id: 'java-final', title: 'Final: the settlement job', min: 15, kind: 'tests',
  idea: J`This is the final mission of the Java track. No new theory, only a specification and eight planted bugs, like a real ticket.

Start with a list of test ideas. Then write small tests with clear names. Use ${'`@BeforeEach`'}, a helper method, ${'`@CsvSource`'} and ${'`assertThrows`'} where they help.`,
  task: J`${'```'}
record Payment(String id, String merchant, int bani, String status) {}
class Settlement {
    void add(Payment p)
    int owed(String merchant)
    int count()
}
${'```'}
1. ${'`owed`'} adds up all payments of that merchant with status ${'`"OK"`'}, **minus the fee**
2. The fee is 2% of the merchant's total, rounded **down**, but **at least 100 bani**
3. A merchant without OK payments gets 0 (and pays no fee)
4. ${'`"REFUND"`'} payments are subtracted from the total before the fee
5. Other statuses are ignored
6. The same payment id added twice counts **once**
7. ${'`add`'} throws ${'`IllegalArgumentException`'} for an amount of 0 or less
8. ${'`owed`'} is never negative`,
  starter: J`import org.junit.jupiter.api.*;
import static org.junit.jupiter.api.Assertions.*;

class SettlementTest {
    private Settlement day;

    @BeforeEach
    void setUp() {
        day = new Settlement();
    }

    private void ok(String id, String merchant, int bani) {
        day.add(new Payment(id, merchant, bani, "OK"));
    }

    @Test
    void paysTheTotalMinusTwoPercent() {
        ok("p1", "bistro", 10000);
        ok("p2", "bistro", 5000);
        assertEquals(14700, day.owed("bistro"));
    }
}`,
  solution: J`import org.junit.jupiter.api.*;
import static org.junit.jupiter.api.Assertions.*;

class SettlementTest {
    private Settlement day;

    @BeforeEach
    void setUp() {
        day = new Settlement();
    }

    private void ok(String id, String merchant, int bani) {
        day.add(new Payment(id, merchant, bani, "OK"));
    }

    @Test
    void paysTheTotalMinusTwoPercent() {
        ok("p1", "bistro", 10000);
        ok("p2", "bistro", 5000);
        assertEquals(14700, day.owed("bistro"));
    }

    @Test
    void feeIsRoundedDown() {
        ok("p1", "bistro", 10049); // 2% = 200.98
        assertEquals(9849, day.owed("bistro"));
    }

    @Test
    void feeIsAtLeastOneLeu() {
        ok("p1", "bistro", 1000);
        assertEquals(900, day.owed("bistro"));
    }

    @Test
    void merchantsDoNotMix() {
        ok("p1", "bistro", 10000);
        ok("p2", "taco", 7000);
        assertEquals(9800, day.owed("bistro"));
    }

    @Test
    void noPaymentsMeansZero() {
        assertEquals(0, day.owed("nobody"));
    }

    @Test
    void refundsAreSubtractedBeforeTheFee() {
        ok("p1", "bistro", 20000);
        day.add(new Payment("r1", "bistro", 10000, "REFUND"));
        assertEquals(9800, day.owed("bistro"));
    }

    @Test
    void otherStatusesAreIgnored() {
        ok("p1", "bistro", 10000);
        day.add(new Payment("p2", "bistro", 5000, "FAILED"));
        assertEquals(9800, day.owed("bistro"));
    }

    @Test
    void theSameIdCountsOnce() {
        ok("p1", "bistro", 10000);
        ok("p1", "bistro", 10000);
        assertEquals(9800, day.owed("bistro"));
        assertEquals(1, day.count());
    }

    @Test
    void refusesZeroAndNegativeAmounts() {
        assertThrows(IllegalArgumentException.class, () -> ok("p1", "bistro", 0));
        assertThrows(IllegalArgumentException.class, () -> ok("p2", "bistro", -5));
    }

    @Test
    void neverNegative() {
        ok("p1", "bistro", 1000);
        day.add(new Payment("r1", "bistro", 5000, "REFUND"));
        assertEquals(0, day.owed("bistro"));
    }
}`,
  sut: J`import java.util.*;
record Payment(String id, String merchant, int bani, String status) {}
class Settlement { private final List<Payment> all = new ArrayList<>();
  void add(Payment p) { int b = Lab.bug; if (b == 7 ? p.bani() < 0 : p.bani() <= 0) throw new IllegalArgumentException("amount must be above 0");
    for (Payment x : all) if (x.id().equals(p.id()) && b != 6) return; all.add(p); }
  int count() { return all.size(); }
  int owed(String m) { int b = Lab.bug, t = 0; boolean any = false;
    for (Payment p : all) { if (!p.merchant().equals(m) && b != 1) continue;
      if (p.status().equals("OK") || (b == 5 && p.status().equals("FAILED"))) { t += p.bani(); any = true; } else if (p.status().equals("REFUND") && b != 4) t -= p.bani(); }
    if (!any && b != 3) return 0;
    int fee = b == 2 ? t * 2 / 100 : Math.max(100, t * 2 / 100);
    return b == 8 || b == 3 ? t - fee : Math.max(0, t - fee); } }`,
  mutants: ["Other merchants' payments are included", 'The minimum fee is missing', 'A merchant without payments owes a fee', 'Refunds are ignored', 'Failed payments are paid out', 'Duplicate ids are paid twice', 'An amount of 0 is accepted', 'The result can be negative'],
  hints: ['Go through the eight rules and write at least one test for each.', 'Minimum fee: one payment of 1000 bani. 2% would be 20, so the fee is 100 and the result is 900.', 'Negative: a small OK payment and a larger refund.', 'For rule 3, ask for a merchant that has no payments at all.'],
  why: 'You read a specification, designed the tests, wrote clean Java and found eight bugs. That is the job. Put it in your own words for the next interview.' },
];
