const J = String.raw;
// A small in-memory card API. Every test starts with a fresh copy.
const API = J`import io.restassured.*; import java.util.*;
class CardApi implements Backend {
  final Map<Integer, Map<String, Object>> cards = new TreeMap<>(); int next = 3;
  static void start() { RestAssured.backend = new CardApi(); }
  CardApi() { put(1, "Ana", 12000, "ACTIVE"); put(2, "Bob", 500, "BLOCKED"); }
  void put(int id, String o, int b, String s) { Map<String, Object> m = new LinkedHashMap<>(); m.put("id", id); m.put("owner", o); m.put("balance", b); m.put("status", s); cards.put(id, m); }
  static Reply err(int s, String code) { return new Reply(s, Map.of("error", code)); }
  public Reply handle(String method, String path, Map<String, String> h, Map<String, Object> q, Map<String, Object> body) {
    int bug = Lab.bug; String mode = MODE.v;
    boolean auth = "Bearer ana-token".equals(h.get("authorization"));
    if (path.equals("/cards") && method.equals("GET")) {
      if (mode.equals("list") || mode.equals("read")) { List<Object> items = new ArrayList<>(); Object st = q.get("status");
        for (var c : cards.values()) if (st == null || c.get("status").equals(st) || (bug == 2 && mode.equals("list"))) items.add(c);
        if (bug == 3 && mode.equals("list") && st == null) items.remove(0);
        return new Reply(200, Map.of("items", items, "total", bug == 1 && mode.equals("list") ? items.size() + 1 : items.size())); }
    }
    if (path.equals("/cards") && method.equals("POST")) {
      if (!auth && !(mode.equals("auth") && bug == 1)) return err(401, "unauthorized");
      Object owner = body.get("owner"), bal = body.get("balance");
      if (!(owner instanceof String o) || o.isBlank()) return mode.equals("create") && bug == 2 ? err(500, "server_error") : err(400, "owner_required");
      if (!(bal instanceof Integer b) || (b < 0 && !(mode.equals("create") && bug == 3))) return err(400, "invalid_balance");
      int id = next++; if (!(mode.equals("create") && bug == 4)) put(id, o, (Integer) bal, mode.equals("create") && bug == 5 ? "BLOCKED" : "ACTIVE");
      return new Reply(mode.equals("create") && bug == 1 ? 200 : 201, Map.of("id", id, "owner", o, "balance", bal, "status", mode.equals("create") && bug == 5 ? "BLOCKED" : "ACTIVE"));
    }
    if (path.matches("/cards/\\d+(/pay)?")) {
      int id = Integer.parseInt(path.split("/")[2]); var c = cards.get(id);
      if (path.endsWith("/pay")) {
        if (!auth && !(mode.equals("auth") && bug == 2)) return err(401, "unauthorized");
        if (id == 2 && !(mode.equals("auth") && bug == 3)) return err(403, "forbidden");
        if (c == null) return err(404, "not_found");
        int a = (Integer) body.getOrDefault("amount", 0), b = (Integer) c.get("balance");
        if (a <= 0) return err(400, "invalid_amount");
        if (a > b) { if (mode.equals("flow") && bug == 2) c.put("balance", b - a); return err(409, "no_funds"); }
        if (!(mode.equals("flow") && bug == 1)) c.put("balance", b - (mode.equals("flow") && bug == 3 ? a * 2 : a));
        return new Reply(200, Map.of("approved", true, "balance", b - a));
      }
      if (method.equals("GET")) { if (c == null) return mode.equals("read") && bug == 1 ? new Reply(200, Map.of()) : err(404, "not_found");
        if (mode.equals("read") && bug == 2) { var x = new LinkedHashMap<>(c); x.put("status", "ACTIVE".equals(c.get("status")) ? "active" : "blocked"); return new Reply(200, x); }
        if (mode.equals("read") && bug == 3) { var x = new LinkedHashMap<>(c); x.remove("balance"); return new Reply(200, x); }
        return new Reply(200, c); }
    }
    return err(404, "not_found");
  }
}
`;
const sut = (mode) => `${API}\nclass MODE { static final String v = "${mode}"; }`;
const IMPORTS = J`import org.junit.jupiter.api.Test;
import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;
`;
const setup = 'CardApi.start();';

