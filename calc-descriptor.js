'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "br-itbi-buy",
  "revision": "1.2.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "BR",
    "jurisdiction": "Brazil — Prefeitura de São Paulo & Prefeitura do Rio de Janeiro",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Prefeitura de São Paulo (SF) & Prefeitura do Rio de Janeiro (SMFP)",
    "officialUrl": "https://www.prefeitura.sp.gov.br/cidade/secretarias/fazenda/servicos/itbi/",
    "checkedAt": "2026-12-31",
    "timeZone": "America/Sao_Paulo",
    "sources": [
      "Prefeitura de São Paulo (Secretaria Municipal da Fazenda) — ITBI-IV 2026: Alíquota geral 3% e alíquota reduzida SFH 0,5% sobre valor financiado até R$ 120.968 para imóveis com base de cálculo até R$ 725.808.",
      "Prefeitura do Rio de Janeiro (SMFP) — ITBI 2026: Alíquota geral 3% sobre o maior valor entre a transação e o valor venal de referência."
    ],
    "exclusions": [
      "Does not include state notary (Escritura Pública) or real estate registry (RGI / Cartório) emoluments, which vary by state court fee tables (TJSP/TJRJ).",
      "Does not model municipal low-income housing exemptions (e.g., Minha Casa Minha Vida / HIS) or judicial challenges to Valor Venal de Referência."
    ],
    "assumptions": [
      "All BRL amounts are computed in exact integer centavos (1 BRL = 100 centavos) with HALF_UP rounding to 2 decimal places.",
      "Tax base is strictly max(salePriceBrl, municipalRefValueBrl). In São Paulo, the 0.5% SFH tier applies only when sfhFinancedBrl > 0 and taxBase <= R$ 725,808.00, capped at min(sfhFinancedBrl, R$ 120,968.00, taxBase)."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "br-itbi-buy-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "br2026"
    }
  ],
  "format": {
    "currency": "BRL",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "city",
      "type": "enum",
      "options": [
        "SP",
        "RJ"
      ],
      "default": "SP",
      "privacy": "private",
      "required": true
    },
    {
      "id": "salePriceBrl",
      "type": "money",
      "min": "1",
      "max": "10000000000",
      "default": "500000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "municipalRefValueBrl",
      "type": "money",
      "min": "0",
      "max": "10000000000",
      "default": "450000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "sfhFinancedBrl",
      "type": "money",
      "min": "0",
      "max": "10000000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "br2026": {
      "zero": "0",
      "one": "1",
      "tenThousand": "10000",
      "standardRateBps": "300",
      "spReducedRateBps": "50",
      "spSfhPropertyCapCentavos": "72580800",
      "spSfhReducedLimitCentavos": "12096800",
      "validCityTable": {
        "SP": "1",
        "RJ": "1"
      },
      "isSpTable": {
        "SP": "1",
        "RJ": "0"
      }
    }
  },
  "nodes": [
    {
      "id": "cityValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validCityTable",
        "$in.city"
      ]
    },
    {
      "id": "guardCity",
      "op": "round.clamp",
      "args": [
        "$n.cityValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "city"
    },
    {
      "id": "guardSalePrice",
      "op": "round.clamp",
      "args": [
        "$in.salePriceBrl"
      ],
      "hardMin": "1",
      "hardMax": "10000000000",
      "errorField": "salePriceBrl"
    },
    {
      "id": "guardMunicipalRef",
      "op": "round.clamp",
      "args": [
        "$in.municipalRefValueBrl"
      ],
      "hardMin": "0",
      "hardMax": "10000000000",
      "errorField": "municipalRefValueBrl"
    },
    {
      "id": "guardSfhFinanced",
      "op": "round.clamp",
      "args": [
        "$in.sfhFinancedBrl"
      ],
      "hardMin": "0",
      "hardMax": "10000000000",
      "errorField": "sfhFinancedBrl"
    },
    {
      "id": "zeroVal",
      "op": "math.add",
      "args": [
        "$p.zero",
        "$p.zero"
      ]
    },
    {
      "id": "taxBaseBrl",
      "op": "math.max",
      "args": [
        "$in.salePriceBrl",
        "$in.municipalRefValueBrl"
      ],
      "requires": [
        "$n.guardCity",
        "$n.guardSalePrice",
        "$n.guardMunicipalRef",
        "$n.guardSfhFinanced"
      ]
    },
    {
      "id": "isMunicipalRefBinding",
      "op": "logic.gt",
      "args": [
        "$in.municipalRefValueBrl",
        "$in.salePriceBrl"
      ],
      "requires": [
        "$n.taxBaseBrl"
      ]
    },
    {
      "id": "isSpNum",
      "op": "lookup.exact",
      "args": [
        "$p.isSpTable",
        "$in.city"
      ],
      "requires": [
        "$n.guardCity"
      ]
    },
    {
      "id": "isSpCity",
      "op": "logic.eq",
      "args": [
        "$n.isSpNum",
        "$p.one"
      ]
    },
    {
      "id": "hasSfhFinanced",
      "op": "logic.gt",
      "args": [
        "$in.sfhFinancedBrl",
        "$p.zero"
      ],
      "requires": [
        "$n.guardSfhFinanced"
      ]
    },
    {
      "id": "withinSpSfhCap",
      "op": "logic.lte",
      "args": [
        "$n.taxBaseBrl",
        "$p.spSfhPropertyCapCentavos"
      ]
    },
    {
      "id": "overSpSfhCap",
      "op": "logic.gt",
      "args": [
        "$n.taxBaseBrl",
        "$p.spSfhPropertyCapCentavos"
      ]
    },
    {
      "id": "isSpSfhReducedApplied",
      "op": "logic.and",
      "args": [
        "$n.isSpCity",
        "$n.hasSfhFinanced",
        "$n.withinSpSfhCap"
      ]
    },
    {
      "id": "isOverSpSfhCap",
      "op": "logic.and",
      "args": [
        "$n.isSpCity",
        "$n.hasSfhFinanced",
        "$n.overSpSfhCap"
      ]
    },
    {
      "id": "reducedBaseCapLimit",
      "op": "math.min",
      "args": [
        "$in.sfhFinancedBrl",
        "$p.spSfhReducedLimitCentavos"
      ],
      "requires": [
        "$n.guardSfhFinanced"
      ]
    },
    {
      "id": "reducedBaseClamped",
      "op": "math.min",
      "args": [
        "$n.reducedBaseCapLimit",
        "$n.taxBaseBrl"
      ]
    },
    {
      "id": "reducedBaseIf",
      "op": "logic.if",
      "args": [
        "$n.isSpSfhReducedApplied",
        "$n.reducedBaseClamped",
        "$n.zeroVal"
      ]
    },
    {
      "id": "reducedBaseBrl",
      "op": "math.add",
      "args": [
        "$n.reducedBaseIf",
        "$p.zero"
      ]
    },
    {
      "id": "standardBaseBrl",
      "op": "math.sub",
      "args": [
        "$n.taxBaseBrl",
        "$n.reducedBaseBrl"
      ]
    },
    {
      "id": "reducedNum",
      "op": "math.mul",
      "args": [
        "$n.reducedBaseBrl",
        "$p.spReducedRateBps"
      ]
    },
    {
      "id": "standardNum",
      "op": "math.mul",
      "args": [
        "$n.standardBaseBrl",
        "$p.standardRateBps"
      ]
    },
    {
      "id": "totalTaxNum",
      "op": "math.add",
      "args": [
        "$n.reducedNum",
        "$n.standardNum"
      ]
    },
    {
      "id": "itbiBrl",
      "op": "math.divRound",
      "args": [
        "$n.totalTaxNum",
        "$p.tenThousand"
      ]
    },
    {
      "id": "reducedTierTaxBrl",
      "op": "math.mulDivRound",
      "args": [
        "$n.reducedBaseBrl",
        "$p.spReducedRateBps",
        "$p.tenThousand"
      ]
    },
    {
      "id": "standardTierTaxBrl",
      "op": "math.sub",
      "args": [
        "$n.itbiBrl",
        "$n.reducedTierTaxBrl"
      ]
    },
    {
      "id": "flatStandardItbiBrl",
      "op": "math.mulDivRound",
      "args": [
        "$n.taxBaseBrl",
        "$p.standardRateBps",
        "$p.tenThousand"
      ]
    },
    {
      "id": "sfhSavingsBrl",
      "op": "math.sub",
      "args": [
        "$n.flatStandardItbiBrl",
        "$n.itbiBrl"
      ]
    },
    {
      "id": "totalOutlayBrl",
      "op": "math.add",
      "args": [
        "$in.salePriceBrl",
        "$n.itbiBrl"
      ],
      "requires": [
        "$n.guardSalePrice"
      ]
    },
    {
      "id": "effectiveRateBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.itbiBrl",
        "$p.tenThousand",
        "$n.taxBaseBrl"
      ]
    }
  ],
  "outputs": [
    {
      "id": "itbiBrl",
      "ref": "$n.itbiBrl",
      "type": "money",
      "primary": true
    },
    {
      "id": "taxBaseBrl",
      "ref": "$n.taxBaseBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "reducedBaseBrl",
      "ref": "$n.reducedBaseBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "standardBaseBrl",
      "ref": "$n.standardBaseBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "reducedTierTaxBrl",
      "ref": "$n.reducedTierTaxBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "standardTierTaxBrl",
      "ref": "$n.standardTierTaxBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "flatStandardItbiBrl",
      "ref": "$n.flatStandardItbiBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "sfhSavingsBrl",
      "ref": "$n.sfhSavingsBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "totalOutlayBrl",
      "ref": "$n.totalOutlayBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "effectiveRateBps",
      "ref": "$n.effectiveRateBps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "isMunicipalRefBinding",
      "ref": "$n.isMunicipalRefBinding",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "isSpSfhReducedApplied",
      "ref": "$n.isSpSfhReducedApplied",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "isOverSpSfhCap",
      "ref": "$n.isOverSpSfhCap",
      "type": "boolean",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
