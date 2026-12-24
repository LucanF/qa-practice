// Small stand-ins for the libraries testers use, with the same package names and method names,
// so the code written here can be pasted into a real Maven project.
const J = String.raw;

export const LAB = J`
import java.math.BigDecimal; import java.util.*;
class Lab {
  static int bug = 0;
  interface Thunk { Object get() throws Throwable; }
  // These markers avoid \\1 and \\2, which javac uses itself when it joins strings.
  static void out(String k, String... p) { System.out.println("\u0011" + k + "\u0012" + String.join("\u0012", p).replace("\n", "\u0013")); }
  static String show(Object o) { return o instanceof String s ? "\"" + s + "\"" : o instanceof int[] a ? Arrays.toString(a) : String.valueOf(o); }
  static boolean same(Object a, Object b) {
    if (a instanceof BigDecimal x && b instanceof BigDecimal y) return x.compareTo(y) == 0;
    if (a instanceof int[] x && b instanceof int[] y) return Arrays.equals(x, y);
    if (a instanceof Double x && b instanceof Double y) return Math.abs(x - y) < 1e-9;
    return Objects.equals(a, b);
  }
  static void check(String name, Object expected, Thunk t) {
    out("RUN", name);
    try {
      Object actual = t.get();
      if (same(expected, actual)) out("PASS", name);
      else out("FAIL", name, "Expected " + show(expected) + " but got " + show(actual));
    } catch (Throwable e) { out("FAIL", name, "Expected " + show(expected) + " but it threw " + e); }
  }
  static void checkThrows(String name, Class<?> type, Thunk t) { checkThrows(name, type, null, t); }
  static void checkThrows(String name, Class<?> type, String message, Thunk t) {
    out("RUN", name);
    try { Object a = t.get(); out("FAIL", name, "Expected " + type.getSimpleName() + " but nothing was thrown (got " + show(a) + ")"); }
    catch (Throwable e) {
      if (!type.isInstance(e)) out("FAIL", name, "Expected " + type.getSimpleName() + " but got " + e);
      else if (message != null && !String.valueOf(e.getMessage()).contains(message)) out("FAIL", name, "The message should contain \"" + message + "\" but was \"" + e.getMessage() + "\"");
      else out("PASS", name);
    }
  }
}
`;

