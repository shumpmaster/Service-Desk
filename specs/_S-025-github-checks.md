# S-025's checks of GitHub against git — the evidence behind its Facts

*Read by the Definer on 18 December 2026, 01:40 to 01:55 UTC, with `gh api` (GET only) on shumpmaster/Service-Desk, whose main was 131984fa then (`git ls-remote origin refs/heads/main`), against /home/user/Service-Desk's clone at origin/main 131984fa. The key used was the session's, whose hour is 15,000; nothing here depends on that size. Every answer is listed as it came.*

## 1. Every branch head: GitHub's compare against `git merge-base --is-ancestor`
Request, per head: `gh api 'repos/shumpmaster/Service-Desk/compare/131984fab8baaef92b16d210cb91fad2e85a4868...<head>?per_page=1' --jq '"\(.status) \(.ahead_by) \(.behind_by)"'`. Git: `git merge-base --is-ancestor <head> 131984fa` (true: main; false: open). 230 heads: the 229 of draft 1, and build/definer/S-025 (4e681b6b), pushed at 01:38 UTC. One request failed in transport (connection reset by peer, through the session's proxy) and was asked once more; its second answer is listed.

Result: 152 on main by git, all 152 `behind` by GitHub; 78 open by git, 77 `diverged` and 1 `ahead` by GitHub. No difference.

| branch | head | git | GitHub: status ahead behind |
|---|---|---|---|
| build/builder/P-005-E2 | 82711713 | open | diverged 64 1465 |
| build/builder/S-018-frame | a311606b | open | diverged 210 326 |
| build/builder/S-018-github-kinds | 13bd248b | open | diverged 213 326 |
| build/builder/S-020-due | 1375dfa8 | open | diverged 349 82 |
| build/builder/S-020-home | df745c0b | open | diverged 322 82 |
| build/builder/S-020-page | 225de94f | open | diverged 364 82 |
| build/builder/S-020-reader | 7e74dabd | open | diverged 301 82 |
| build/builder/S-020-reader-2 | 671bfa5f | open | diverged 308 82 |
| build/builder/S-020-shell | 5fd66a2f | open | diverged 314 82 |
| build/builder/desk-v2-1a | 0b8bdb99 | on main | behind 0 3502 |
| build/builder/md-sandbox | 74df6c3b | on main | behind 0 4117 |
| build/builder/trial-view-1 | 8f6f0d92 | on main | behind 0 4078 |
| build/builder/v33-sync | b95d02bd | on main | behind 0 4160 |
| build/check-author/S-005 | dff3485b | open | diverged 64 2292 |
| build/check-author/S-007 | 0f814348 | open | diverged 104 2292 |
| build/check-author/S-019 | 6a808a59 | open | diverged 256 211 |
| build/check-author/S-020 | fe818c12 | open | diverged 293 82 |
| build/check-author/S-022 | ced6d482 | open | diverged 325 82 |
| build/check-author/S-023 | 2b4c7622 | open | diverged 344 82 |
| build/check-author/S-024 | 6dcdbb41 | open | diverged 355 82 |
| build/chief-of-staff/adopt-s022 | 6eec20a5 | open | diverged 1 4173 |
| build/chief-of-staff/after-md3-questions | d15d88a7 | on main | behind 0 3336 |
| build/chief-of-staff/agent-status-correct | f2245efb | open | diverged 1 3335 |
| build/chief-of-staff/board-scope-answer | e2e3bd84 | open | diverged 2 3611 |
| build/chief-of-staff/board-scope-answer2 | 0c40cd7c | on main | behind 0 3608 |
| build/chief-of-staff/board-scope-v2 | 99d3752a | open | diverged 1 3611 |
| build/chief-of-staff/bubble-marker-answers | aea1c699 | on main | behind 0 3531 |
| build/chief-of-staff/cs24-rule0-r3 | f6541250 | on main | behind 0 3521 |
| build/chief-of-staff/design-reviewer-stop | f0a40d58 | on main | behind 0 3600 |
| build/chief-of-staff/design-reviewer-stop-answer | 6e96711c | on main | behind 0 3598 |
| build/chief-of-staff/design-reviewer-verdict | f0fe10c7 | on main | behind 0 3598 |
| build/chief-of-staff/desk-notify-workflow | d5a03a23 | on main | behind 0 3766 |
| build/chief-of-staff/desk-v2-1a-stop | 2e61602e | on main | behind 0 3525 |
| build/chief-of-staff/desk-v2-1a-stop-answer | d492a14c | on main | behind 0 3523 |
| build/chief-of-staff/desk-v2-7-lanes | 93fb3e26 | on main | behind 0 3413 |
| build/chief-of-staff/desk-v2-answers | 8a208b94 | on main | behind 0 3590 |
| build/chief-of-staff/desk-v2-open | d8f93eec | on main | behind 0 3539 |
| build/chief-of-staff/desk-v2-open-answers | f302d35e | on main | behind 0 3537 |
| build/chief-of-staff/desk-v2-pick | 4dcff58b | on main | behind 0 3379 |
| build/chief-of-staff/desk-v2-questions | cd96fecc | on main | behind 0 3598 (second asking; the first was reset in transport) |
| build/chief-of-staff/desk-v2-stop | abe52298 | on main | behind 0 3529 |
| build/chief-of-staff/desk-v2-stop-answer | a4b3dc8c | on main | behind 0 3527 |
| build/chief-of-staff/dor-fail-fixes | 00b877a4 | on main | behind 0 4372 |
| build/chief-of-staff/dor-fixes-2 | 4094c896 | open | diverged 1 4459 |
| build/chief-of-staff/home-questions | 05942635 | on main | behind 0 3592 |
| build/chief-of-staff/inventory-answers | f15fcc25 | on main | behind 0 3614 |
| build/chief-of-staff/inventory-questions | 1bf78d14 | on main | behind 0 3616 |
| build/chief-of-staff/lanes-alike | ddfc60c2 | on main | behind 0 3333 |
| build/chief-of-staff/latest-bubble | 78221a9f | on main | behind 0 3537 |
| build/chief-of-staff/m3a-accept | 3a629312 | on main | behind 0 3589 |
| build/chief-of-staff/m3a-accept-answer | e5d9a8ac | on main | behind 0 3585 |
| build/chief-of-staff/m3d-accept | d88b2ca5 | on main | behind 0 3254 |
| build/chief-of-staff/md-accept | ef804835 | on main | behind 0 3545 |
| build/chief-of-staff/md-accept-answers | 15dd3718 | on main | behind 0 3543 |
| build/chief-of-staff/md3-accept | 64f14e73 | on main | behind 0 3346 |
| build/chief-of-staff/md3-audit-choices | f5678765 | on main | behind 0 3350 |
| build/chief-of-staff/portfolio-plan-answer | 5947c8da | on main | behind 0 3614 |
| build/chief-of-staff/proxy-followups | ec7e2a25 | open | diverged 1 4376 |
| build/chief-of-staff/q-012-design | 1f020d73 | open | diverged 1 4263 |
| build/chief-of-staff/redesign-answers | f01e70f2 | on main | behind 0 3610 |
| build/chief-of-staff/redesign-conflicts | e1030a71 | on main | behind 0 3608 |
| build/chief-of-staff/redesign-conflicts-answer | 62877a94 | on main | behind 0 3604 |
| build/chief-of-staff/redesign-direction-v2 | efd15796 | open | diverged 1 3617 |
| build/chief-of-staff/text-box-answer | 9e89a2a6 | on main | behind 0 3604 |
| build/chief-of-staff/timeline-marker | 85b98bd8 | on main | behind 0 3535 |
| build/chief-of-staff/v33-sync | 4efc6701 | on main | behind 0 4153 |
| build/definer/S-001 | 3e45d6b8 | open | diverged 16 4519 |
| build/definer/S-002 | 78de49a6 | open | diverged 6 2292 |
| build/definer/S-003 | 08f88e38 | open | diverged 22 2292 |
| build/definer/S-004 | 1ab95f77 | open | diverged 38 2292 |
| build/definer/S-005 | 09813031 | open | diverged 61 2292 |
| build/definer/S-006 | 135760af | open | diverged 84 2292 |
| build/definer/S-007 | 77d01a18 | open | diverged 101 2292 |
| build/definer/S-008 | a2e2bd1b | open | diverged 132 2292 |
| build/definer/S-010 | 4d5d5724 | open | diverged 10 1465 |
| build/definer/S-011 | 98c717a1 | open | diverged 26 1465 |
| build/definer/S-012 | e07268de | open | diverged 42 1465 |
| build/definer/S-013 | 9e8e70a5 | open | diverged 47 1465 |
| build/definer/S-015 | e17fcd23 | open | diverged 55 1465 |
| build/definer/S-019 | 23cd1eee | open | diverged 248 211 |
| build/definer/S-020 | 0d0a4d8c | open | diverged 283 98 |
| build/definer/S-021 | 56d100de | open | diverged 287 98 |
| build/definer/S-022 | e2242037 | open | diverged 322 82 |
| build/definer/S-023 | 3ecdbcf8 | open | diverged 341 82 |
| build/definer/S-024 | f57141b5 | open | diverged 352 82 |
| build/definer/S-024-facts | 1bf56bbc | open | diverged 355 82 |
| build/definer/S-025 | 4e681b6b | open | diverged 363 82 |
| build/definer/home-notes-1 | b24c7082 | on main | behind 0 4088 |
| build/definer/s001-board | ac4f882d | on main | behind 0 3614 |
| build/definer/s001-desk-v2 | e671cbdc | on main | behind 0 3508 |
| build/definer/s001-job-prs-recorded | 2981e724 | on main | behind 0 3657 |
| build/definer/s001-m3a-milestones | 4b576cf0 | on main | behind 0 3725 |
| build/definer/s001-notifications | e23c51ba | on main | behind 0 3850 |
| build/definer/v33-sync | 0c431c8d | on main | behind 0 4158 |
| build/source-checker/Q-001 | f0ea0aac | on main | behind 0 4654 |
| build/source-checker/Q-002 | 4753a4bd | on main | behind 0 4646 |
| build/source-checker/Q-004 | 5408cfd2 | on main | behind 0 4654 |
| build/source-checker/Q-005 | c715aeef | on main | behind 0 4635 |
| build/source-checker/Q-006 | d7337e2e | on main | behind 0 4486 |
| build/source-checker/Q-007 | ccc31fd3 | on main | behind 0 4446 |
| build/source-checker/Q-008 | e3054c33 | on main | behind 0 4451 |
| build/source-checker/Q-009 | 72b8dfdb | open | diverged 7 4446 |
| build/source-checker/Q-010 | 8270f11a | open | diverged 7 4283 |
| build/source-checker/Q-011 | 8ce19138 | on main | behind 0 4265 |
| build/source-checker/Q-012 | cfec42c0 | open | diverged 12 4258 |
| build/source-checker/Q-013 | baf0f577 | on main | behind 0 4187 |
| build/source-checker/Q-018 | c1641113 | on main | behind 0 2455 |
| build/source-checker/Q-020 | d9727305 | on main | behind 0 2457 |
| build/source-checker/Q-021 | 48a949fd | on main | behind 0 2457 |
| build/source-checker/Q-023 | a494fb79 | on main | behind 0 1730 |
| build/source-checker/Q-024 | bb878abd | on main | behind 0 1730 |
| build/source-checker/Q-025 | 3863e366 | on main | behind 0 1719 |
| build/source-checker/Q-026 | 187429bf | on main | behind 0 1700 |
| build/source-checker/Q-027 | 10fefed2 | on main | behind 0 1725 |
| build/source-checker/Q-028 | 51f626ff | on main | behind 0 1424 |
| claude/awesome-fermat-cfplbz | 6ff9f790 | open | diverged 6 526 |
| claude/beautiful-rubin-f8udhr | 082da08d | open | diverged 4 1615 |
| claude/charming-allen-74xgls | ae135e07 | on main | behind 0 1663 |
| claude/chief-of-staff-discovery-cont-19939y | 633d9f68 | on main | behind 0 1261 |
| claude/chief-of-staff-discovery-cont-8qp3x6 | 6c9bf577 | open | diverged 1 1267 |
| claude/chief-of-staff-discovery-cont-mcl7cq | d7fd829a | open | diverged 3 1264 |
| claude/chief-of-staff-discovery-x3d3rn | a8a60115 | on main | behind 0 1471 |
| claude/chief-of-staff-handoff-bqf20z | 1bff2f85 | open | diverged 1 476 |
| claude/chief-of-staff-handoff-q7imer | ee4a5ec9 | on main | behind 0 882 |
| claude/chief-of-staff-p003-followthrough-1k2be5 | a2a0ca3e | open | diverged 9 1039 |
| claude/chief-of-staff-p005-45-supersede | e10034f4 | on main | behind 0 112 |
| claude/chief-of-staff-p005-design-ax4zp1 | e05d229f | on main | behind 0 1026 |
| claude/chief-of-staff-p005-design-ls99vs | 65c57b51 | on main | behind 0 1060 |
| claude/chief-of-staff-p005-design-mpopzs | 2cb017b0 | on main | behind 0 1098 |
| claude/chief-of-staff-p005-la55js | 5c0e824e | on main | behind 0 1158 |
| claude/chief-of-staff-p005-m3mm0f | d2812dd5 | open | ahead 31 0 |
| claude/chief-of-staff-p005-timeline-r5qk5t | 3955765d | on main | behind 0 928 |
| claude/chief-of-staff-p005-timeline-yt23fu | 1f14a7b9 | open | diverged 2 992 |
| claude/cos-p002-helper-findings | d78f4f2d | open | diverged 2 2364 |
| claude/hopeful-darwin-o9al8a | c03cb2fe | on main | behind 0 773 |
| claude/new-session-yxwr2g | 7bb9c7dd | on main | behind 0 4676 |
| claude/service-desk-timeline-p005-ixhgbo | 7ee73d53 | on main | behind 0 732 |
| claude/ui-visual-emphasis-vfrpri | 1d7992be | on main | behind 0 2521 |
| claude/vigilant-babbage-8d30jm | cd1d4542 | open | diverged 10 2058 |
| cos/answer-desk-questions | 1f798db8 | on main | behind 0 3927 |
| cos/answer-pr-answer | e7e4e1a4 | on main | behind 0 3731 |
| cos/answer-pr-question | 03d6db12 | on main | behind 0 3733 |
| cos/audit-marks-close | 3ae3f9dd | on main | behind 0 3308 |
| cos/board-answers | 75f7cc0f | on main | behind 0 3670 |
| cos/board-answers-2 | ec6b2abb | on main | behind 0 3624 |
| cos/board-asks | 2861b9cf | on main | behind 0 3676 |
| cos/board-layout-answer | 22a1e704 | on main | behind 0 3666 |
| cos/board-layout-ask | 4804bcd3 | on main | behind 0 3668 |
| cos/board-move-then-act-ask | f1e589ec | on main | behind 0 3620 |
| cos/board-scope-ask | aed664d7 | on main | behind 0 3622 |
| cos/checkpoint-01 | 5e51760f | open | diverged 1 3253 |
| cos/desk-v2-lanes-answer | c618eb75 | on main | behind 0 3411 |
| cos/desk-v2-pick-answer | 1aa3657a | on main | behind 0 3377 |
| cos/fastpath-and-filing-questions | df4f7225 | on main | behind 0 3861 |
| cos/fastpath-filing-answers | a01336df | on main | behind 0 3859 |
| cos/file-desk-questions | 3f206a52 | on main | behind 0 3929 |
| cos/handoff-p002-10 | 2ed87dd5 | open | diverged 3 2248 |
| cos/handoff-p002-8 | e2ee79d4 | open | diverged 1 2276 |
| cos/handoff-p002-8b | e2ee79d4 | open | diverged 1 2276 |
| cos/m2-m2b-answers | 3a6e6838 | on main | behind 0 3884 |
| cos/m2-m2b-questions | db44c4a6 | on main | behind 0 3886 |
| cos/m3a-answers | 4e70cf10 | on main | behind 0 3871 |
| cos/m3a-answers-2 | 7fa8fe94 | on main | behind 0 3867 |
| cos/m3a-answers-3 | 25f5ca90 | on main | behind 0 3735 |
| cos/m3a-done-when-answer | ceec4f19 | on main | behind 0 3676 |
| cos/m3a-done-when-ask | 7ffcf1f2 | on main | behind 0 3729 |
| cos/m3a-questions | 0f47c8cf | on main | behind 0 3873 |
| cos/m3a-questions-2 | 6966a9d9 | on main | behind 0 3871 |
| cos/m3a-questions-3 | fc2ad9c4 | on main | behind 0 3737 |
| cos/md3-audit-answers | 6354d63f | on main | behind 0 3348 |
| cos/next-work-m3a | ccf320f1 | on main | behind 0 3875 |
| cos/notify-answer | 5e1d55a4 | on main | behind 0 3863 |
| cos/notify-deploys-answer | b00a23b5 | on main | behind 0 3857 |
| cos/notify-fold-answer | f521198d | on main | behind 0 3837 |
| cos/notify-fold-question | eee8e4de | on main | behind 0 3839 |
| cos/notify-question | 78e8d445 | on main | behind 0 3865 |
| cos/notify-round3-answer | 2ead5f15 | on main | behind 0 3853 |
| cos/notify-round3-question | 8fbe7cc0 | on main | behind 0 3855 |
| cos/notify-round4-answer | 7046bfe3 | on main | behind 0 3849 |
| cos/notify-round4-question | e6a59cdd | on main | behind 0 3851 |
| cos/notify-round5-answer | 6f442aa6 | on main | behind 0 3841 |
| cos/notify-round5-question | 7f123434 | on main | behind 0 3843 |
| cos/notify-round6-answer | 921eaee1 | on main | behind 0 3833 |
| cos/notify-round6-question | a88c821b | on main | behind 0 3837 |
| cos/notify-view-answer | 9be92b86 | on main | behind 0 3752 |
| cos/notify-view-question | ac6e7972 | on main | behind 0 3754 |
| cos/p003-pack-cap-change | b17ee19b | open | diverged 1 2316 |
| cos/redesign-asks | e6d64d2a | on main | behind 0 3618 |
| cos/session-012RJ-start | b958ebc3 | open | diverged 1 3934 |
| cos/session-012RJ-start-2 | 6c34acb6 | on main | behind 0 3931 |
| cos/session-lines-350 | 3f10d7f6 | on main | behind 0 3882 |
| item/P-001 | 0abdfeab | open | diverged 20 4519 |
| item/P-003 | 23c31dd2 | open | diverged 136 2292 |
| item/P-004 | 32bf7f1a | open | diverged 1 2266 |
| item/P-005 | 1ba2efd9 | open | diverged 362 82 |
| item/Q-001 | 8912ac7b | on main | behind 0 4621 |
| item/Q-002 | bec7232c | on main | behind 0 4547 |
| item/Q-003 | e32978fa | open | diverged 2 4666 |
| item/Q-004 | ab275e1c | on main | behind 0 4604 |
| item/Q-005 | ae4a8741 | on main | behind 0 4525 |
| item/Q-006 | d65ec5d0 | on main | behind 0 4421 |
| item/Q-007 | 47205eaa | on main | behind 0 4396 |
| item/Q-008 | edc5b60e | on main | behind 0 4414 |
| item/Q-009 | a0c1a4dc | open | diverged 12 4446 |
| item/Q-010 | 5d511de0 | open | diverged 12 4283 |
| item/Q-011 | 95e11972 | on main | behind 0 4223 |
| item/Q-012 | 7cfd5b50 | open | diverged 15 4258 |
| item/Q-013 | c60416e5 | on main | behind 0 4181 |
| item/Q-016 | 4cfe2e17 | on main | behind 0 2472 |
| item/Q-017 | c02d8dff | open | diverged 16 2459 |
| item/Q-018 | 263dbada | on main | behind 0 2426 |
| item/Q-019 | 3e26cfe2 | open | diverged 14 2459 |
| item/Q-020 | c6c10618 | on main | behind 0 2438 |
| item/Q-021 | 03e632ae | on main | behind 0 2409 |
| item/Q-022 | 4b3b3450 | on main | behind 0 1792 |
| item/Q-023 | d059f368 | on main | behind 0 1701 |
| item/Q-024 | 73fc4cb0 | on main | behind 0 1719 |
| item/Q-025 | b739c988 | on main | behind 0 1641 |
| item/Q-026 | 211b303a | on main | behind 0 1506 |
| item/Q-027 | 53d479b3 | on main | behind 0 1670 |
| item/Q-028 | 51a97648 | on main | behind 0 1405 |
| orch/P-005-E2-brief | 673e9d85 | on main | behind 0 538 |
| orch/S-015-plan-review | eb0594e0 | open | diverged 53 1465 |
| orch/board-mockup | ea54068e | open | diverged 19 3614 |
| orch/desk-mockup-v2 | d2afcfc5 | on main | behind 0 3596 |
| orch/desk-v2-2 | 06212a9b | open | diverged 3 3444 |
| orch/m3a-mockup | 781e828e | on main | behind 0 3872 |
| orch/s001-round4-answer | 95e021ba | on main | behind 0 3923 |
| orch/s001-round4-question | 038a763f | on main | behind 0 3925 |
| orch/trial-view-notes-2 | 2c1acb6a | open | diverged 6 4025 |

## 2. Record files' path histories: GitHub against `git log`
Request, per path: `gh api --paginate 'repos/shumpmaster/Service-Desk/commits?path=<path, URL-encoded>&sha=131984fab8baaef92b16d210cb91fad2e85a4868&per_page=100' --jq '.[].sha'`. Git: `git log --format=%H 131984fa -- <path>`. Compared as whole lists, in order. The sample: every class-0 and class-1 file (`pageFileClass`, src/lib/scheduler.js:45 at 225de94f), 20 class-2 and 20 class-3 files chosen by `shuf` with a fixed seed, the one file of the 1,550 whose adding commit is a merge, the three histories over 100 commits, and 4 files with 5 to 100 commits. "Adding commit" columns: whether git's oldest commit for the path is an ordinary commit or a merge, and whether it is on main's first-parent line (fp) or off it.

Across all 1,550 record files at 131984fa, by git: 1,404 are added by an ordinary commit off the first-parent line (on a side branch, then merged), 145 by an ordinary commit on it, and 1 by a merge off it (482de75b).

Result: 52 of 52 the same list in the same order.

| result | class | adding commit | commits (git) | commits (GitHub) | oldest, GitHub | oldest, git | path |
|---|---|---|---|---|---|---|---|
| SAME | 0 | ord off | 6 | 6 | 2b4bf34a | 2b4bf34a | docs/projects/P-003.md |
| SAME | 0 | ord off | 14 | 14 | b96b61c7 | b96b61c7 | docs/projects/P-005.md |
| SAME | 0 | ord off | 1 | 1 | 23640a78 | 23640a78 | docs/projects/README.md |
| SAME | 1 | ord off | 180 | 180 | 3eaf6074 | 3eaf6074 | specs/S-001.md |
| SAME | 1 | ord off | 7 | 7 | 23256968 | 23256968 | specs/S-009.md |
| SAME | 1 | ord off | 3 | 3 | ff17bf3a | ff17bf3a | specs/S-014.md |
| SAME | 2 | ord off | 1 | 1 | 80a3fd33 | 80a3fd33 | decisions/P-001/dor-fail-2.md |
| SAME | 2 | ord fp | 1 | 1 | d7b3f96c | d7b3f96c | decisions/P-001/failure-5.md |
| SAME | 2 | ord off | 1 | 1 | 1a39fcde | 1a39fcde | decisions/P-003/criteria-8-notes.md |
| SAME | 2 | ord off | 1 | 1 | e67251eb | e67251eb | decisions/P-003/dor-fail-1-notes.md |
| SAME | 2 | ord fp | 1 | 1 | 1e4d39b5 | 1e4d39b5 | decisions/P-003/stop-14.md |
| SAME | 2 | ord off | 1 | 1 | acb21109 | acb21109 | decisions/P-003/stop-5-notes.md |
| SAME | 2 | ord fp | 1 | 1 | c1bd2b4c | c1bd2b4c | decisions/P-003/stop-6.md |
| SAME | 2 | ord off | 1 | 1 | c3483463 | c3483463 | decisions/P-005/dor-2-notes.md |
| SAME | 2 | ord fp | 1 | 1 | e34574d3 | e34574d3 | decisions/questions/P-001-design-lab-open.md |
| SAME | 2 | ord off | 2 | 2 | 70fb1f1c | 70fb1f1c | decisions/questions/P-001-md3-accept.md |
| SAME | 2 | ord off | 1 | 1 | 22ffd536 | 22ffd536 | decisions/questions/P-001-milestones-adoption-critic-2.md |
| SAME | 2 | ord off | 1 | 1 | b57b31f0 | b57b31f0 | decisions/questions/P-001-milestones-adoption-critic-3.md |
| SAME | 2 | ord off | 1 | 1 | 8a208b94 | 8a208b94 | decisions/questions/P-001-redesign-direction.md |
| SAME | 2 | ord off | 2 | 2 | 1165121c | 1165121c | decisions/questions/P-001-usage-and-context-notes.md |
| SAME | 2 | ord off | 42 | 42 | 85b16841 | 85b16841 | decisions/questions/P-005-design-round-7.md |
| SAME | 2 | ord off | 1 | 1 | 1b3ed2b9 | 1b3ed2b9 | decisions/questions/P-005-pipeline-faults.md |
| SAME | 2 | ord off | 2 | 2 | 198fb736 | 198fb736 | decisions/questions/P-005-s012-pr-return.md |
| SAME | 2 | ord off | 1 | 1 | d06dc145 | d06dc145 | decisions/questions/P-005-s019-draft8-stop.md |
| SAME | 2 | ord fp | 129 | 129 | b50de908 | b50de908 | dispatch-log/2026-10.jsonl |
| SAME | 2 | ord fp | 285 | 285 | 909bac37 | 909bac37 | dispatch-log/2026-11.jsonl |
| SAME | 2 | ord fp | 1 | 1 | 3f2a75e4 | 3f2a75e4 | queue/P-003-dor-4.md |
| SAME | 2 | ord fp | 1 | 1 | e03c9083 | e03c9083 | queue/Q-019-stop-1.md |
| SAME | 2 | ord fp | 1 | 1 | 7016063e | 7016063e | queue/Q-027-stop-1.md |
| SAME | 3 | ord off | 3 | 3 | 7a580871 | 7a580871 | docs/handoff/2026-11-03-chief-of-staff-p002-4.md |
| SAME | 3 | ord off | 21 | 21 | 113be647 | 113be647 | docs/handoff/2026-11-04-chief-of-staff-widget.md |
| SAME | 3 | ord off | 2 | 2 | 6346f87f | 6346f87f | docs/handoff/2026-11-07-chief-of-staff-p002-14.md |
| SAME | 3 | ord off | 1 | 1 | 2396c7a9 | 2396c7a9 | docs/handoff/2026-11-11-chief-of-staff-p002-30.md |
| SAME | 3 | ord off | 1 | 1 | ac68728c | ac68728c | docs/handoff/2026-11-12-P-005-experiments-question-draft.md |
| SAME | 3 | ord off | 1 | 1 | 32666cce | 32666cce | docs/handoff/2026-11-12-chief-of-staff-p002-42.md |
| SAME | 3 | ord off | 3 | 3 | 0984ee77 | 0984ee77 | docs/handoff/2026-11-12-chief-of-staff-p002-43.md |
| SAME | 3 | merge off | 1 | 1 | 482de75b | 482de75b | docs/handoff/2026-11-15-chief-of-staff-p005-12-building.md |
| SAME | 3 | ord fp | 1 | 1 | b50de908 | b50de908 | research/Q-001.md |
| SAME | 3 | ord off | 5 | 5 | 000931ef | 000931ef | research/Q-016-memo.md |
| SAME | 3 | ord off | 1 | 1 | 08cd0f63 | 08cd0f63 | reviews/204/design-reviewer.md |
| SAME | 3 | ord off | 1 | 1 | 7e80e636 | 7e80e636 | reviews/206/design-reviewer.md |
| SAME | 3 | ord off | 1 | 1 | 38a371d6 | 38a371d6 | reviews/377/reviewer.md |
| SAME | 3 | ord off | 2 | 2 | 78699e17 | 78699e17 | reviews/464/_reviewer-r1-verbatim.md |
| SAME | 3 | ord off | 2 | 2 | 8e1ac1aa | 8e1ac1aa | reviews/510/reviewer.md |
| SAME | 3 | ord off | 1 | 1 | f8d6fc7f | f8d6fc7f | reviews/M3B/_plan-design-r4-verbatim.md |
| SAME | 3 | ord off | 1 | 1 | 54c7fc78 | 54c7fc78 | reviews/M3B/_plan-design-r8-verbatim.md |
| SAME | 3 | ord off | 1 | 1 | 91ee5824 | 91ee5824 | reviews/M3G/_stage-qw1-review-r1-verbatim.md |
| SAME | 3 | ord off | 1 | 1 | 72eccf2a | 72eccf2a | reviews/P-005-E2/_reviewer-correction1.md |
| SAME | 3 | ord off | 1 | 1 | ccc10739 | ccc10739 | reviews/P-005-dor-dry-run/_critic-dry-run-2-verbatim.md |
| SAME | 3 | ord off | 1 | 1 | ca548de2 | ca548de2 | reviews/S-001-followups/_plan-review-round2-verbatim.md |
| SAME | 3 | ord off | 1 | 1 | d172f41b | d172f41b | reviews/S-001-job-prs-recorded/_build-review-round2-security-verbatim.md |
| SAME | 3 | ord off | 2 | 2 | f86b7162 | f86b7162 | triage/Q-006.md |

**The three histories over 100 commits, and GitHub's `Link` header.** Request: `gh api -i '<the same, one page>'`, then the `rel="last"` link it gave.
- dispatch-log/2026-10.jsonl (129): `Link: <…page=2>; rel="next", <…page=2>; rel="last"`; the last page held 29, its last b50de908, git's oldest b50de908.
- dispatch-log/2026-11.jsonl (285): `Link: <…page=2>; rel="next", <…page=3>; rel="last"`; the last page held 85, its last 909bac37, git's oldest 909bac37.
- specs/S-001.md (180): `Link: <…page=2>; rel="next", <…page=2>; rel="last"`; the last page held 80, its last 3eaf6074, git's oldest 3eaf6074.

So a history over 100 commits takes two requests for its oldest commit, the first page and the last, however long it is.

## 3. Compare's answers for a kept head and a new one
- **identical:** `compare/131984fa...131984fa` answered `identical 0 0`, 0 commits, 0 files.
- **ahead:** `compare/131984fa...d2812dd5` (claude/chief-of-staff-p005-m3mm0f) answered `ahead 31 0`, 31 commits, 54 files.
- **diverged (a kept head not under the new one):** `compare/1ba2efd9...131984fa` answered `diverged 82 362`.
- **behind (main moved back):** `compare/131984fa...<131984fa~5>` answered `behind 0 28`.
- **gone:** `compare/0123456789abcdef0123456789abcdef01234567...131984fa` answered `HTTP/1.1 404 Not Found`.
- **Over 250 commits, no `per_page`:** `compare/23a7b214...131984fa` (131984fa~100; `git rev-list --count` 307, `git diff --name-only` 244 files) answered `ahead`, `total_commits` 307, 250 commits, 244 files, and no `Link` header.
- **Over 250 commits, with `per_page=100`:** page 1 gave `Link: <…page=4>; rel="last", <…page=2>; rel="next", …`, 100 commits, 244 files; page 4 gave 7 commits and 0 files. `per_page=250&page=1` and `&page=2` gave 250 and 57 commits, the second with 0 files. Their 307 shas are the set `git rev-list 23a7b214..131984fa` gives, oldest first, the last 131984fa.
- **Over 300 files:** `compare/818df643...131984fa` (131984fa~400; 1,862 commits, 1,995 files changed by git) answered `ahead`, `total_commits` 1,862, 250 commits and 300 files.
- **Over 300 files, with `per_page=100`** (read at 02:03 UTC): `gh api -i 'repos/shumpmaster/Service-Desk/compare/818df643...131984fab8baaef92b16d210cb91fad2e85a4868?per_page=100'` answered `HTTP/1.1 200 OK`, `Link: <…page=19>; rel="last", <…page=2>; rel="next", <…page=1>; rel="first"`, `ahead`, `total_commits` 1,862, 100 commits and 300 files. The 300-file cap holds as AC4 asks.

## 4. A 304 and the hour's count
`gh api -i repos/shumpmaster/Service-Desk/commits/main` gave an ETag; the same request with `If-None-Match: <it>` answered `HTTP/1.1 304 Not Modified` with `X-Ratelimit-Used: 321`, and `gh api rate_limit` then gave core used 321, as before it: the 304 did not count.

## 5. Not checked: GraphQL
`gh api -i graphql -f query='…refs(refPrefix:"refs/heads/",first:100)…rateLimit{…}'` was refused in this session ("GitHub GraphQL is not available from Claude Code sessions", HTTP 403), so whether the branches query's answer reports its own limit apart from REST's was not seen. It is registered as experiments/P-005-E3.md.

## 6. Main's commit list: GitHub's `commits?sha=` against `git rev-list`
Read at 02:01 to 02:03 UTC on 18 December 2026, main at 131984fa on GitHub then (`git ls-remote origin refs/heads/main`, 02:01 UTC). Requests:
- `gh api -i 'repos/shumpmaster/Service-Desk/commits?sha=131984fab8baaef92b16d210cb91fad2e85a4868&per_page=100'`: its `Link` header gave `<…&page=2>; rel="next", <…&page=47>; rel="last"`.
- `gh api --paginate 'repos/shumpmaster/Service-Desk/commits?sha=131984fab8baaef92b16d210cb91fad2e85a4868&per_page=100' --jq '.[].sha'`: 47 pages.

Git: `git rev-list 131984fa`.

Result: GitHub gave 4,680 shas, 4,680 of them distinct; git gives 4,680. As sets, `comm -23` and `comm -13` of the two sorted lists each give 0: no sha on one side only. The two lists are also the same in order (`cmp`), newest first, GitHub's first 131984fa and its last 0bd8c3d0, the root (`git rev-list --max-parents=0`). Neither `git rev-list --date-order` nor `--topo-order` gives that order. The key's core count (`gh api rate_limit`) went from 323 to 371 across these: 48 requests, one `-i` and 47 pages. Section 3's `per_page=100` compare at 818df643, asked next, took it to 372.
