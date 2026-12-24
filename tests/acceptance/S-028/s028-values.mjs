// S-028's own values, copied from the frozen spec (specs/S-028.md AC7, AC8): the one list the checks compare the desk
// and the design library with. Check author. Not a test file.
export const GLASS = {
  light: {
    tint: '#b9c6e63d', sheen: 'linear-gradient(135deg,#ffffff8c 0%,#ffffff1f 34%,#e1e8fa14 62%,#ffffff4d 100%)', blur: 'blur(9px) saturate(2.1)',
    rim: 'linear-gradient(135deg,#fff 0%,#fffffff2 22%,#ffffff40 48%,#ffffff33 62%,#ffffffd9 100%)',
    inner: 'inset 2px 2px 3px -1px #fffffff2,inset -2px -3px 7px -2px #28375f61,inset 0 0 0 .5px #28375f1f',
    outer: '0 0 0 .5px #28375f4d,0 2px 5px #1c284824,0 12px 30px -4px #1c284852', scrim: '#1c1d211a', solid: '#eff0f5',
  },
  dark: {
    tint: '#6f7ea83d', sheen: 'linear-gradient(135deg,#ffffff38 0%,#ffffff0d 36%,#ffffff08 62%,#ffffff24 100%)', blur: 'blur(10px) saturate(2.1) brightness(.74)',
    rim: 'linear-gradient(135deg,#ffffffc7 0%,#ffffff80 20%,#ffffff1f 48%,#ffffff1a 64%,#ffffff80 100%)',
    inner: 'inset 2px 2px 4px -1px #ffffff52,inset -2px -3px 8px -2px #000000a6',
    outer: '0 0 0 .5px #000000b3,0 2px 6px #00000080,0 14px 34px -4px #000000cc', scrim: '#00000047', solid: '#101013',
  },
};
// AC7's colours, by their names in docs/design/library/tokens.json; the checks read the values from there.
export const AMBER = { fill: { light: '#f6eddb', dark: '#ffc04d2e' }, line: { light: '#ddb773', dark: '#997638' }, tokens: ['status-wait-tag-bg', 'status-wait-arc'] };
export const RED = { fill: { light: '#faefed', dark: '#2e2223' }, tokens: ['status-bad-wash'] };
// S-020 J1's fourteen kinds of event, and J2's ten states.
export const KINDS = ['branch', 'commit', 'pull request', 'check', 'review', 'merge', 'deploy', 'gate', 'decision', 'research', 'stop', 'session start', 'handover', 'other'];
export const STATES = ['queued', 'running', 'waiting on you', 'passed', 'failed', 'stalled', 'cancelled', 'done', 'unknown', 'other'];