const JUNIT = {
  'Assertions.java': J`package org.junit.jupiter.api;
import java.util.*;
public class Assertions {
  private static String pre(String m) { return m == null ? "" : m + " ==> "; }
  private static void cmp(Object e, Object a, String m) { if (!Objects.equals(e, a)) throw new AssertionError(pre(m) + "expected: <" + e + "> but was: <" + a + ">"); }
  public static void assertEquals(int e, int a) { cmp(e, a, null); }
  public static void assertEquals(int e, Integer a) { cmp(e, a, null); }
  public static void assertEquals(Integer e, int a) { cmp(e, a, null); }
  public static void assertEquals(Integer e, Integer a) { cmp(e, a, null); }
  public static void assertEquals(int e, int a, String m) { cmp(e, a, m); }
  public static void assertEquals(long e, long a) { cmp(e, a, null); }
  public static void assertEquals(long e, long a, String m) { cmp(e, a, m); }
  public static void assertEquals(char e, char a) { cmp(e, a, null); }
  public static void assertEquals(double e, double a) { cmp(e, a, null); }
  public static void assertEquals(double e, double a, double d) { if (Math.abs(e - a) > d) throw new AssertionError("expected: <" + e + "> but was: <" + a + ">"); }
  public static void assertEquals(Object e, Object a) { cmp(e, a, null); }
  public static void assertEquals(Object e, Object a, String m) { cmp(e, a, m); }
  public static void assertNotEquals(Object e, Object a) { if (Objects.equals(e, a)) throw new AssertionError("expected: not equal but was: <" + a + ">"); }
  public static void assertTrue(boolean c) { assertTrue(c, null); }
  public static void assertTrue(boolean c, String m) { if (!c) throw new AssertionError(pre(m) + "expected: <true> but was: <false>"); }
  public static void assertFalse(boolean c) { assertFalse(c, null); }
  public static void assertFalse(boolean c, String m) { if (c) throw new AssertionError(pre(m) + "expected: <false> but was: <true>"); }
  public static void assertNull(Object o) { if (o != null) throw new AssertionError("expected: <null> but was: <" + o + ">"); }
  public static void assertNotNull(Object o) { if (o == null) throw new AssertionError("expected: not <null>"); }
  public static void assertSame(Object e, Object a) { if (e != a) throw new AssertionError("expected the same object"); }
  public static <T> T fail(String m) { throw new AssertionError(m); }
  @SuppressWarnings("unchecked")
  public static <T extends Throwable> T assertThrows(Class<T> type, org.junit.jupiter.api.function.Executable x) {
    try { x.execute(); } catch (Throwable t) {
      if (type.isInstance(t)) return (T) t;
      throw new AssertionError("Unexpected exception type thrown, expected: <" + type.getSimpleName() + "> but was: <" + t + ">");
    }
    throw new AssertionError("Expected " + type.getSimpleName() + " to be thrown, but nothing was thrown.");
  }
  public static void assertDoesNotThrow(org.junit.jupiter.api.function.Executable x) { try { x.execute(); } catch (Throwable t) { throw new AssertionError("Unexpected exception thrown: " + t); } }
  public static void assertAll(org.junit.jupiter.api.function.Executable... xs) {
    List<String> f = new ArrayList<>();
    for (var x : xs) try { x.execute(); } catch (Throwable t) { f.add(t.getMessage()); }
    if (!f.isEmpty()) throw new AssertionError("Multiple Failures (" + f.size() + "): " + String.join(" | ", f));
  }
}`,
  'Executable.java': 'package org.junit.jupiter.api.function; public interface Executable { void execute() throws Throwable; }',
  ...Object.fromEntries(['Test', 'BeforeEach', 'AfterEach', 'BeforeAll'].map((n) => [`${n}.java`, `package org.junit.jupiter.api; public @interface ${n} {}`])),
  'DisplayName.java': 'package org.junit.jupiter.api; public @interface DisplayName { String value(); }',
  'Disabled.java': 'package org.junit.jupiter.api; public @interface Disabled { String value() default ""; }',
  'ParameterizedTest.java': 'package org.junit.jupiter.params; public @interface ParameterizedTest { String name() default ""; }',
  'CsvSource.java': 'package org.junit.jupiter.params.provider; public @interface CsvSource { String[] value(); }',
  'ValueSource.java': 'package org.junit.jupiter.params.provider; public @interface ValueSource { int[] ints() default {}; String[] strings() default {}; long[] longs() default {}; double[] doubles() default {}; }',
};

