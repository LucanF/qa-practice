const J = String.raw;
// A fake browser page behind the Selenium interfaces: login, then a dashboard that loads slowly.
const PAGE = J`import org.openqa.selenium.*; import java.util.*; import java.util.function.*;
class FakeDriver implements WebDriver {
  String url = "about:blank"; final Map<String, El> els = new LinkedHashMap<>(); long bornAt; int balance = 100; static int DELAY = 150; static int clicks = 0;
  class El implements WebElement { String value = "", text = ""; Supplier<String> live; Runnable onClick; long showAt = 0; boolean enabled = true;
    El(String t) { text = t; }
    void ready() { if (!isDisplayed()) throw new NoSuchElementException("element not interactable"); }
    public void click() { ready(); clicks++; if (enabled && onClick != null) onClick.run(); }
    public void sendKeys(String s) { ready(); value += s; }
    public void clear() { value = ""; }
    public String getText() { return isDisplayed() ? (live != null ? live.get() : text) : ""; }
    public boolean isDisplayed() { return System.currentTimeMillis() >= showAt; }
    public boolean isEnabled() { return enabled; }
    public String getAttribute(String n) { return n.equals("value") ? value : null; } }
  public void get(String u) { url = u; if (u.endsWith("/login")) login(); else if (u.endsWith("/card")) { url = u.replace("/card", "/login"); login(); } }
  void login() { els.clear(); els.put("#email", new El("")); els.put("#pin", new El("")); El err = new El(""); err.showAt = Long.MAX_VALUE; els.put("#error", err); El b = new El("Log in"); els.put("[data-testid=login]", b); els.put(".btn-primary", b);
    b.onClick = () -> { String e = els.get("#email").value, p = els.get("#pin").value;
      if (e.equals("ana@nibbl.test") && (p.equals("1234") || Lab.bug == 1)) dash(); else { err.text = Lab.bug == 2 ? "Error" : "Wrong email or PIN"; err.showAt = 0; } }; }
  void dash() { url = url.replace("/login", "/card"); els.clear(); long now = System.currentTimeMillis(); El h = new El("Hi, Ana"); els.put("h1", h);
    El bal = new El(""); bal.showAt = now + DELAY; bal.live = () -> balance + " lei"; els.put("[data-testid=balance]", bal);
    El amt = new El(""); els.put("#amount", amt); El msg = new El(""); msg.showAt = Long.MAX_VALUE; els.put("[data-testid=message]", msg); El pay = new El("Pay"); els.put("[data-testid=pay]", pay);
    pay.onClick = () -> { int a = Integer.parseInt(amt.value); amt.value = ""; msg.showAt = System.currentTimeMillis() + DELAY;
      if (a > balance) { msg.text = Lab.bug == 3 ? "Paid" : "Not enough money"; } else { if (Lab.bug != 4) balance -= a; msg.text = "Paid"; } }; }
  public String getCurrentUrl() { return url; } public String getTitle() { return "Nibbl"; }
  public WebElement findElement(By by) { El e = els.get(by.css.replace("'", "").replace("\"", "")); if (e == null) throw new NoSuchElementException("no such element: " + by.css); return e; }
  public List<WebElement> findElements(By by) { El e = els.get(by.css.replace("'", "").replace("\"", "")); return e == null ? List.of() : List.of(e); }
  public void quit() { }
}
class Browsers { static WebDriver open() { return new FakeDriver(); } }
`;

