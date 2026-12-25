// The Java side of "Silk's Night Shift". The rules live here, once: the screen only replays what this class reports.
const J = String.raw;

export const MAX_TICKS = 400;
export const SILK_JAVA = J`
class SilkStop extends Error { SilkStop() { super("the night is over"); } }
class Silk {
  static char[][] lab$map; static int lab$x, lab$y, lab$dir, lab$tick, lab$bugs; static boolean lab$over; static java.util.List<String> lab$route;
  static final int[] lab$dx = { 0, 1, 0, -1 }, lab$dy = { -1, 0, 1, 0 };

  static void lab$load(String[] rows) {
    lab$map = new char[rows.length][]; lab$tick = 0; lab$bugs = 0; lab$over = false;
    for (int y = 0; y < rows.length; y++) {
      lab$map[y] = rows[y].toCharArray();
      for (int x = 0; x < lab$map[y].length; x++) {
        int d = "^>v<".indexOf(lab$map[y][x]);
        if (d >= 0) { lab$x = x; lab$y = y; lab$dir = d; lab$map[y][x] = '.'; }
        if (lab$map[y][x] == 'o') lab$bugs++;
      }
    }
  }
  static void lab$say(String what) { Lab.out("SILK", what, "" + lab$x, "" + lab$y, "" + lab$dir, "" + lab$tick); }
  static void lab$stop(String why) { lab$over = true; lab$say(why); throw new SilkStop(); }
  static char lab$ahead() { return lab$map[lab$y + lab$dy[lab$dir]][lab$x + lab$dx[lab$dir]]; }
  /** A laser goes on for 4 ticks and off for 2. The letters a, b and c start at different moments. */
  static boolean lab$lit(char tile, int tick) { return tile >= 'a' && tile <= 'c' && (tick + (tile - 'a') * 2) % 6 < 4; }
  static void lab$tock() {
    if (lab$over) throw new SilkStop();
    if (++lab$tick > ${MAX_TICKS}) lab$stop("tired");
  }
  static void lab$after(String what) { if (lab$lit(lab$map[lab$y][lab$x], lab$tick)) lab$stop("zap"); lab$say(what); }
  static void lab$end() { lab$over = true; lab$say(lab$map[lab$y][lab$x] == 'E' ? "home" : "lost"); }

  static void move() {
    lab$tock();
    if (wallAhead()) lab$stop(lab$ahead() == 'L' ? "locked" : "bonk");
    lab$x += lab$dx[lab$dir]; lab$y += lab$dy[lab$dir];
    lab$after("move");
  }
  static void turnLeft() { lab$tock(); lab$dir = (lab$dir + 3) % 4; lab$after("turn"); }
  static void turnRight() { lab$tock(); lab$dir = (lab$dir + 1) % 4; lab$after("turn"); }
  static void pause() { lab$tock(); lab$after("pause"); }
  static void grab() {
    lab$tock();
    if (!onBug()) lab$stop("alarm");
    lab$map[lab$y][lab$x] = '.';
    lab$after("grab");
  }
  static void open(int code) {
    lab$tock();
    if (lab$ahead() != 'L') lab$stop("nodoor");
    if (code != lab$bugs) { Lab.out("CODE", "" + code); lab$stop("code"); }
    lab$map[lab$y + lab$dy[lab$dir]][lab$x + lab$dx[lab$dir]] = 'E';
    lab$after("open");
  }
  static boolean wallAhead() { char c = lab$ahead(); return c == '#' || c == 'L'; }
  static boolean doorAhead() { return lab$ahead() == 'L'; }
  static java.util.List<String> route() { return lab$route; }
  static boolean onBug() { return lab$map[lab$y][lab$x] == 'o'; }
  static boolean atExit() { return lab$map[lab$y][lab$x] == 'E'; }
  static boolean laserAhead() { return lab$lit(lab$ahead(), lab$tick + 1); }
}`;

/** One program for every night of a level. It stops at the first night that goes wrong. */
export const nightMain = (call, nights, routes = []) => `class LabMain {
  static final String[][] NIGHTS = { ${nights.map((rows) => `{ ${rows.map((r) => JSON.stringify(r)).join(', ')} }`).join(', ')} };
  static final String[][] ROUTES = { ${nights.map((_, i) => `{ ${(routes[i] || []).map((w) => JSON.stringify(w)).join(', ')} }`).join(', ')} };
  public static void main(String[] a) {
    for (int n = 0; n < NIGHTS.length; n++) {
      Lab.out("NIGHT", "" + n);
      Silk.lab$load(NIGHTS[n]); Silk.lab$route = java.util.List.of(ROUTES[n]); Step.left = 1500; Step.depth = 0;
      try { Main app = new Main(); ${call} Silk.lab$end(); if (!Silk.atExit()) return; }
      catch (SilkStop e) { return; }
      catch (Throwable e) {
        if ("too many steps".equals(e.getMessage())) { Lab.out("LONG"); return; }
        Lab.out("THROW", String.valueOf(e));
        for (StackTraceElement s : e.getStackTrace()) if ("Main.java".equals(s.getFileName()) && s.getLineNumber() > 0) { Lab.out("FRAME", "" + s.getLineNumber()); break; }
        return;
      }
    }
  }
}`;
