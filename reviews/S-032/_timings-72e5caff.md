# Service-Desk timed on the finished code (72e5caff), 25 December 2026

As the Builder reported them; its logs are gone. tests/acceptance/S-032/s032-measure.mjs unchanged, alone on the machine, every opening counted, no second set. Seconds, in the order they ran. "Now" is main at bc72bc91, opened in turns with the build. The script runs with no worker, and prints one decimal.

| Signal, list | Version | | Each | Median | Limit | The script's mark |
|---|---|---|---|---|---|---|
| Normal, newest steps first | 72e5caff | rows | 1.9 1.9 2.0 1.9 2.2 | 1.9 | 3.5 | met |
| | | whole list | 3.5 4.1 3.7 3.6 3.6 | 3.6 | 4 | met |
| | | grey gone | 17.1 18.4 16.5 16.3 15.6 | 16.5 | 20 | met |
| Weak, newest steps first | 72e5caff | rows | 6.5 6.5 6.4 6.4 6.6 | 6.5 | 7 | met |
| | | whole list | 11.2 11.1 10.8 10.6 11.3 | 11.1 | 12 | met |
| | | grey gone | 45.9 44.6 44.9 44.1 46.4 | 44.9 | 60 | met |
| Normal, list as made today | 72e5caff | rows | 3.6 4.0 3.5 4.1 4.0 | 4.0 | 3.5 | missed |
| | | whole list | not listed one by one | 4.0 | 4 | met |
| | | grey gone | 19.9 20.6 20.6 20.0 18.5 | 20.0 | 20 | missed (above 20.00, below 20.05) |
| Normal, list as made today | now | rows | 3.8 4.0 4.0 3.4 3.5 | 3.8 | 3.5 | missed |
| | | grey gone | 24.9 26.5 27.9 25.9 21.5 | 25.9 | 20 | missed |