export default [
{ id: 'ui-selenium', title: 'Selenium: find, type, click', min: 7, kind: 'tests', sut: PAGE,
  idea: J`Many Java teams use **Selenium** for UI tests. You know Playwright, so here is the translation:

- ${'`page.goto(url)`'} → ${'`driver.get(url)`'}
- ${'`page.locator("#pin")`'} → ${'`driver.findElement(By.id("pin"))`'}
- ${'`page.getByTestId("x")`'} → ${'`driver.findElement(By.cssSelector("[data-testid=x]"))`'}
- ${'`fill("a")`'} → ${'`sendKeys("a")`'}
- ${'`textContent()`'} → ${'`getText()`'}

The big difference: Selenium does **not** wait for you. More about that in the next mission.`,
  task: J`Login page ${'`https://nibbl.test/login`'}: fields with id ${'`email`'} and ${'`pin`'}, button ${'`[data-testid=login]`'}, error with id ${'`error`'}. A good login (${'`ana@nibbl.test`'} / ${'`1234`'}) goes to a URL that ends in ${'`/card`'}. A wrong PIN shows ${'`"Wrong email or PIN"`'}.

Catch both bugs.`,
  starter: J`import org.junit.jupiter.api.*;
import org.openqa.selenium.*;
import static org.junit.jupiter.api.Assertions.*;

class LoginTest {
    private WebDriver driver;

    @BeforeEach
    void open() {
        driver = Browsers.open(); // in a real project: new ChromeDriver()
        driver.get("https://nibbl.test/login");
    }

    @AfterEach
    void close() {
        driver.quit();
    }

    @Test
    void goodLoginOpensTheCard() {
        driver.findElement(By.id("email")).sendKeys("ana@nibbl.test");
        driver.findElement(By.id("pin")).sendKeys("1234");
        driver.findElement(By.cssSelector("[data-testid=login]")).click();
        assertTrue(driver.getCurrentUrl().endsWith("/card"));
    }
}`,
  solution: J`import org.junit.jupiter.api.*;
import org.openqa.selenium.*;
import static org.junit.jupiter.api.Assertions.*;

class LoginTest {
    private WebDriver driver;

    @BeforeEach
    void open() {
        driver = Browsers.open();
        driver.get("https://nibbl.test/login");
    }

    @AfterEach
    void close() {
        driver.quit();
    }

    @Test
    void goodLoginOpensTheCard() {
        driver.findElement(By.id("email")).sendKeys("ana@nibbl.test");
        driver.findElement(By.id("pin")).sendKeys("1234");
        driver.findElement(By.cssSelector("[data-testid=login]")).click();
        assertTrue(driver.getCurrentUrl().endsWith("/card"));
    }

    @Test
    void wrongPinShowsAnError() {
        driver.findElement(By.id("email")).sendKeys("ana@nibbl.test");
        driver.findElement(By.id("pin")).sendKeys("9999");
        driver.findElement(By.cssSelector("[data-testid=login]")).click();
        assertTrue(driver.getCurrentUrl().endsWith("/login"));
        assertEquals("Wrong email or PIN", driver.findElement(By.id("error")).getText());
    }
}`,
  mutants: ['Any PIN is accepted', 'The error only says "Error"'],
  hints: ['Copy the first test and use a wrong PIN.', 'driver.findElement(By.id("error")).getText()'],
  why: 'If the team uses Selenium, your Playwright knowledge still counts: good locators, independent tests and clear names are the same everywhere.' },

{ id: 'ui-waits', title: 'Bug hunt: the flaky test', min: 7, kind: 'tests', bug: true, sut: PAGE,
  idea: J`The page loads the balance a moment after the login. Selenium looks **now**, finds nothing, and the test fails. Sometimes it passes, when the server is fast. That is a **flaky** test.

Never use ${'`Thread.sleep(3000)`'}: too long on good days, too short on bad ones. Wait for the **condition**:

${'```'}
WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(5));
WebElement el = wait.until(
    ExpectedConditions.visibilityOfElementLocated(By.id("total")));
${'```'}
It continues as soon as the element is visible.`,
  task: J`This test fails on the **correct** application. Repair it with an explicit wait (no ${'`Thread.sleep`'}). The balance has ${'`[data-testid=balance]`'} and must be ${'`"100 lei"`'}.`,
  starter: J`import org.junit.jupiter.api.*;
import org.openqa.selenium.*;
import org.openqa.selenium.support.ui.*;
import java.time.Duration;
import static org.junit.jupiter.api.Assertions.*;

class BalanceTest {
    private final WebDriver driver = Browsers.open();

    @Test
    void showsTheBalanceAfterLogin() {
        driver.get("https://nibbl.test/login");
        driver.findElement(By.id("email")).sendKeys("ana@nibbl.test");
        driver.findElement(By.id("pin")).sendKeys("1234");
        driver.findElement(By.cssSelector("[data-testid=login]")).click();

        String balance = driver.findElement(By.cssSelector("[data-testid=balance]")).getText();
        assertEquals("100 lei", balance);
    }
}`,
  solution: J`import org.junit.jupiter.api.*;
import org.openqa.selenium.*;
import org.openqa.selenium.support.ui.*;
import java.time.Duration;
import static org.junit.jupiter.api.Assertions.*;

class BalanceTest {
    private final WebDriver driver = Browsers.open();

    @Test
    void showsTheBalanceAfterLogin() {
        driver.get("https://nibbl.test/login");
        driver.findElement(By.id("email")).sendKeys("ana@nibbl.test");
        driver.findElement(By.id("pin")).sendKeys("1234");
        driver.findElement(By.cssSelector("[data-testid=login]")).click();

        WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(5));
        String balance = wait.until(
            ExpectedConditions.visibilityOfElementLocated(By.cssSelector("[data-testid=balance]"))).getText();
        assertEquals("100 lei", balance);
    }
}`,
  mustNot: [{ re: /Thread\s*\.\s*sleep/, msg: 'No Thread.sleep. Wait for the element instead.' }],
  must: [{ re: /WebDriverWait/, msg: 'Use a WebDriverWait.' }],
  mutants: [],
  hints: ['wait.until(...) returns the element, so you can call getText() on it.'],
  why: 'The rule for flaky tests: do not just re-run, find the race. Most of the time the fix is one missing wait, as here.' },

{ id: 'ui-page-object', title: 'Page Objects', min: 10, kind: 'tests', sut: PAGE,
  idea: J`Locators spread over 40 tests are a nightmare: one changed id breaks them all. A **Page Object** puts everything about one page in one class. Tests then speak the language of the user:

