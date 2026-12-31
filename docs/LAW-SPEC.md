# LAW-SPEC: Brazil Real Estate Transfer Tax (ITBI — São Paulo & Rio de Janeiro) (`br-itbi-buy`)

## 1. Metadata & Effective Window
- **App Slug**: `br-itbi-buy`
- **Jurisdiction**: Brazil (BR — Prefeitura de São Paulo & Prefeitura do Rio de Janeiro)
- **Statute / Scheme**: Municipal ITBI Laws — 3% Standard Rate (SP & RJ) & São Paulo SFH Reduced 0.5% Rate on Financed Portion up to R$120,968 (for Properties <= R$725,808)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: BRL (R$); rounded half-up to 2 decimal places (`r2`, exact centavos).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Prefeitura de São Paulo (Secretaria Municipal da Fazenda) | ITBI-IV — Alíquota Geral 3% e Alíquota Reduzida SFH 0,5% (Limites 2026: Financiado R$120.968 / Imóvel R$725.808) | https://www.prefeitura.sp.gov.br/cidade/secretarias/fazenda/servicos/itbi/ |
| S2 | Prefeitura do Rio de Janeiro (SMFP) | ITBI Rio de Janeiro — Alíquota Geral 3% sobre Valor Venal ou Transação | https://www.rio.rj.gov.br/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `city` | enum | `SP` \| `RJ` | `SP` | Municipality governing ITBI rules (`SP` has SFH 0.5% reduced tier; `RJ` is flat 3%). |
| `salePriceBrl` | number | `> 0` (`0.01`–`100000000.00`) | `500000.00` | Contractual purchase price in BRL (2 decimal places, ungrouped). |
| `municipalRefValueBrl` | number | `>= 0` (`0.00`–`100000000.00`) | `450000.00` | Municipal reference value (*valor venal de referência*); `taxBase = max(salePriceBrl, municipalRefValueBrl)`. |
| `sfhFinancedBrl` | number | `>= 0` (`0.00`–`100000000.00`) | `0.00` | Amount financed via SFH (`0.00` for cash/SFI). |

### 3.2 Core Statutory Constants (2026, S1, S2)
1. **Tax Base**: `taxBase = max(salePriceBrl, municipalRefValueBrl)`.
2. **São Paulo (SP, S1)**:
   - If `sfhFinancedBrl > 0` AND `taxBase <= 725808.00`: `reducedBase = min(sfhFinancedBrl, 120968.00, taxBase)`; `itbi = round2(reducedBase * 0.005 + (taxBase - reducedBase) * 0.03)`.
   - Otherwise: `itbi = round2(taxBase * 0.03)`.
3. **Rio de Janeiro (RJ, S2)**: Flat **`3%`** (`itbi = round2(taxBase * 0.03)`).

### 3.3 Exact Calculation Algorithm
```text
taxBase = max(salePriceBrl, municipalRefValueBrl)
if city == 'SP' and sfhFinancedBrl > 0 and taxBase <= 725808.00:
  reducedBase = min(sfhFinancedBrl, 120968.00, taxBase)
  itbiBrl = round2(reducedBase * 0.005 + (taxBase - reducedBase) * 0.03)
else:
  itbiBrl = round2(taxBase * 0.03)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (SP Cash R$500,000 -> 3% = R$15,000.00)**: `city=SP, salePriceBrl=500000, municipalRefValueBrl=450000, sfhFinancedBrl=0, itbiBrl=15000` (S1).
2. **Case 2 (SP SFH R$500,000, financed R$300k -> 120,968×0.5% + 379,032×3% = R$11,975.80)**: `city=SP, salePriceBrl=500000, municipalRefValueBrl=450000, sfhFinancedBrl=300000, itbiBrl=11975.8` (S1).
3. **Case 3 (SP SFH R$800,000 > R$725,808 cap -> full 3% = R$24,000.00)**: `city=SP, salePriceBrl=800000, municipalRefValueBrl=750000, sfhFinancedBrl=300000, itbiBrl=24000` (S1).
4. **Case 4 (RJ R$600,000 -> flat 3% = R$18,000.00)**: `city=RJ, salePriceBrl=600000, municipalRefValueBrl=550000, sfhFinancedBrl=300000, itbiBrl=18000` (S2).
5. **Case 5 (SP Municipal Ref R$600,000 > Sale R$500,000 -> 3% on R$600k = R$18,000.00)**: `city=SP, salePriceBrl=500000, municipalRefValueBrl=600000, sfhFinancedBrl=0, itbiBrl=18000` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Brazil 2026 ITBI rates for São Paulo (3% general & 0.5% SFH up to R$120,968/R$725,808) and Rio de Janeiro (3% flat) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `implementation-bug` | R0 runtime audit found MISMATCH (HIGH): calc.js uses integer Math.round (R$11,976 vs R$11,975.80 in Case 2), lacks municipalRefValueBrl max-base guard (Case 5), and hardcodes financedPct=80 without sfhFinancedBrl control. | S1, S2 |
| 2026-12-31 | antigravity-t1-remediation | `verified-enacted-in-force` | Fixed all 3 T1-URGENT bugs in calculator-kit v1.2 single-source descriptor: exact centavo HALF_UP rounding (Case 2 = R$11,975.80), municipalRefValueBrl max-base guard (Case 5 = R$18,000.00), and explicit sfhFinancedBrl input replacing hardcoded financedPct=80; verified against 34 independent hand-calculated Oracles. | S1, S2 |
