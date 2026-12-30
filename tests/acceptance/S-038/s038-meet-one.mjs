// One opening of s038-meet.mjs in a process of its own: a page starts its worker anew each time, and the desk's code keeps one for as
// long as a process lives. Prints one line of JSON. Check author, written blind to the build. Not a test file.
//   node s038-meet-one.mjs <a folder of s038-meet-given.mjs> '<the moments, { end, hold }: JSON>'
import { kept } from './s038-meet-given.mjs';
import { meet, close, stop } from './s038-meet.mjs';

const { s, set, at } = kept(process.argv[2]); const r = await meet(s, set, { at, ...JSON.parse(process.argv[3]) });
close(); stop(); process.stdout.write(`${JSON.stringify(r)}\n`, () => process.exit(0));