${'```'}
CardPage card = new LoginPage(driver).open().loginAs("ana@nibbl.test", "1234");
card.pay(30);
assertEquals("Paid", card.message());
${'```'}
Rules: the page object knows **how** (locators, waits). The test knows **what** (data, assertions). A method that leads to a new page returns the new page.`,
  task: J`Finish ${'`CardPage`'} and write the tests. The card page has ${'`#amount`'}, ${'`[data-testid=pay]`'}, and, after a short delay, ${'`[data-testid=message]`'} and ${'`[data-testid=balance]`'}. Ana has 100 lei. Paying too much shows ${'`"Not enough money"`'}.`,
  starter: J`import org.junit.jupiter.api.*;
import org.openqa.selenium.*;
import org.openqa.selenium.support.ui.*;
import java.time.Duration;
import static org.junit.jupiter.api.Assertions.*;

class LoginPage {
    private final WebDriver driver;
    LoginPage(WebDriver driver) { this.driver = driver; }

    LoginPage open() {
        driver.get("https://nibbl.test/login");
        return this;
    }

    CardPage loginAs(String email, String pin) {
        driver.findElement(By.id("email")).sendKeys(email);
        driver.findElement(By.id("pin")).sendKeys(pin);
        driver.findElement(By.cssSelector("[data-testid=login]")).click();
        return new CardPage(driver);
    }
}

class CardPage {
    private static final By BALANCE = By.cssSelector("[data-testid=balance]");
    private final WebDriver driver;
    private final WebDriverWait wait;

    CardPage(WebDriver driver) {
        this.driver = driver;
        this.wait = new WebDriverWait(driver, Duration.ofSeconds(5));
    }

    String balance() {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(BALANCE)).getText();
    }

    void pay(int amount) {
        // type the amount and click Pay
    }

    String message() {
        return ""; // wait for the message and return its text
    }
}

class PayTest {
    private CardPage card;

    @BeforeEach
    void login() {
        card = new LoginPage(Browsers.open()).open().loginAs("ana@nibbl.test", "1234");
    }

    @Test
    void paysForLunch() {
        card.pay(30);
        assertEquals("Paid", card.message());
    }
}`,
  solution: J`import org.junit.jupiter.api.*;
import org.openqa.selenium.*;
import org.openqa.selenium.support.ui.*;
import java.time.Duration;
import static org.junit.jupiter.api.Assertions.*;

class LoginPage {
    private final WebDriver driver;
    LoginPage(WebDriver driver) { this.driver = driver; }

    LoginPage open() {
        driver.get("https://nibbl.test/login");
        return this;
    }

    LoginPage submit(String email, String pin) {
        driver.findElement(By.id("email")).sendKeys(email);
        driver.findElement(By.id("pin")).sendKeys(pin);
        driver.findElement(By.cssSelector("[data-testid=login]")).click();
        return this;
    }

    CardPage loginAs(String email, String pin) {
        submit(email, pin);
        return new CardPage(driver);
    }

