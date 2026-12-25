// Runs real Java in the browser: OpenJDK's javac + TeaVM, compiled to WebAssembly, inside a Web Worker.
const BASE = `${import.meta.env.BASE_URL}engines/java/`;
let worker = null;
let ready = null;
let queue = Promise.resolve();
let giveUp = null;

function ask(message, timeout) {
  return new Promise((resolve, reject) => {
    const w = worker;
    const timer = timeout && setTimeout(() => { kill(); reject(new Error('timeout')); }, timeout);
    giveUp = () => { clearTimeout(timer); kill(); reject(new Error('stopped')); };
    w.onerror = (e) => { clearTimeout(timer); kill(); reject(new Error(e.message || 'The Java engine crashed.')); };
    w.onmessage = ({ data }) => {
      if (data.type === 'progress') return;
      clearTimeout(timer);
      if (data.type === 'init-error') { kill(); reject(new Error(data.error)); } else resolve(data);
    };
    w.postMessage(message);
  });
}
function kill() {
  worker?.terminate();
  worker = null;
  ready = null;
}

/** Ends a program that is running now. The engine starts again by itself. */
export const stopJava = () => giveUp?.();

/** Downloads (about 8 MB, cached by the browser) and starts the compiler. Safe to call many times. */
export function warmUp() {
  if (!ready) {
    worker = new Worker(`${BASE}worker-java.js`);
    ready = ask({ cmd: 'init', baseUrl: new URL(`${BASE}teavm/`, window.location.href).href });
    ready.catch(() => { ready = null; });
  }
  return ready;
}

// Null pointers, bad array indexes and bad casts stop the WebAssembly program at once, with these messages.
const TRAPS = [
  [/dereferencing a null pointer|null reference/i, 'NullPointerException: you used a variable that is null.'],
  [/array element access out of bounds|out of bounds/i, 'ArrayIndexOutOfBoundsException: that index does not exist in the array.'],
  [/illegal cast/i, 'ClassCastException: the object is not of that type.'],
  [/call stack|stack overflow/i, 'StackOverflowError: a method keeps calling itself.'],
];
export const explainTrap = (text) => TRAPS.find(([re]) => re.test(text))?.[1];

/** files: [[name, source], ...]. Resolves to { ok, stdout, stderr, compileError, crash }. Never rejects. */
export function runJava(files, mainClass, input = '', limit = 20000) {
  const job = queue.then(async () => {
    try {
      await warmUp();
      const r = await ask({ cmd: 'run', source: files, mainClass, input }, limit);
      const compiled = r.generateMs !== undefined;
      return {
        ok: r.ok,
        stdout: r.stdout || '',
        compileError: compiled ? '' : r.stderr || r.error || 'Compilation failed.',
        crash: compiled && !r.ok ? explainTrap(r.stderr || r.error || '') || r.stderr || r.error : '',
        stderr: r.stderr || '',
      };
    } catch (e) {
      if (e.message === 'stopped') { warmUp().catch(() => {}); return { ok: false, stdout: '', stderr: '', compileError: '', crash: 'Stopped.' }; }
      const slow = e.message === 'timeout';
      if (slow) warmUp().catch(() => {});
      return { ok: false, slow, stdout: '', stderr: '', compileError: '', crash: slow ? 'Your program ran for too long. Look for a loop that never ends.' : `The Java engine could not start: ${e.message}` };
    }
  });
  queue = job;
  return job;
}
