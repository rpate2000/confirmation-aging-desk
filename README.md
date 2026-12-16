# Confirmation Aging Desk
**Which outstanding confirmations should the desk review before the next cutoff?** At the same 40-review capacity, cutoff-then-value selects 40 near/past-cutoff trades versus 20 under oldest-first in the baseline sample. This is a queue-composition result, not a measured improvement in confirmed or settled trades.

[Open the interactive demo](https://rydham-ops-dec17.vercel.app/confirmation-aging-desk/) · [Full-corpus audit](audit.json) · [Replay engine](replay.py)

![At checkpoint 13, cutoff priority doubles near-cutoff review coverage from 20 to 40 at equal capacity.](preview.svg)

## Decision and mechanism
The pre-settlement workflow observes booking, counterparty reply, amended terms and confirmation. At each checkpoint the engine derives the state from events observable at or before that checkpoint. An amendment resets the exception age, even when a prior version was confirmed. Bookings not yet observable are not actionable. Terms mismatches are distinct from non-response and recent amendments. Tie-breaks are deterministic (trade ID); the cutoff policy sorts by time remaining, then descending notional. There is no outcome or monetary optimization claim.

## Dataset
The 300,000 synthetic trades have 20 checkpoint observations each, **6,000,000 unique trade/checkpoint records**. Before-booking and after-confirmation checkpoints are retained as accountability states and excluded from the review pool. The immutable trade dimension is derived by trade ID from seed 41217; its desk, instrument family, booking/reply/amendment/confirmation slots, cutoff, match flag and notional feed every replay row. Grain is (trade_id, checkpoint), desk and product are categorical dimensions, and all times are fictional slots. The sparse confirmation and amendment schedules deliberately create reopened exceptions and boundary cases. Observed age checksum is 30,382,533; state tallies include 179,997 amendment-reset snapshots and 1,268,139 terms mismatches. The demo replays only the first 2,400 synthetic trade IDs; neither sample nor full corpus models live bank activity.

## Reproduce
```sh
python replay.py > regenerated-audit.json
python replay.py --csv > full-checkpoints.csv  # large, not committed
python -m unittest -v test_replay
python -m http.server 8000  # open the repository root in a browser
python browser_qa.py       # requires Playwright and a Chromium installation
```
The Python audit checks checkpoint conservation and transition counts. Automated Python→JavaScript parity checks all 48,000 demo checkpoint states. The browser QA script exercises policy and desk jointly, a capacity change, keyboard reset, narrow/desktop views and CSV parity. Set DEMO_URL to test the public deployment or CHROMIUM_BIN to override Playwright's installed browser.

## Skills and evidence
| Skill | Working evidence |
| --- | --- |
| Event replay and synthetic data engineering | [Replay engine](replay.py), deterministic immutable trade dimension and full checkpoint audit |
| Operational controls and UAT | [Regression suite](test_replay.py) covers causal cutoffs, amendment resets and cross-runtime parity |
| Quantitative scenario analysis and visual analytics | [Ranking engine and chart](desk.js), [browser acceptance tests](browser_qa.py), comparison at equal capacity |

**Limitations:** A checkpoint is an observation, not a unique confirmation message. Near-cutoff coverage is sensitive to the chosen window. Review capacity does not estimate labour minutes. Notionals are fictional currency-neutral units, not exposure or settlement impact. No native BI artifact is claimed.
