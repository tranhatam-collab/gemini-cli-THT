# STATUS · gemini-cli-THT · LICH30 soft/E2E máy

| Field | Value |
|---|---|
| Mode | soft/E2E máy only |
| Gate | `npm run gate:machine` |
| Machine | **CLOSED** |
| Deploy / self-GO / secrets | **REFUSED** |
| Tip pin | 4b33f14e1 · `cursor/lich30-e2e-audit-f5ed` |

## Cổng máy

| ID | Check | Result |
|---|---|---|
| M1 | a2a-server `listen(..., 'localhost')` | PASS |
| M2 | no `0.0.0.0` listen in `packages/` | PASS |
| M3 | no committed secrets / no `.env` | PASS |
| M4 | agent card default `http://localhost:41242/` | PASS |
| M5 | vitest `should listen on localhost only` | PASS |
| M6 | runtime port 41242 closed after audit | PASS |

## Honesty

- Public fork of `google-gemini/gemini-cli` (stock upstream; no THT product commits).
- Integration/E2E that call live Gemini require `GEMINI_API_KEY` → **BLOCKED_FOUNDER / no-secrets**.
- Upstream chained E2E runners target `google-gemini/gemini-cli` only.

## CẤM

self-GO · DEPOSIT_ON · deploy không DA_QUYET · lộ secret
