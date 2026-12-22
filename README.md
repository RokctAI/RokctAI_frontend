# rokct.ai

ROKCT's corporate website: one page (divisions, platform, products, investors), plus About, Team and Legal.

It has no sign-in, no admin panel and no backend. Sticks Platforms' web admin does not belong here; it is planned for
platform.usesticks.com.

## How it is made

The pages come from SDKs. `composer.json` lists them, `.rokct/cache/` holds the committed copies, and
`bash scripts/compose.sh` puts them in place before a build.

| Piece | From |
| --- | --- |
| Corporate page, header, words, divisions | agent_sdk (`app_type.corporate`) |
| About, Team, Legal | corporate_sdk |
| Page host, header, footer row, shared parts | base_sdk |
| Root layout, footer, names, division cards | this repo |

Text for About, Team and Legal goes in `data/about.md`, `data/team.json` and `data/legal/<name>.md`.

## Run it

```bash
pnpm install
bash scripts/compose.sh
pnpm dev
```
