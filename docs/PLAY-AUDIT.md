# Seeded play audit

Run `npm run audit:play` to start each setup in `public/scenarios.json` and play up to 12 actions with seed 7. The audit uses the local game engine and the existing simulation policies in `tests/nightmare-fixtures.ts` and `tests/grey-havens-simulation-driver.ts`. It does not use browser saves, accounts, or a network connection.

| Goal | Command |
| --- | --- |
| Require a win or loss for every recipe within 500 actions | `npm run audit:play -- --complete` |
| Play 50 actions with two players on each Nightmare setup | `npm run audit:play -- --players 2 --mode nightmare --seed 13 --steps 50` |
| Compare seeds on one adventure using the Spirit deck | `npm run audit:play -- --scenario mirkwood --deck spirit --seed 7,13 --complete` |
| Inspect a single Saga Nightmare setup | `npm run audit:play -- --recipe N0C.01 --trace` |
| Exercise a standard victory and verify its replay | `npm run audit:play -- --policy tactical --deck leadership --recipe Q01.1 --seed 13 --complete --verify-replay` |

Each run checks that the requested mode and scenario loaded. It validates a JSON save and resumes it before each action. The audit compares the pending decision, active seat and random state before and after the restore. It also checks for empty or ambiguous choices, duplicate physical units across player zones, negative or fractional counters, and invalid owners or controllers on units and attachments. It validates the final save even when the game ends or reaches the action limit.

The catalogue has 355 setups across 123 scenario IDs. Its 84 Nightmare recipes include 72 standalone and 12 Saga campaign versions. All 50 campaign recipes are Saga setups. Later chapters use a minimal log with earlier chapters marked complete. The audit exercises each chapter independently. Campaign continuity and specific card interactions still need their focused rules tests. The default player uses Tactics, plays affordable allies and often passes optional effects. Wins and losses indicate that the session reached a result. They do not measure game balance or prove that every printed rule is correct.

## Victory and replay checks

The default `--policy baseline` keeps the original regression sweep reproducible. It skips many optional responses and reserves at most one fighter when already engaged. This often leaves no one ready to counterattack. The optional `--policy tactical` considers enemies likely to engage, reserves defenders and attackers, and can use attachments, events and hero responses. For example, it gives Théodred’s resource to Aragorn so he can ready after questing. It selects moves from the public board, active hand and offered decisions. It never reads face-down cards or changes the position directly.

Run either example from the project root. Both use the unmodified Core Leadership deck.

```sh
npm run audit:play -- --policy tactical --deck leadership --recipe Q01.1 --seed 13 --complete --verify-replay --trace --report output/rules-audit/standard-win.json
npm run audit:play -- --policy tactical --deck leadership --recipe E01.1 --seed 1 --complete --verify-replay --trace --report output/rules-audit/easy-win.json
```

The standard example wins Passage Through Mirkwood in 98 actions. The easy example wins in 112. The tactical trace stores each engine action in `runs[].actions`, including target and choice IDs. With `--verify-replay`, the audit plays those actions again from the recorded setup and seed without invoking the policy or loading intermediate saves. It checks the entire final JSON state and reports the number of replayed actions. Run `node --import tsx --test tests/play-audit.test.ts` to check both victories, the offered choices and the uninterrupted replays.

The tactical policy focuses on Core cards. It can make poor decisions in more specialized scenarios. Some Saga campaign chapters forbid Aragorn. To cover the full catalogue with Leadership, use `--fallback-deck tactics`. This switches decks only when the campaign chapter explicitly forbids a hero from the selected deck. The report lists the actual first player’s deck in each run’s `deckId`. If you omit the option, the engine reports any deck restriction at setup.

```sh
npm run audit:play -- --policy tactical --deck leadership --fallback-deck tactics --seed 7 --steps 300 --complete
```

## Reproducing a failure

The report at `output/rules-audit/report.json` updates every 25 runs and at completion. Use `--report path/to/file.json` to keep separate reports. Compare `summary.runs` with `requested` to distinguish an in-progress audit. A `bounded` result means the action limit was reached. With `--complete` this counts as a failure. The script exits with a nonzero status on any failure and records the error, recent decisions and a `replay` command. Run that command from the project root to inspect the sequence. Check the selected deck and the simulated decision against the scenario's legal actions before treating an error as an engine bug.

The filters `--recipe`, `--scenario` and `--mode` accept comma-separated values and combine by intersection. Mode names follow the source data. The `campaign` mode selects standard Saga recipes, while `easy` and `nightmare` also include their matching Saga variants. Choose one to four players with `--players`. The first seat uses the chosen built-in deck. The script fills the remaining seats with distinct heroes. For the Epic Siege of Annúminas setup, this player count applies to each of its three teams.
