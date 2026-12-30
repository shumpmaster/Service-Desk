// What a record says beside its own step: the owner's words quoted on a decision, and the session a handover belongs to. Apart from
// tl-sheets.js, which draws them, so that tl-build.js can tell what a step opens without the page's own drawing.
import { NR, isOwnerName } from './eventbase.js';

const str = (v) => (typeof v === 'string' && v.trim() !== '' ? v : null);
/** A record's reference to a file: its path, then optional `:lines`, `#anchor`, `@<the version read>`; null for an address. */
export function fileOf(ref) {
  const s = str(ref);
  if (!s || /^https?:\/\//.test(s)) return null;
  const at = s.lastIndexOf('@');
  const version = at > 0 && /^[0-9a-f]{7,40}$/.test(s.slice(at + 1)) ? s.slice(at + 1) : null;
  const path = (version ? s.slice(0, at) : s).replace(/#.*$/, '').replace(/:\d+(-\d+)?$/, '');
  return path ? { path, version } : null;
}
// the kinds a decision record draws (a gate's ruling, a decision card's or stop card's answer, a question's answer)
const DECISIONS = new Set(['decision', 'gate', 'stop']);
export const isDecision = (e) => DECISIONS.has(e.kind);
// YoursMark's words ("The owner's marks", specs/S-020.md, Words used throughout) and v56's lead to the quoted words (:8730, :8804)
export const OWNER_WORDS = { yours: 'Your decision', proxy: 'Decided for you', waits: 'Waiting for your decision', rule: 'Your decision to make',
  none: `Who decided: ${NR}`, said: 'You chose:', said_proxy: 'Chosen for you, under your standing instruction:' };

/**
 * The owner's own words on a decision's record, quoted (KindRows), or null: only where the whole of its part "The
 * owner's words, verbatim", to the next heading, is one quotation. Anything more there (the question before it, a second
 * statement, several answers) is not picked apart, and its Proxy or Recorded line is not read: those words may be a
 * standing permission or answer another question, and reading that prose would be a guess ("Who decided", S-020).
 */
export function ownerWordsOf(e, files) {
  if (!isDecision(e) || e.waits_on_owner === true || !(isOwnerName(e.who) || isOwnerName(e.on_behalf_of))) return null;
  const ref = fileOf(e.source);
  const raw = ref && files ? files[ref.path] : null;
  const part = typeof raw === 'string' ? /^## The owner['’]s words, verbatim[^\n]*\n([\s\S]*?)(?=\n#|$(?![\s\S]))/m.exec(raw.replace(/\r\n?/g, '\n')) : null;
  const q = part ? /^["“]([^"“”]+)["”]\.?$/.exec(part[1].replace(/\s+/g, ' ').trim()) : null;
  return q ? { said: e.on_behalf_of ? OWNER_WORDS.said_proxy : OWNER_WORDS.said, words: q[1].trim() } : null;
}

/**
 * The session a handover belongs to and the handover it wrote: the session that wrote the file (its line 3, J16), else
 * the session that started from it; the card opens the handover that session wrote (its end line's, J16 `handover`),
 * not the one it started from. { session, path, from }.
 */
export function handoverOf(e, sessions) {
  const ref = fileOf(e.source);
  const path = ref ? ref.path : null;
  const sid = e.session && e.session !== NR && str(e.session.id) ? e.session.id : null;
  const all = (Array.isArray(sessions) ? sessions : []).filter(Boolean);
  const s = (sid && all.find((x) => x.session === sid)) || (path && all.find((x) => x.handover === path)) || (path && all.find((x) => x.started_from === path)) || null;
  const wrote = s && str(s.handover) ? s.handover : path;
  return { session: s, path: wrote, from: wrote !== path ? path : null };
}
