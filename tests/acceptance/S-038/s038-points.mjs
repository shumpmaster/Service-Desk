// The moments of S-038 on the projects' real history, as commits of main. Check author, from specs/S-038.md (frozen
// 2026-12-27, AC1 and AC5) and docs/LEDGER.md (L-0275). Not a test file.
// AC1: Service-Desk's list at #631, and the five pushes after it, #632 to #636. None of them changes a record over 800 KB.
export const LIST = '3d4c7f4f877cc914afec992f8d80dfa8173ced43'; export const LIST_AT = '2026-12-26T15:30:00Z';
export const AFTER = ['eaed6a9877e1f07977fdefd6f8d89f85dd1688b4', 'eb8de95feae20bd91957c047ec03724c91702440', '4ac894eafe49045362455d4139bf9e96c32d4436', '5fe7eab9cd83c125e478cc4221d740a4e4b3ae60', '8a94ebbd2ab0e191bf456156e30322a9ac9b2b06'];
// The other two as they stood at the end of 26 December 2026.
export const PINS = { 'Model-Lab': 'ddd904b8d75671be4956e7d4974fa7d73f567a6a', 'Personal-Org-Operating-Model': 'e5dcc9daf0e61d353bd42ec4fd1453c59c55f689' };
// The first half of the freeze mend is guarded here alone (the repeated trial's audit, point 2): Model-Lab at its 40th push,
// where S-001 is the only spec and still a draft. Newer commits freeze it, its day not given, and change it once more.
export const FREEZE = { name: 'Model-Lab', i: 40, commit: 'beaf5ad48b300fd5af8ddff7fa3d8b7399c84ce6', file: 'specs/S-001.md', draft: 'status: draft   frozen_at: <commit>', frozen: 'status: frozen   frozen_at: <commit>' };
// AC5's three points on Service-Desk's own history, by their number in main's first-parent line, the first push 0, as the
// trials count them (reviews/S-038/second-trial/lib.mjs): 24 December's two, and 337, where 18 steps went wrong at 5
// pushes without the notes. `least`: the bound on the share, where there is one.
export const POINTS = [
  { i: 1144, commit: '75d446e04fd75c7b970858ff31754f7ede2d9cfd', ahead: 1, least: 0.5 },
  { i: 1151, commit: 'ff8fdfc8cfaf0e7cf8f1bc22c9acc28a9ad3f947', ahead: 1, least: 0.5 },
  { i: 337, commit: 'cf4b373233b01c2f14d7e3e6a9265fbace46880a', ahead: 5, bites: 'the notes' },
];