export default [
{ id: 'rest-get', title: 'First API test', min: 7, kind: 'tests', setup, sut: sut('read'),
  idea: J`**REST Assured** is the usual Java library for API tests. A test reads like a sentence:

${'```'}
given()
    .header("Accept", "application/json")  // prepare
.when()
    .get("/cards/1")                       // do
.then()
    .statusCode(200)                       // check
    .body("owner", equalTo("Ana"));
${'```'}
The text in ${'`body("...")`'} is a path in the JSON answer.`,
  task: J`The card API (amounts in bani):
${'```'}
GET /cards/1  -> 200 {"id":1,"owner":"Ana","balance":12000,"status":"ACTIVE"}
GET /cards/99 -> 404 {"error":"not_found"}
${'```'}
Catch three bugs in ${'`GET /cards/{id}`'}.`,
  starter: IMPORTS + J`
class CardApiTest {
    @Test
    void returnsTheCard() {
        given()
        .when()
            .get("/cards/1")
        .then()
            .statusCode(200)
            .body("owner", equalTo("Ana"));
    }
}`,
  solution: IMPORTS + J`
class CardApiTest {
    @Test
    void returnsTheCard() {
        given()
        .when()
            .get("/cards/1")
        .then()
            .statusCode(200)
            .body("id", equalTo(1))
            .body("owner", equalTo("Ana"))
            .body("balance", equalTo(12000))
            .body("status", equalTo("ACTIVE"));
    }

    @Test
    void unknownCardIs404() {
        given()
        .when()
            .get("/cards/99")
        .then()
            .statusCode(404)
            .body("error", equalTo("not_found"));
    }
}`,
  mutants: ['Unknown card answers 200 with an empty body', 'Status comes back in lower case', 'The balance field is missing'],
  hints: ['Check every field that a client uses, not only one.', 'Add a second test for /cards/99.'],
  why: 'A renamed or missing field is the most common way to break a mobile app. The API still says 200, so only a check on the body notices it.' },

{ id: 'rest-list', title: 'Lists and filters', min: 7, kind: 'tests', setup, sut: sut('list'),
  idea: J`${'```'}
given()
    .queryParam("status", "ACTIVE")
.when()
    .get("/cards")
.then()
    .body("items", hasSize(1))
    .body("items[0].owner", equalTo("Ana"))
    .body("items.status", everyItem(equalTo("ACTIVE")))
    .body("total", equalTo(1));
${'```'}
${'`items.status`'} collects the status of **all** items into a list.`,
  task: J`${'`GET /cards`'} returns ${'`{"items":[...], "total":2}`'} (Ana ACTIVE, Bob BLOCKED). With ${'`?status=ACTIVE`'} it returns only the active ones. Catch the three bugs.`,
  starter: IMPORTS + J`
class CardListTest {
    @Test
    void listsAllCards() {
        given()
        .when()
            .get("/cards")
        .then()
            .statusCode(200);
    }
}`,
  solution: IMPORTS + J`
class CardListTest {
    @Test
    void listsAllCards() {
        given()
        .when()
            .get("/cards")
        .then()
            .statusCode(200)
            .body("items", hasSize(2))
            .body("items.owner", hasItems("Ana", "Bob"))
            .body("total", equalTo(2));
    }

    @Test
    void filtersByStatus() {
        given()
            .queryParam("status", "ACTIVE")
        .when()
            .get("/cards")
        .then()
            .statusCode(200)
            .body("items", hasSize(1))
            .body("items.status", everyItem(equalTo("ACTIVE")));
    }
}`,
  mutants: ['total does not match the number of items', 'The filter is ignored', 'The first card is missing from the list'],
  hints: ['Check both the size of items and the value of total.', 'For the filter: every item must be ACTIVE.'],
  why: 'A filter that is ignored still answers 200 with a list. Always choose test data where the filter must remove something.' },

{ id: 'rest-create', title: 'Create and read back', min: 8, kind: 'tests', setup, sut: sut('create'),
  idea: J`Sending JSON. The body can be a text block or a ${'`Map`'}:

${'```'}
int id = given()
    .header("Authorization", "Bearer ana-token")
    .contentType(ContentType.JSON)
    .body("""
        {"owner": "Dan", "balance": 1000}
        """)
.when()
    .post("/cards")
.then()
    .statusCode(201)
    .extract().path("id");
${'```'}
${'`extract()`'} takes a value out, so you can use it in the next request.`,
  task: J`${'`POST /cards`'} → **201** with the new card, status ACTIVE. A missing owner → **400** ${'`owner_required`'}. A negative balance → **400** ${'`invalid_balance`'}. The new card can be read with ${'`GET /cards/{id}`'}. Five bugs.`,
  starter: J`import io.restassured.http.ContentType;
` + IMPORTS + J`
class CreateCardTest {
    private io.restassured.specification.RequestSpecification asAna() {
        return given()
            .header("Authorization", "Bearer ana-token")
            .contentType(ContentType.JSON);
    }

    @Test
    void createsACard() {
        asAna()
            .body("""
                {"owner": "Dan", "balance": 1000}
                """)
        .when()
            .post("/cards")
        .then()
            .statusCode(201);
    }
}`,
  solution: J`import io.restassured.http.ContentType;
` + IMPORTS + J`
class CreateCardTest {
    private io.restassured.specification.RequestSpecification asAna() {
        return given()
            .header("Authorization", "Bearer ana-token")
            .contentType(ContentType.JSON);
    }

    @Test
    void createsACardThatCanBeReadBack() {
        int id = asAna()
            .body("""
                {"owner": "Dan", "balance": 1000}
                """)
        .when()
            .post("/cards")
        .then()
            .statusCode(201)
            .body("status", equalTo("ACTIVE"))
            .extract().path("id");

        given()
        .when()
            .get("/cards/" + id)
        .then()
            .statusCode(200)
            .body("owner", equalTo("Dan"))
            .body("balance", equalTo(1000));
    }

    @Test
    void ownerIsRequired() {
        asAna().body("{\"balance\": 1000}")
        .when().post("/cards")
        .then().statusCode(400).body("error", equalTo("owner_required"));
    }

    @Test
    void balanceCannotBeNegative() {
        asAna().body("{\"owner\": \"Dan\", \"balance\": -1}")
        .when().post("/cards")
        .then().statusCode(400).body("error", equalTo("invalid_balance"));
    }
}`,
  mutants: ['Answers 200 instead of 201', 'A missing owner crashes the server (500)', 'A negative balance is accepted', 'Says 201 but never saves the card', 'New cards start as BLOCKED'],
  hints: ['Bug 4 can only be found with a second request that reads the card.', 'One negative test for each validation rule.'],
  why: '"Says 201 but never saves" is why experienced testers never trust the answer of a POST. Read it back.' },

{ id: 'rest-auth', title: 'Who is allowed?', min: 7, kind: 'tests', setup, sut: sut('auth'),
  idea: J`Two different "no" answers:

- **401 Unauthorized**: I do not know who you are (no token, or a bad one)
- **403 Forbidden**: I know you, but this is not yours

Security tests are normal functional tests with the wrong user. Every protected endpoint deserves both.`,
  task: J`Ana's token is ${'`ana-token`'}. Card 1 is hers, card 2 is Bob's.
- ${'`POST /cards`'} without a token → 401
- ${'`POST /cards/1/pay`'} without a token → 401
- ${'`POST /cards/2/pay`'} as Ana → 403

Body for pay: ${'`{"amount": 100}`'}. Write one test per rule.`,
  starter: J`import io.restassured.http.ContentType;
` + IMPORTS + J`
class AccessTest {
    @Test
    void anaPaysWithHerOwnCard() {
        given()
            .header("Authorization", "Bearer ana-token")
            .contentType(ContentType.JSON)
            .body("{\"amount\": 100}")
        .when()
            .post("/cards/1/pay")
        .then()
            .statusCode(200);
    }
}`,
  solution: J`import io.restassured.http.ContentType;
` + IMPORTS + J`
class AccessTest {
    @Test
    void creatingNeedsAToken() {
        given().contentType(ContentType.JSON).body("{\"owner\": \"Eve\", \"balance\": 1}")
        .when().post("/cards")
        .then().statusCode(401);
    }

    @Test
    void payingNeedsAToken() {
        given().contentType(ContentType.JSON).body("{\"amount\": 100}")
        .when().post("/cards/1/pay")
        .then().statusCode(401);
    }

    @Test
    void anaCannotPayWithBobsCard() {
        given()
            .header("Authorization", "Bearer ana-token")
            .contentType(ContentType.JSON)
            .body("{\"amount\": 100}")
        .when()
            .post("/cards/2/pay")
        .then()
            .statusCode(403);
    }
}`,
  mutants: ['Anyone can create a card', 'Anyone can pay without a token', "Ana can pay with Bob's card"],
  hints: ['Leave the header out for the 401 tests.', 'For 403 use the correct token but the wrong card.'],
  why: "Using somebody else's id is called IDOR, and broken access control is number 1 in the OWASP Top 10. In the CTF you attack this bug; here you prevent it." },

{ id: 'rest-flow', title: 'A payment from start to end', min: 8, kind: 'tests', setup, sut: sut('flow'),
  idea: J`Single endpoints can be fine while the **flow** is broken. A flow test does what a customer does: look, pay, look again.

Read values into variables with ${'`extract()`'}:

${'```'}
int before = given().when().get("/cards/1").then().extract().path("balance");
${'```'}
Then compare with a normal JUnit assertion.`,
  task: J`${'`POST /cards/1/pay`'} with ${'`{"amount": 2500}`'} answers 200 and lowers the balance. If the amount is larger than the balance: 409 ${'`no_funds`'}, and the balance stays the same.

Catch three bugs that are invisible in the answer of the pay request.`,
  starter: J`import io.restassured.http.ContentType;
import static org.junit.jupiter.api.Assertions.*;
` + IMPORTS + J`
class PaymentFlowTest {
    private int balance() {
        return given().when().get("/cards/1").then().statusCode(200).extract().path("balance");
    }

    private io.restassured.response.Response pay(int amount) {
        return given()
            .header("Authorization", "Bearer ana-token")
            .contentType(ContentType.JSON)
            .body("{\"amount\": " + amount + "}")
        .when()
            .post("/cards/1/pay");
    }

    @Test
    void paymentIsAccepted() {
        pay(2500).then().statusCode(200);
    }
}`,
  solution: J`import io.restassured.http.ContentType;
import static org.junit.jupiter.api.Assertions.*;
` + IMPORTS + J`
class PaymentFlowTest {
    private int balance() {
        return given().when().get("/cards/1").then().statusCode(200).extract().path("balance");
    }

    private io.restassured.response.Response pay(int amount) {
        return given()
            .header("Authorization", "Bearer ana-token")
            .contentType(ContentType.JSON)
            .body("{\"amount\": " + amount + "}")
        .when()
            .post("/cards/1/pay");
    }

    @Test
    void paymentLowersTheBalance() {
        int before = balance();
        pay(2500).then().statusCode(200);
        assertEquals(before - 2500, balance());
    }

    @Test
    void refusedPaymentKeepsTheBalance() {
        int before = balance();
        pay(before + 1).then().statusCode(409).body("error", equalTo("no_funds"));
        assertEquals(before, balance());
    }
}`,
  mutants: ['The balance does not change after a payment', 'A refused payment still takes the money', 'The payment is taken twice'],
  hints: ['Use the balance() helper before and after.', 'pay(before + 1) is the smallest amount that must be refused.'],
  why: 'Using before - 2500 instead of a fixed 9500 keeps the test valid when somebody changes the test data.' },
];
