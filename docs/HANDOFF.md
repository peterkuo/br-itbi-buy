# HANDOFF — br-itbi-buy

- **Status**: `PUBLISHED_TO_ORIGIN_MAIN` (`v003` — T1-URGENT remediated + `calculator-kit v1.2` upgraded on locked `v1.1.0-shell`)
- **Updated**: `2026-12-31`
- **Release**: `v003` (`version.js` incremented from `v002` on `origin/main`)
- **Shell**: `calculator-kit v1.2` / locked `v1.1.0-shell` (`SHELL_VERIFIED: true`)
- **Law Spec**: [docs/LAW-SPEC.md](LAW-SPEC.md) — `R0-VERIFIED` (`check-law-spec.mjs --require-r0-verified` PASS)
- **Test Profile**: [tools/test-profile.json](../tools/test-profile.json) (`R219 confirmed v003`)
- **Hard Gates**: All 8/8 gates verified via `run-all-gates.mjs br-itbi-buy` (`34/34` independent hand-calculated Oracles, `7` R230 checks, `stability-lint` 0 errors / 0 warnings, all CDP PNGs `validMetrics: true, overflow: false`)
- **Independent Jury 2.2 Audit**: **R1 PASS — `96/100` (`0 P0 / 0 P1 / 1 P2`)**

## T1-URGENT #12 Remediation Summary (2026 Statutory Fixes)
1. **Exact Centavo Precision (`HALF_UP`)**: Replaced legacy `Math.round(itbi)` integer rounding with exact BigInt centavo arithmetic (`moneyDigits: 2`, `HALF_UP`). São Paulo SFH Case 2 (`R$ 500,000`, financed `R$ 300,000`) now returns exact **`R$ 11,975.80`** (`1197580` centavos) instead of `R$ 11,976`.
2. **Municipal Reference Value Max-Base Guard**: Added explicit `municipalRefValueBrl` (*Valor Venal de Referência*) input and `taxBase = max(salePriceBrl, municipalRefValueBrl)` guard with binding indicator (`isMunicipalRefBinding`). Case 5 (`salePrice = R$ 500,000`, `municipalRef = R$ 600,000`) now returns exact **`R$ 18,000.00`**.
3. **Explicit SFH Financed Input**: Removed legacy hardcoded `financedPct = 80` and added explicit `sfhFinancedBrl` input (`0.00` for cash/SFI), enforcing São Paulo's 2026 0.5% reduced rate on `min(sfhFinancedBrl, R$ 120,968.00, taxBase)` when `taxBase <= R$ 725,808.00`, and flat 3% for Rio de Janeiro (RJ) or SP properties over `R$ 725,808.00`.
4. **Single-Source-of-Truth `calculator-kit v1.2` Upgrade**: Compiled `calc.js` from `tools/calculator-kit/descriptor.json`, expanded 34 independent hand-calculated Oracles + R230 probes from `tools/oracles/compact.json`, and rebuilt `offline.html` with strict SHA-256 CSP and trilingual UI (`pt-BR`, `en`, `zh-TW`).

## GitHub & Directory Status
- **Repository**: `https://github.com/peterkuo/br-itbi-buy` (`main`, GitHub Pages live at `https://peterkuo.github.io/br-itbi-buy/`).
- **Local Catalog**: Registered via `catalog.mjs --add br-itbi-buy "Brazil Property ITBI & Deed"`.
