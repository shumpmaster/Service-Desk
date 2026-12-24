// What a drawn screen holds, for the adapter (view.mjs) and the Builder's own tests: read off the drawing, never the model.
import { textOf } from '../../../src/lib/tl-shell.js';
import { parseTimeline } from '../../../src/lib/tl-address.js';

/**
 * The waiting things a screen draws, home or Needs you, read off its own drawn `tree`, for the checks' adapter
 * (d2-README `waiting`): { id, project, kind, name, holds_up, as_of }. A row not drawn is not given; `holds_up`
 * is left out where the card draws no such line (S-028 AC1), as the checks' form has it; `as_of` is the
 * model's moment, given only where the row draws its "As last read" line.
 */
export function drawnWaiting(tree, m) {
  const all = (node, pred, out = []) => {
    if (!node || typeof node === 'string') return out;
    if (pred(node)) out.push(node);
    for (const c of node.children || []) all(c, pred, out);
    return out;
  };
  const cls = (node, c) => all(node, (x) => x.attrs && x.attrs.class === c)[0] || null;
  return all(tree, (x) => x.attrs && x.attrs['data-wait']).map((row) => {
    const { project, sheet } = parseTimeline(cls(row, 'tl-wbtn main').attrs.href).place;
    const e = m.rows.find((x) => x.id === sheet.id && x.project === project);
    const why = cls(row, 'why');
    return { id: sheet.id, project, kind: sheet.kind, name: textOf(cls(row, 'ev')), ...(why ? { holds_up: textOf(why) } : {}), as_of: cls(row, 'tl-asof') ? e.as_of : null };
  });
}
