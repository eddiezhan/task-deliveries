# Cashu Mint Diff

Review what a Cashu mint advertises before and after a release. The command compares two saved public endpoint snapshots and emits JSON that a maintainer can read in CI or attach to a release. It uses the Python 3.9+ standard library.

## Try the example

From this directory, run the command against the two included synthetic snapshots.

```sh
python3 mint_diff.py examples/before.json examples/after.json
```

The four changes are the lower bolt11 mint limit, the global melt switch, the old keyset becoming inactive, and the addition of a new active keyset with a fee. The changing server clock does not appear.

| Exit code | Meaning |
| --- | --- |
| 0 | The tracked public fields are identical |
| 1 | One or more tracked fields changed |
| 2 | An input could not be read or a tracked field was invalid |

## Capture a snapshot

Use the same mint before and after your change. The script itself runs offline. The separate commands below fetch public data from the [Cashu Testnut mint](https://testnut.cashu.space/) and assemble one local file. Repeat after your release with a different output filename. A keyset can rotate between HTTP requests, so record the two responses close together.

```sh
curl --fail --silent --show-error https://testnut.cashu.space/v1/info -o info.json &&
curl --fail --silent --show-error https://testnut.cashu.space/v1/keysets -o keysets.json &&
python3 -c 'import json; from pathlib import Path; print(json.dumps({name: json.loads(Path(name + ".json").read_text()) for name in ("info", "keysets")}))' > before.json
```

## What the report covers

- The mint and melt switches and each method and currency pair's amount limits. The snapshot needs the public `info.nuts` object so the tool can tell an absent NUT from missing input. [NUT-04](https://cashubtc.github.io/nuts/04/) · [NUT-05](https://cashubtc.github.io/nuts/05/) · [NUT-06](https://cashubtc.github.io/nuts/06/)
- Keyset additions and removals, active state, unit, per-thousand input fee and final expiration. Missing and null input fees mean zero. An inactive keyset stops accepting new outputs. [NUT-02](https://cashubtc.github.io/nuts/02/)
- Changes are stable across input ordering. An added or removed item includes the full tracked row. A modified item lists only changed fields. This is a comparison of published configuration. It cannot verify whether a mint can actually issue or redeem ecash.

On 27 November 2026, the published Testnut responses contained nine mint routes, nine melt routes and three keysets. With network access disabled, comparing the snapshot against itself produced an empty report. Changing only the melt switch in a local copy produced exactly one result and exit code 1.

Run the tests from this directory with `python3 -m unittest discover -s .`.

Released under the [MIT License](LICENSE). Prepared for [Nut November 2026](https://nutnovember.org/) with Codex. The tool, tests and examples were created on 27 November 2026.
