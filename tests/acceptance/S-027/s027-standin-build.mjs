// The stand-in desk's one way from records to rows, used by its maker and by its page (s027-standin.mjs). Check author.
// commits: [{ sha, at, who, say }] newest last; added: { path: sha }; pulls: GitHub's open pull requests.
export function events(project, { commits, added, pulls }) {
  const out = commits.map((c) => ({ id: `${project}/commit/${c.sha}`, at: c.at, say: c.say, who: c.who }));
  for (const [p, sha] of Object.entries(added)) { const m = p.match(/^queue\/P-\d+-(stop|criteria)-\d+\.md$/); const c = commits.find((x) => x.sha === sha); if (m && c) out.push({ id: `${project}/${m[1] === 'stop' ? 'stop' : 'gate'}/${p}`, at: c.at, say: `Card ${p}` }); }
  for (const p of pulls) out.push({ id: `${project}/pull request/${p.number}`, at: p.created_at.replace('.000Z', 'Z'), say: `Pull request #${p.number}: ${p.title}` });
  return out.sort((a, b) => (Date.parse(a.at) - Date.parse(b.at)) || (a.id < b.id ? -1 : 1));
}
