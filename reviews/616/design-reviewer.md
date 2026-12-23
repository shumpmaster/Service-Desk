Verdict: PASS
Outcome: Nothing the owner sees changes from what I passed at a99b2bfd: a question shows only the time it reached main, and a new phone keeps its session rows.

Reviewed: bbc2afc6, over main 1d9bd2bd.

**What changed since a99b2bfd (by reading; no browser run on this commit)**

- In `src/`, only `src/lib/scheduler.js` and its served copy changed, and the two are identical. No page, word, colour or style file changed.
- f752ef74 decides when a refused page of main's commits is asked for again. "Waiting since" and the project's page now share one failure and one retry per read cycle.
- "Can't read since" still comes after three failed cycles, and the row, count and plus-sign rules are untouched. In a rare case the project's page may count a failure one cycle later, so "Checking" could stand there one cycle longer. That says nothing untrue and moves nothing.
- The new tests (`tests/desk/s023-waiting-since.test.mjs`) cover the retries with home opened first and with the page opened first. I read them and did not run them.

**Blocking:** none.

**What I saw in the browser at a99b2bfd** (sample projects, Chromium, main 69906540 beside it where compared)

| Check | Result |
|---|---|
| A merged question lands with home open (S-023 AC1; S-027 AC2; pack item 15) | "waiting 1 min", where main said 5 h. The row being read did not move. "Checking" stood about 3.5 s, as on main. |
| Its time not known yet, or main's commits refused (S-023 AC3; S-027 AC6; items 4 and 5) | "So far" and the plus sign everywhere, then "Can't read since". No branch time in any frame. With only that question waiting: no number and never "0". |
| Answered and asked again; offline and back | The old time never came back. |
| New phone, session files late or refused | The session and handover rows stayed. On main both vanished for about 38 s when the files were late. Nobody was called at work or ended too early. |
| Pull requests refused | With no ready-made list, or with the phone's own list, the reason shows and new steps come. |
| Pull requests refused, with a ready-made list | The list says why it stays grey, and new steps wait, as on main (S-027 AC2). |

**Non-blocking follow-ups**

- **F1, At work now can pulse with no words (item 4; S-025 AC6).** It happens on a new phone with a ready-made list, pull requests refused and nothing running. It is still in this pull request. Its mend, a805cfc2, is in S-028 and not in this branch; I read its change but have not judged it here.
- **F2, the plus sign blinks off (S-027 AC6).** While main's commits stay refused, a new push shows a plain count with "Checking" for about 3 s, then the plus sign returns. The rule is not new.
- **F3, "Can't read since" can say too little (item 4).** On a first open it says nothing after that time shows, though older questions may be missing too. It does add that what waits there is unknown.

**Known limits**

- L-0165 records mine correctly: a phone with an older kept history keeps a reopened question's first time. No question or card on main in the three projects had ever been brought back when I checked at a99b2bfd.
- L-0161 and L-0162 stand as written.

**Not checked:** a question ten pages back on main, the board's time beside home's, larger text, a pull request row already in a ready-made list, a session shown as "At work since", real GitHub and an iPhone.

**Open question for the owner, if the Chief of Staff agrees:** is it all right that the board shows an older waiting time than the new home for the same question? L-0161 accepts it, but he did not rule on it himself.

I changed nothing and opened no browser for this round.