const REST = {
  'Matcher.java': J`package org.hamcrest;
public class Matcher<T> {
  public interface P { boolean test(Object o); }
  final P p; final String d;
  public Matcher(String d, P p) { this.d = d; this.p = p; }
  public boolean matches(Object o) { return p.test(o); }
  public String toString() { return d; }
}`,
  'Matchers.java': J`package org.hamcrest;
import java.util.*;
public class Matchers {
  private static int c(Object a, Object b) { return Double.compare(((Number) a).doubleValue(), ((Number) b).doubleValue()); }
  public static <T> Matcher<T> equalTo(T v) { return new Matcher<>("<" + v + ">", o -> Objects.equals(o, v)); }
  public static <T> Matcher<T> is(T v) { return equalTo(v); }
  public static <T> Matcher<T> not(Matcher<T> m) { return new Matcher<>("not " + m, o -> !m.matches(o)); }
  public static <T> Matcher<T> not(T v) { return not(equalTo(v)); }
  public static Matcher<Object> notNullValue() { return new Matcher<>("not null", o -> o != null); }
  public static Matcher<Object> nullValue() { return new Matcher<>("null", o -> o == null); }
  public static Matcher<Collection<?>> hasSize(int n) { return new Matcher<>("a collection with size <" + n + ">", o -> o instanceof Collection<?> k && k.size() == n); }
  public static Matcher<Object> greaterThan(Number n) { return new Matcher<>("a value greater than <" + n + ">", o -> o instanceof Number && c(o, n) > 0); }
  public static Matcher<Object> greaterThanOrEqualTo(Number n) { return new Matcher<>("a value of at least <" + n + ">", o -> o instanceof Number && c(o, n) >= 0); }
  public static Matcher<Object> lessThan(Number n) { return new Matcher<>("a value less than <" + n + ">", o -> o instanceof Number && c(o, n) < 0); }
  public static Matcher<Object> containsString(String s) { return new Matcher<>("a string containing \"" + s + "\"", o -> o instanceof String t && t.contains(s)); }
  public static Matcher<Object> startsWith(String s) { return new Matcher<>("a string starting with \"" + s + "\"", o -> o instanceof String t && t.startsWith(s)); }
  public static Matcher<Object> hasItem(Object v) { return new Matcher<>("a collection containing <" + v + ">", o -> o instanceof Collection<?> k && k.contains(v)); }
  public static Matcher<Object> hasItems(Object... v) { return new Matcher<>("a collection containing " + Arrays.toString(v), o -> o instanceof Collection<?> k && k.containsAll(Arrays.asList(v))); }
  public static Matcher<Object> everyItem(Matcher<?> m) { return new Matcher<>("every item is " + m, o -> o instanceof Collection<?> k && k.stream().allMatch(m::matches)); }
}`,
  'Backend.java': J`package io.restassured;
import java.util.*;
public interface Backend {
  record Reply(int status, Object body, Map<String, String> headers) { public Reply(int s, Object b) { this(s, b, Map.of()); } }
  Reply handle(String method, String path, Map<String, String> headers, Map<String, Object> query, Map<String, Object> body);
}`,
  'Json.java': J`package io.restassured;
import java.util.*;
public class Json {
  private final String s; private int i = 0;
  private Json(String s) { this.s = s; }
  public static Object parse(String s) { Json j = new Json(s); Object v = j.val(); j.ws(); if (j.i < s.length()) throw j.bad(); return v; }
  private IllegalArgumentException bad() { return new IllegalArgumentException("Your JSON body is not valid near position " + i + ": " + s); }
  private void ws() { while (i < s.length() && Character.isWhitespace(s.charAt(i))) i++; }
  private char peek() { ws(); if (i >= s.length()) throw bad(); return s.charAt(i); }
  private Object val() {
    char c = peek();
    if (c == '{') { i++; Map<String, Object> m = new LinkedHashMap<>(); if (peek() == '}') { i++; return m; }
      while (true) { if (peek() != '"') throw bad(); String k = str(); if (peek() != ':') throw bad(); i++; m.put(k, val()); char d = peek(); i++; if (d == '}') return m; if (d != ',') throw bad(); } }
    if (c == '[') { i++; List<Object> l = new ArrayList<>(); if (peek() == ']') { i++; return l; }
      while (true) { l.add(val()); char d = peek(); i++; if (d == ']') return l; if (d != ',') throw bad(); } }
    if (c == '"') return str();
    int b = i; while (i < s.length() && ",}] \n\t\r".indexOf(s.charAt(i)) < 0) i++;
    String t = s.substring(b, i);
    if (t.equals("true")) return true; if (t.equals("false")) return false; if (t.equals("null")) return null;
    try { return t.contains(".") ? (Object) Double.valueOf(t) : (Object) Integer.valueOf(t); } catch (NumberFormatException e) { throw bad(); }
  }
  private String str() { StringBuilder b = new StringBuilder(); i++; while (i < s.length() && s.charAt(i) != '"') { if (s.charAt(i) == '\\') i++; b.append(s.charAt(i++)); } i++; return b.toString(); }
  public static Object at(Object o, String path) {
    if (path.isEmpty() || path.equals("$")) return o;
    for (String part : path.replace("[", ".[").split("\\.")) {
      if (part.isEmpty() || o == null) continue;
      if (part.equals("size()")) o = ((Collection<?>) o).size();
      else if (part.startsWith("[")) { List<?> l = (List<?>) o; int n = Integer.parseInt(part.substring(1, part.length() - 1)); o = n < l.size() ? l.get(n) : null; }
      else if (o instanceof Map<?, ?> m) o = m.get(part);
      else if (o instanceof List<?> l) { List<Object> r = new ArrayList<>(); for (Object x : l) r.add(at(x, part)); o = r; }
      else o = null;
    }
    return o;
  }
}`,
  'RestAssured.java': J`package io.restassured;
import io.restassured.response.*; import io.restassured.specification.*;
public class RestAssured {
  public static String baseURI = "http://localhost"; public static String basePath = "";
  public static Backend backend;
  public static RequestSpecification given() { return new RequestSpecification(); }
  public static RequestSpecification when() { return new RequestSpecification(); }
  public static Response get(String p) { return given().get(p); }
}`,
  'ContentType.java': 'package io.restassured.http; public enum ContentType { JSON, TEXT, ANY }',
  'RequestSpecification.java': J`package io.restassured.specification;
import io.restassured.*; import io.restassured.http.ContentType; import io.restassured.response.*; import java.util.*;
public class RequestSpecification {
  private final Map<String, String> headers = new HashMap<>(); private final Map<String, Object> query = new HashMap<>(), pathParams = new HashMap<>(); private Object body;
  public RequestSpecification header(String k, Object v) { headers.put(k.toLowerCase(), String.valueOf(v)); return this; }
  public RequestSpecification contentType(ContentType c) { return header("content-type", c == ContentType.JSON ? "application/json" : "text/plain"); }
  public RequestSpecification contentType(String c) { return header("content-type", c); }
  public RequestSpecification queryParam(String k, Object v) { query.put(k, v); return this; }
  public RequestSpecification pathParam(String k, Object v) { pathParams.put(k, v); return this; }
  public RequestSpecification body(Object b) { body = b; return this; }
  public RequestSpecification and() { return this; }
  public RequestSpecification when() { return this; }
  public Response get(String p) { return send("GET", p); }
  public Response post(String p) { return send("POST", p); }
  public Response put(String p) { return send("PUT", p); }
  public Response patch(String p) { return send("PATCH", p); }
  public Response delete(String p) { return send("DELETE", p); }
  @SuppressWarnings("unchecked")
  private Response send(String m, String p) {
    for (var e : pathParams.entrySet()) p = p.replace("{" + e.getKey() + "}", String.valueOf(e.getValue()));
    Map<String, Object> q = new HashMap<>(query);
    int at = p.indexOf('?');
    if (at >= 0) { for (String kv : p.substring(at + 1).split("&")) { String[] a = kv.split("=", 2); q.put(a[0], a.length > 1 ? a[1] : ""); } p = p.substring(0, at); }
    Object b = body instanceof String s ? Json.parse(s) : body;
    if (b != null && !headers.getOrDefault("content-type", "").contains("json")) return new Response(new Backend.Reply(415, Map.of("error", "unsupported_media_type")));
    return new Response(RestAssured.backend.handle(m, RestAssured.basePath + p, headers, q, b == null ? Map.of() : (Map<String, Object>) b));
  }
}`,
  'Response.java': J`package io.restassured.response;
import io.restassured.*;
public class Response {
  final Backend.Reply r;
  public Response(Backend.Reply r) { this.r = r; }
  public int statusCode() { return r.status(); }
  public int getStatusCode() { return r.status(); }
  public String header(String k) { return r.headers().get(k); }
  @SuppressWarnings("unchecked") public <T> T path(String p) { return (T) Json.at(r.body(), p); }
  public ValidatableResponse then() { return new ValidatableResponse(this); }
  public Response response() { return this; }
}`,
  'ValidatableResponse.java': J`package io.restassured.response;
import io.restassured.*; import org.hamcrest.Matcher;
public class ValidatableResponse {
  private final Response r;
  ValidatableResponse(Response r) { this.r = r; }
  public ValidatableResponse statusCode(int s) { if (r.statusCode() != s) throw new AssertionError("Expected status code <" + s + "> but was <" + r.statusCode() + ">."); return this; }
  public ValidatableResponse body(String path, Matcher<?> m, Object... more) {
    Object v = Json.at(r.r.body(), path);
    if (!m.matches(v)) throw new AssertionError("JSON path " + path + " doesn't match. Expected: " + m + "  Actual: " + v);
    for (int i = 0; i + 1 < more.length; i += 2) body((String) more[i], (Matcher<?>) more[i + 1]);
    return this;
  }
  public ValidatableResponse header(String k, String v) { if (!v.equals(r.header(k))) throw new AssertionError("Expected header \"" + k + "\" to be \"" + v + "\" but was \"" + r.header(k) + "\""); return this; }
  public ValidatableResponse and() { return this; }
  public ValidatableResponse assertThat() { return this; }
  public Response extract() { return r; }
}`,
};

