// Spike: can we run untrusted student JavaScript without Docker?
// Run with: npm run spike:sandbox -w server
import { getQuickJS, shouldInterruptAfterDeadline } from "quickjs-emscripten";

const QuickJS = await getQuickJS();

function run(label, code) {
  const runtime = QuickJS.newRuntime();
  runtime.setMemoryLimit(32 * 1024 * 1024);
  runtime.setMaxStackSize(512 * 1024);
  runtime.setInterruptHandler(shouldInterruptAfterDeadline(Date.now() + 1000));
  const vm = runtime.newContext();
  const started = Date.now();
  try {
    const result = vm.evalCode(code);
    const handle = result.error ?? result.value;
    const value = vm.dump(handle);
    handle.dispose();
    console.log(label, "->", result.error ? `stopped: ${value.message}` : value, `(${Date.now() - started}ms)`);
  } finally {
    vm.dispose();
    runtime.dispose();
  }
}

run("normal code", "const sum = (a, b) => a + b; sum(2, 3)");
run("infinite loop", "while (true) {}");
run("memory hog", "const a = []; while (true) a.push(new Array(10000).fill(1))");
run("server access", "[typeof process, typeof require, typeof fetch].join()");
