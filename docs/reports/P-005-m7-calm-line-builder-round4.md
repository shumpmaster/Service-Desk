Three commits on build/builder/S-020-calm-line, not pushed:
- **16ac71be:** merge of 51c424c7, no conflicts.
- **0f2c50ed (1, blocking):** the "page says what the AI team is at work on" sentence is out of home's calm line in both forms, with nothing in its place. The runs named by project and the "Read … ago" words stay.
- **eed402df (2):** At work now's dot is amber and still in a project marked `deploysNeedOwner` when every run there is held for approval and no session is at work. AC49's words are unchanged. Any other run or an open session keeps the dot green. In a project without that mark, a held run's dot stays green and moving, as you scoped it.

**Checks:** each commit has its test.
- S-020 desk tests: 586 (585 pass, 1 skipped, 0 fail).
- Home's locked files: 25 results, 0 red, same as before.
- Build PASS, surface guard OK.
- In the browser with a made-up held run on Service-Desk, the dot is amber with no animation, light and dark, with no page errors. I did not see the calm line in the browser, because home had things waiting there; its words are covered by the tests only.
- Not run: the full desk suite.