const SELENIUM = {
  'By.java': J`package org.openqa.selenium;
public class By {
  public final String css; private By(String c) { css = c; }
  public static By id(String s) { return new By("#" + s); }
  public static By cssSelector(String s) { return new By(s); }
  public static By className(String s) { return new By("." + s); }
  public static By name(String s) { return new By("[name=" + s + "]"); }
  public String toString() { return css; }
  public boolean equals(Object o) { return o instanceof By b && b.css.equals(css); }
  public int hashCode() { return css.hashCode(); }
}`,
  'WebElement.java': 'package org.openqa.selenium; public interface WebElement { void click(); void sendKeys(String s); void clear(); String getText(); boolean isDisplayed(); boolean isEnabled(); String getAttribute(String n); }',
  'WebDriver.java': 'package org.openqa.selenium; import java.util.List; public interface WebDriver { void get(String url); String getCurrentUrl(); String getTitle(); WebElement findElement(By by); List<WebElement> findElements(By by); void quit(); }',
  'NoSuchElementException.java': 'package org.openqa.selenium; public class NoSuchElementException extends RuntimeException { public NoSuchElementException(String m) { super(m); } }',
  'TimeoutException.java': 'package org.openqa.selenium; public class TimeoutException extends RuntimeException { public TimeoutException(String m) { super(m); } }',
  'WebDriverWait.java': J`package org.openqa.selenium.support.ui;
import org.openqa.selenium.*; import java.time.Duration; import java.util.function.Function;
public class WebDriverWait {
  private final WebDriver d; private final Duration t;
  public WebDriverWait(WebDriver d, Duration t) { this.d = d; this.t = t; }
  public <V> V until(Function<? super WebDriver, V> c) {
    long end = System.currentTimeMillis() + Math.min(t.toMillis(), 3000);
    while (true) {
      try { V v = c.apply(d); if (v != null && !Boolean.FALSE.equals(v)) return v; } catch (NoSuchElementException e) { }
      if (System.currentTimeMillis() > end) throw new TimeoutException("Expected condition failed: tried for " + t.toMillis() / 1000 + " second(s)");
      try { Thread.sleep(20); } catch (InterruptedException e) { }
    }
  }
}`,
  'ExpectedConditions.java': J`package org.openqa.selenium.support.ui;
import org.openqa.selenium.*; import java.util.function.Function;
public class ExpectedConditions {
  public static Function<WebDriver, WebElement> visibilityOfElementLocated(By by) { return d -> { WebElement e = d.findElement(by); return e.isDisplayed() ? e : null; }; }
  public static Function<WebDriver, WebElement> elementToBeClickable(By by) { return d -> { WebElement e = d.findElement(by); return e.isDisplayed() && e.isEnabled() ? e : null; }; }
  public static Function<WebDriver, Boolean> textToBe(By by, String t) { return d -> d.findElement(by).getText().equals(t); }
}`,
};

/** Only the libraries that the code imports, so simple lessons compile fast. */
export function shimsFor(code) {
  return [
    ...(/org\.junit/.test(code) ? Object.entries(JUNIT) : []),
    ...(/io\.restassured|org\.hamcrest/.test(code) ? Object.entries(REST) : []),
    ...(/org\.openqa/.test(code) ? Object.entries(SELENIUM) : []),
  ];
}

const PACKAGES = {};
for (const [file, src] of [...Object.entries(JUNIT), ...Object.entries(REST), ...Object.entries(SELENIUM)]) {
  const pkg = src.match(/package\s+([\w.]+)/)[1];
  (PACKAGES[pkg] ||= []).push(file.replace('.java', ''));
}
/** The browser compiler cannot resolve "import x.*" for packages that are part of the same run, so list the classes (on the same line). */
export const expandImports = (src) =>
  src.replace(/import\s+([\w.]+)\.\*\s*;/g, (all, pkg) => (PACKAGES[pkg] ? PACKAGES[pkg].map((c) => `import ${pkg}.${c};`).join(' ') : all));
