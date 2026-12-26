'use strict';

// Official 2025-2026 Brazil property closing cost model (BR only).
// Reference estimates based on municipal ITBI rates, state TJSP/TJRJ/TJMG/TJDFT
// progressive emolument brackets, and Federal Law 6.015/73 Art. 290 (50% SFH discount).

const CITY_PRESETS = Object.freeze({
  SP: { code: 'SP', itbiRate: 3.0, escMult: 1.00, regMult: 1.00 },
  RJ: { code: 'RJ', itbiRate: 3.0, escMult: 1.18, regMult: 1.22 },
  BH: { code: 'BH', itbiRate: 3.0, escMult: 1.08, regMult: 1.12 },
  DF: { code: 'DF', itbiRate: 2.0, escMult: 0.88, regMult: 0.90 },
  OTHER: { code: 'OTHER', itbiRate: 2.5, escMult: 1.05, regMult: 1.05 }
});

// Sao Paulo 2025-2026 SFH reduced ITBI slice ceilings (Prefeitura de SP)
const SP_SFH_PROPERTY_CEILING = 725808;
const SP_SFH_FINANCED_CAP = 120968;
const SP_SFH_REDUCED_RATE = 0.005; // 0.5%

// Progressive benchmark brackets anchored to TJSP Lei 11.331/2002 (2025-2026 UFESP + repasses + ISS)
// Format: [propertyValueBRL, escrituraBRL, registroSingleActBRL]
const BRACKET_ANCHORS = [
  [0, 1250, 950],
  [100000, 2350, 1650],
  [200000, 3350, 2300],
  [300000, 4160, 2850],
  [500000, 5650, 3600],
  [800000, 6250, 3700],
  [1200000, 7450, 4400],
  [2000000, 9100, 5450],
  [3000000, 10800, 6400],
  [5000000, 13400, 7900],
  [10000000, 16800, 9800]
];

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function interpolateBracket(value, index) {
  const v = clamp(Number(value) || 0, 0, 20000000);
  for (let i = 1; i < BRACKET_ANCHORS.length; i++) {
    const [v0, e0, r0] = BRACKET_ANCHORS[i - 1];
    const [v1, e1, r1] = BRACKET_ANCHORS[i];
    if (v <= v1) {
      const t = (v - v0) / (v1 - v0);
      const y0 = index === 1 ? e0 : r0;
      const y1 = index === 1 ? e1 : r1;
      return y0 + t * (y1 - y0);
    }
  }
  const last = BRACKET_ANCHORS[BRACKET_ANCHORS.length - 1];
  const base = index === 1 ? last[1] : last[2];
  return base + (v - last[0]) * 0.0004;
}

function normalizeConfig(raw = {}) {
  const city = Object.hasOwn(CITY_PRESETS, raw.city) ? raw.city : 'SP';
  const presetRate = CITY_PRESETS[city].itbiRate;
  const rawProp = Number(raw.propertyValue);
  const propertyValue = Number.isFinite(rawProp)
    ? Math.round(clamp(rawProp, 50000, 10000000))
    : 500000;
  const rawRate = Number(raw.itbiRate);
  const itbiRate = Number.isFinite(rawRate)
    ? Math.round(clamp(rawRate, 0, 6) * 10) / 10
    : presetRate;
  const paymentMode = raw.paymentMode === 'cash' ? 'cash' : 'sfh';
  const firstHomeSfh = typeof raw.firstHomeSfh === 'boolean' ? raw.firstHomeSfh : true;
  const rawFin = Number(raw.financedPct);
  const financedPct = Number.isFinite(rawFin) ? Math.round(clamp(rawFin, 10, 90)) : 80;
  const itbiBasis = raw.itbiBasis === 'flat' ? 'flat' : 'sfh_slice';

  return {
    schemaVersion: 1,
    propertyValue,
    city,
    itbiRate,
    paymentMode,
    firstHomeSfh,
    financedPct,
    itbiBasis
  };
}

function calculateClosingCosts(rawConfig = {}) {
  const config = normalizeConfig(rawConfig);
  const preset = CITY_PRESETS[config.city];
  const { propertyValue, itbiRate, paymentMode, firstHomeSfh, financedPct, itbiBasis } = config;

  // 1. Municipal ITBI
  const baseRate = itbiRate / 100;
  let itbi = propertyValue * baseRate;
  let spSliceSavings = 0;
  let spSliceApplied = false;

  if (
    itbiBasis === 'sfh_slice' &&
    config.city === 'SP' &&
    paymentMode === 'sfh' &&
    propertyValue <= SP_SFH_PROPERTY_CEILING &&
    baseRate > SP_SFH_REDUCED_RATE
  ) {
    const financedAmt = propertyValue * (financedPct / 100);
    const reducedBase = Math.min(financedAmt, SP_SFH_FINANCED_CAP);
    const reducedItbi = reducedBase * SP_SFH_REDUCED_RATE + (propertyValue - reducedBase) * baseRate;
    spSliceSavings = Math.max(0, itbi - reducedItbi);
    itbi = reducedItbi;
    spSliceApplied = spSliceSavings > 0;
  }
  itbi = Math.round(itbi);
  spSliceSavings = Math.round(spSliceSavings);

  // 2. Escritura Publica (bank contract has legal force of deed under SFH)
  const escrituraBenchmark = Math.round(interpolateBracket(propertyValue, 1) * preset.escMult);
  const escritura = paymentMode === 'sfh' ? 0 : escrituraBenchmark;
  const escrituraSaved = paymentMode === 'sfh' ? escrituraBenchmark : 0;

  // 3. Registro de Imoveis (RGI) + Alienacao Fiduciaria when financed
  const baseRegistro = interpolateBracket(propertyValue, 2) * preset.regMult;
  const registroBeforeDiscount = Math.round(baseRegistro * (paymentMode === 'sfh' ? 1.25 : 1.0));
  const sfhArt290Applied = paymentMode === 'sfh' && firstHomeSfh;
  const sfhArt290Savings = sfhArt290Applied ? Math.round(registroBeforeDiscount * 0.5) : 0;
  const registro = registroBeforeDiscount - sfhArt290Savings;

  const totalClosing = itbi + escritura + registro;
  const closingPct = propertyValue > 0 ? (totalClosing / propertyValue) * 100 : 0;
  const effectiveItbiPct = propertyValue > 0 ? (itbi / propertyValue) * 100 : 0;
  const totalBudget = propertyValue + totalClosing;
  const totalSaved = spSliceSavings + escrituraSaved + sfhArt290Savings;

  // Comparison baseline: Cash purchase with no discounts
  const cashTotalComparison = Math.round(propertyValue * baseRate) + escrituraBenchmark + Math.round(baseRegistro);

  return {
    config,
    itbi,
    effectiveItbiPct,
    spSliceApplied,
    spSliceSavings,
    escritura,
    escrituraSaved,
    registroBeforeDiscount,
    registro,
    sfhArt290Applied,
    sfhArt290Savings,
    totalClosing,
    closingPct,
    totalBudget,
    totalSaved,
    cashTotalComparison
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    CITY_PRESETS,
    SP_SFH_PROPERTY_CEILING,
    SP_SFH_FINANCED_CAP,
    normalizeConfig,
    calculateClosingCosts
  };
}
