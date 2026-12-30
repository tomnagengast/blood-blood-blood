# Ask about Tap Tempo

After enabling the Blood server in your client, try asking

> Which tests reach `tempo.bpm`? List them without running them.

The `blood_tests` tool asks the installed compiler to list the tests for that symbol. In the sample, all three live in `src/tempo.🩸`.

- `tempo.steady beat`
- `tempo.fractional rate`
- `tempo.empty interval`

For a follow-up, ask which functions call `tempo.bpm` and where they are defined.