    String error() { return driver.findElement(By.id("error")).getText(); }
}

class CardPage {
    private static final By BALANCE = By.cssSelector("[data-testid=balance]");
    private static final By MESSAGE = By.cssSelector("[data-testid=message]");
    private final WebDriver driver;
    private final WebDriverWait wait;

    CardPage(WebDriver driver) {
        this.driver = driver;
        this.wait = new WebDriverWait(driver, Duration.ofSeconds(5));
    }

    String balance() {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(BALANCE)).getText();
    }

    void pay(int amount) {
        driver.findElement(By.id("amount")).sendKeys(String.valueOf(amount));
        driver.findElement(By.cssSelector("[data-testid=pay]")).click();
    }

    String message() {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(MESSAGE)).getText();
    }
}

class PayTest {
    private CardPage card;

    @BeforeEach
    void login() {
        card = new LoginPage(Browsers.open()).open().loginAs("ana@nibbl.test", "1234");
    }

    @Test
    void paysForLunch() {
        card.pay(30);
        assertEquals("Paid", card.message());
        assertEquals("70 lei", card.balance());
    }

    @Test
    void refusesMoreThanTheBalance() {
        card.pay(101);
        assertEquals("Not enough money", card.message());
        assertEquals("100 lei", card.balance());
    }

    @Test
    void wrongPinIsRefused() {
        LoginPage page = new LoginPage(Browsers.open()).open().submit("ana@nibbl.test", "0000");
        assertEquals("Wrong email or PIN", page.error());
    }
}`,
  mutants: ['Any PIN is accepted', 'The login error only says "Error"', 'Paying too much says "Paid"', 'The balance does not go down'],
  hints: ['pay(): sendKeys(String.valueOf(amount)), then click.', 'message() looks like balance(), with another locator.', 'For the two login bugs, add a method to LoginPage that returns the error text.'],
  why: '"Explain the Page Object pattern" is a sure interview question. You can now say what it solves, not only what it is.' },

{ id: 'ui-builder', title: 'Test data builders', min: 7, kind: 'code',
  idea: J`A test should show only the data that matters. This hides the point:

${'```'}
new User("Ana", "a@b.c", 30, "RO", true, false, "ADMIN")
${'```'}
A **builder** has good defaults, and the test changes only what it is about:

${'```'}
User u = aUser().withCountry("FR").build();
${'```'}
Every ${'`with...`'} method changes a field and returns ${'`this`'}, so calls can be chained.`,
  task: J`Write ${'`CardBuilder`'} for the record below. Defaults: owner ${'`"Ana"`'}, balance ${'`100`'}, status ${'`"ACTIVE"`'}. Methods: ${'`static CardBuilder aCard()`'}, ${'`withOwner`'}, ${'`withBalance`'}, ${'`blocked()`'} (status ${'`"BLOCKED"`'}) and ${'`build()`'}.`,
  starter: J`record CardData(String owner, int balance, String status) {}

class CardBuilder {

}`,
  solution: J`record CardData(String owner, int balance, String status) {}

class CardBuilder {
    private String owner = "Ana";
    private int balance = 100;
    private String status = "ACTIVE";

    static CardBuilder aCard() { return new CardBuilder(); }

    CardBuilder withOwner(String owner) { this.owner = owner; return this; }
    CardBuilder withBalance(int balance) { this.balance = balance; return this; }
    CardBuilder blocked() { this.status = "BLOCKED"; return this; }

    CardData build() { return new CardData(owner, balance, status); }
}`,
  checks: J`Lab.check("defaults", new CardData("Ana", 100, "ACTIVE"), () -> CardBuilder.aCard().build());
Lab.check("one change", new CardData("Ana", 0, "ACTIVE"), () -> CardBuilder.aCard().withBalance(0).build());
Lab.check("a chain", new CardData("Bob", 5, "BLOCKED"), () -> CardBuilder.aCard().withOwner("Bob").withBalance(5).blocked().build());
Lab.check("builders do not share data", new CardData("Ana", 100, "ACTIVE"), () -> { CardBuilder.aCard().withOwner("Zed").build(); return CardBuilder.aCard().build(); });`,
  hints: ['The defaults are just field values: private int balance = 100;', 'withOwner sets this.owner and then: return this;'],
  why: 'When a required field is added next month, you change one builder instead of ninety tests.' },
];
