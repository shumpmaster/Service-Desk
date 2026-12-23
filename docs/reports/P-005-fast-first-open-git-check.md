# Git's own download, tried against GitHub, 22 December 2026

Run by the Chief of Staff from the cloud session's machine, with git itself, through the session's own access (not the desk's key, not through Cloudflare, not on a phone).

| Fetch | Time | On disk |
|---|---|---|
| Service-Desk, main: all commits and trees, no texts (`--filter=blob:none`), three tries | 1.0, 0.9, 0.8 s | 5.2 MB |
| Service-Desk: the texts of 1,780 record files, one fetch | 0.8 s | 11 MB with the above |
| Model-Lab, main: all commits and trees, no texts, three tries | 0.6, 0.6, 0.6 s | 1.1 MB |

What it shows: GitHub serves a project's whole history and every record's text in two requests, in about two seconds on a fast line. What it does not show: a phone's download and unpacking time, the desk's read key doing it, or Cloudflare passing it through.
