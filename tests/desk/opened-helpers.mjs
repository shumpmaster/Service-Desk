// S-020 piece D: how the page was opened, as the browser's navigation entry gives it ('navigate' for a fresh open,
// 'reload' for a reload). Kept apart from sandbox-helpers.mjs, whose bytes S-009's locked baseline records
// (reviews/S-009/baseline/record.json): it puts a `performance` with that one entry in place for the page's load,
// and puts the real one back when the sandbox is restored.
import { loadSandbox } from './sandbox-helpers.mjs';

export async function loadOpened({ navigation, ...opts }) {
  const saved = Object.getOwnPropertyDescriptor(globalThis, 'performance');
  const real = globalThis.performance;
  Object.defineProperty(globalThis, 'performance', {
    configurable: true, writable: true,
    value: { now: () => real.now(), timeOrigin: real.timeOrigin, mark() {}, measure() {},
      getEntriesByType: (t) => (t === 'navigation' && navigation ? [{ type: navigation }] : []) },
  });
  const putBack = () => {
    if (saved) Object.defineProperty(globalThis, 'performance', saved);
    else delete globalThis.performance;
  };
  let app;
  try {
    app = await loadSandbox(opts);
  } catch (e) {
    putBack();
    throw e;
  }
  const restore = app.restore;
  app.restore = () => {
    try { restore.call(app); } finally { putBack(); }
  };
  return app;
}
