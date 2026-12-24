// S-028's own values, copied from the frozen spec (specs/S-028.md AC7, AC8, whose glass is now the Lighter one of specs/S-031.md, part A, by L-0172): the one list the checks compare the desk
// and the design library with. Check author. Not a test file.
export const GLASS = {
  light: {
    tint: '#d3dcf01f', sheen: 'linear-gradient(135deg,#ffffff70 0%,#ffffff1f 40%,#ffffff33 100%)', blur: 'blur(9px) saturate(2.1)',
    rim: 'linear-gradient(135deg,#fff 0%,#fffffff2 22%,#ffffff40 48%,#ffffff33 62%,#ffffffd9 100%)',
    inner: 'inset 1px 1px 2px -1px #fffffff2,inset -1px -2px 4px -2px #28375f38,inset 0 0 0 .5px #28375f14',
    outer: '0 0 0 .5px #28375f33,0 1px 3px #1c284814,0 6px 16px -6px #1c28482e', scrim: '#1c1d211a', solid: '#eff0f5',
  },
  dark: {
    tint: '#8792b026', sheen: 'linear-gradient(135deg,#ffffff29 0%,#ffffff0a 40%,#ffffff1a 100%)', blur: 'blur(9px) saturate(2.1) brightness(.74)',
    rim: 'linear-gradient(135deg,#ffffffc7 0%,#ffffff80 20%,#ffffff1f 48%,#ffffff1a 64%,#ffffff80 100%)',
    inner: 'inset 1px 1px 2px -1px #ffffff52,inset -1px -2px 4px -2px #00000073',
    outer: '0 0 0 .5px #00000080,0 1px 3px #00000059,0 6px 16px -6px #00000080', scrim: '#00000047', solid: '#101013',
  },
};
// AC7's colours, by their names in docs/design/library/tokens.json; the checks read the values from there.
export const AMBER = { fill: { light: '#f6eddb', dark: '#ffc04d2e' }, line: { light: '#ddb773', dark: '#997638' }, tokens: ['status-wait-tag-bg', 'status-wait-arc'] };
export const RED = { fill: { light: '#faefed', dark: '#2e2223' }, tokens: ['status-bad-wash'] };
// S-020 J1's fourteen kinds of event, and J2's ten states.
export const KINDS = ['branch', 'commit', 'pull request', 'check', 'review', 'merge', 'deploy', 'gate', 'decision', 'research', 'stop', 'session start', 'handover', 'other'];
export const STATES = ['queued', 'running', 'waiting on you', 'passed', 'failed', 'stalled', 'cancelled', 'done', 'unknown', 'other'];
