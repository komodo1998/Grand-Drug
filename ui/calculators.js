/* ==========================================================================
   Grand Drug — Clinical Dose & Cost Calculators Suite
   Pure, textbook-accurate clinical formulas + bilingual EN/AR UI controller.
   Shared patient context (age, sex, weight, height, SCr, liver labs) and
   direct drug linking with Grand Drug's Egyptian drug catalog.
   ========================================================================== */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.GrandDrugCalculators = api;
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';

  const STORAGE_KEY = 'grand_drug_calc_v1';
  const SCR_UMOL_PER_MGDL = 88.4;
  const BILI_UMOL_PER_MGDL = 17.1;
  const GLU_MGDL_PER_MMOL = 18.0182;

  const num = (v, fallback = 0) => {
    const n = typeof v === 'number' ? v : parseFloat(String(v ?? '').trim());
    return Number.isFinite(n) ? n : fallback;
  };
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const roundTo = (v, d = 1) => {
    const p = 10 ** d;
    return Math.round((v + Number.EPSILON) * p) / p;
  };

  // ==========================================================================
  // Pure Clinical Math Engine (Exported for Automated Testing)
  // ==========================================================================

  function calcBSA(weightKg, heightCm) {
    const w = num(weightKg, 0);
    const h = num(heightCm, 0);
    if (w <= 0 || h <= 0) {
      return { mosteller: 0, dubois: 0, haycock: 0, valid: false };
    }
    return {
      mosteller: Math.sqrt((h * w) / 3600),
      dubois: 0.007184 * (h ** 0.725) * (w ** 0.425),
      haycock: 0.024265 * (h ** 0.3964) * (w ** 0.5378),
      valid: true,
    };
  }

  function calcIBW(heightCm, sex) {
    const hIn = num(heightCm, 0) / 2.54;
    if (hIn <= 0) return { devine: 0, valid: false, below5ft: false };
    const over60 = Math.max(0, hIn - 60);
    const base = sex === 'female' ? 45.5 : 50.0;
    return {
      devine: Math.max(0, base + 2.3 * over60),
      valid: true,
      below5ft: hIn < 60,
    };
  }

  function calcBMI(weightKg, heightCm, sex, ageYears) {
    const w = num(weightKg, 0);
    const hCm = num(heightCm, 0);
    const hM = hCm / 100;
    if (w <= 0 || hM <= 0) {
      return { valid: false, bmi: 0, ibw: 0, adjBw: 0, lbw: 0, abwRatio: 0, healthyMin: 0, healthyMax: 0, bandKey: 'na', tone: 'neutral', isPediatric: num(ageYears, 30) < 20, ponderal: 0 };
    }
    const bmi = w / (hM * hM);
    const ponderal = w / (hM * hM * hM);
    const ibwRes = calcIBW(hCm, sex);
    const ibw = ibwRes.devine;
    const adjBw = ibw > 0 && w > ibw ? ibw + 0.4 * (w - ibw) : w;
    // Janmahasatian Lean Body Weight (adults)
    const lbw = sex === 'female'
      ? (9270 * w) / (8780 + 244 * bmi)
      : (9270 * w) / (6680 + 216 * bmi);
    const abwRatio = ibw > 0 ? (w / ibw) * 100 : 0;
    const healthyMin = 18.5 * hM * hM;
    const healthyMax = 24.9 * hM * hM;
    const isPediatric = num(ageYears, 30) < 20;

    let bandKey = 'normal';
    let tone = 'success';
    if (bmi < 18.5) { bandKey = 'underweight'; tone = 'primary'; }
    else if (bmi < 25) { bandKey = 'normal'; tone = 'success'; }
    else if (bmi < 30) { bandKey = 'overweight'; tone = 'warning'; }
    else if (bmi < 35) { bandKey = 'obese1'; tone = 'danger'; }
    else if (bmi < 40) { bandKey = 'obese2'; tone = 'danger'; }
    else { bandKey = 'obese3'; tone = 'danger'; }

    return {
      valid: true,
      bmi,
      ponderal,
      ibw,
      ibwBelow5ft: ibwRes.below5ft,
      adjBw,
      lbw,
      abwRatio,
      healthyMin,
      healthyMax,
      bandKey,
      tone,
      isPediatric,
      obesityFlag: !isPediatric && (bmi >= 30 || (ibw > 0 && w > ibw * 1.2)),
    };
  }

  function renalStage(val) {
    if (val >= 90) return { stage: 'G1', key: 'normal', cls: 'badge-success', en: 'Normal / High (≥90)', ar: 'طبيعي (≥90)' };
    if (val >= 60) return { stage: 'G2', key: 'mild', cls: 'badge-primary', en: 'Mildly decreased (60–89)', ar: 'انخفاض طفيف (60–89)' };
    if (val >= 45) return { stage: 'G3a', key: 'mod_a', cls: 'badge-warn', en: 'Mild–Moderate (45–59)', ar: 'انخفاض متوسط أ (45–59)' };
    if (val >= 30) return { stage: 'G3b', key: 'mod_b', cls: 'badge-warn', en: 'Moderate–Severe (30–44)', ar: 'انخفاض متوسط–شديد (30–44)' };
    if (val >= 15) return { stage: 'G4', key: 'severe', cls: 'badge-danger', en: 'Severely decreased (15–29)', ar: 'انخفاض شديد (15–29)' };
    return { stage: 'G5', key: 'failure', cls: 'badge-danger', en: 'Kidney Failure (<15)', ar: 'فشل كلوي (<15)' };
  }

  function calcRenalAdult({ age, weightKg, heightCm, scr, scrUnit = 'mgdl', sex = 'male', wtBasis = 'auto' }) {
    const a = num(age, 0);
    const abw = num(weightKg, 0);
    const h = num(heightCm, 0);
    const scrMgDl = scrUnit === 'umol' ? num(scr, 0) / SCR_UMOL_PER_MGDL : num(scr, 0);
    if (a <= 0 || a >= 140 || abw <= 0 || scrMgDl <= 0) {
      return { valid: false, crcl: 0, scrMgDl, wtUsed: 0, wtBasisUsed: 'abw', crclAbw: 0, crclIbw: 0, crclAdj: 0, recommendedBasis: 'abw', stage: renalStage(0) };
    }
    const sexFactor = sex === 'female' ? 0.85 : 1.0;
    const cg = (w) => Math.max(0, (((140 - a) * w) / (72 * scrMgDl)) * sexFactor);

    const ibwRes = calcIBW(h, sex);
    const ibw = ibwRes.valid ? ibwRes.devine : 0;
    const adjBw = ibw > 0 && abw > ibw ? ibw + 0.4 * (abw - ibw) : abw;

    let recommendedBasis = 'abw';
    if (ibw > 0 && abw < ibw) recommendedBasis = 'abw';
    else if (ibw > 0 && abw > ibw * 1.2) recommendedBasis = 'adj';
    else if (ibw > 0 && abw >= ibw) recommendedBasis = 'ibw';

    const chosen = wtBasis === 'auto' ? recommendedBasis : wtBasis;
    let wtUsed = abw;
    if (chosen === 'ibw' && ibw > 0) wtUsed = Math.min(abw, ibw);
    else if (chosen === 'adj' && ibw > 0) wtUsed = adjBw;

    const crcl = cg(wtUsed);
    return {
      valid: true,
      crcl,
      scrMgDl,
      wtUsed,
      wtBasisUsed: chosen === 'ibw' && ibw <= 0 ? 'abw' : (chosen === 'adj' && ibw <= 0 ? 'abw' : chosen),
      recommendedBasis,
      ibw,
      adjBw,
      crclAbw: cg(abw),
      crclIbw: ibw > 0 ? cg(ibw) : 0,
      crclAdj: ibw > 0 ? cg(adjBw) : 0,
      sexFactor,
      stage: renalStage(crcl),
    };
  }

  function calcRenalPed({ heightCm, scr, scrUnit = 'mgdl' }) {
    const h = num(heightCm, 0);
    const scrMgDl = scrUnit === 'umol' ? num(scr, 0) / SCR_UMOL_PER_MGDL : num(scr, 0);
    if (h <= 0 || scrMgDl <= 0) {
      return { valid: false, egfr: 0, scrMgDl, stage: renalStage(0) };
    }
    // Updated Bedside Schwartz (2009), IDMS-traceable SCr, ages 1–17 yrs
    const egfr = (0.413 * h) / scrMgDl;
    return {
      valid: true,
      egfr,
      scrMgDl,
      stage: renalStage(egfr),
    };
  }

  function calcDose({
    mode = 'weight', // weight | bsa
    weightKg = 18,
    bsa = 0.74,
    doseValue = 45,
    perDay = true,
    freq = 2,
    maxSingleMg = 0,
    maxDailyMg = 0,
    formType = 'liquid', // liquid | unit
    strengthMg = 250,
    strengthMl = 5,
    bottleMl = 60,
    courseDays = 7,
    packPrice = 0,
    packQty = 0,
  }) {
    const mult = mode === 'bsa' ? Math.max(0, num(bsa, 0)) : Math.max(0, num(weightKg, 0));
    const dv = Math.max(0, num(doseValue, 0));
    const f = Math.max(1, num(freq, 1));
    const rawDaily = perDay ? mult * dv : mult * dv * f;
    let totalDailyMg = rawDaily;
    let singleDoseMg = rawDaily / f;
    let cappedSingle = false;
    let cappedDaily = false;

    const maxD = num(maxDailyMg, 0);
    const maxS = num(maxSingleMg, 0);
    if (maxS > 0 && singleDoseMg > maxS) {
      singleDoseMg = maxS;
      totalDailyMg = singleDoseMg * f;
      cappedSingle = true;
    }
    if (maxD > 0 && totalDailyMg > maxD) {
      totalDailyMg = maxD;
      singleDoseMg = totalDailyMg / f;
      cappedDaily = true;
    }

    const sMg = Math.max(0, num(strengthMg, 0));
    const sMl = Math.max(0, num(strengthMl, 0));
    const mgPerMl = formType === 'liquid' && sMl > 0 ? sMg / sMl : 0;
    const singleDoseMl = mgPerMl > 0 ? singleDoseMg / mgPerMl : 0;
    const dailyMl = singleDoseMl * f;
    const unitsPerDose = formType === 'unit' && sMg > 0 ? singleDoseMg / sMg : 0;
    const dailyUnits = unitsPerDose * f;

    const days = Math.max(1, num(courseDays, 1));
    const totalCourseMg = totalDailyMg * days;
    const totalCourseMl = dailyMl * days;
    const totalCourseUnits = dailyUnits * days;
    const bSize = num(bottleMl, 0);
    const bottlesNeeded = formType === 'liquid' && bSize > 0 && totalCourseMl > 0 ? Math.ceil(totalCourseMl / bSize) : 0;
    const pq = num(packQty, 0);
    const packsNeeded = formType === 'unit' && pq > 0 && totalCourseUnits > 0 ? Math.ceil(totalCourseUnits / pq) : bottlesNeeded;
    const price = num(packPrice, 0);
    const estCourseCost = price > 0 && packsNeeded > 0 ? packsNeeded * price : 0;

    return {
      rawDailyMg: rawDaily,
      totalDailyMg,
      singleDoseMg,
      cappedSingle,
      cappedDaily,
      mgPerMl,
      singleDoseMl,
      dailyMl,
      teaspoonsPerDose: singleDoseMl / 5,
      unitsPerDose,
      dailyUnits,
      totalCourseMg,
      totalCourseMl,
      totalCourseUnits,
      bottlesNeeded,
      packsNeeded,
      estCourseCost,
    };
  }

  function calcChildPugh({ bilirubin, biliUnit = 'mgdl', albumin, albUnit = 'gdl', inr, ascites = 1, enceph = 1 }) {
    const biliMg = biliUnit === 'umol' ? num(bilirubin, 0) / BILI_UMOL_PER_MGDL : num(bilirubin, 0);
    const albG = albUnit === 'gl' ? num(albumin, 0) / 10 : num(albumin, 0);
    const inrVal = num(inr, 0);

    const biliPts = biliMg > 3 ? 3 : (biliMg >= 2 ? 2 : 1);
    const albPts = albG < 2.8 ? 3 : (albG <= 3.5 ? 2 : 1);
    const inrPts = inrVal > 2.3 ? 3 : (inrVal >= 1.7 ? 2 : 1);
    const ascPts = clamp(Math.round(num(ascites, 1)), 1, 3);
    const encPts = clamp(Math.round(num(enceph, 1)), 1, 3);
    const score = biliPts + albPts + inrPts + ascPts + encPts;

    let cls = 'A';
    let tone = 'success';
    let surv1 = '100%';
    let surv2 = '85%';
    if (score >= 10) { cls = 'C'; tone = 'danger'; surv1 = '45%'; surv2 = '35%'; }
    else if (score >= 7) { cls = 'B'; tone = 'warning'; surv1 = '80%'; surv2 = '60%'; }

    return { score, cls, tone, surv1, surv2, biliMg, albG, pts: { bili: biliPts, alb: albPts, inr: inrPts, asc: ascPts, enc: encPts } };
  }

  function calcMeld({ bilirubin, biliUnit = 'mgdl', inr, scr, scrUnit = 'mgdl', sodium, albumin, albUnit = 'gdl', sex = 'male', dialysis = false }) {
    const rawBili = biliUnit === 'umol' ? num(bilirubin, 1) / BILI_UMOL_PER_MGDL : num(bilirubin, 1);
    const rawScr = scrUnit === 'umol' ? num(scr, 1) / SCR_UMOL_PER_MGDL : num(scr, 1);
    const rawInr = num(inr, 1);
    const rawNa = num(sodium, 137);
    const rawAlb = albUnit === 'gl' ? num(albumin, 3.5) / 10 : num(albumin, 3.5);

    const bili = Math.max(1.0, rawBili);
    const inrC = Math.max(1.0, rawInr);
    const na = clamp(rawNa, 125, 137);
    const alb = clamp(rawAlb, 1.5, 3.5);

    // MELD-Na (UNOS/OPTN 2016)
    const crNa = dialysis ? 4.0 : clamp(rawScr, 1.0, 4.0);
    const meldOrigRaw = (0.957 * Math.log(crNa) + 0.378 * Math.log(bili) + 1.120 * Math.log(inrC) + 0.643) * 10;
    const meldOrig = clamp(Math.round(meldOrigRaw), 6, 40);
    let meldNa = meldOrig;
    if (meldOrig > 11) {
      meldNa = clamp(Math.round(meldOrig + 1.32 * (137 - na) - 0.033 * meldOrig * (137 - na)), 6, 40);
    }

    // MELD 3.0 (Kim et al., Gastroenterology 2021 / OPTN 2023)
    const cr3 = dialysis ? 3.0 : clamp(rawScr, 1.0, 3.0);
    const fem = sex === 'female' ? 1 : 0;
    const meld3Raw = 1.33 * fem
      + 4.56 * Math.log(bili)
      + 0.82 * (137 - na)
      - 0.24 * (137 - na) * Math.log(bili)
      + 9.09 * Math.log(inrC)
      + 11.14 * Math.log(cr3)
      + 1.85 * (3.5 - alb)
      - 1.83 * (3.5 - alb) * Math.log(cr3)
      + 6;
    const meld3 = clamp(Math.round(meld3Raw), 6, 40);

    // 90-day mortality guidance band (approximate clinical reference)
    let riskKey = 'low';
    let tone = 'success';
    let mort90 = '< 2%';
    if (meld3 >= 40) { riskKey = 'critical'; tone = 'danger'; mort90 = '~71%'; }
    else if (meld3 >= 30) { riskKey = 'very_high'; tone = 'danger'; mort90 = '~53%'; }
    else if (meld3 >= 20) { riskKey = 'high'; tone = 'warning'; mort90 = '~20%'; }
    else if (meld3 >= 10) { riskKey = 'mod'; tone = 'primary'; mort90 = '~6%'; }

    return { meldOrig, meldNa, meld3, riskKey, tone, mort90, bili, inrC, na, alb, crNa, cr3 };
  }

  function calcInfusion({
    mode = 'drop', // drop | drip
    volumeMl = 500,
    hours = 4,
    minutes = 0,
    dropFactor = 20,
    // Weight-based drip mode
    drugAmount = 200,
    drugUnit = 'mg', // mg | mcg | units
    bagMl = 250,
    targetRate = 5,
    rateUnit = 'mcg_kg_min', // mcg_kg_min | mcg_min | mg_kg_hr | mg_hr | units_hr
    weightKg = 70,
  }) {
    const df = Math.max(1, num(dropFactor, 20));
    if (mode === 'drop') {
      const vol = Math.max(0, num(volumeMl, 0));
      const totalMin = Math.max(0, num(hours, 0) * 60 + num(minutes, 0));
      if (vol <= 0 || totalMin <= 0) {
        return { valid: false, mlHr: 0, mlMin: 0, gttMin: 0, gttSec: 0, totalMin, secPerDrop: 0, concLabel: '' };
      }
      const mlMin = vol / totalMin;
      const mlHr = mlMin * 60;
      const gttMin = mlMin * df;
      const gttSec = gttMin / 60;
      const secPerDrop = gttMin > 0 ? 60 / gttMin : 0;
      return { valid: true, mlHr, mlMin, gttMin, gttSec, totalMin, secPerDrop, concLabel: '' };
    }

    const bag = Math.max(0, num(bagMl, 0));
    const amt = Math.max(0, num(drugAmount, 0));
    const target = Math.max(0, num(targetRate, 0));
    const w = Math.max(0, num(weightKg, 0));
    if (bag <= 0 || amt <= 0 || target <= 0) {
      return { valid: false, mlHr: 0, mlMin: 0, gttMin: 0, gttSec: 0, totalMin: 0, secPerDrop: 0, concLabel: '' };
    }
    if ((rateUnit === 'mcg_kg_min' || rateUnit === 'mg_kg_hr') && w <= 0) {
      return { valid: false, mlHr: 0, mlMin: 0, gttMin: 0, gttSec: 0, totalMin: 0, secPerDrop: 0, concLabel: '' };
    }

    // Normalize bag amount into units matching target dose
    const isUnits = rateUnit === 'units_hr' || drugUnit === 'units';
    let concPerMl;
    let demandPerHr;
    let concLabel;
    if (isUnits) {
      concPerMl = amt / bag;
      demandPerHr = target;
      concLabel = `${roundTo(concPerMl, 2)} units/mL`;
    } else {
      const totalMcg = drugUnit === 'mg' ? amt * 1000 : amt;
      concPerMl = totalMcg / bag; // mcg/mL
      if (rateUnit === 'mcg_kg_min') demandPerHr = target * w * 60;
      else if (rateUnit === 'mcg_min') demandPerHr = target * 60;
      else if (rateUnit === 'mg_kg_hr') demandPerHr = target * w * 1000;
      else demandPerHr = target * 1000; // mg_hr
      concLabel = concPerMl >= 1000 ? `${roundTo(concPerMl / 1000, 2)} mg/mL` : `${roundTo(concPerMl, 1)} mcg/mL`;
    }
    const mlHr = concPerMl > 0 ? demandPerHr / concPerMl : 0;
    const mlMin = mlHr / 60;
    const gttMin = mlMin * df;
    const totalMin = mlMin > 0 ? bag / mlMin : 0;
    return {
      valid: mlHr > 0,
      mlHr,
      mlMin,
      gttMin,
      gttSec: gttMin / 60,
      totalMin,
      secPerDrop: gttMin > 0 ? 60 / gttMin : 0,
      concLabel,
    };
  }

  function calcAge(dobIso, refIso, pretermGaWeeks = 40) {
    if (!dobIso) return { valid: false };
    const parseIso = (s) => {
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '').trim());
      if (!m) return null;
      const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
      return Number.isNaN(d.getTime()) ? null : d;
    };
    const dob = parseIso(dobIso);
    const ref = refIso ? parseIso(refIso) : new Date(Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()));
    if (!dob || !ref || dob.getTime() > ref.getTime()) return { valid: false, future: Boolean(dob && ref && dob > ref) };

    let years = ref.getUTCFullYear() - dob.getUTCFullYear();
    let months = ref.getUTCMonth() - dob.getUTCMonth();
    let days = ref.getUTCDate() - dob.getUTCDate();
    if (days < 0) {
      months -= 1;
      const prevMonthDays = new Date(Date.UTC(ref.getUTCFullYear(), ref.getUTCMonth(), 0)).getUTCDate();
      days += prevMonthDays;
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }
    const totalDays = Math.floor((ref.getTime() - dob.getTime()) / 86400000);
    const totalWeeks = totalDays / 7;
    const totalMonths = years * 12 + months + days / 30.4375;
    const decimalYears = years + months / 12 + days / 365.25;

    // Next birthday countdown
    let nextBday = new Date(Date.UTC(ref.getUTCFullYear(), dob.getUTCMonth(), dob.getUTCDate()));
    if (nextBday.getTime() <= ref.getTime()) {
      nextBday = new Date(Date.UTC(ref.getUTCFullYear() + 1, dob.getUTCMonth(), dob.getUTCDate()));
    }
    const daysToBday = Math.round((nextBday.getTime() - ref.getTime()) / 86400000);

    // Preterm corrected age (applied up to 24 months chronological age when GA < 37w)
    const ga = num(pretermGaWeeks, 40);
    const isPreterm = ga >= 22 && ga < 37;
    const weeksEarly = isPreterm ? 40 - ga : 0;
    const correctedDays = isPreterm ? totalDays - weeksEarly * 7 : totalDays;
    const correctedWeeks = correctedDays / 7;

    let groupKey = 'adult';
    if (totalDays <= 28) groupKey = isPreterm ? 'preterm' : 'neonate';
    else if (years < 1) groupKey = 'infant';
    else if (years < 12) groupKey = 'child';
    else if (years < 18) groupKey = 'adolescent';
    else if (years >= 65) groupKey = 'elderly';

    return {
      valid: true,
      years,
      months,
      days,
      totalDays,
      totalWeeks,
      totalMonths,
      decimalYears,
      daysToBday,
      isPreterm,
      weeksEarly,
      correctedDays,
      correctedWeeks,
      groupKey,
    };
  }

  function convertUnits(category, value, fromUnit) {
    const v = num(value, NaN);
    if (!Number.isFinite(v)) return {};
    if (category === 'weight') {
      const toKg = { kg: 1, g: 0.001, mg: 1e-6, mcg: 1e-9, lb: 0.45359237, oz: 0.028349523125 };
      const kg = v * (toKg[fromUnit] || 1);
      return { kg, g: kg * 1000, mg: kg * 1e6, mcg: kg * 1e9, lb: kg / 0.45359237, oz: kg / 0.028349523125 };
    }
    if (category === 'height') {
      const toCm = { cm: 1, m: 100, in: 2.54, ft: 30.48 };
      const cm = v * (toCm[fromUnit] || 1);
      const totalIn = cm / 2.54;
      const ftWhole = Math.floor(totalIn / 12);
      const inRem = totalIn - ftWhole * 12;
      return { cm, m: cm / 100, in: totalIn, ft: cm / 30.48, ftInLabel: `${ftWhole} ft ${roundTo(inRem, 1)} in` };
    }
    if (category === 'temp') {
      let c = v;
      if (fromUnit === 'f') c = (v - 32) * (5 / 9);
      else if (fromUnit === 'k') c = v - 273.15;
      return { c, f: c * (9 / 5) + 32, k: c + 273.15 };
    }
    if (category === 'scr') {
      const mgdl = fromUnit === 'umol' ? v / SCR_UMOL_PER_MGDL : v;
      return { mgdl, umol: mgdl * SCR_UMOL_PER_MGDL };
    }
    if (category === 'bili') {
      const mgdl = fromUnit === 'umol' ? v / BILI_UMOL_PER_MGDL : v;
      return { mgdl, umol: mgdl * BILI_UMOL_PER_MGDL };
    }
    if (category === 'alb') {
      const gdl = fromUnit === 'gl' ? v / 10 : v;
      return { gdl, gl: gdl * 10 };
    }
    if (category === 'glucose') {
      const mgdl = fromUnit === 'mmol' ? v * GLU_MGDL_PER_MMOL : v;
      return { mgdl, mmol: mgdl / GLU_MGDL_PER_MMOL };
    }
    return {};
  }

  function calcCost({ packPrice = 87, unitsInPack = 30, stripsInPack = 3, unitsPerDay = 2, courseDays = 30 }) {
    const price = Math.max(0, num(packPrice, 0));
    const units = Math.max(1, num(unitsInPack, 1));
    const strips = Math.max(1, num(stripsInPack, 1));
    const upd = Math.max(0, num(unitsPerDay, 0));
    const days = Math.max(1, num(courseDays, 1));
    const perUnit = price / units;
    const perStrip = price / strips;
    const perDay = perUnit * upd;
    const perMonth = perDay * 30;
    const perQuarter = perDay * 90;
    const packDays = upd > 0 ? units / upd : 0;
    const totalUnitsNeeded = upd * days;
    const packsNeeded = upd > 0 ? Math.ceil(totalUnitsNeeded / units) : 0;
    const courseCost = packsNeeded * price;
    const leftoverUnits = packsNeeded * units - totalUnitsNeeded;
    return { perUnit, perStrip, perDay, perMonth, perQuarter, packDays, totalUnitsNeeded, packsNeeded, courseCost, leftoverUnits };
  }

  const SALT_WORDS = new Set([
    'sodium', 'potassium', 'calcium', 'magnesium', 'zinc', 'hydrochloride', 'hcl',
    'trihydrate', 'monohydrate', 'dihydrate', 'hemihydrate', 'hexahydrate', 'anhydrous',
    'maleate', 'fumarate', 'succinate', 'besylate', 'besilate', 'tartrate', 'phosphate',
    'acetate', 'citrate', 'sulfate', 'sulphate', 'disodium', 'dipotassium', 'base',
    'acid', 'clavulanate', 'axetil', 'proxetil', 'pivoxil', 'estolate',
    'ethylsuccinate', 'stearate', 'lactobionate', 'gluconate', 'nitrate', 'chloride',
    'bromide', 'mesylate', 'valerate', 'propionate', 'dipropionate', 'palmitate',
    'hemitartrate', 'bitartrate', 'tosylate', 'hydrosulfide',
  ]);

  function normalizeIngredientToken(raw) {
    let s = String(raw || '').toLowerCase();
    // Map common synonyms before stripping salts
    s = s.replace(/\(.*?\)/g, ' '); // e.g. PARACETAMOL(ACETAMINOPHEN) -> paracetamol
    s = s.replace(/[^a-z0-9\s-]/g, ' ').replace(/-/g, ' ').trim();
    const parts = s.split(/\s+/).filter((w) => w && !SALT_WORDS.has(w));
    if (!parts.length) return '';
    const joined = parts.join(' ');
    if (joined === 'acetaminophen' || joined === 'paracetamol') return 'paracetamol';
    if (joined === 'amoxycillin' || joined === 'amoxicillin') return 'amoxicillin';
    if (joined === 'clavulanic' || joined === 'clavulanate') return 'clavulanic';
    if (joined === 'sulphamethoxazole' || joined === 'sulfamethoxazole') return 'sulfamethoxazole';
    if (joined === 'co trimoxazole' || joined === 'cotrimoxazole') return 'cotrimoxazole';
    if (joined === 'salbutamol' || joined === 'albuterol') return 'salbutamol';
    if (joined === 'cefalexin' || joined === 'cephalexin') return 'cephalexin';
    if (joined === 'aciclovir' || joined === 'acyclovir') return 'acyclovir';
    return joined;
  }

  function extractIngredientKey(detailOrSummary) {
    const it = detailOrSummary?.drug ? detailOrSummary.drug : (detailOrSummary || {});
    const rawList = Array.isArray(detailOrSummary?.ingredients) && detailOrSummary.ingredients.length
      ? detailOrSummary.ingredients
      : String(it.active_ingredient || '').split(/[+,/;]|\band\b/i);
    const out = [];
    for (const part of rawList) {
      const k = normalizeIngredientToken(part);
      if (k && !out.includes(k)) out.push(k);
    }
    // Special case: "CLAVULANIC ACID" stripped "acid" leaving "clavulanic"
    if (out.includes('clavulanic') && out.includes('amoxicillin')) {
      return 'amoxicillin+clavulanic';
    }
    if (out.length === 1 && out[0] === 'cotrimoxazole') {
      return 'sulfamethoxazole+trimethoprim';
    }
    out.sort();
    return out.join('+');
  }

  // Standard textbook pediatric/general reference regimens (WHO / BNFc / Harriet Lane).
  // Strictly keyed on exact normalized ingredient composition so multi-ingredient combos
  // never inherit a single-ingredient mg/kg dose.
  const CLINICAL_DOSE_RULES = [
    {
      key: 'amoxicillin+clavulanic',
      labelEn: 'Amoxicillin / Clavulanic Acid (amox. component)',
      labelAr: 'أموكسيسيلين / كلافولانيك (مكوّن الأموكسيسيلين)',
      doseValue: 45, perDay: true, freq: 2, maxSingleMg: 875, maxDailyMg: 1750, courseDays: 7,
      componentMode: 'amox_clav',
      noteEn: 'Standard mild–moderate infection (amoxicillin component). Severe/otitis: 80–90 mg/kg/day.',
      noteAr: 'جرعة قياسية (تحسب على مكوّن الأموكسيسيلين). الالتهابات الشديدة/الأذن الوسطى: 80–90 مجم/كجم/يوم.',
    },
    {
      key: 'amoxicillin',
      labelEn: 'Amoxicillin',
      labelAr: 'أموكسيسيلين',
      doseValue: 45, perDay: true, freq: 2, maxSingleMg: 500, maxDailyMg: 1500, courseDays: 7,
      noteEn: 'Standard pediatric regimen. Otitis media / CAP: 80–90 mg/kg/day (max 4,000 mg/day).',
      noteAr: 'الجرعة القياسية للأطفال. التهاب الأذن الوسطى/الرئة: 80–90 مجم/كجم/يوم (حد أقصى 4,000 مجم/يوم).',
    },
    {
      key: 'paracetamol',
      labelEn: 'Paracetamol (Acetaminophen)',
      labelAr: 'باراسيتامول',
      doseValue: 15, perDay: false, freq: 4, maxSingleMg: 1000, maxDailyMg: 4000, courseDays: 3,
      noteEn: 'Antipyretic/analgesic q4–6h PRN. Pediatric ceiling: ≤75 mg/kg/day (adult max 4,000 mg/day).',
      noteAr: 'خافض حرارة/مسكن كل 4–6 ساعات عند اللزوم. الحد الأقصى للأطفال ≤75 مجم/كجم/يوم (البالغين 4,000 مجم/يوم).',
    },
    {
      key: 'ibuprofen',
      labelEn: 'Ibuprofen',
      labelAr: 'إيبوبروفين',
      doseValue: 10, perDay: false, freq: 3, maxSingleMg: 400, maxDailyMg: 1200, courseDays: 3,
      noteEn: 'Age ≥6 months, q6–8h PRN with food. Avoid in dehydration/CKD; max 30–40 mg/kg/day.',
      noteAr: 'للأعمار ≥6 أشهر، كل 6–8 ساعات مع الطعام. يُتجنب مع الجفاف/قصور الكلى؛ الأقصى 30–40 مجم/كجم/يوم.',
    },
    {
      key: 'azithromycin',
      labelEn: 'Azithromycin',
      labelAr: 'أزيثروميسين',
      doseValue: 10, perDay: true, freq: 1, maxSingleMg: 500, maxDailyMg: 500, courseDays: 3,
      noteEn: '3-day regimen: 10 mg/kg once daily (or 10 mg/kg day 1, then 5 mg/kg days 2–5).',
      noteAr: 'كورس 3 أيام: 10 مجم/كجم مرة يومياً (أو 10 مجم/كجم اليوم 1 ثم 5 مجم/كجم أيام 2–5).',
    },
    {
      key: 'cefotaxime',
      labelEn: 'Cefotaxime (IV/IM)',
      labelAr: 'سيفوتاكسيم (وريد/عضل)',
      doseValue: 100, perDay: true, freq: 2, maxSingleMg: 2000, maxDailyMg: 6000, courseDays: 5,
      noteEn: 'Typical 50–150 mg/kg/day divided q8–12h (higher doses for meningitis/severe sepsis).',
      noteAr: 'عادةً 50–150 مجم/كجم/يوم مقسمة كل 8–12 ساعة (ترتفع في التهاب السحايا والعدوى الشديدة).',
    },
    {
      key: 'ceftriaxone',
      labelEn: 'Ceftriaxone (IV/IM)',
      labelAr: 'سيفترياكسون (وريد/عضل)',
      doseValue: 50, perDay: true, freq: 1, maxSingleMg: 2000, maxDailyMg: 2000, courseDays: 5,
      noteEn: 'Typical 50–75 mg/kg/day OD (meningitis: 100 mg/kg/day, max 4 g/day). Avoid w/ IV Ca²⁺ in neonates.',
      noteAr: 'عادةً 50–75 مجم/كجم/يوم (السحايا: 100 مجم/كجم/يوم، حد أقصى 4 جم). يُمنع مع الكالسيوم الوريدي لحديثي الولادة.',
    },
    {
      key: 'cefixime',
      labelEn: 'Cefixime',
      labelAr: 'سيفيكسيم',
      doseValue: 8, perDay: true, freq: 1, maxSingleMg: 400, maxDailyMg: 400, courseDays: 7,
      noteEn: 'Standard 8 mg/kg/day OD (or divided q12h). Max 400 mg/day.',
      noteAr: 'الجرعة القياسية 8 مجم/كجم/يوم مرة واحدة (أو مقسمة مرتين). الحد الأقصى 400 مجم/يوم.',
    },
    {
      key: 'cefpodoxime',
      labelEn: 'Cefpodoxime',
      labelAr: 'سيفبودوكسيم',
      doseValue: 10, perDay: true, freq: 2, maxSingleMg: 200, maxDailyMg: 400, courseDays: 7,
      noteEn: 'Standard 10 mg/kg/day divided q12h. Max 200 mg/dose (400 mg/day).',
      noteAr: 'الجرعة القياسية 10 مجم/كجم/يوم مقسمة كل 12 ساعة. الحد الأقصى 200 مجم للجرعة.',
    },
    {
      key: 'cefuroxime',
      labelEn: 'Cefuroxime (Oral)',
      labelAr: 'سيفوروكسيم (فموي)',
      doseValue: 20, perDay: true, freq: 2, maxSingleMg: 250, maxDailyMg: 500, courseDays: 7,
      noteEn: 'Pharyngitis/UTI: 20 mg/kg/day BID. Otitis/severe oral: 30 mg/kg/day (max 500 mg BID).',
      noteAr: 'البلعوم/المسالك: 20 مجم/كجم/يوم مرتين. الأذن الوسطى: 30 مجم/كجم/يوم (حد أقصى 500 مجم مرتين).',
    },
    {
      key: 'cephalexin',
      labelEn: 'Cephalexin',
      labelAr: 'سيفاليكسين',
      doseValue: 40, perDay: true, freq: 3, maxSingleMg: 500, maxDailyMg: 2000, courseDays: 7,
      noteEn: 'Typical 25–50 mg/kg/day divided q6–12h (max 500 mg/dose; up to 4 g/day severe).',
      noteAr: 'عادةً 25–50 مجم/كجم/يوم مقسمة كل 6–12 ساعة (الحد الأقصى 500 مجم للجرعة).',
    },
    {
      key: 'cefadroxil',
      labelEn: 'Cefadroxil',
      labelAr: 'سيفادروكسيل',
      doseValue: 30, perDay: true, freq: 2, maxSingleMg: 1000, maxDailyMg: 2000, courseDays: 7,
      noteEn: 'Standard 30 mg/kg/day OD or divided q12h (max 2,000 mg/day).',
      noteAr: 'الجرعة القياسية 30 مجم/كجم/يوم مرة أو مرتين (الحد الأقصى 2,000 مجم/يوم).',
    },
    {
      key: 'cefdinir',
      labelEn: 'Cefdinir',
      labelAr: 'سيفدينير',
      doseValue: 14, perDay: true, freq: 2, maxSingleMg: 300, maxDailyMg: 600, courseDays: 7,
      noteEn: 'Standard 14 mg/kg/day OD or divided q12h (max 600 mg/day).',
      noteAr: 'الجرعة القياسية 14 مجم/كجم/يوم مرة أو مرتين (الحد الأقصى 600 مجم/يوم).',
    },
    {
      key: 'ampicillin',
      labelEn: 'Ampicillin',
      labelAr: 'أمبيسيلين',
      doseValue: 50, perDay: true, freq: 4, maxSingleMg: 500, maxDailyMg: 2000, courseDays: 7,
      noteEn: 'Mild–moderate 50 mg/kg/day q6h. Severe IV: 100–200 mg/kg/day (adjust for neonates/renal).',
      noteAr: 'خفيف–متوسط 50 مجم/كجم/يوم كل 6 ساعات. وريدي شديد: 100–200 مجم/كجم/يوم.',
    },
    {
      key: 'flucloxacillin',
      labelEn: 'Flucloxacillin',
      labelAr: 'فلوكلوكساسيلين',
      doseValue: 50, perDay: true, freq: 4, maxSingleMg: 500, maxDailyMg: 2000, courseDays: 7,
      noteEn: 'Typical 50 mg/kg/day divided q6h on an empty stomach (severe IV up to 100–200 mg/kg/day).',
      noteAr: 'عادةً 50 مجم/كجم/يوم مقسمة كل 6 ساعات على معدة فارغة.',
    },
    {
      key: 'clarithromycin',
      labelEn: 'Clarithromycin',
      labelAr: 'كلاريثروميسين',
      doseValue: 15, perDay: true, freq: 2, maxSingleMg: 500, maxDailyMg: 1000, courseDays: 7,
      noteEn: 'Standard 15 mg/kg/day divided q12h (max 500 mg/dose, 1,000 mg/day).',
      noteAr: 'الجرعة القياسية 15 مجم/كجم/يوم مقسمة كل 12 ساعة (الحد الأقصى 500 مجم للجرعة).',
    },
    {
      key: 'erythromycin',
      labelEn: 'Erythromycin',
      labelAr: 'إريثروميسين',
      doseValue: 40, perDay: true, freq: 4, maxSingleMg: 500, maxDailyMg: 2000, courseDays: 7,
      noteEn: 'Typical 30–50 mg/kg/day divided q6–8h (max 2,000 mg/day; GI upset common).',
      noteAr: 'عادةً 30–50 مجم/كجم/يوم مقسمة كل 6–8 ساعات (الحد الأقصى 2,000 مجم/يوم).',
    },
    {
      key: 'clindamycin',
      labelEn: 'Clindamycin',
      labelAr: 'كلينداميسين',
      doseValue: 20, perDay: true, freq: 3, maxSingleMg: 450, maxDailyMg: 1800, courseDays: 7,
      noteEn: 'Typical oral 10–30 mg/kg/day divided q6–8h (max 450 mg/dose oral; IV higher).',
      noteAr: 'عادةً 10–30 مجم/كجم/يوم مقسمة كل 6–8 ساعات (الأقصى 450 مجم للجرعة الفموية).',
    },
    {
      key: 'metronidazole',
      labelEn: 'Metronidazole',
      labelAr: 'ميترونيدازول',
      doseValue: 30, perDay: true, freq: 3, maxSingleMg: 500, maxDailyMg: 2000, courseDays: 7,
      noteEn: 'Typical 15–30 mg/kg/day divided q8h (amebiasis 35–50 mg/kg/day; giardiasis 15 mg/kg/day).',
      noteAr: 'عادةً 15–30 مجم/كجم/يوم كل 8 ساعات (الأميبا 35–50 مجم/كجم/يوم؛ الجيارديا 15 مجم/كجم/يوم).',
    },
    {
      key: 'sulfamethoxazole+trimethoprim',
      labelEn: 'Co-trimoxazole (TMP component)',
      labelAr: 'كوتريموكسازول (مكوّن التريميثوبريم)',
      doseValue: 8, perDay: true, freq: 2, maxSingleMg: 160, maxDailyMg: 320, courseDays: 7,
      componentMode: 'tmp',
      noteEn: 'UTI/general: 8 mg TMP/kg/day divided q12h (max 160 mg TMP/dose). Avoid <2 months.',
      noteAr: 'العدوى العامة/المسالك: 8 مجم تريميثوبريم/كجم/يوم كل 12 ساعة. يُتجنب أقل من شهرين.',
    },
    {
      key: 'prednisolone',
      labelEn: 'Prednisolone',
      labelAr: 'بريدنيزولون',
      doseValue: 1, perDay: true, freq: 1, maxSingleMg: 60, maxDailyMg: 60, courseDays: 5,
      noteEn: 'Typical acute asthma/anti-inflammatory: 1–2 mg/kg/day (max 40–60 mg/day).',
      noteAr: 'الربو الحاد/مضاد التهاب: 1–2 مجم/كجم/يوم (الحد الأقصى 40–60 مجم/يوم).',
    },
    {
      key: 'dexamethasone',
      labelEn: 'Dexamethasone',
      labelAr: 'ديكساميثازون',
      doseValue: 0.15, perDay: false, freq: 1, maxSingleMg: 10, maxDailyMg: 10, courseDays: 1,
      noteEn: 'Croup: 0.15–0.6 mg/kg single dose (max 10–16 mg). Adjust for other indications.',
      noteAr: 'الخُناق (Croup): 0.15–0.6 مجم/كجم جرعة واحدة (الحد الأقصى 10–16 مجم).',
    },
    {
      key: 'ondansetron',
      labelEn: 'Ondansetron',
      labelAr: 'أوندانسيترون',
      doseValue: 0.15, perDay: false, freq: 3, maxSingleMg: 8, maxDailyMg: 24, courseDays: 1,
      noteEn: '0.15 mg/kg/dose q8h PRN (max 8 mg/dose; oral GE often 2/4/8 mg by weight band).',
      noteAr: '0.15 مجم/كجم/جرعة كل 8 ساعات عند اللزوم (الحد الأقصى 8 مجم/جرعة).',
    },
    {
      key: 'fluconazole',
      labelEn: 'Fluconazole',
      labelAr: 'فلوكونازول',
      doseValue: 6, perDay: true, freq: 1, maxSingleMg: 400, maxDailyMg: 400, courseDays: 7,
      noteEn: 'Oral candidiasis: 3–6 mg/kg/day OD (invasive: 6–12 mg/kg/day). Adjust in renal impairment.',
      noteAr: 'فطريات الفم: 3–6 مجم/كجم/يوم مرة واحدة (العميقة: 6–12). تُعدّل مع قصور الكلى.',
    },
    {
      key: 'acyclovir',
      labelEn: 'Acyclovir (Oral)',
      labelAr: 'أسيكلوفير (فموي)',
      doseValue: 20, perDay: false, freq: 4, maxSingleMg: 800, maxDailyMg: 3200, courseDays: 5,
      noteEn: 'Varicella oral regimen: 20 mg/kg/dose QID (max 800 mg/dose). Adjust in renal impairment.',
      noteAr: 'الجديري المائي (فموي): 20 مجم/كجم/جرعة 4 مرات يومياً (الحد الأقصى 800 مجم/جرعة).',
    },
  ];

  const RULE_BY_KEY = Object.fromEntries(CLINICAL_DOSE_RULES.map((r) => [r.key, r]));

  function isNonSystemicForm(detailOrSummary) {
    const it = detailOrSummary?.drug ? detailOrSummary.drug : (detailOrSummary || {});
    const formLower = `${it.dosage_form || ''} ${it.form_category || ''}`.toLowerCase();
    const isSolid = /tablet|tab\b|tabs\b|caplet|cap\b|caps\b|capsule|sachet|lozenge|gum|patch/.test(formLower)
      && !/powder for oral susp|oral susp/.test(formLower);
    if (isSolid) return false;
    return /\b(topical|top\.?|cream|gel|emulgel|oint|ointment|lotion|shampoo|soap|wash|eye|ophth|ophthalmic|ear|otic|nasal|mouthwash|gargle|serum|mask|spray|inhal|inhalation|vaginal|vag\.?)\b/.test(formLower);
  }

  function matchDoseRule(detailOrSummary) {
    if (isNonSystemicForm(detailOrSummary)) return null;
    const key = extractIngredientKey(detailOrSummary);
    if (!key) return null;
    return RULE_BY_KEY[key] || null;
  }

  function extractDosageExcerpt(description) {
    const raw = String(description || '').trim();
    if (!raw) return '';
    const lines = raw.replace(/\^\^/g, '\n\n').replace(/\^/g, '\n').replace(/\r\n?/g, '\n').split('\n').map((s) => s.trim()).filter(Boolean);
    const doseHeadRe = /^(dosage|dose|dosage\s*(and|&)\s*administration|administration|instructions?\s+for\s+use|how\s+to\s+use|recommended\s+dosage|posology|method of administration|usual\s+dose)\b/i;
    const stopHeadRe = /^(side[\s-]*effects?|adverse[\s-]*effects?|adverse[\s-]*reactions?|undesirable[\s-]*effects?|warnings?|precautions?|special precautions?|contra[\s-]*indications?|drug[\s-]*interactions?|interactions?|pregnancy|lactation|overdosage|overdose|storage|stability|presentation|packaging|how supplied|mechanism of action|pharmacokinetics|pharmacodynamics|composition|ingredients?)\b/i;
    const collected = [];
    let inDose = false;
    for (const ln of lines) {
      const clean = ln.replace(/:$/, '').trim();
      if (doseHeadRe.test(clean) && clean.length <= 60) {
        inDose = true;
        if (ln.includes(':') && ln.split(':').slice(1).join(':').trim()) {
          collected.push(ln.split(':').slice(1).join(':').trim());
        }
        continue;
      }
      if (inDose) {
        if (stopHeadRe.test(clean) && clean.length <= 60) break;
        collected.push(ln);
        if (collected.join('\n').length >= 900) break;
      }
    }
    if (!collected.length) {
      const hitRe = /\b(mg\/kg|adult\s*:|child(?:ren)?\s*:|pediatric\s*:|usual\s+dose|recommended\s+dose|dosage\s*:|dose\s*:|times\s*\/\s*day|once\s+daily|twice\s+daily)\b/i;
      for (const ln of lines) {
        if (hitRe.test(ln)) collected.push(ln);
        if (collected.length >= 4) break;
      }
    }
    const out = collected.join('\n').trim();
    return out.length > 900 ? `${out.slice(0, 897).trimEnd()}…` : out;
  }

  function convertMassUnit(val, unit) {
    const u = String(unit || '').toLowerCase().replace(/\./g, '').trim();
    if (u === 'g' || u === 'gm' || u === 'gram' || u === 'grams') return val * 1000;
    if (u === 'mcg' || u === 'ug') return val / 1000;
    return val;
  }

  function parseStrengthUnitRatio(sv, suRaw) {
    if (!(sv > 0) || !suRaw) return null;
    const su = String(suRaw).toUpperCase().replace(/\s+/g, '').replace(/\.$/, '');
    if (su === '%' || su === 'GM/100ML' || su === 'G/100ML') {
      return { strengthMg: roundTo(sv * 10, 3), strengthMl: 1 };
    }
    if (su === 'MG/100ML') {
      return { strengthMg: roundTo(sv, 3), strengthMl: 100 };
    }
    if (su === 'G/L' || su === 'GM/L') {
      return { strengthMg: roundTo(sv, 3), strengthMl: 1 };
    }
    const m = /^(G|GM|GRAM|MG|MCG|UG)\/(\d+(?:\.\d+)?)?ML$/i.exec(su);
    if (m) {
      const mg = convertMassUnit(sv, m[1]);
      const ml = m[2] ? parseFloat(m[2]) : 1;
      if (ml > 0) return { strengthMg: roundTo(mg, 3), strengthMl: ml };
    }
    return null;
  }

  function parseDrugStrength(detailOrSummary) {
    const it = detailOrSummary?.drug ? detailOrSummary.drug : (detailOrSummary || {});
    const tradeName = String(it.trade_name || '');
    const formRaw = `${it.dosage_form || ''} ${it.form_category || ''}`;
    const formLower = formRaw.toLowerCase();
    const packUnitLower = String(it.pack_unit || '').toLowerCase();

    const isSolid = /tablet|tab\b|tabs\b|caplet|cap\b|caps\b|capsule|sachet|supp|lozenge|gum|patch/.test(formLower)
      && !/powder for oral susp|oral susp/.test(formLower);
    let formSubtype = 'unit';
    if (!isSolid) {
      if (/\b(amp|ampoule|vial|inj|injection|infus|infusion)\b|pref\.?\s*syringe/.test(formLower)) formSubtype = 'injection';
      else if (/oral\s*drops?|\bdrops?\b/.test(formLower) && !/eye|ophth|ear|otic|nasal/.test(formLower)) formSubtype = 'drops';
      else if (/topical|cream|gel|emulgel|oint|lotion|shampoo|soap|wash|eye|ophth|ear|otic|nasal|mouthwash|gargle|serum|mask|spray|inhal/.test(formLower)) formSubtype = 'topical';
      else if (/syrup|susp|oral\s*sol|elixir|liquid|solution/.test(formLower)) formSubtype = 'oral_liquid';
    }
    const isLiquid = formSubtype === 'oral_liquid' || formSubtype === 'injection' || formSubtype === 'drops';
    const isOralBottle = formSubtype === 'oral_liquid' || formSubtype === 'drops';
    const pq = num(it.pack_qty, 0);
    const bottleMl = isOralBottle && (/\bml\b/.test(packUnitLower) || pq > 5) ? pq : 0;

    const sv = num(detailOrSummary?.strength_value ?? it.strength_value, 0);
    const su = String(detailOrSummary?.strength_unit ?? it.strength_unit ?? '').trim();
    const suUpper = su.toUpperCase();
    const isComboUnit = suUpper === 'COMB' || suUpper === 'COMP';
    const rule = matchDoseRule(detailOrSummary);

    let result = null;

    // 1. Prefer explicit backend concentration ratio (e.g. MG/5ML, MG/ML, MG/2ML, %, GM/100ML)
    const ratio = parseStrengthUnitRatio(sv, su);
    if (ratio && isLiquid) {
      result = { formType: 'liquid', formSubtype, strengthMg: ratio.strengthMg, strengthMl: ratio.strengthMl, bottleMl, strengthDetected: true, isCombination: false };
    }

    // 2. Explicit concentration in trade_name (prefer parenthesized e.g. "(200MG/5ML)" over total bottle "600MG/15ML")
    if (!result) {
      const parenMatch = /\(\s*(\d+(?:\.\d+)?)\s*(g|gm|mg|mcg)\s*\/\s*(\d+(?:\.\d+)?)?\s*ml\s*\)/i.exec(tradeName);
      const liqMatch = parenMatch || /(\d+(?:\.\d+)?)\s*(g|gm|mg|mcg)\s*\/\s*(\d+(?:\.\d+)?)?\s*ml\b/i.exec(`${tradeName} ${it.dosage_form || ''}`);
      if (liqMatch) {
        const val = convertMassUnit(parseFloat(liqMatch[1]), liqMatch[2]);
        const vol = liqMatch[3] ? parseFloat(liqMatch[3]) : 1;
        result = { formType: 'liquid', formSubtype: formSubtype === 'unit' ? 'oral_liquid' : formSubtype, strengthMg: roundTo(val, 3), strengthMl: vol, bottleMl: bottleMl || (formSubtype !== 'injection' && pq > 5 ? pq : 0), strengthDetected: true, isCombination: false };
      }
    }

    // 3. Backend standalone mass strength (MG, GM, GRAM, MCG) — skip topical tubes (e.g. 10 GM cream weight)
    if (!result && formSubtype !== 'topical' && sv > 0 && /^(g|gm|gram|grams|mg|mcg|ug)$/i.test(su)) {
      const val = convertMassUnit(sv, su);
      result = {
        formType: isLiquid ? 'liquid' : 'unit',
        formSubtype,
        strengthMg: roundTo(val, 3),
        strengthMl: isLiquid ? (formSubtype === 'injection' ? 0 : 5) : 1,
        bottleMl,
        strengthDetected: true,
        isCombination: false,
      };
    }

    // 4. Avoid blindly grabbing one half of a combo slash strength (e.g. "5/12.5MG") unless known rule handles it
    const hasSlashPair = /\b\d+(?:\.\d+)?\s*\/\s*\d+(?:\.\d+)?\s*(g|gm|mg|mcg)\b/i.test(tradeName);
    const allowKnownCombo = Boolean(rule?.componentMode);
    if (!result && formSubtype !== 'topical' && ((!isComboUnit && !hasSlashPair) || (allowKnownCombo && !hasSlashPair))) {
      const unitMatch = /\b(\d+(?:\.\d+)?)\s*(g|gm|gram|mg|mcg)\b/i.exec(`${tradeName} ${it.dosage_form || ''}`);
      if (unitMatch) {
        const val = convertMassUnit(parseFloat(unitMatch[1]), unitMatch[2]);
        result = {
          formType: isLiquid ? 'liquid' : 'unit',
          formSubtype,
          strengthMg: roundTo(val, 3),
          strengthMl: isLiquid ? (formSubtype === 'injection' ? 0 : 5) : 1,
          bottleMl,
          strengthDetected: true,
          isCombination: false,
        };
      }
    }
    if (!result && allowKnownCombo) {
      const suspNoUnit = /\b(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)\s*ml\b/i.exec(tradeName);
      if (suspNoUnit && isLiquid) {
        result = {
          formType: 'liquid',
          formSubtype,
          strengthMg: roundTo(parseFloat(suspNoUnit[1]), 3),
          strengthMl: parseFloat(suspNoUnit[2]) || 5,
          bottleMl,
          strengthDetected: true,
          isCombination: false,
        };
      }
    }

    if (!result) {
      return {
        formType: isLiquid ? 'liquid' : 'unit',
        formSubtype,
        strengthMg: 0,
        strengthMl: isLiquid ? (formSubtype === 'injection' ? 0 : 5) : 1,
        bottleMl,
        strengthDetected: false,
        isCombination: isComboUnit || hasSlashPair,
        componentNoteEn: '',
        componentNoteAr: '',
      };
    }

    // 5. Convert known combination total strengths into the dosed active component
    let componentNoteEn = '';
    let componentNoteAr = '';
    if (rule?.componentMode === 'amox_clav') {
      const m = Math.round(result.strengthMg);
      const map = result.formType === 'liquid' && result.formSubtype !== 'injection'
        ? { 156: 125, 157: 125, 228: 200, 229: 200, 230: 200, 312: 250, 313: 250, 457: 400, 460: 400, 642: 600, 643: 600 }
        : (result.formSubtype === 'injection'
          ? { 600: 500, 1200: 1000 }
          : { 375: 250, 625: 500, 1000: 875 });
      if (map[m]) {
        const orig = result.strengthMg;
        result.strengthMg = map[m];
        componentNoteEn = `Adjusted ${orig} mg total to ${map[m]} mg amoxicillin component.`;
        componentNoteAr = `تم تعديل ${orig} مجم إجمالي إلى ${map[m]} مجم من مكوّن الأموكسيسيلين.`;
      }
    } else if (rule?.componentMode === 'tmp') {
      const m = Math.round(result.strengthMg);
      const map = { 240: 40, 480: 80, 960: 160 };
      if (map[m]) {
        const orig = result.strengthMg;
        result.strengthMg = map[m];
        componentNoteEn = `Adjusted ${orig} mg total to ${map[m]} mg trimethoprim (TMP) component.`;
        componentNoteAr = `تم تعديل ${orig} مجم إجمالي إلى ${map[m]} مجم من مكوّن التريميثوبريم (TMP).`;
      }
    }

    return { ...result, componentNoteEn, componentNoteAr };
  }

  // ==========================================================================
  // UI State, Persistence & Bilingual Labels
  // ==========================================================================

  const todayIso = () => {
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  };

  function defaultState() {
    return {
      tab: 'dose',
      patient: {
        age: 35,
        sex: 'male',
        weightKg: 70,
        heightCm: 170,
        scr: 1.0,
        scrUnit: 'mgdl',
        bili: 1.0,
        biliUnit: 'mgdl',
        alb: 4.0,
        albUnit: 'gdl',
        inr: 1.0,
        sodium: 138,
      },
      dose: {
        mode: 'weight', // weight | bsa
        weightKg: 18,
        usePatientWt: false,
        bsaOverride: 0,
        doseValue: 45,
        perDay: true,
        freq: 2,
        maxSingleMg: 500,
        maxDailyMg: 1500,
        formType: 'liquid',
        strengthMg: 250,
        strengthMl: 5,
        bottleMl: 60,
        courseDays: 7,
        packPrice: 0,
        packQty: 0,
      },
      renal: {
        subMode: 'auto', // auto | adult | ped
        wtBasis: 'auto', // auto | abw | ibw | adj
      },
      child: { ascites: 1, enceph: 1 },
      meld: { dialysis: false },
      infusion: {
        mode: 'drop', // drop | drip
        volumeMl: 500,
        hours: 4,
        minutes: 0,
        dropFactor: 20,
        drugAmount: 200,
        drugUnit: 'mg',
        bagMl: 250,
        targetRate: 5,
        rateUnit: 'mcg_kg_min',
      },
      ageCalc: {
        dob: '2018-06-15',
        ref: todayIso(),
        preterm: false,
        gaWeeks: 34,
      },
      conv: {
        category: 'weight',
        value: 70,
        fromUnit: 'kg',
      },
      cost: {
        packPrice: 87,
        unitsInPack: 30,
        stripsInPack: 3,
        unitsPerDay: 2,
        courseDays: 30,
      },
      linkedDrug: null, // normalized summary + detail specs
    };
  }

  function loadState() {
    const def = defaultState();
    try {
      const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
      if (!raw) return def;
      const saved = JSON.parse(raw);
      return {
        ...def,
        ...saved,
        patient: { ...def.patient, ...(saved.patient || {}) },
        dose: { ...def.dose, ...(saved.dose || {}) },
        renal: { ...def.renal, ...(saved.renal || {}) },
        child: { ...def.child, ...(saved.child || {}) },
        meld: { ...def.meld, ...(saved.meld || {}) },
        infusion: { ...def.infusion, ...(saved.infusion || {}) },
        ageCalc: { ...def.ageCalc, ...(saved.ageCalc || {}), ref: saved.ageCalc?.ref || todayIso() },
        conv: { ...def.conv, ...(saved.conv || {}) },
        cost: { ...def.cost, ...(saved.cost || {}) },
      };
    } catch (_) {
      return def;
    }
  }

  let st = loadState();
  let lastCtx = null;
  let acTimer = null;
  let acSeq = 0;
  let acResults = [];
  let linkSeq = 0;
  let showLinkSearch = false;

  function saveState() {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
      }
    } catch (_) { /* ignore quota */ }
  }

  const L = {
    en: {
      title: 'Clinical Dose & Cost Calculators',
      sub: 'Shared patient profile with pediatric/BSA dosing, CrCl & Bedside Schwartz eGFR, BSA, BMI/IBW, Child-Pugh, MELD 3.0, IV drip rate, exact age, unit converter, and EGP pack cost.',
      patientBarTitle: 'Shared Patient Profile',
      patientBarHint: 'Changes sync across renal, BSA, BMI, hepatic & infusion calculators',
      resetBtn: 'Reset',
      ageLbl: 'Age (y)',
      sexLbl: 'Sex',
      male: 'Male',
      female: 'Female',
      wtLbl: 'Weight (kg)',
      htLbl: 'Height (cm)',
      scrLbl: 'SCr',
      pedBadge: 'Pediatric (<18y)',
      adultBadge: 'Adult',
      elderBadge: 'Older Adult (≥65y)',
      linkPh: 'Link an Egyptian drug to auto-fill strength, pack & EGP price…',
      linkedLbl: 'Linked Product',
      useDose: 'Use in Dose',
      useCost: 'Use in Cost',
      openMono: 'Monograph',
      clearDrug: 'Clear',
      copySummary: 'Copy Summary',
      t_dose: 'Drug Dose',
      t_renal: 'Renal CrCl / eGFR',
      t_bsa: 'BSA',
      t_bmi: 'BMI & IBW',
      t_child: 'Child-Pugh',
      t_meld: 'MELD 3.0',
      t_infusion: 'IV Infusion',
      t_age: 'Age / Preterm',
      t_convert: 'Converter',
      t_cost: 'Pack Cost (EGP)',
      disclaimer: 'Clinical reference aid only — always verify maximum adult doses, renal/hepatic adjustments, and local prescribing guidelines.',
      bmiUnder: 'Underweight (<18.5)',
      bmiNormal: 'Normal (18.5–24.9)',
      bmiOver: 'Overweight (25–29.9)',
      bmiObese1: 'Obesity Class I (30–34.9)',
      bmiObese2: 'Obesity Class II (35–39.9)',
      bmiObese3: 'Obesity Class III (≥40)',
      childA: 'Class A — Well-compensated disease',
      childB: 'Class B — Significant functional compromise',
      childC: 'Class C — Decompensated hepatic disease',
      riskLow: 'Low 90-day risk',
      riskMod: 'Moderate 90-day risk',
      riskHigh: 'High 90-day risk',
      riskVeryHigh: 'Very high 90-day risk',
      riskCritical: 'Critical 90-day risk',
    },
    ar: {
      title: 'حاسبات الجرعات والتكلفة الإكلينيكية',
      sub: 'ملف مريض مشترك يربط حاسبات جرعات الأطفال ومساحة السطح، وظائف الكلى (CrCl وBedside Schwartz)، BMI/IBW، Child-Pugh، MELD 3.0، معدل المحاليل، العمر، محول الوحدات، وتكلفة العبوة بالجنيه.',
      patientBarTitle: 'بيانات المريض المشتركة',
      patientBarHint: 'تُزامَن تلقائياً بين حاسبات الكلى ومساحة السطح والكتلة والكبد والمحاليل',
      resetBtn: 'إعادة ضبط',
      ageLbl: 'العمر (سنة)',
      sexLbl: 'النوع',
      male: 'ذكر',
      female: 'أنثى',
      wtLbl: 'الوزن (كجم)',
      htLbl: 'الطول (سم)',
      scrLbl: 'الكرياتينين',
      pedBadge: 'طفل (<18 سنة)',
      adultBadge: 'بالغ',
      elderBadge: 'كبير سن (≥65)',
      linkPh: 'اربط دواء من القاعدة لملء التركيز والعبوة والسعر تلقائياً…',
      linkedLbl: 'الدواء المرتبط',
      useDose: 'استخدم بالجرعة',
      useCost: 'استخدم بالتكلفة',
      openMono: 'النشرة',
      clearDrug: 'إزالة',
      copySummary: 'نسخ الملخص',
      t_dose: 'حساب الجرعة',
      t_renal: 'وظائف الكلى',
      t_bsa: 'مساحة السطح',
      t_bmi: 'الكتلة والوزن المثالي',
      t_child: 'Child-Pugh',
      t_meld: 'MELD 3.0',
      t_infusion: 'المحاليل الوريدية',
      t_age: 'العمر / الخُدّج',
      t_convert: 'محول الوحدات',
      t_cost: 'تكلفة العبوة',
      disclaimer: 'أداة مساعدة مرجعية فقط — تحقق دائماً من الحد الأقصى للجرعة وتعديلات الكلى والكبد والإرشادات العلاجية.',
      bmiUnder: 'نقص وزن (<18.5)',
      bmiNormal: 'وزن طبيعي (18.5–24.9)',
      bmiOver: 'زيادة وزن (25–29.9)',
      bmiObese1: 'سمنة درجة 1 (30–34.9)',
      bmiObese2: 'سمنة درجة 2 (35–39.9)',
      bmiObese3: 'سمنة درجة 3 (≥40)',
      childA: 'الفئة A — وظيفة كبد معوضة جيداً',
      childB: 'الفئة B — قصور كبدي متوسط',
      childC: 'الفئة C — فشل كبدي غير معوض',
      riskLow: 'خطورة منخفضة (90 يوم)',
      riskMod: 'خطورة متوسطة (90 يوم)',
      riskHigh: 'خطورة مرتفعة (90 يوم)',
      riskVeryHigh: 'خطورة مرتفعة جداً (90 يوم)',
      riskCritical: 'خطورة حرجة (90 يوم)',
    },
  };

  const TABS = [
    { id: 'dose', icon: 'i-calc' },
    { id: 'renal', icon: 'pc-urology' },
    { id: 'bsa', icon: 'i-activity' },
    { id: 'bmi', icon: 'i-scale' },
    { id: 'child', icon: 'pc-liver' },
    { id: 'meld', icon: 'i-heart-pulse' },
    { id: 'infusion', icon: 'pc-iv' },
    { id: 'age', icon: 'i-clock' },
    { id: 'convert', icon: 'i-swap' },
    { id: 'cost', icon: 'i-package' },
  ];

  const DOSE_PRESETS = [
    { label: 'Amoxicillin (45 mg/kg/d)', doseValue: 45, perDay: true, freq: 2, formType: 'liquid', strengthMg: 250, strengthMl: 5, bottleMl: 60, maxSingleMg: 500, maxDailyMg: 1500, courseDays: 7 },
    { label: 'Amox-Clav (45 mg/kg/d)', doseValue: 45, perDay: true, freq: 2, formType: 'liquid', strengthMg: 400, strengthMl: 5, bottleMl: 70, maxSingleMg: 875, maxDailyMg: 1750, courseDays: 7 },
    { label: 'Paracetamol (15 mg/kg/dose)', doseValue: 15, perDay: false, freq: 4, formType: 'liquid', strengthMg: 120, strengthMl: 5, bottleMl: 120, maxSingleMg: 1000, maxDailyMg: 4000, courseDays: 3 },
    { label: 'Ibuprofen (10 mg/kg/dose)', doseValue: 10, perDay: false, freq: 3, formType: 'liquid', strengthMg: 100, strengthMl: 5, bottleMl: 120, maxSingleMg: 400, maxDailyMg: 1200, courseDays: 3 },
    { label: 'Azithromycin (10 mg/kg/d)', doseValue: 10, perDay: true, freq: 1, formType: 'liquid', strengthMg: 200, strengthMl: 5, bottleMl: 15, maxSingleMg: 500, maxDailyMg: 500, courseDays: 3 },
    { label: 'Cefotaxime (50 mg/kg/d)', doseValue: 50, perDay: true, freq: 2, formType: 'liquid', strengthMg: 1000, strengthMl: 4, bottleMl: 0, maxSingleMg: 2000, maxDailyMg: 6000, courseDays: 5 },
    { label: 'Metronidazole (30 mg/kg/d)', doseValue: 30, perDay: true, freq: 3, formType: 'liquid', strengthMg: 125, strengthMl: 5, bottleMl: 120, maxSingleMg: 500, maxDailyMg: 2000, courseDays: 7 },
  ];

  function tr(key) {
    const lang = lastCtx ? lastCtx.lang() : 'en';
    return (L[lang] && L[lang][key]) || L.en[key] || key;
  }

  function fmt(v, d = 1) {
    if (!Number.isFinite(v)) return '—';
    return v.toFixed(d);
  }

  // ==========================================================================
  // Drug Linking Helper (called from Inspector / Full Monograph / Inline Search)
  // ==========================================================================

  function normalizeLinkedDrug(detailOrSummary) {
    const it = detailOrSummary?.drug ? detailOrSummary.drug : detailOrSummary;
    if (!it || !it.id) return null;
    const parsed = parseDrugStrength(detailOrSummary);
    const rule = matchDoseRule(detailOrSummary);
    const rawDesc = detailOrSummary?.description ?? it.description ?? '';
    const dosageText = extractDosageExcerpt(rawDesc);
    return {
      id: it.id,
      trade_name: it.trade_name || '',
      arabic_name: it.arabic_name || '',
      active_ingredient: it.active_ingredient || '',
      ingredients: Array.isArray(detailOrSummary?.ingredients) ? detailOrSummary.ingredients : [],
      dosage_form: it.dosage_form || it.form_category || '',
      form_category: it.form_category || '',
      price: num(it.price, 0),
      pack_qty: num(it.pack_qty, 0),
      strips: num(it.strips, 0),
      pack_unit: it.pack_unit || '',
      has_monograph: Boolean(it.has_monograph || rawDesc),
      dosageText,
      matchedRuleKey: rule ? rule.key : null,
      ...parsed,
    };
  }

  function applyDrugToCost(drug) {
    if (!drug) return;
    if (drug.price > 0) st.cost.packPrice = roundTo(drug.price, 2);
    if (drug.pack_qty > 0) st.cost.unitsInPack = drug.pack_qty;
    if (drug.strips > 0) st.cost.stripsInPack = drug.strips;
  }

  function applyDrugToDose(drug) {
    if (!drug) return;
    const rule = (drug.matchedRuleKey && RULE_BY_KEY[drug.matchedRuleKey]) || matchDoseRule(drug);
    st.dose.mode = 'weight';
    st.dose.bsaOverride = 0;
    st.dose.formType = drug.formType || 'unit';
    st.dose.strengthMg = num(drug.strengthMg, 0);
    st.dose.strengthMl = num(drug.strengthMl, drug.formType === 'liquid' ? 0 : 1);
    st.dose.bottleMl = drug.formType === 'liquid' ? num(drug.bottleMl, 0) : 0;
    st.dose.packQty = drug.formType === 'unit' ? num(drug.pack_qty, 0) : 0;
    st.dose.packPrice = num(drug.price, 0) > 0 ? roundTo(num(drug.price, 0), 2) : 0;

    if (rule) {
      st.dose.doseValue = rule.doseValue;
      st.dose.perDay = rule.perDay;
      st.dose.freq = rule.freq;
      st.dose.maxSingleMg = rule.maxSingleMg;
      st.dose.maxDailyMg = rule.maxDailyMg;
      st.dose.courseDays = rule.courseDays;
    } else {
      // Clear previous drug's dosing parameters so an unrelated dose is never stuck
      st.dose.doseValue = 0;
      st.dose.perDay = true;
      st.dose.freq = 1;
      st.dose.maxSingleMg = 0;
      st.dose.maxDailyMg = 0;
      st.dose.courseDays = 1;
    }
  }

  function linkDrug(detailOrSummary, targetTab) {
    const drug = normalizeLinkedDrug(detailOrSummary);
    if (!drug) return;
    st.linkedDrug = drug;
    showLinkSearch = false;
    applyDrugToCost(drug);
    applyDrugToDose(drug);
    if (targetTab) st.tab = targetTab;
    saveState();
  }

  // ==========================================================================
  // Render Patient Pills & Individual Result Panels (No Full DOM Teardown!)
  // ==========================================================================

  function renderPatientPillsHtml() {
    const { esc, lang } = lastCtx;
    const p = st.patient;
    const isAr = lang() === 'ar';
    const bsa = calcBSA(p.weightKg, p.heightCm);
    const bmi = calcBMI(p.weightKg, p.heightCm, p.sex, p.age);
    const isPed = num(p.age, 30) < 18;
    const renalVal = isPed
      ? calcRenalPed({ heightCm: p.heightCm, scr: p.scr, scrUnit: p.scrUnit })
      : calcRenalAdult({ age: p.age, weightKg: p.weightKg, heightCm: p.heightCm, scr: p.scr, scrUnit: p.scrUnit, sex: p.sex, wtBasis: st.renal.wtBasis });
    const cp = calcChildPugh({ bilirubin: p.bili, biliUnit: p.biliUnit, albumin: p.alb, albUnit: p.albUnit, inr: p.inr, ascites: st.child.ascites, enceph: st.child.enceph });
    const meld = calcMeld({ bilirubin: p.bili, biliUnit: p.biliUnit, inr: p.inr, scr: p.scr, scrUnit: p.scrUnit, sodium: p.sodium, albumin: p.alb, albUnit: p.albUnit, sex: p.sex, dialysis: st.meld.dialysis });

    const ageTag = isPed ? tr('pedBadge') : (p.age >= 65 ? tr('elderBadge') : tr('adultBadge'));
    const renalLabel = isPed ? 'eGFR' : 'CrCl';
    const renalNum = isPed ? renalVal.egfr : renalVal.crcl;

    return `
      <span class="calc-age-badge ${isPed ? 'is-ped' : (p.age >= 65 ? 'is-elder' : '')}">${esc(ageTag)}</span>
      <button type="button" class="calc-pill-btn" data-jump-tab="bsa"><span>BSA</span><strong>${bsa.valid ? `${fmt(bsa.mosteller, 2)} m²` : '—'}</strong></button>
      <button type="button" class="calc-pill-btn" data-jump-tab="bmi"><span>BMI</span><strong>${bmi.valid ? fmt(bmi.bmi, 1) : '—'}</strong></button>
      <button type="button" class="calc-pill-btn" data-jump-tab="bmi"><span>IBW</span><strong>${bmi.valid && bmi.ibw > 0 ? `${fmt(bmi.ibw, 1)} kg` : '—'}</strong></button>
      <button type="button" class="calc-pill-btn" data-jump-tab="renal"><span>${renalLabel}</span><strong>${renalVal.valid ? `${fmt(renalNum, 1)}` : '—'}</strong></button>
      <button type="button" class="calc-pill-btn" data-jump-tab="child"><span>Child</span><strong>${cp.cls} (${cp.score})</strong></button>
      <button type="button" class="calc-pill-btn" data-jump-tab="meld"><span>MELD 3.0</span><strong>${meld.meld3}</strong></button>
      ${isAr ? '' : ''}
    `;
  }

  function bmiLabel(key) {
    const map = { underweight: 'bmiUnder', normal: 'bmiNormal', overweight: 'bmiOver', obese1: 'bmiObese1', obese2: 'bmiObese2', obese3: 'bmiObese3' };
    return tr(map[key] || 'bmiNormal');
  }

  function buildResultHtml(tab) {
    const { esc, icon, lang, fmtMoney } = lastCtx;
    const isAr = lang() === 'ar';
    const p = st.patient;

    if (tab === 'dose') {
      const bsaAll = calcBSA(p.weightKg, p.heightCm);
      const effWt = st.dose.usePatientWt ? p.weightKg : st.dose.weightKg;
      const effBsa = st.dose.bsaOverride > 0 ? st.dose.bsaOverride : bsaAll.mosteller;
      const linked = st.linkedDrug;
      const matchedRule = linked?.matchedRuleKey ? RULE_BY_KEY[linked.matchedRuleKey] : (linked ? matchDoseRule(linked) : null);
      const hasTarget = num(st.dose.doseValue, 0) > 0;
      const r = calcDose({ ...st.dose, weightKg: effWt, bsa: effBsa });
      const cappedBadge = hasTarget && (r.cappedSingle || r.cappedDaily)
        ? `<div class="clinical-alert-strip">${icon('i-alert', 'xs')}<span>${isAr ? `تم تحديد الجرعة بالحد الأقصى (${r.cappedDaily ? 'اليومي' : 'للجرعة الواحدة'}) — الحساب الخام قبل السقف: ${fmt(r.rawDailyMg, 0)} مجم/يوم.` : `Capped at configured maximum (${r.cappedDaily ? 'daily' : 'single'} cap) — uncapped total: ${fmt(r.rawDailyMg, 0)} mg/day.`}</span></div>`
        : '';
      const drugContextNotices = [];
      if (linked) {
        if (matchedRule) {
          drugContextNotices.push(`<div class="calc-rule-banner is-matched">${icon('i-check', 'xs')}<span><strong>${esc(isAr ? matchedRule.labelAr : matchedRule.labelEn)}:</strong> ${esc(isAr ? matchedRule.noteAr : matchedRule.noteEn)}</span></div>`);
        } else {
          drugContextNotices.push(`<div class="clinical-alert-strip">${icon('i-info', 'xs')}<span>${isAr ? `لا توجد قاعدة جرعة تلقائية بالوزن لدواء <strong>${esc(linked.trade_name)}</strong>. تم تصفير قيم الدواء السابق لمنع الخطأ — أدخل الجرعة المستهدفة أو راجع النشرة.` : `No built-in weight-based dosing preset for <strong>${esc(linked.trade_name)}</strong>. Previous drug's dose was cleared — enter target ${st.dose.mode === 'bsa' ? 'mg/m²' : 'mg/kg'} below or check the monograph.`}</span></div>`);
        }
        if (linked.componentNoteEn) {
          drugContextNotices.push(`<div class="calc-rule-banner">${icon('i-info', 'xs')}<span>${esc(isAr ? linked.componentNoteAr : linked.componentNoteEn)}</span></div>`);
        }
        if (linked.strengthDetected === false) {
          drugContextNotices.push(`<div class="clinical-alert-strip">${icon('i-alert', 'xs')}<span>${isAr ? (linked.isCombination ? 'منتج مركب متعدد المواد — أدخل التركيز المطلوب يدوياً إن لزم.' : 'تعذر استخراج التركيز تلقائياً — أدخل التركيز بالمجم يدوياً.') : (linked.isCombination ? 'Multi-ingredient combination — enter the specific strength (mg) manually if calculating.' : 'Strength could not be parsed automatically — enter Strength (mg) manually.')}</span></div>`);
        } else if (st.dose.formType === 'liquid' && num(st.dose.strengthMl, 0) <= 0) {
          drugContextNotices.push(`<div class="clinical-alert-strip">${icon('i-info', 'xs')}<span>${isAr ? 'حقن/فيال يحتاج حجم التخفيف (مل) — أدخل "لكل حجم (مل)" بعد الحل لحساب الحجم بالملي.' : 'Injectable vial/ampoule — enter the reconstituted diluent volume in "Per Volume (mL)" to calculate mL per dose.'}</span></div>`);
        }
      }
      const monoDoseCard = linked ? (linked.dosageText
        ? `<div class="calc-mono-dose">
             <div class="calc-mono-dose-head">${icon('i-clipboard', 'xs')}<span>${isAr ? 'الجرعة وطريقة الاستخدام من النشرة' : 'Monograph Dosage & Administration'}</span></div>
             <div class="calc-mono-dose-body" dir="auto">${esc(linked.dosageText)}</div>
           </div>`
        : `<div class="calc-hint-line">${icon('i-file', 'xs')}<span>${isAr ? 'لا يتضمن ملخص قاعدة البيانات لهذا الدواء قسماً مفصلاً للجرعة.' : 'This database record does not include a dosage section in its summary text.'}</span></div>`) : '';

      const isOralLiquid = !linked || linked.formSubtype === 'oral_liquid' || !linked.formSubtype;
      const formMetrics = st.dose.formType === 'liquid'
        ? `<div class="calc-mini-box"><span>${isAr ? 'الجرعة الواحدة (مل)' : 'Volume / Dose'}</span><strong>${hasTarget && r.mgPerMl > 0 ? `${fmt(r.singleDoseMl, 2)} mL` : '—'}</strong></div>
           ${isOralLiquid ? `<div class="calc-mini-box"><span>${isAr ? 'ملاعق صغيرة (5 مل)' : 'Teaspoons (5 mL)'}</span><strong>${hasTarget && r.mgPerMl > 0 ? `${fmt(r.teaspoonsPerDose, 2)} tsp` : '—'}</strong></div>` : `<div class="calc-mini-box"><span>${isAr ? 'التركيز' : 'Concentration'}</span><strong>${r.mgPerMl > 0 ? `${fmt(r.mgPerMl, r.mgPerMl >= 10 ? 1 : 2)} mg/mL` : '—'}</strong></div>`}
           <div class="calc-mini-box"><span>${isAr ? 'إجمالي الكورس (مل)' : `Total (${st.dose.courseDays}d)`}</span><strong>${hasTarget && r.mgPerMl > 0 ? `${fmt(r.totalCourseMl, 1)} mL` : '—'}</strong></div>
           <div class="calc-mini-box"><span>${isAr ? 'عدد الزجاجات' : 'Bottles Needed'}</span><strong>${hasTarget && r.bottlesNeeded ? r.bottlesNeeded : '—'}</strong></div>`
        : `<div class="calc-mini-box"><span>${isAr ? 'وحدة / جرعة' : 'Units / Dose'}</span><strong>${hasTarget && num(st.dose.strengthMg, 0) > 0 ? fmt(r.unitsPerDose, 2) : '—'}</strong></div>
           <div class="calc-mini-box"><span>${isAr ? 'إجمالي الكورس (وحدة)' : `Total Units (${st.dose.courseDays}d)`}</span><strong>${hasTarget && num(st.dose.strengthMg, 0) > 0 ? fmt(r.totalCourseUnits, 1) : '—'}</strong></div>
           <div class="calc-mini-box"><span>${isAr ? 'عدد العبوات' : 'Packs Needed'}</span><strong>${hasTarget && r.packsNeeded ? r.packsNeeded : '—'}</strong></div>
           <div class="calc-mini-box"><span>${isAr ? 'التركيز / وحدة' : 'Unit Strength'}</span><strong>${num(st.dose.strengthMg, 0) > 0 ? `${fmt(st.dose.strengthMg, 0)} mg` : '—'}</strong></div>`;
      const costBox = hasTarget && r.estCourseCost > 0
        ? `<div class="calc-cost-banner"><span>${isAr ? 'التكلفة التقديرية للكورس' : 'Estimated Course Cost'}</span><strong>${fmtMoney(r.estCourseCost)} ${isAr ? 'ج.م' : 'EGP'}</strong></div>`
        : '';
      return `
        <div class="calc-big-metric">
          <span>${linked ? `${esc(linked.trade_name)} · ` : ''}${isAr ? 'الجرعة الواحدة بالمجم' : 'Single Dose'} (${st.dose.mode === 'bsa' ? `${fmt(effBsa, 2)} m²` : `${fmt(effWt, 1)} kg`})</span>
          <strong>${hasTarget ? `${fmt(r.singleDoseMg, r.singleDoseMg >= 100 ? 0 : 1)} mg` : '—'}</strong>
        </div>
        ${drugContextNotices.join('')}
        ${cappedBadge}
        <div class="calc-sub-grid">
          <div class="calc-mini-box"><span>${isAr ? 'الإجمالي اليومي' : 'Total Daily Dose'}</span><strong>${hasTarget ? `${fmt(r.totalDailyMg, r.totalDailyMg >= 100 ? 0 : 1)} mg` : '—'}</strong></div>
          <div class="calc-mini-box"><span>${isAr ? 'إجمالي الكورس (مجم)' : 'Total Course'}</span><strong>${hasTarget ? `${fmt(r.totalCourseMg, 0)} mg` : '—'}</strong></div>
          ${formMetrics}
        </div>
        ${costBox}
        ${monoDoseCard}
        <div class="calc-result-actions">
          <button type="button" class="btn btn-secondary btn-sm" data-copy-calc="dose" ${hasTarget ? '' : 'disabled'}>${icon('i-copy', 'xs')}<span>${esc(tr('copySummary'))}</span></button>
          <button type="button" class="btn btn-secondary btn-sm" data-jump-tab="bsa">${icon('i-activity', 'xs')}<span>${isAr ? 'حساب BSA' : 'Open BSA'}</span></button>
        </div>
        <div class="clinical-disclaimer">${icon('i-info', 'xs')}<span>${esc(tr('disclaimer'))}</span></div>`;
    }

    if (tab === 'renal') {
      const effectiveMode = st.renal.subMode === 'auto' ? (p.age < 18 ? 'ped' : 'adult') : st.renal.subMode;
      if (effectiveMode === 'ped') {
        const rp = calcRenalPed({ heightCm: p.heightCm, scr: p.scr, scrUnit: p.scrUnit });
        return `
          <div class="calc-big-metric">
            <span>${isAr ? 'معدل الترشيح للأطفال (Bedside Schwartz)' : 'Pediatric eGFR (Bedside Schwartz)'}</span>
            <strong>${rp.valid ? `${fmt(rp.egfr, 1)} mL/min/1.73m²` : '—'}</strong>
          </div>
          <div><span class="badge ${rp.stage.cls}">${esc(isAr ? rp.stage.ar : rp.stage.en)} · ${rp.stage.stage}</span></div>
          <div class="calc-sub-grid">
            <div class="calc-mini-box"><span>${isAr ? 'الطول المستخدم' : 'Height'}</span><strong>${fmt(p.heightCm, 1)} cm</strong></div>
            <div class="calc-mini-box"><span>SCr (mg/dL)</span><strong>${fmt(rp.scrMgDl, 2)}</strong></div>
          </div>
          <div class="calc-result-actions">
            <button type="button" class="btn btn-secondary btn-sm" data-copy-calc="renal">${icon('i-copy', 'xs')}<span>${esc(tr('copySummary'))}</span></button>
          </div>
          <div class="clinical-disclaimer">${icon('i-info', 'xs')}<span>${isAr ? 'معادلة Bedside Schwartz (2009): 0.413 × الطول (سم) ÷ SCr (mg/dL). مخصصة للأعمار 1–17 سنة (لا تُطبق على حديثي الولادة الخدج).' : 'Formula: 0.413 × Height (cm) ÷ SCr (mg/dL) using IDMS-traceable SCr. Validated for ages 1–17 years (not preterm neonates).'}</span></div>`;
      }
      const ra = calcRenalAdult({ age: p.age, weightKg: p.weightKg, heightCm: p.heightCm, scr: p.scr, scrUnit: p.scrUnit, sex: p.sex, wtBasis: st.renal.wtBasis });
      const basisNames = { abw: isAr ? 'الوزن الفعلي (ABW)' : 'Actual BW', ibw: isAr ? 'الوزن المثالي (IBW)' : 'Ideal BW', adj: isAr ? 'الوزن المعدل (AdjBW)' : 'Adjusted BW' };
      return `
        <div class="calc-big-metric">
          <span>${isAr ? 'تصفية الكرياتينين (Cockcroft–Gault)' : 'Cockcroft–Gault CrCl'}</span>
          <strong>${ra.valid ? `${fmt(ra.crcl, 1)} mL/min` : '—'}</strong>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <span class="badge ${ra.stage.cls}">${esc(isAr ? ra.stage.ar : ra.stage.en)} · ${ra.stage.stage}</span>
          <span class="badge badge-neutral">${esc(basisNames[ra.wtBasisUsed] || ra.wtBasisUsed)} (${fmt(ra.wtUsed, 1)} kg)</span>
        </div>
        <div class="calc-sub-grid">
          <div class="calc-mini-box"><span>ABW CrCl (${fmt(p.weightKg, 1)} kg)</span><strong>${fmt(ra.crclAbw, 1)} mL/min</strong></div>
          <div class="calc-mini-box"><span>IBW CrCl (${fmt(ra.ibw, 1)} kg)</span><strong>${ra.crclIbw > 0 ? `${fmt(ra.crclIbw, 1)} mL/min` : '—'}</strong></div>
          <div class="calc-mini-box"><span>AdjBW CrCl (${fmt(ra.adjBw, 1)} kg)</span><strong>${ra.crclAdj > 0 ? `${fmt(ra.crclAdj, 1)} mL/min` : '—'}</strong></div>
          <div class="calc-mini-box"><span>SCr (mg/dL)</span><strong>${fmt(ra.scrMgDl, 2)}</strong></div>
        </div>
        <div class="calc-result-actions">
          <button type="button" class="btn btn-secondary btn-sm" data-copy-calc="renal">${icon('i-copy', 'xs')}<span>${esc(tr('copySummary'))}</span></button>
          <button type="button" class="btn btn-secondary btn-sm" data-jump-tab="bmi">${icon('i-scale', 'xs')}<span>${isAr ? 'فحص BMI / IBW' : 'Check BMI / IBW'}</span></button>
        </div>
        <div class="clinical-disclaimer">${icon('i-info', 'xs')}<span>${isAr ? 'يوصى بالوضع التلقائي (ABW للنحافة، IBW للوزن الطبيعي، AdjBW عند زيادة >20% فوق الوزن المثالي).' : 'Auto basis uses ABW if below IBW, IBW when near ideal, and AdjBW (IBW + 0.4×(ABW−IBW)) when ABW > 1.2×IBW.'}</span></div>`;
    }

    if (tab === 'bsa') {
      const b = calcBSA(p.weightKg, p.heightCm);
      return `
        <div class="calc-big-metric">
          <span>Mosteller BSA (${isAr ? 'المعيار الأكثر استخداماً' : 'Standard Clinical'})</span>
          <strong>${b.valid ? `${fmt(b.mosteller, 3)} m²` : '—'}</strong>
        </div>
        <div class="calc-sub-grid">
          <div class="calc-mini-box"><span>DuBois &amp; DuBois</span><strong>${b.valid ? `${fmt(b.dubois, 3)} m²` : '—'}</strong></div>
          <div class="calc-mini-box"><span>Haycock (${isAr ? 'الأطفال' : 'Pediatric'})</span><strong>${b.valid ? `${fmt(b.haycock, 3)} m²` : '—'}</strong></div>
          <div class="calc-mini-box"><span>${isAr ? 'الوزن' : 'Weight'}</span><strong>${fmt(p.weightKg, 1)} kg</strong></div>
          <div class="calc-mini-box"><span>${isAr ? 'الطول' : 'Height'}</span><strong>${fmt(p.heightCm, 1)} cm</strong></div>
        </div>
        <div class="calc-result-actions">
          <button type="button" class="btn btn-primary btn-sm" data-send-bsa="mosteller">${icon('i-calc', 'xs')}<span>${isAr ? 'إرسال Mosteller للجرعة' : 'Use Mosteller in Dose Calc'}</span></button>
          <button type="button" class="btn btn-secondary btn-sm" data-send-bsa="haycock">${isAr ? 'إرسال Haycock' : 'Use Haycock'}</button>
          <button type="button" class="btn btn-secondary btn-sm" data-copy-calc="bsa">${icon('i-copy', 'xs')}<span>${esc(tr('copySummary'))}</span></button>
        </div>
        <div class="clinical-disclaimer">${icon('i-info', 'xs')}<span>Mosteller = √((cm × kg) ÷ 3600). Haycock is widely preferred for infants and young children.</span></div>`;
    }

    if (tab === 'bmi') {
      const b = calcBMI(p.weightKg, p.heightCm, p.sex, p.age);
      const pct = b.valid ? clamp(((b.bmi - 12) / (45 - 12)) * 100, 0, 100) : 0;
      const badgeCls = b.tone === 'success' ? 'badge-success' : (b.tone === 'warning' ? 'badge-warn' : (b.tone === 'danger' ? 'badge-danger' : 'badge-primary'));
      return `
        <div class="calc-big-metric">
          <span>${isAr ? 'مؤشر كتلة الجسم (BMI)' : 'Body Mass Index (BMI)'}</span>
          <strong>${b.valid ? `${fmt(b.bmi, 1)} kg/m²` : '—'}</strong>
        </div>
        <div><span class="badge ${badgeCls}">${esc(b.isPediatric ? (isAr ? 'مرجع البالغين غير مطبق (<20 سنة)' : 'Use CDC/WHO percentiles (<20y)') : bmiLabel(b.bandKey))}</span></div>
        <div class="bmi-scale-wrap">
          <div class="bmi-scale-bar">
            <span class="bs-under"></span><span class="bs-norm"></span><span class="bs-over"></span><span class="bs-obese"></span>
            <i class="bmi-marker" style="inset-inline-start:${pct}%;"></i>
          </div>
          <div class="bmi-scale-ticks">
            <span style="inset-inline-start:0%;">12</span>
            <span style="inset-inline-start:19.7%;transform:translateX(-50%);">18.5</span>
            <span style="inset-inline-start:39.4%;transform:translateX(-50%);">25</span>
            <span style="inset-inline-start:54.5%;transform:translateX(-50%);">30</span>
            <span style="inset-inline-end:0%;">45</span>
          </div>
        </div>
        <div class="calc-sub-grid">
          <div class="calc-mini-box"><span>${isAr ? 'الوزن المثالي (Devine IBW)' : 'Ideal BW (Devine)'}</span><strong>${b.valid ? `${fmt(b.ibw, 1)} kg` : '—'}</strong></div>
          <div class="calc-mini-box"><span>${isAr ? 'الوزن المعدل (AdjBW 0.4)' : 'Adjusted BW (0.4)'}</span><strong>${b.valid ? `${fmt(b.adjBw, 1)} kg` : '—'}</strong></div>
          <div class="calc-mini-box"><span>${isAr ? 'كتلة الجسم النحيلة (LBW)' : 'Lean BW (Janmahasatian)'}</span><strong>${b.valid ? `${fmt(b.lbw, 1)} kg` : '—'}</strong></div>
          <div class="calc-mini-box"><span>${isAr ? 'النطاق الصحي (kg)' : 'Healthy Weight Range'}</span><strong>${b.valid ? `${fmt(b.healthyMin, 1)}–${fmt(b.healthyMax, 1)}` : '—'}</strong></div>
          <div class="calc-mini-box"><span>ABW / IBW</span><strong>${b.abwRatio > 0 ? `${fmt(b.abwRatio, 0)}%` : '—'}</strong></div>
          <div class="calc-mini-box"><span>${isAr ? 'المؤشر الوزني (Ponderal)' : 'Ponderal Index'}</span><strong>${b.valid ? `${fmt(b.ponderal, 1)} kg/m³` : '—'}</strong></div>
        </div>
        ${b.obesityFlag ? `<div class="clinical-alert-strip">${icon('i-alert', 'xs')}<span>${isAr ? 'الوزن الفعلي يتجاوز المثالي بشكل ملحوظ — راجع استخدام AdjBW/IBW لحساب تصفية الكرياتينين والأدوية المحبة للماء.' : 'Actual weight exceeds ideal substantially — consider AdjBW/IBW for CrCl and hydrophilic drugs.'}</span></div>` : ''}
        <div class="calc-result-actions">
          <button type="button" class="btn btn-primary btn-sm" data-use-wt-renal="adj">${icon('pc-urology', 'xs')}<span>${isAr ? 'استخدم AdjBW في CrCl' : 'Use AdjBW in CrCl'}</span></button>
          <button type="button" class="btn btn-secondary btn-sm" data-copy-calc="bmi">${icon('i-copy', 'xs')}<span>${esc(tr('copySummary'))}</span></button>
        </div>`;
    }

    if (tab === 'child') {
      const cp = calcChildPugh({ bilirubin: p.bili, biliUnit: p.biliUnit, albumin: p.alb, albUnit: p.albUnit, inr: p.inr, ascites: st.child.ascites, enceph: st.child.enceph });
      const clsKey = cp.cls === 'A' ? 'childA' : (cp.cls === 'B' ? 'childB' : 'childC');
      const badgeCls = cp.tone === 'success' ? 'badge-success' : (cp.tone === 'warning' ? 'badge-warn' : 'badge-danger');
      return `
        <div class="calc-big-metric">
          <span>${isAr ? 'مقياس Child-Pugh للكبد' : 'Child-Pugh Hepatic Score'}</span>
          <strong>Class ${cp.cls} · ${cp.score} / 15</strong>
        </div>
        <div><span class="badge ${badgeCls}">${esc(tr(clsKey))}</span></div>
        <div class="calc-sub-grid">
          <div class="calc-mini-box"><span>${isAr ? 'البقاء (سنة واحدة)' : '1-Year Survival'}</span><strong>${cp.surv1}</strong></div>
          <div class="calc-mini-box"><span>${isAr ? 'البقاء (سنتان)' : '2-Year Survival'}</span><strong>${cp.surv2}</strong></div>
          <div class="calc-mini-box"><span>${isAr ? 'البيليروبين' : 'Bilirubin pts'}</span><strong>+${cp.pts.bili} (${fmt(cp.biliMg, 1)} mg/dL)</strong></div>
          <div class="calc-mini-box"><span>${isAr ? 'الألبومين / INR' : 'Albumin / INR pts'}</span><strong>+${cp.pts.alb} / +${cp.pts.inr}</strong></div>
        </div>
        <div class="calc-result-actions">
          <button type="button" class="btn btn-secondary btn-sm" data-jump-tab="meld">${icon('i-heart-pulse', 'xs')}<span>${isAr ? 'احسب MELD 3.0' : 'Compare MELD 3.0'}</span></button>
          <button type="button" class="btn btn-secondary btn-sm" data-copy-calc="child">${icon('i-copy', 'xs')}<span>${esc(tr('copySummary'))}</span></button>
        </div>
        <div class="clinical-disclaimer">${icon('i-info', 'xs')}<span>${isAr ? 'Class A: 5–6 | Class B: 7–9 | Class C: 10–15. راجع تعديل جرعات الأدوية التي تستقلب بالكبد في الفئتين B و C.' : 'Class A: 5–6 | Class B: 7–9 | Class C: 10–15. Review hepatic dose reductions or avoidance for Class B/C.'}</span></div>`;
    }

    if (tab === 'meld') {
      const m = calcMeld({ bilirubin: p.bili, biliUnit: p.biliUnit, inr: p.inr, scr: p.scr, scrUnit: p.scrUnit, sodium: p.sodium, albumin: p.alb, albUnit: p.albUnit, sex: p.sex, dialysis: st.meld.dialysis });
      const riskMap = { low: 'riskLow', mod: 'riskMod', high: 'riskHigh', very_high: 'riskVeryHigh', critical: 'riskCritical' };
      const badgeCls = m.tone === 'success' ? 'badge-success' : (m.tone === 'warning' ? 'badge-warn' : (m.tone === 'danger' ? 'badge-danger' : 'badge-primary'));
      return `
        <div class="calc-big-metric">
          <span>MELD 3.0 (OPTN / Kim 2021)</span>
          <strong>${m.meld3} <small style="font-size:15px;color:var(--text-muted);font-weight:500;">/ 40</small></strong>
        </div>
        <div><span class="badge ${badgeCls}">${esc(tr(riskMap[m.riskKey]))} · ${m.mort90}</span></div>
        <div class="calc-sub-grid">
          <div class="calc-mini-box"><span>MELD-Na (2016)</span><strong>${m.meldNa}</strong></div>
          <div class="calc-mini-box"><span>MELD Original</span><strong>${m.meldOrig}</strong></div>
          <div class="calc-mini-box"><span>${isAr ? 'القيم بعد التحديد' : 'Clamped SCr (3.0/Na)'}</span><strong>${fmt(m.cr3, 2)} / ${fmt(m.crNa, 2)}</strong></div>
          <div class="calc-mini-box"><span>Na / Alb</span><strong>${fmt(m.na, 0)} / ${fmt(m.alb, 1)}</strong></div>
        </div>
        <div class="calc-result-actions">
          <button type="button" class="btn btn-secondary btn-sm" data-jump-tab="child">${icon('pc-liver', 'xs')}<span>Child-Pugh</span></button>
          <button type="button" class="btn btn-secondary btn-sm" data-copy-calc="meld">${icon('i-copy', 'xs')}<span>${esc(tr('copySummary'))}</span></button>
        </div>
        <div class="clinical-disclaimer">${icon('i-info', 'xs')}<span>${isAr ? 'يستخدم MELD 3.0 حدود UNOS/OPTN (Cr 1.0–3.0، Bili/INR ≥1.0، Na 125–137، Alb 1.5–3.5). خيار الغسيل الكلوي يضع SCr عند الحد الأقصى.' : 'Applies OPTN caps (SCr 1.0–3.0 for MELD 3.0 / 1.0–4.0 for MELD-Na; Bili & INR ≥1.0; Na 125–137; Alb 1.5–3.5). Dialysis caps SCr.'}</span></div>`;
    }

    if (tab === 'infusion') {
      const r = calcInfusion({ ...st.infusion, weightKg: p.weightKg });
      const durH = Math.floor(r.totalMin / 60);
      const durM = Math.round(r.totalMin % 60);
      return `
        <div class="calc-big-metric">
          <span>${st.infusion.mode === 'drop' ? (isAr ? 'معدل التنقيط' : 'Infusion Drop Rate') : (isAr ? 'معدل المضخة (mL/hr)' : 'IV Pump Rate')}</span>
          <strong>${r.valid ? (st.infusion.mode === 'drop' ? `${fmt(r.gttMin, 1)} gtt/min` : `${fmt(r.mlHr, 2)} mL/hr`) : '—'}</strong>
        </div>
        <div class="calc-sub-grid">
          <div class="calc-mini-box"><span>${isAr ? 'معدل المضخة' : 'Rate (mL/hr)'}</span><strong>${r.valid ? `${fmt(r.mlHr, 1)} mL/hr` : '—'}</strong></div>
          <div class="calc-mini-box"><span>${isAr ? 'نقطة / دقيقة' : 'Drops / min'}</span><strong>${r.valid ? `${fmt(r.gttMin, 1)} gtt/min` : '—'}</strong></div>
          <div class="calc-mini-box"><span>${isAr ? 'ثانية لكل نقطة' : 'Seconds / Drop'}</span><strong>${r.valid ? `${fmt(r.secPerDrop, 1)} s` : '—'}</strong></div>
          <div class="calc-mini-box"><span>${r.concLabel ? (isAr ? 'التركيز النهائي' : 'Solution Conc.') : (isAr ? 'المدة الإجمالية' : 'Total Duration')}</span><strong>${r.concLabel || (r.valid ? `${durH}h ${durM}m` : '—')}</strong></div>
        </div>
        <div class="calc-result-actions">
          <button type="button" class="btn btn-secondary btn-sm" data-copy-calc="infusion">${icon('i-copy', 'xs')}<span>${esc(tr('copySummary'))}</span></button>
        </div>
        <div class="clinical-disclaimer">${icon('i-info', 'xs')}<span>${isAr ? 'مجموعة التقطير: Macro = 10/15/20 gtt/mL | Micro = 60 gtt/mL. تحقق من تركيز الحقنة قبل بدء التسريب.' : 'Macro sets: 10, 15, or 20 gtt/mL | Micro set: 60 gtt/mL. Double-check syringe/bag dilution before infusion.'}</span></div>`;
    }

    if (tab === 'age') {
      const a = calcAge(st.ageCalc.dob, st.ageCalc.ref, st.ageCalc.preterm ? st.ageCalc.gaWeeks : 40);
      if (!a.valid) {
        return `<div class="mono-empty-card">${a.future ? (isAr ? 'تاريخ الميلاد بعد التاريخ المرجعي.' : 'Date of birth is after the reference date.') : (isAr ? 'أدخل تاريخ ميلاد صحيح.' : 'Enter a valid date of birth.')}</div>`;
      }
      const grpLabels = {
        preterm: isAr ? 'خديج / حديث ولادة' : 'Preterm Neonate',
        neonate: isAr ? 'حديث ولادة (≤28 يوم)' : 'Neonate (≤28d)',
        infant: isAr ? 'رضيع (<1 سنة)' : 'Infant (<1y)',
        child: isAr ? 'طفل (1–11 سنة)' : 'Child (1–11y)',
        adolescent: isAr ? 'مراهق (12–17 سنة)' : 'Adolescent (12–17y)',
        adult: isAr ? 'بالغ (18–64 سنة)' : 'Adult (18–64y)',
        elderly: isAr ? 'كبير سن (≥65 سنة)' : 'Older Adult (≥65y)',
      };
      const pretermHtml = a.isPreterm
        ? `<div class="clinical-alert-strip">${icon('i-info', 'xs')}<span>${isAr ? `العمر المصحح للخُدّج (GA ${st.ageCalc.gaWeeks}w، أبكر بـ ${a.weeksEarly} أسبوع):` : `Preterm Corrected Age (GA ${st.ageCalc.gaWeeks}w, −${a.weeksEarly} wks):`} <strong>${a.correctedWeeks >= 0 ? `${fmt(a.correctedWeeks, 1)} wks (${Math.round(a.correctedDays)} days)` : (isAr ? `لم يصل لموعد الولادة الكامل بعد (${fmt(Math.abs(a.correctedWeeks), 1)} أسبوع متبقي)` : `${fmt(Math.abs(a.correctedWeeks), 1)} wks before term`)}</strong></span></div>`
        : '';
      return `
        <div class="calc-big-metric">
          <span>${isAr ? 'العمر الدقيق' : 'Exact Chronological Age'}</span>
          <strong>${a.years}y · ${a.months}m · ${a.days}d</strong>
        </div>
        <div><span class="badge ${a.years < 18 ? 'badge-primary' : 'badge-neutral'}">${esc(grpLabels[a.groupKey] || a.groupKey)}</span></div>
        ${pretermHtml}
        <div class="calc-sub-grid">
          <div class="calc-mini-box"><span>${isAr ? 'إجمالي الشهور' : 'Total Months'}</span><strong>${fmt(a.totalMonths, 1)}</strong></div>
          <div class="calc-mini-box"><span>${isAr ? 'إجمالي الأسابيع' : 'Total Weeks'}</span><strong>${fmt(a.totalWeeks, 1)}</strong></div>
          <div class="calc-mini-box"><span>${isAr ? 'إجمالي الأيام' : 'Total Days'}</span><strong>${a.totalDays.toLocaleString()}</strong></div>
          <div class="calc-mini-box"><span>${isAr ? 'عيد الميلاد القادم' : 'Next Birthday In'}</span><strong>${a.daysToBday} d</strong></div>
        </div>
        <div class="calc-result-actions">
          <button type="button" class="btn btn-primary btn-sm" data-apply-age="${roundTo(a.decimalYears, 2)}">${icon('i-check', 'xs')}<span>${isAr ? 'تطبيق العمر على ملف المريض' : 'Apply Age to Patient Profile'}</span></button>
          <button type="button" class="btn btn-secondary btn-sm" data-copy-calc="age">${icon('i-copy', 'xs')}<span>${esc(tr('copySummary'))}</span></button>
        </div>`;
    }

    if (tab === 'convert') {
      const cat = st.conv.category;
      const out = convertUnits(cat, st.conv.value, st.conv.fromUnit);
      const specs = {
        weight: [['kg', 'kg', 3], ['lb', 'lb', 2], ['oz', 'oz', 2], ['g', 'g', 1], ['mg', 'mg', 0], ['mcg', 'mcg', 0]],
        height: [['cm', 'cm', 1], ['m', 'm', 3], ['in', 'in', 2], ['ft', 'ft', 2]],
        temp: [['c', '°C', 2], ['f', '°F', 2], ['k', 'K', 2]],
        scr: [['mgdl', 'mg/dL', 2], ['umol', 'µmol/L', 1]],
        bili: [['mgdl', 'mg/dL', 2], ['umol', 'µmol/L', 1]],
        alb: [['gdl', 'g/dL', 2], ['gl', 'g/L', 1]],
        glucose: [['mgdl', 'mg/dL', 1], ['mmol', 'mmol/L', 2]],
      }[cat] || [];
      const applyBtn = cat === 'weight' && Number.isFinite(out.kg)
        ? `<button type="button" class="btn btn-primary btn-sm" data-apply-conv="weight" data-val="${roundTo(out.kg, 2)}">${icon('i-check', 'xs')}<span>${isAr ? 'تعيين كوزن المريض' : 'Set as Patient Weight'}</span></button>`
        : (cat === 'height' && Number.isFinite(out.cm)
          ? `<button type="button" class="btn btn-primary btn-sm" data-apply-conv="height" data-val="${roundTo(out.cm, 1)}">${icon('i-check', 'xs')}<span>${isAr ? 'تعيين كطول المريض' : 'Set as Patient Height'}</span></button>`
          : (cat === 'scr' && Number.isFinite(out.mgdl)
            ? `<button type="button" class="btn btn-primary btn-sm" data-apply-conv="scr" data-val="${roundTo(out.mgdl, 2)}">${icon('i-check', 'xs')}<span>${isAr ? 'تعيين كـ SCr للمريض' : 'Set as Patient SCr'}</span></button>`
            : ''));
      return `
        <div class="calc-big-metric">
          <span>${isAr ? 'نتائج التحويل الفوري' : 'Instant Unit Conversion'}</span>
          <strong>${specs[0] ? `${fmt(out[specs[0][0]], specs[0][2])} ${specs[0][1]}` : '—'}</strong>
        </div>
        <div class="calc-sub-grid">
          ${specs.map(([k, lbl, dec]) => `<div class="calc-mini-box"><span>${lbl}</span><strong>${fmt(out[k], dec)}</strong></div>`).join('')}
          ${out.ftInLabel ? `<div class="calc-mini-box"><span>ft + in</span><strong>${esc(out.ftInLabel)}</strong></div>` : ''}
        </div>
        ${applyBtn ? `<div class="calc-result-actions">${applyBtn}</div>` : ''}`;
    }

    // Cost calculator
    const c = calcCost(st.cost);
    return `
      <div class="calc-big-metric">
        <span>${isAr ? `تكلفة الكورس (${st.cost.courseDays} يوم)` : `${st.cost.courseDays}-Day Course Cost`}</span>
        <strong>${fmtMoney(c.courseCost)} ${isAr ? 'ج.م' : 'EGP'}</strong>
      </div>
      <div class="calc-sub-grid">
        <div class="calc-mini-box"><span>${isAr ? 'سعر الوحدة' : 'Per Unit'}</span><strong>${fmtMoney(c.perUnit)} EGP</strong></div>
        <div class="calc-mini-box"><span>${isAr ? 'سعر الشريط' : 'Per Strip'}</span><strong>${fmtMoney(c.perStrip)} EGP</strong></div>
        <div class="calc-mini-box"><span>${isAr ? 'التكلفة اليومية' : 'Per Day'}</span><strong>${fmtMoney(c.perDay)} EGP</strong></div>
        <div class="calc-mini-box"><span>${isAr ? 'التكلفة الشهرية (30 يوم)' : '30-Day Monthly'}</span><strong>${fmtMoney(c.perMonth)} EGP</strong></div>
        <div class="calc-mini-box"><span>${isAr ? '90 يوم (مزمن)' : '90-Day Chronic'}</span><strong>${fmtMoney(c.perQuarter)} EGP</strong></div>
        <div class="calc-mini-box"><span>${isAr ? 'العبوات المطلوبة / الفائض' : 'Packs / Leftover'}</span><strong>${c.packsNeeded} (${c.leftoverUnits} u)</strong></div>
      </div>
      <div class="calc-result-actions">
        <button type="button" class="btn btn-secondary btn-sm" data-copy-calc="cost">${icon('i-copy', 'xs')}<span>${esc(tr('copySummary'))}</span></button>
      </div>`;
  }

  function buildCopySummary(tab) {
    const p = st.patient;
    if (tab === 'dose') {
      const bsaAll = calcBSA(p.weightKg, p.heightCm);
      const effWt = st.dose.usePatientWt ? p.weightKg : st.dose.weightKg;
      const effBsa = st.dose.bsaOverride > 0 ? st.dose.bsaOverride : bsaAll.mosteller;
      const r = calcDose({ ...st.dose, weightKg: effWt, bsa: effBsa });
      const title = st.linkedDrug ? `${st.linkedDrug.trade_name} — Dose Calculation` : 'Drug Dose Calculation';
      return [
        title,
        `Basis: ${st.dose.mode === 'bsa' ? `${fmt(effBsa, 2)} m²` : `${fmt(effWt, 1)} kg`} × ${st.dose.doseValue} mg/${st.dose.mode === 'bsa' ? 'm²' : 'kg'}/${st.dose.perDay ? 'day' : 'dose'} (×${st.dose.freq}/day)`,
        `Single Dose: ${fmt(r.singleDoseMg, 1)} mg${st.dose.formType === 'liquid' ? ` (${fmt(r.singleDoseMl, 2)} mL)` : ` (${fmt(r.unitsPerDose, 2)} units)`}`,
        `Total Daily Dose: ${fmt(r.totalDailyMg, 1)} mg/day`,
        r.estCourseCost > 0 ? `Est. ${st.dose.courseDays}-day cost: ${r.estCourseCost.toFixed(2)} EGP` : null,
      ].filter(Boolean).join('\n');
    }
    if (tab === 'renal') {
      const isPed = st.renal.subMode === 'ped' || (st.renal.subMode === 'auto' && p.age < 18);
      if (isPed) {
        const rp = calcRenalPed({ heightCm: p.heightCm, scr: p.scr, scrUnit: p.scrUnit });
        return `Pediatric eGFR (Bedside Schwartz 2009): ${fmt(rp.egfr, 1)} mL/min/1.73m² (${rp.stage.stage})\nHeight: ${p.heightCm} cm | SCr: ${fmt(rp.scrMgDl, 2)} mg/dL`;
      }
      const ra = calcRenalAdult({ age: p.age, weightKg: p.weightKg, heightCm: p.heightCm, scr: p.scr, scrUnit: p.scrUnit, sex: p.sex, wtBasis: st.renal.wtBasis });
      return `Cockcroft–Gault CrCl: ${fmt(ra.crcl, 1)} mL/min (${ra.stage.stage}, ${ra.wtBasisUsed.toUpperCase()} ${fmt(ra.wtUsed, 1)} kg)\nAge: ${p.age}y | Sex: ${p.sex} | SCr: ${fmt(ra.scrMgDl, 2)} mg/dL`;
    }
    if (tab === 'bsa') {
      const b = calcBSA(p.weightKg, p.heightCm);
      return `BSA (${p.weightKg} kg, ${p.heightCm} cm)\nMosteller: ${fmt(b.mosteller, 3)} m² | DuBois: ${fmt(b.dubois, 3)} m² | Haycock: ${fmt(b.haycock, 3)} m²`;
    }
    if (tab === 'bmi') {
      const b = calcBMI(p.weightKg, p.heightCm, p.sex, p.age);
      return `BMI: ${fmt(b.bmi, 1)} kg/m² | IBW: ${fmt(b.ibw, 1)} kg | AdjBW: ${fmt(b.adjBw, 1)} kg | LBW: ${fmt(b.lbw, 1)} kg`;
    }
    if (tab === 'child') {
      const cp = calcChildPugh({ bilirubin: p.bili, biliUnit: p.biliUnit, albumin: p.alb, albUnit: p.albUnit, inr: p.inr, ascites: st.child.ascites, enceph: st.child.enceph });
      return `Child-Pugh Score: Class ${cp.cls} (${cp.score}/15) | 1y survival: ${cp.surv1}, 2y: ${cp.surv2}`;
    }
    if (tab === 'meld') {
      const m = calcMeld({ bilirubin: p.bili, biliUnit: p.biliUnit, inr: p.inr, scr: p.scr, scrUnit: p.scrUnit, sodium: p.sodium, albumin: p.alb, albUnit: p.albUnit, sex: p.sex, dialysis: st.meld.dialysis });
      return `MELD 3.0: ${m.meld3}/40 | MELD-Na: ${m.meldNa} | MELD Orig: ${m.meldOrig} (90d risk: ${m.mort90})`;
    }
    if (tab === 'infusion') {
      const r = calcInfusion({ ...st.infusion, weightKg: p.weightKg });
      return `IV Infusion: ${fmt(r.mlHr, 2)} mL/hr | ${fmt(r.gttMin, 1)} gtt/min (drop factor ${st.infusion.dropFactor} gtt/mL)`;
    }
    if (tab === 'age') {
      const a = calcAge(st.ageCalc.dob, st.ageCalc.ref, st.ageCalc.preterm ? st.ageCalc.gaWeeks : 40);
      return `Age: ${a.years}y ${a.months}m ${a.days}d (${a.totalDays} days / ${fmt(a.totalWeeks, 1)} weeks)${a.isPreterm ? `\nPreterm corrected: ${fmt(a.correctedWeeks, 1)} weeks` : ''}`;
    }
    if (tab === 'cost') {
      const c = calcCost(st.cost);
      const title = st.linkedDrug ? `${st.linkedDrug.trade_name} — Cost` : 'Pack Cost';
      return `${title}\nPack: ${st.cost.packPrice} EGP | Unit: ${c.perUnit.toFixed(2)} EGP | Day: ${c.perDay.toFixed(2)} EGP | ${st.cost.courseDays}d (${c.packsNeeded} pack(s)): ${c.courseCost.toFixed(2)} EGP`;
    }
    return '';
  }

  function buildInputPanelHtml(tab) {
    const { esc, icon, lang } = lastCtx;
    const isAr = lang() === 'ar';
    const p = st.patient;

    if (tab === 'dose') {
      const effWt = st.dose.usePatientWt ? p.weightKg : st.dose.weightKg;
      const bsaAll = calcBSA(p.weightKg, p.heightCm);
      const effBsa = st.dose.bsaOverride > 0 ? st.dose.bsaOverride : bsaAll.mosteller;
      return `
        <div class="panel-card">
          <div class="panel-head">
            <div class="panel-title-wrap"><span class="cat-dot violet"></span><h2 class="panel-title">${isAr ? 'مدخلات الجرعة والتركيز' : 'Dose & Formulation Inputs'}</h2></div>
            <div class="calc-inline-toggle">
              <button type="button" class="mini-seg${st.dose.mode === 'weight' ? ' active' : ''}" data-dose-mode="weight">mg / kg</button>
              <button type="button" class="mini-seg${st.dose.mode === 'bsa' ? ' active' : ''}" data-dose-mode="bsa">mg / m² (BSA)</button>
            </div>
          </div>
          <div class="panel-body">
            <div class="preset-chips">
              ${DOSE_PRESETS.map((pr, i) => `<button class="preset-chip" type="button" data-dose-preset="${i}">${esc(pr.label)}</button>`).join('')}
            </div>
            <div class="form-grid-2">
              ${st.dose.mode === 'weight'
                ? `<div class="field"><label for="dWt">${isAr ? 'وزن الجرعة (كجم)' : 'Dosing Weight (kg)'} ${st.dose.usePatientWt ? `<span class="calc-sync-tag">${isAr ? 'متزامن' : 'Synced'}</span>` : `<button type="button" class="btn-link" id="dSyncWt">${isAr ? `استخدام وزن المريض (${p.weightKg})` : `Use patient (${p.weightKg} kg)`}</button>`}</label><input id="dWt" class="text-input mono" type="number" min="0.5" max="250" step="0.5" value="${effWt}" /></div>`
                : `<div class="field"><label for="dBsa">${isAr ? 'مساحة السطح (m²)' : 'BSA (m²)'} <button type="button" class="btn-link" id="dSyncBsa">${fmt(bsaAll.mosteller, 2)} m²</button></label><input id="dBsa" class="text-input mono" type="number" min="0.1" max="3.5" step="0.01" value="${roundTo(effBsa, 2)}" /></div>`}
              <div class="field"><label for="dVal">${isAr ? `الجرعة (${st.dose.mode === 'bsa' ? 'مجم/م²' : 'مجم/كجم'})` : `Target (${st.dose.mode === 'bsa' ? 'mg/m²' : 'mg/kg'})`}</label><input id="dVal" class="text-input mono" type="number" min="0" step="0.5" placeholder="${isAr ? 'أدخل الجرعة' : 'Enter dose'}" value="${st.dose.doseValue > 0 ? st.dose.doseValue : ''}" /></div>
              <div class="field"><label for="dBasis">${isAr ? 'طريقة الحساب' : 'Dose Basis'}</label>
                <select id="dBasis" class="text-input">
                  <option value="day" ${st.dose.perDay ? 'selected' : ''}>${st.dose.mode === 'bsa' ? 'mg / m² / day' : 'mg / kg / day'}</option>
                  <option value="dose" ${!st.dose.perDay ? 'selected' : ''}>${st.dose.mode === 'bsa' ? 'mg / m² / dose' : 'mg / kg / dose'}</option>
                </select>
              </div>
              <div class="field"><label for="dFreq">${isAr ? 'التكرار يومياً' : 'Doses per Day'}</label>
                <select id="dFreq" class="text-input">
                  <option value="1" ${st.dose.freq === 1 ? 'selected' : ''}>1× daily (OD)</option>
                  <option value="2" ${st.dose.freq === 2 ? 'selected' : ''}>2× daily (BID / q12h)</option>
                  <option value="3" ${st.dose.freq === 3 ? 'selected' : ''}>3× daily (TID / q8h)</option>
                  <option value="4" ${st.dose.freq === 4 ? 'selected' : ''}>4× daily (QID / q6h)</option>
                  <option value="6" ${st.dose.freq === 6 ? 'selected' : ''}>6× daily (q4h)</option>
                </select>
              </div>
              <div class="field"><label for="dMaxS">${isAr ? 'الحد الأقصى للجرعة (مجم)' : 'Max Single Cap (mg, 0=none)'}</label><input id="dMaxS" class="text-input mono" type="number" min="0" step="50" value="${st.dose.maxSingleMg}" /></div>
              <div class="field"><label for="dMaxD">${isAr ? 'الحد الأقصى اليومي (مجم)' : 'Max Daily Cap (mg, 0=none)'}</label><input id="dMaxD" class="text-input mono" type="number" min="0" step="50" value="${st.dose.maxDailyMg}" /></div>
              <div class="field"><label for="dForm">${isAr ? 'الشكل الدوائي' : 'Formulation Type'}</label>
                <select id="dForm" class="text-input">
                  <option value="liquid" ${st.dose.formType === 'liquid' ? 'selected' : ''}>${isAr ? 'شراب / معلق / حقن (mg/mL)' : 'Syrup / Susp / Vial (mg/mL)'}</option>
                  <option value="unit" ${st.dose.formType === 'unit' ? 'selected' : ''}>${isAr ? 'أقراص / كبسولات / أكياس' : 'Tablet / Capsule / Sachet'}</option>
                </select>
              </div>
              <div class="field"><label for="dDays">${isAr ? 'مدة الكورس (يوم)' : 'Course Duration (days)'}</label><input id="dDays" class="text-input mono" type="number" min="1" max="365" step="1" value="${st.dose.courseDays}" /></div>
              <div class="field"><label for="dStrMg">${isAr ? 'التركيز (مجم)' : 'Strength (mg)'}</label><input id="dStrMg" class="text-input mono" type="number" min="0" step="1" placeholder="${isAr ? 'أدخل التركيز' : 'Enter mg'}" value="${st.dose.strengthMg > 0 ? st.dose.strengthMg : ''}" /></div>
              ${st.dose.formType === 'liquid'
                ? `<div class="field"><label for="dStrMl">${isAr ? 'لكل حجم (مل)' : 'Per Volume (mL)'}</label><input id="dStrMl" class="text-input mono" type="number" min="0" step="0.5" placeholder="${isAr ? 'حجم التخفيف' : 'Diluent mL'}" value="${st.dose.strengthMl > 0 ? st.dose.strengthMl : ''}" /></div>
                   <div class="field"><label for="dBottle">${isAr ? 'حجم الزجاجة (مل)' : 'Bottle Size (mL)'}</label><input id="dBottle" class="text-input mono" type="number" min="0" step="5" value="${st.dose.bottleMl}" /></div>`
                : `<div class="field"><label for="dPackQty">${isAr ? 'عدد الوحدات بالعبوة' : 'Units per Pack'}</label><input id="dPackQty" class="text-input mono" type="number" min="0" step="1" value="${st.dose.packQty}" /></div>`}
              <div class="field"><label for="dPrice">${isAr ? 'سعر العبوة (ج.م)' : 'Pack Price (EGP, optional)'}</label><input id="dPrice" class="text-input mono" type="number" min="0" step="0.5" value="${st.dose.packPrice}" /></div>
            </div>
          </div>
        </div>`;
    }

    if (tab === 'renal') {
      const effMode = st.renal.subMode === 'auto' ? (p.age < 18 ? 'ped' : 'adult') : st.renal.subMode;
      return `
        <div class="panel-card">
          <div class="panel-head">
            <div class="panel-title-wrap"><span class="cat-dot violet"></span><h2 class="panel-title">${isAr ? 'وظائف الكلى (للبالغين والأطفال)' : 'Renal Clearance Inputs'}</h2></div>
            <div class="calc-inline-toggle">
              <button type="button" class="mini-seg${st.renal.subMode === 'auto' ? ' active' : ''}" data-renal-mode="auto">${isAr ? 'تلقائي' : 'Auto'}</button>
              <button type="button" class="mini-seg${st.renal.subMode === 'adult' ? ' active' : ''}" data-renal-mode="adult">CrCl</button>
              <button type="button" class="mini-seg${st.renal.subMode === 'ped' ? ' active' : ''}" data-renal-mode="ped">Schwartz</button>
            </div>
          </div>
          <div class="panel-body">
            <div class="form-grid-2">
              <div class="field"><label for="rAge">${esc(tr('ageLbl'))}</label><input id="rAge" class="text-input mono" type="number" min="0" max="120" step="1" value="${p.age}" /></div>
              <div class="field"><label for="rSex">${esc(tr('sexLbl'))}</label><select id="rSex" class="text-input"><option value="male" ${p.sex === 'male' ? 'selected' : ''}>${esc(tr('male'))} (×1.00)</option><option value="female" ${p.sex === 'female' ? 'selected' : ''}>${esc(tr('female'))} (×0.85)</option></select></div>
              <div class="field"><label for="rWt">${esc(tr('wtLbl'))}</label><input id="rWt" class="text-input mono" type="number" min="1" max="300" step="0.5" value="${p.weightKg}" /></div>
              <div class="field"><label for="rHt">${esc(tr('htLbl'))}</label><input id="rHt" class="text-input mono" type="number" min="30" max="240" step="0.5" value="${p.heightCm}" /></div>
              <div class="field"><label for="rScr">${esc(tr('scrLbl'))}</label><input id="rScr" class="text-input mono" type="number" min="0.05" step="0.05" value="${p.scr}" /></div>
              <div class="field"><label for="rScrU">${isAr ? 'وحدة الكرياتينين' : 'SCr Unit'}</label>
                <select id="rScrU" class="text-input">
                  <option value="mgdl" ${p.scrUnit === 'mgdl' ? 'selected' : ''}>mg/dL</option>
                  <option value="umol" ${p.scrUnit === 'umol' ? 'selected' : ''}>µmol/L (÷88.4)</option>
                </select>
              </div>
              ${effMode === 'adult' ? `<div class="field" style="grid-column:1 / -1;"><label for="rBasis">${isAr ? 'أساس الوزن في المعادلة' : 'Weight Basis (Cockcroft–Gault)'}</label>
                <select id="rBasis" class="text-input">
                  <option value="auto" ${st.renal.wtBasis === 'auto' ? 'selected' : ''}>${isAr ? 'تلقائي ذكي (ABW / IBW / AdjBW حسب السمنة)' : 'Auto (ABW / IBW / AdjBW by obesity)'}</option>
                  <option value="abw" ${st.renal.wtBasis === 'abw' ? 'selected' : ''}>Actual Body Weight (ABW)</option>
                  <option value="ibw" ${st.renal.wtBasis === 'ibw' ? 'selected' : ''}>Ideal Body Weight (IBW — Devine)</option>
                  <option value="adj" ${st.renal.wtBasis === 'adj' ? 'selected' : ''}>Adjusted Body Weight (AdjBW 0.4)</option>
                </select>
              </div>` : ''}
            </div>
            <div class="calc-hint-line">${icon('i-info', 'xs')}<span>${effMode === 'ped' ? (isAr ? 'العمر <18 سنة: تم تفعيل معادلة Bedside Schwartz تلقائياً.' : 'Patient <18y: routed to Bedside Schwartz pediatric eGFR.') : (isAr ? 'بالغ ≥18 سنة: معادلة Cockcroft–Gault.' : 'Adult ≥18y: Cockcroft–Gault creatinine clearance.')}</span></div>
          </div>
        </div>`;
    }

    if (tab === 'bsa' || tab === 'bmi') {
      return `
        <div class="panel-card">
          <div class="panel-head"><div class="panel-title-wrap"><span class="cat-dot violet"></span><h2 class="panel-title">${tab === 'bsa' ? (isAr ? 'القياسات الجسمانية (BSA)' : 'Body Surface Area Inputs') : (isAr ? 'مدخلات BMI والوزن المثالي' : 'BMI & Ideal Weight Inputs')}</h2></div></div>
          <div class="panel-body">
            <div class="form-grid-2">
              <div class="field"><label for="mWt">${esc(tr('wtLbl'))}</label><input id="mWt" class="text-input mono" type="number" min="0.5" max="350" step="0.5" value="${p.weightKg}" /></div>
              <div class="field"><label for="mHt">${esc(tr('htLbl'))}</label><input id="mHt" class="text-input mono" type="number" min="30" max="240" step="0.5" value="${p.heightCm}" /></div>
              <div class="field"><label for="mAge">${esc(tr('ageLbl'))}</label><input id="mAge" class="text-input mono" type="number" min="0" max="120" step="1" value="${p.age}" /></div>
              <div class="field"><label for="mSex">${esc(tr('sexLbl'))}</label><select id="mSex" class="text-input"><option value="male" ${p.sex === 'male' ? 'selected' : ''}>${esc(tr('male'))}</option><option value="female" ${p.sex === 'female' ? 'selected' : ''}>${esc(tr('female'))}</option></select></div>
            </div>
            <div class="calc-hint-line">${icon('i-info', 'xs')}<span>${isAr ? 'مرتبطة مباشرة ببيانات المريض المشتركة بالأعلى.' : 'Synced directly with the Shared Patient Profile above.'}</span></div>
          </div>
        </div>`;
    }

    if (tab === 'child') {
      return `
        <div class="panel-card">
          <div class="panel-head"><div class="panel-title-wrap"><span class="cat-dot violet"></span><h2 class="panel-title">${isAr ? 'معايير Child-Pugh الخمسة' : 'Child-Pugh Criteria'}</h2></div></div>
          <div class="panel-body">
            <div class="form-grid-2">
              <div class="field"><label for="cpBili">${isAr ? 'البيليروبين الكلي' : 'Total Bilirubin'}</label><input id="cpBili" class="text-input mono" type="number" min="0.1" step="0.1" value="${p.bili}" /></div>
              <div class="field"><label for="cpBiliU">${isAr ? 'الوحدة' : 'Bilirubin Unit'}</label><select id="cpBiliU" class="text-input"><option value="mgdl" ${p.biliUnit === 'mgdl' ? 'selected' : ''}>mg/dL</option><option value="umol" ${p.biliUnit === 'umol' ? 'selected' : ''}>µmol/L (÷17.1)</option></select></div>
              <div class="field"><label for="cpAlb">${isAr ? 'الألبومين بالمصل' : 'Serum Albumin'}</label><input id="cpAlb" class="text-input mono" type="number" min="0.5" max="7" step="0.1" value="${p.alb}" /></div>
              <div class="field"><label for="cpAlbU">${isAr ? 'الوحدة' : 'Albumin Unit'}</label><select id="cpAlbU" class="text-input"><option value="gdl" ${p.albUnit === 'gdl' ? 'selected' : ''}>g/dL</option><option value="gl" ${p.albUnit === 'gl' ? 'selected' : ''}>g/L (÷10)</option></select></div>
              <div class="field"><label for="cpInr">INR</label><input id="cpInr" class="text-input mono" type="number" min="0.5" max="15" step="0.1" value="${p.inr}" /></div>
              <div class="field"><label for="cpAsc">${isAr ? 'الاستسقاء (Ascites)' : 'Ascites'}</label>
                <select id="cpAsc" class="text-input">
                  <option value="1" ${st.child.ascites === 1 ? 'selected' : ''}>${isAr ? 'لا يوجد (+1)' : 'None (+1)'}</option>
                  <option value="2" ${st.child.ascites === 2 ? 'selected' : ''}>${isAr ? 'خفيف / مستجيب للعلاج (+2)' : 'Mild / Slight (+2)'}</option>
                  <option value="3" ${st.child.ascites === 3 ? 'selected' : ''}>${isAr ? 'متوسط–شديد / مقاوم (+3)' : 'Moderate–Severe (+3)'}</option>
                </select>
              </div>
              <div class="field" style="grid-column:1 / -1;"><label for="cpEnc">${isAr ? 'الاعتلال الدماغي الكبدي' : 'Hepatic Encephalopathy'}</label>
                <select id="cpEnc" class="text-input">
                  <option value="1" ${st.child.enceph === 1 ? 'selected' : ''}>${isAr ? 'لا يوجد (+1)' : 'None (+1)'}</option>
                  <option value="2" ${st.child.enceph === 2 ? 'selected' : ''}>${isAr ? 'الدرجة 1–2 / خفيف (+2)' : 'Grade 1–2 (+2)'}</option>
                  <option value="3" ${st.child.enceph === 3 ? 'selected' : ''}>${isAr ? 'الدرجة 3–4 / شديد (+3)' : 'Grade 3–4 (+3)'}</option>
                </select>
              </div>
            </div>
          </div>
        </div>`;
    }

    if (tab === 'meld') {
      return `
        <div class="panel-card">
          <div class="panel-head"><div class="panel-title-wrap"><span class="cat-dot violet"></span><h2 class="panel-title">${isAr ? 'مدخلات MELD و MELD 3.0' : 'MELD-Na & MELD 3.0 Inputs'}</h2></div></div>
          <div class="panel-body">
            <div class="form-grid-2">
              <div class="field"><label for="mlBili">${isAr ? `البيليروبين (${p.biliUnit === 'umol' ? 'µmol/L' : 'mg/dL'})` : `Bilirubin (${p.biliUnit === 'umol' ? 'µmol/L' : 'mg/dL'})`}</label><input id="mlBili" class="text-input mono" type="number" min="0.1" step="0.1" value="${p.bili}" /></div>
              <div class="field"><label for="mlInr">INR</label><input id="mlInr" class="text-input mono" type="number" min="0.5" max="15" step="0.1" value="${p.inr}" /></div>
              <div class="field"><label for="mlScr">${isAr ? `الكرياتينين (${p.scrUnit === 'umol' ? 'µmol/L' : 'mg/dL'})` : `Creatinine (${p.scrUnit === 'umol' ? 'µmol/L' : 'mg/dL'})`}</label><input id="mlScr" class="text-input mono" type="number" min="0.1" step="0.1" value="${p.scr}" /></div>
              <div class="field"><label for="mlNa">${isAr ? 'الصوديوم (mEq/L)' : 'Serum Sodium (mEq/L)'}</label><input id="mlNa" class="text-input mono" type="number" min="100" max="165" step="1" value="${p.sodium}" /></div>
              <div class="field"><label for="mlAlb">${isAr ? `الألبومين (${p.albUnit === 'gl' ? 'g/L' : 'g/dL'})` : `Albumin (${p.albUnit === 'gl' ? 'g/L' : 'g/dL'})`}</label><input id="mlAlb" class="text-input mono" type="number" min="0.5" max="7" step="0.1" value="${p.alb}" /></div>
              <div class="field"><label for="mlSex">${esc(tr('sexLbl'))}</label><select id="mlSex" class="text-input"><option value="male" ${p.sex === 'male' ? 'selected' : ''}>${esc(tr('male'))}</option><option value="female" ${p.sex === 'female' ? 'selected' : ''}>${esc(tr('female'))} (+1.33 MELD 3.0)</option></select></div>
              <div class="field" style="grid-column:1 / -1;">
                <label class="calc-check-row"><input id="mlDial" type="checkbox" ${st.meld.dialysis ? 'checked' : ''} /> <span>${isAr ? 'غسيل كلوي مرتين أو أكثر بالأسبوع الماضي (أو CVVHD ≥24 ساعة)' : 'Dialysis ≥2× in the past week (or CVVHD ≥24h)'}</span></label>
              </div>
            </div>
          </div>
        </div>`;
    }

    if (tab === 'infusion') {
      const f = st.infusion;
      return `
        <div class="panel-card">
          <div class="panel-head">
            <div class="panel-title-wrap"><span class="cat-dot violet"></span><h2 class="panel-title">${isAr ? 'حساب التسريب الوريدي' : 'IV Infusion Parameters'}</h2></div>
            <div class="calc-inline-toggle">
              <button type="button" class="mini-seg${f.mode === 'drop' ? ' active' : ''}" data-inf-mode="drop">${isAr ? 'معدل التنقيط' : 'Drop Rate'}</button>
              <button type="button" class="mini-seg${f.mode === 'drip' ? ' active' : ''}" data-inf-mode="drip">${isAr ? 'جرعة بالوزن' : 'Weight Drip'}</button>
            </div>
          </div>
          <div class="panel-body">
            <div class="form-grid-2">
              ${f.mode === 'drop' ? `
                <div class="field"><label for="infVol">${isAr ? 'الحجم الكلي (مل)' : 'Total Volume (mL)'}</label><input id="infVol" class="text-input mono" type="number" min="1" step="10" value="${f.volumeMl}" /></div>
                <div class="field"><label for="infDf">${isAr ? 'معامل التقطير (gtt/mL)' : 'Drop Factor (gtt/mL)'}</label>
                  <select id="infDf" class="text-input">
                    <option value="10" ${f.dropFactor === 10 ? 'selected' : ''}>10 gtt/mL (Macro)</option>
                    <option value="15" ${f.dropFactor === 15 ? 'selected' : ''}>15 gtt/mL (Macro)</option>
                    <option value="20" ${f.dropFactor === 20 ? 'selected' : ''}>20 gtt/mL (Standard Macro)</option>
                    <option value="60" ${f.dropFactor === 60 ? 'selected' : ''}>60 gtt/mL (Micro / Pediatric)</option>
                  </select>
                </div>
                <div class="field"><label for="infHr">${isAr ? 'المدة (ساعات)' : 'Duration (hours)'}</label><input id="infHr" class="text-input mono" type="number" min="0" max="240" step="1" value="${f.hours}" /></div>
                <div class="field"><label for="infMin">${isAr ? 'دقائق إضافية' : 'Extra Minutes'}</label><input id="infMin" class="text-input mono" type="number" min="0" max="59" step="1" value="${f.minutes}" /></div>
              ` : `
                <div class="field"><label for="infAmt">${isAr ? 'كمية الدواء بالمحلول' : 'Drug Amount in Bag'}</label><input id="infAmt" class="text-input mono" type="number" min="0.1" step="1" value="${f.drugAmount}" /></div>
                <div class="field"><label for="infUnit">${isAr ? 'الوحدة' : 'Drug Unit'}</label>
                  <select id="infUnit" class="text-input">
                    <option value="mg" ${f.drugUnit === 'mg' ? 'selected' : ''}>mg</option>
                    <option value="mcg" ${f.drugUnit === 'mcg' ? 'selected' : ''}>mcg</option>
                    <option value="units" ${f.drugUnit === 'units' ? 'selected' : ''}>Units</option>
                  </select>
                </div>
                <div class="field"><label for="infBag">${isAr ? 'حجم المحلول (مل)' : 'Bag / Syringe Volume (mL)'}</label><input id="infBag" class="text-input mono" type="number" min="1" step="10" value="${f.bagMl}" /></div>
                <div class="field"><label for="infWt">${esc(tr('wtLbl'))}</label><input id="infWt" class="text-input mono" type="number" min="0.5" max="300" step="0.5" value="${p.weightKg}" /></div>
                <div class="field"><label for="infRate">${isAr ? 'الجرعة المستهدفة' : 'Target Dose Rate'}</label><input id="infRate" class="text-input mono" type="number" min="0.01" step="0.5" value="${f.targetRate}" /></div>
                <div class="field"><label for="infRateU">${isAr ? 'وحدة المعدل' : 'Rate Unit'}</label>
                  <select id="infRateU" class="text-input">
                    <option value="mcg_kg_min" ${f.rateUnit === 'mcg_kg_min' ? 'selected' : ''}>mcg / kg / min</option>
                    <option value="mcg_min" ${f.rateUnit === 'mcg_min' ? 'selected' : ''}>mcg / min</option>
                    <option value="mg_kg_hr" ${f.rateUnit === 'mg_kg_hr' ? 'selected' : ''}>mg / kg / hr</option>
                    <option value="mg_hr" ${f.rateUnit === 'mg_hr' ? 'selected' : ''}>mg / hr</option>
                    <option value="units_hr" ${f.rateUnit === 'units_hr' ? 'selected' : ''}>units / hr</option>
                  </select>
                </div>
                <div class="field" style="grid-column:1 / -1;"><label for="infDf">${isAr ? 'معامل التقطير (اختياري)' : 'Drop Factor (gtt/mL)'}</label>
                  <select id="infDf" class="text-input">
                    <option value="20" ${f.dropFactor === 20 ? 'selected' : ''}>20 gtt/mL (Macro)</option>
                    <option value="60" ${f.dropFactor === 60 ? 'selected' : ''}>60 gtt/mL (Micro)</option>
                  </select>
                </div>
              `}
            </div>
          </div>
        </div>`;
    }

    if (tab === 'age') {
      const a = st.ageCalc;
      return `
        <div class="panel-card">
          <div class="panel-head"><div class="panel-title-wrap"><span class="cat-dot violet"></span><h2 class="panel-title">${isAr ? 'حاسبة العمر الدقيق والخُدّج' : 'Age & Preterm Corrected Age'}</h2></div></div>
          <div class="panel-body">
            <div class="form-grid-2">
              <div class="field"><label for="aDob">${isAr ? 'تاريخ الميلاد' : 'Date of Birth'}</label><input id="aDob" class="text-input mono" type="date" value="${esc(a.dob)}" /></div>
              <div class="field"><label for="aRef">${isAr ? 'التاريخ المرجعي (افتراضي: اليوم)' : 'Reference Date (default today)'}</label><input id="aRef" class="text-input mono" type="date" value="${esc(a.ref)}" /></div>
              <div class="field" style="grid-column:1 / -1;">
                <label class="calc-check-row"><input id="aPreterm" type="checkbox" ${a.preterm ? 'checked' : ''} /> <span>${isAr ? 'مولود خديج (أقل من 37 أسبوع حمل)' : 'Born Preterm (<37 weeks gestation)'}</span></label>
              </div>
              ${a.preterm ? `<div class="field"><label for="aGa">${isAr ? 'العمر الحملي عند الولادة (أسابيع)' : 'Gestational Age at Birth (wks)'}</label><input id="aGa" class="text-input mono" type="number" min="22" max="36" step="1" value="${a.gaWeeks}" /></div>` : ''}
            </div>
          </div>
        </div>`;
    }

    if (tab === 'convert') {
      const cat = st.conv.category;
      const unitOpts = {
        weight: [['kg', 'kg'], ['lb', 'lb'], ['oz', 'oz'], ['g', 'g'], ['mg', 'mg'], ['mcg', 'mcg']],
        height: [['cm', 'cm'], ['m', 'm'], ['in', 'in'], ['ft', 'ft']],
        temp: [['c', '°C'], ['f', '°F'], ['k', 'K']],
        scr: [['mgdl', 'mg/dL'], ['umol', 'µmol/L']],
        bili: [['mgdl', 'mg/dL'], ['umol', 'µmol/L']],
        alb: [['gdl', 'g/dL'], ['gl', 'g/L']],
        glucose: [['mgdl', 'mg/dL'], ['mmol', 'mmol/L']],
      }[cat] || [];
      return `
        <div class="panel-card">
          <div class="panel-head"><div class="panel-title-wrap"><span class="cat-dot violet"></span><h2 class="panel-title">${isAr ? 'محول الوزن والوحدات المخبرية' : 'Weight & Lab Unit Converter'}</h2></div></div>
          <div class="panel-body">
            <div class="form-grid-2">
              <div class="field" style="grid-column:1 / -1;"><label for="cvCat">${isAr ? 'الفئة' : 'Measurement Type'}</label>
                <select id="cvCat" class="text-input">
                  <option value="weight" ${cat === 'weight' ? 'selected' : ''}>${isAr ? 'الوزن والجرعات (kg / lb / oz / g / mg / mcg)' : 'Weight & Mass (kg / lb / oz / g / mg / mcg)'}</option>
                  <option value="height" ${cat === 'height' ? 'selected' : ''}>${isAr ? 'الطول (cm / m / in / ft)' : 'Height (cm / m / in / ft)'}</option>
                  <option value="temp" ${cat === 'temp' ? 'selected' : ''}>${isAr ? 'درجة الحرارة (°C / °F / K)' : 'Temperature (°C / °F / K)'}</option>
                  <option value="scr" ${cat === 'scr' ? 'selected' : ''}>${isAr ? 'الكرياتينين (mg/dL ↔ µmol/L)' : 'Creatinine (mg/dL ↔ µmol/L)'}</option>
                  <option value="bili" ${cat === 'bili' ? 'selected' : ''}>${isAr ? 'البيليروبين (mg/dL ↔ µmol/L)' : 'Bilirubin (mg/dL ↔ µmol/L)'}</option>
                  <option value="alb" ${cat === 'alb' ? 'selected' : ''}>${isAr ? 'الألبومين (g/dL ↔ g/L)' : 'Albumin (g/dL ↔ g/L)'}</option>
                  <option value="glucose" ${cat === 'glucose' ? 'selected' : ''}>${isAr ? 'السكر بالدم (mg/dL ↔ mmol/L)' : 'Glucose (mg/dL ↔ mmol/L)'}</option>
                </select>
              </div>
              <div class="field"><label for="cvVal">${isAr ? 'القيمة' : 'Value'}</label><input id="cvVal" class="text-input mono" type="number" step="any" value="${st.conv.value}" /></div>
              <div class="field"><label for="cvUnit">${isAr ? 'من وحدة' : 'From Unit'}</label>
                <select id="cvUnit" class="text-input">
                  ${unitOpts.map(([k, lbl]) => `<option value="${k}" ${st.conv.fromUnit === k ? 'selected' : ''}>${lbl}</option>`).join('')}
                </select>
              </div>
            </div>
          </div>
        </div>`;
    }

    // Cost calculator inputs
    return `
      <div class="panel-card">
        <div class="panel-head"><div class="panel-title-wrap"><span class="cat-dot violet"></span><h2 class="panel-title">${isAr ? 'حساب سعر الوحدة والشهر والكورس' : 'EGP Pack Pricing Inputs'}</h2></div></div>
        <div class="panel-body">
          <div class="form-grid-2">
            <div class="field"><label for="pPrice">${isAr ? 'سعر العبوة (ج.م)' : 'Pack Price (EGP)'}</label><input id="pPrice" class="text-input mono" type="number" min="0" step="0.5" value="${st.cost.packPrice}" /></div>
            <div class="field"><label for="pUnits">${isAr ? 'عدد الوحدات بالعبوة' : 'Total Units in Pack'}</label><input id="pUnits" class="text-input mono" type="number" min="1" step="1" value="${st.cost.unitsInPack}" /></div>
            <div class="field"><label for="pStrips">${isAr ? 'عدد الشرائط بالعبوة' : 'Strips in Pack'}</label><input id="pStrips" class="text-input mono" type="number" min="1" step="1" value="${st.cost.stripsInPack}" /></div>
            <div class="field"><label for="pDaily">${isAr ? 'الجرعة اليومية (وحدة)' : 'Units Taken / Day'}</label><input id="pDaily" class="text-input mono" type="number" min="0.25" step="0.25" value="${st.cost.unitsPerDay}" /></div>
            <div class="field" style="grid-column:1 / -1;"><label for="pDays">${isAr ? 'مدة الكورس (يوم)' : 'Course Duration (days)'}</label><input id="pDays" class="text-input mono" type="number" min="1" max="365" step="1" value="${st.cost.courseDays}" /></div>
          </div>
        </div>
      </div>`;
  }

  function buildDrugLinkBarHtml() {
    const { esc, icon, fmtMoney, lang } = lastCtx;
    const d = st.linkedDrug;
    const isAr = lang() === 'ar';
    const pickerHtml = `
      <div class="calc-drug-picker hub-search-wrap">
        <div class="search-box" style="background:var(--bg-surface);height:38px;">
          ${icon('i-search', 'xs')}
          <input id="calcDrugSearch" type="text" dir="auto" autocomplete="off" placeholder="${esc(tr('linkPh'))}" />
        </div>
        <div class="autocomplete-menu hidden" id="calcDrugAcMenu"></div>
      </div>`;
    if (d) {
      return `
        <div class="calc-linked-stack">
          <div class="calc-linked-bar">
            <div class="calc-linked-info">
              <span class="calc-linked-ico">${icon('i-pill', 'xs')}</span>
              <div style="min-width:0;">
                <div class="calc-linked-title latin-field">${esc(d.trade_name)} ${d.arabic_name ? `<span class="muted" style="font-weight:400;">· ${esc(d.arabic_name)}</span>` : ''}</div>
                <div class="calc-linked-sub latin-field">${esc(d.active_ingredient || d.dosage_form || '—')} · ${fmtMoney(d.price)} EGP · ${d.pack_qty || '—'} ${esc(d.pack_unit || 'u')} (${d.strips || 1} str)</div>
              </div>
            </div>
            <div class="calc-linked-actions">
              <button type="button" class="btn btn-secondary btn-sm" id="calcDrugChange">${icon('i-search', 'xs')}<span>${isAr ? 'تغيير الدواء' : 'Change'}</span></button>
              <button type="button" class="btn btn-secondary btn-sm" id="calcDrugToDose">${esc(tr('useDose'))}</button>
              <button type="button" class="btn btn-secondary btn-sm" id="calcDrugToCost">${esc(tr('useCost'))}</button>
              <button type="button" class="btn btn-secondary btn-sm" id="calcDrugOpen">${esc(tr('openMono'))}</button>
              <button type="button" class="icon-btn bordered sm" id="calcDrugClear" title="${esc(tr('clearDrug'))}">${icon('i-x', 'xs')}</button>
            </div>
          </div>
          ${showLinkSearch ? pickerHtml : ''}
        </div>`;
    }
    return pickerHtml;
  }

  function updateLiveOutputs() {
    if (!lastCtx) return;
    const pills = document.getElementById('calcPatientPills');
    if (pills) pills.innerHTML = renderPatientPillsHtml();
    const res = document.getElementById('calcResultPane');
    if (res) res.innerHTML = buildResultHtml(st.tab);
    bindResultActions(pills);
    bindResultActions(res);
    saveState();
  }

  function bindResultActions(scope) {
    if (!scope) return;
    scope.querySelectorAll('[data-jump-tab]').forEach((b) => b.addEventListener('click', () => {
      st.tab = b.dataset.jumpTab;
      saveState();
      render(lastCtx);
    }));
    scope.querySelectorAll('[data-copy-calc]').forEach((b) => b.addEventListener('click', () => {
      lastCtx.copyText(buildCopySummary(b.dataset.copyCalc));
    }));
    scope.querySelectorAll('[data-send-bsa]').forEach((b) => b.addEventListener('click', () => {
      const bsaAll = calcBSA(st.patient.weightKg, st.patient.heightCm);
      const val = b.dataset.sendBsa === 'haycock' ? bsaAll.haycock : bsaAll.mosteller;
      st.dose.mode = 'bsa';
      st.dose.bsaOverride = roundTo(val, 2);
      st.tab = 'dose';
      saveState();
      lastCtx.toast(lastCtx.lang() === 'ar' ? `تم إرسال BSA (${fmt(val, 2)} m²) لحاسبة الجرعة` : `Sent BSA (${fmt(val, 2)} m²) to Dose Calculator`, 'success');
      render(lastCtx);
    }));
    scope.querySelectorAll('[data-use-wt-renal]').forEach((b) => b.addEventListener('click', () => {
      st.renal.wtBasis = b.dataset.useWtRenal;
      st.renal.subMode = 'adult';
      st.tab = 'renal';
      saveState();
      render(lastCtx);
    }));
    scope.querySelectorAll('[data-apply-age]').forEach((b) => b.addEventListener('click', () => {
      const ageVal = num(b.dataset.applyAge, st.patient.age);
      st.patient.age = ageVal >= 1 ? Math.floor(ageVal) : roundTo(ageVal, 2);
      st.renal.subMode = 'auto';
      saveState();
      lastCtx.toast(lastCtx.lang() === 'ar' ? `تم تحديث عمر المريض إلى ${st.patient.age} سنة` : `Patient age updated to ${st.patient.age} y`, 'success');
      render(lastCtx);
    }));
    scope.querySelectorAll('[data-apply-conv]').forEach((b) => b.addEventListener('click', () => {
      const val = num(b.dataset.val, 0);
      const kind = b.dataset.applyConv;
      if (kind === 'weight' && val > 0) st.patient.weightKg = val;
      else if (kind === 'height' && val > 0) st.patient.heightCm = val;
      else if (kind === 'scr' && val > 0) { st.patient.scr = val; st.patient.scrUnit = 'mgdl'; }
      saveState();
      lastCtx.toast(lastCtx.lang() === 'ar' ? 'تم تحديث بيانات المريض' : 'Patient profile updated', 'success');
      updateLiveOutputs();
    }));
  }

  function bindNum(id, getterSetter) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', () => {
      const v = parseFloat(el.value);
      if (Number.isFinite(v)) {
        getterSetter(v);
        updateLiveOutputs();
      }
    });
  }

  function render(ctx) {
    lastCtx = ctx;
    const { root, esc, icon, lang, toast, api, openDrug } = ctx;
    if (!root) return;
    const isAr = lang() === 'ar';
    const p = st.patient;

    root.innerHTML = `
      <div class="dir-header">
        <div>
          <h1>${esc(tr('title'))}</h1>
          <p class="muted">${esc(tr('sub'))}</p>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" id="calcResetBtn">${icon('i-refresh', 'xs')}<span>${esc(tr('resetBtn'))}</span></button>
      </div>

      <section class="calc-patient-bar" aria-label="${esc(tr('patientBarTitle'))}">
        <div class="calc-patient-head">
          <div class="calc-patient-title">${icon('i-user', 'xs')}<span>${esc(tr('patientBarTitle'))}</span><small class="muted">${esc(tr('patientBarHint'))}</small></div>
        </div>
        <div class="calc-patient-inputs">
          <label class="cp-field"><span>${esc(tr('ageLbl'))}</span><input id="cpAge" class="mono" type="number" min="0" max="120" step="1" value="${p.age}" /></label>
          <label class="cp-field"><span>${esc(tr('sexLbl'))}</span><select id="cpSex"><option value="male" ${p.sex === 'male' ? 'selected' : ''}>${esc(tr('male'))}</option><option value="female" ${p.sex === 'female' ? 'selected' : ''}>${esc(tr('female'))}</option></select></label>
          <label class="cp-field"><span>${esc(tr('wtLbl'))}</span><input id="cpWt" class="mono" type="number" min="0.5" max="350" step="0.5" value="${p.weightKg}" /></label>
          <label class="cp-field"><span>${esc(tr('htLbl'))}</span><input id="cpHt" class="mono" type="number" min="30" max="240" step="0.5" value="${p.heightCm}" /></label>
          <label class="cp-field"><span>${esc(tr('scrLbl'))} (${p.scrUnit === 'umol' ? 'µmol/L' : 'mg/dL'})</span><input id="cpScr" class="mono" type="number" min="0.05" step="0.05" value="${p.scr}" /></label>
        </div>
        <div class="calc-patient-pills" id="calcPatientPills">${renderPatientPillsHtml()}</div>
      </section>

      ${buildDrugLinkBarHtml()}

      <div class="seg-tabs calc-tabs-bar" role="tablist">
        ${TABS.map((tb) => `<button class="seg-tab${st.tab === tb.id ? ' active' : ''}" type="button" role="tab" aria-selected="${st.tab === tb.id}" data-calc-tab="${tb.id}">${icon(tb.icon, 'xs')}<span>${esc(tr(`t_${tb.id}`))}</span></button>`).join('')}
      </div>

      <div class="calc-grid">
        ${buildInputPanelHtml(st.tab)}
        <div class="calc-result-card" id="calcResultPane">${buildResultHtml(st.tab)}</div>
      </div>
    `;

    // Global bar bindings
    document.getElementById('calcResetBtn')?.addEventListener('click', () => {
      st = defaultState();
      saveState();
      toast(isAr ? 'تمت إعادة ضبط الحاسبات' : 'Calculators reset to defaults');
      render(ctx);
    });
    const syncField = (id, fn) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', () => {
        const v = parseFloat(el.value);
        if (Number.isFinite(v)) { fn(v); updateLiveOutputs(); }
      });
    };
    syncField('cpAge', (v) => { p.age = v; const rAge = document.getElementById('rAge'); if (rAge) rAge.value = v; const mAge = document.getElementById('mAge'); if (mAge) mAge.value = v; });
    syncField('cpWt', (v) => {
      p.weightKg = v;
      if (st.dose.usePatientWt) { const dWt = document.getElementById('dWt'); if (dWt) dWt.value = v; }
      if (st.dose.mode === 'bsa' && st.dose.bsaOverride <= 0) { const dBsa = document.getElementById('dBsa'); if (dBsa) dBsa.value = roundTo(calcBSA(p.weightKg, p.heightCm).mosteller, 2); }
      ['rWt', 'mWt', 'infWt'].forEach((id) => { const el = document.getElementById(id); if (el) el.value = v; });
    });
    syncField('cpHt', (v) => {
      p.heightCm = v;
      if (st.dose.mode === 'bsa' && st.dose.bsaOverride <= 0) { const dBsa = document.getElementById('dBsa'); if (dBsa) dBsa.value = roundTo(calcBSA(p.weightKg, p.heightCm).mosteller, 2); }
      ['rHt', 'mHt'].forEach((id) => { const el = document.getElementById(id); if (el) el.value = v; });
    });
    syncField('cpScr', (v) => { p.scr = v; ['rScr', 'mlScr'].forEach((id) => { const el = document.getElementById(id); if (el) el.value = v; }); });
    document.getElementById('cpSex')?.addEventListener('change', (e) => { p.sex = e.target.value; render(ctx); });

    // Linked drug bar actions
    document.getElementById('calcDrugChange')?.addEventListener('click', () => {
      showLinkSearch = !showLinkSearch;
      render(ctx);
      if (showLinkSearch) document.getElementById('calcDrugSearch')?.focus();
    });
    document.getElementById('calcDrugToDose')?.addEventListener('click', () => { applyDrugToDose(st.linkedDrug); st.tab = 'dose'; saveState(); render(ctx); });
    document.getElementById('calcDrugToCost')?.addEventListener('click', () => { applyDrugToCost(st.linkedDrug); st.tab = 'cost'; saveState(); render(ctx); });
    document.getElementById('calcDrugOpen')?.addEventListener('click', () => { if (st.linkedDrug) openDrug(st.linkedDrug.id); });
    document.getElementById('calcDrugClear')?.addEventListener('click', () => { st.linkedDrug = null; showLinkSearch = false; saveState(); render(ctx); });

    // Inline drug search picker (with race-condition guards, empty state & Enter support)
    const drugIn = document.getElementById('calcDrugSearch');
    if (drugIn) {
      let acActive = -1;
      const pickItem = async (item) => {
        if (!item) return;
        const myLinkSeq = ++linkSeq;
        const targetTab = st.tab === 'cost' ? 'cost' : 'dose';
        try {
          const det = await api('get_detail', { id: item.id });
          if (myLinkSeq !== linkSeq) return;
          linkDrug(det.detail || item, targetTab);
        } catch (_) {
          if (myLinkSeq !== linkSeq) return;
          linkDrug(item, targetTab);
        }
        toast(isAr ? `تم ربط ${item.trade_name}` : `Linked ${item.trade_name}`, 'success');
        render(ctx);
      };
      const renderAcMenu = () => {
        const menu = document.getElementById('calcDrugAcMenu');
        if (!menu) return;
        if (!acResults.length) {
          menu.classList.remove('hidden');
          menu.innerHTML = `<div class="ac-empty muted">${isAr ? 'لا توجد أدوية مطابقة.' : 'No matching drugs found.'}</div>`;
          return;
        }
        menu.classList.remove('hidden');
        menu.innerHTML = acResults.map((it, i) => `
          <div class="ac-item${i === acActive ? ' active' : ''}" data-calc-pick="${i}">
            <div class="ac-main">
              <span class="ac-title latin-field">${esc(it.trade_name)}</span>
              <span class="ac-sub latin-field">${esc(it.active_ingredient || '—')} · ${esc(it.dosage_form || it.form_category || '')} · ${ctx.fmtMoney(it.price)} EGP</span>
            </div>
            <span class="ac-kind kind-drug">+</span>
          </div>`).join('');
        menu.querySelectorAll('[data-calc-pick]').forEach((el) => el.addEventListener('mousedown', (e) => {
          e.preventDefault();
          pickItem(acResults[Number(el.dataset.calcPick)]);
        }));
      };
      drugIn.addEventListener('input', () => {
        clearTimeout(acTimer);
        const q = drugIn.value.trim();
        const menu = document.getElementById('calcDrugAcMenu');
        if (q.length < 2 || !ctx.hasDb()) { acResults = []; acActive = -1; menu?.classList.add('hidden'); return; }
        const mySeq = ++acSeq;
        acTimer = setTimeout(async () => {
          try {
            const res = await api('search', { q, mode: 'smart', limit: 8 });
            if (mySeq !== acSeq) return;
            acResults = res.items || [];
            acActive = acResults.length ? 0 : -1;
            renderAcMenu();
          } catch (_) {
            if (mySeq !== acSeq) return;
            acResults = [];
            acActive = -1;
            if (menu) {
              menu.classList.remove('hidden');
              menu.innerHTML = `<div class="ac-empty muted">${isAr ? 'تعذر البحث في قاعدة البيانات.' : 'Search failed — please try again.'}</div>`;
            }
          }
        }, 120);
      });
      drugIn.addEventListener('keydown', (e) => {
        const menu = document.getElementById('calcDrugAcMenu');
        if (!menu || menu.classList.contains('hidden')) return;
        if (e.key === 'ArrowDown' && acResults.length) {
          e.preventDefault();
          acActive = (acActive + 1) % acResults.length;
          renderAcMenu();
        } else if (e.key === 'ArrowUp' && acResults.length) {
          e.preventDefault();
          acActive = (acActive - 1 + acResults.length) % acResults.length;
          renderAcMenu();
        } else if (e.key === 'Enter' && acActive >= 0 && acResults[acActive]) {
          e.preventDefault();
          pickItem(acResults[acActive]);
        } else if (e.key === 'Escape') {
          menu.classList.add('hidden');
        }
      });
      drugIn.addEventListener('blur', () => setTimeout(() => document.getElementById('calcDrugAcMenu')?.classList.add('hidden'), 150));
    }

    // Tabs
    root.querySelectorAll('[data-calc-tab]').forEach((b) => b.addEventListener('click', () => {
      st.tab = b.dataset.calcTab;
      saveState();
      render(ctx);
    }));

    // Bind active panel inputs
    if (st.tab === 'dose') {
      const bindNumAllowEmpty = (id, setter) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('input', () => {
          const raw = el.value.trim();
          const v = raw === '' ? 0 : parseFloat(raw);
          if (Number.isFinite(v) && v >= 0) {
            setter(v);
            updateLiveOutputs();
          }
        });
      };
      root.querySelectorAll('[data-dose-mode]').forEach((b) => b.addEventListener('click', () => { st.dose.mode = b.dataset.doseMode; saveState(); render(ctx); }));
      root.querySelectorAll('[data-dose-preset]').forEach((b) => b.addEventListener('click', () => {
        const pr = DOSE_PRESETS[Number(b.dataset.dosePreset)];
        if (pr) {
          st.linkedDrug = null;
          showLinkSearch = false;
          st.dose.mode = 'weight';
          Object.assign(st.dose, { doseValue: pr.doseValue, perDay: pr.perDay, freq: pr.freq, formType: pr.formType, strengthMg: pr.strengthMg, strengthMl: pr.strengthMl, bottleMl: pr.bottleMl, maxSingleMg: pr.maxSingleMg, maxDailyMg: pr.maxDailyMg, courseDays: pr.courseDays, packPrice: 0, packQty: 0 });
          saveState();
          render(ctx);
        }
      }));
      document.getElementById('dSyncWt')?.addEventListener('click', () => { st.dose.usePatientWt = true; st.dose.weightKg = p.weightKg; saveState(); render(ctx); });
      document.getElementById('dSyncBsa')?.addEventListener('click', () => { st.dose.bsaOverride = 0; saveState(); render(ctx); });
      bindNum('dWt', (v) => {
        st.dose.usePatientWt = false;
        st.dose.weightKg = v;
        const lbl = document.querySelector('label[for="dWt"] .calc-sync-tag');
        if (lbl) lbl.outerHTML = `<button type="button" class="btn-link" id="dSyncWt">${isAr ? `استخدام وزن المريض (${p.weightKg})` : `Use patient (${p.weightKg} kg)`}</button>`;
        document.getElementById('dSyncWt')?.addEventListener('click', () => { st.dose.usePatientWt = true; st.dose.weightKg = p.weightKg; saveState(); render(ctx); });
      });
      bindNum('dBsa', (v) => { st.dose.bsaOverride = v; });
      bindNumAllowEmpty('dVal', (v) => { st.dose.doseValue = v; });
      bindNumAllowEmpty('dMaxS', (v) => { st.dose.maxSingleMg = v; });
      bindNumAllowEmpty('dMaxD', (v) => { st.dose.maxDailyMg = v; });
      bindNum('dDays', (v) => { st.dose.courseDays = Math.max(1, v); });
      bindNumAllowEmpty('dStrMg', (v) => { st.dose.strengthMg = v; });
      bindNumAllowEmpty('dStrMl', (v) => { st.dose.strengthMl = v; });
      bindNumAllowEmpty('dBottle', (v) => { st.dose.bottleMl = v; });
      bindNumAllowEmpty('dPackQty', (v) => { st.dose.packQty = v; });
      bindNumAllowEmpty('dPrice', (v) => { st.dose.packPrice = v; });
      document.getElementById('dBasis')?.addEventListener('change', (e) => { st.dose.perDay = e.target.value === 'day'; updateLiveOutputs(); });
      document.getElementById('dFreq')?.addEventListener('change', (e) => { st.dose.freq = Number(e.target.value); updateLiveOutputs(); });
      document.getElementById('dForm')?.addEventListener('change', (e) => { st.dose.formType = e.target.value; saveState(); render(ctx); });
    } else if (st.tab === 'renal') {
      root.querySelectorAll('[data-renal-mode]').forEach((b) => b.addEventListener('click', () => { st.renal.subMode = b.dataset.renalMode; saveState(); render(ctx); }));
      bindNum('rAge', (v) => { p.age = v; const cp = document.getElementById('cpAge'); if (cp) cp.value = v; });
      bindNum('rWt', (v) => { p.weightKg = v; const cp = document.getElementById('cpWt'); if (cp) cp.value = v; });
      bindNum('rHt', (v) => { p.heightCm = v; const cp = document.getElementById('cpHt'); if (cp) cp.value = v; });
      bindNum('rScr', (v) => { p.scr = v; const cp = document.getElementById('cpScr'); if (cp) cp.value = v; });
      document.getElementById('rSex')?.addEventListener('change', (e) => { p.sex = e.target.value; saveState(); render(ctx); });
      document.getElementById('rScrU')?.addEventListener('change', (e) => {
        const nextU = e.target.value;
        if (nextU !== p.scrUnit) {
          p.scr = nextU === 'umol' ? roundTo(p.scr * SCR_UMOL_PER_MGDL, 1) : roundTo(p.scr / SCR_UMOL_PER_MGDL, 2);
          p.scrUnit = nextU;
        }
        saveState();
        render(ctx);
      });
      document.getElementById('rBasis')?.addEventListener('change', (e) => { st.renal.wtBasis = e.target.value; updateLiveOutputs(); });
    } else if (st.tab === 'bsa' || st.tab === 'bmi') {
      bindNum('mWt', (v) => { p.weightKg = v; const cp = document.getElementById('cpWt'); if (cp) cp.value = v; });
      bindNum('mHt', (v) => { p.heightCm = v; const cp = document.getElementById('cpHt'); if (cp) cp.value = v; });
      bindNum('mAge', (v) => { p.age = v; const cp = document.getElementById('cpAge'); if (cp) cp.value = v; });
      document.getElementById('mSex')?.addEventListener('change', (e) => { p.sex = e.target.value; saveState(); render(ctx); });
    } else if (st.tab === 'child') {
      bindNum('cpBili', (v) => { p.bili = v; });
      bindNum('cpAlb', (v) => { p.alb = v; });
      bindNum('cpInr', (v) => { p.inr = v; });
      document.getElementById('cpBiliU')?.addEventListener('change', (e) => {
        const nu = e.target.value;
        if (nu !== p.biliUnit) { p.bili = nu === 'umol' ? roundTo(p.bili * BILI_UMOL_PER_MGDL, 1) : roundTo(p.bili / BILI_UMOL_PER_MGDL, 2); p.biliUnit = nu; }
        saveState(); render(ctx);
      });
      document.getElementById('cpAlbU')?.addEventListener('change', (e) => {
        const nu = e.target.value;
        if (nu !== p.albUnit) { p.alb = nu === 'gl' ? roundTo(p.alb * 10, 1) : roundTo(p.alb / 10, 2); p.albUnit = nu; }
        saveState(); render(ctx);
      });
      document.getElementById('cpAsc')?.addEventListener('change', (e) => { st.child.ascites = Number(e.target.value); updateLiveOutputs(); });
      document.getElementById('cpEnc')?.addEventListener('change', (e) => { st.child.enceph = Number(e.target.value); updateLiveOutputs(); });
    } else if (st.tab === 'meld') {
      bindNum('mlBili', (v) => { p.bili = v; });
      bindNum('mlInr', (v) => { p.inr = v; });
      bindNum('mlScr', (v) => { p.scr = v; const cp = document.getElementById('cpScr'); if (cp) cp.value = v; });
      bindNum('mlNa', (v) => { p.sodium = v; });
      bindNum('mlAlb', (v) => { p.alb = v; });
      document.getElementById('mlSex')?.addEventListener('change', (e) => { p.sex = e.target.value; saveState(); render(ctx); });
      document.getElementById('mlDial')?.addEventListener('change', (e) => { st.meld.dialysis = e.target.checked; updateLiveOutputs(); });
    } else if (st.tab === 'infusion') {
      root.querySelectorAll('[data-inf-mode]').forEach((b) => b.addEventListener('click', () => { st.infusion.mode = b.dataset.infMode; saveState(); render(ctx); }));
      bindNum('infVol', (v) => { st.infusion.volumeMl = v; });
      bindNum('infHr', (v) => { st.infusion.hours = v; });
      bindNum('infMin', (v) => { st.infusion.minutes = v; });
      bindNum('infAmt', (v) => { st.infusion.drugAmount = v; });
      bindNum('infBag', (v) => { st.infusion.bagMl = v; });
      bindNum('infWt', (v) => { p.weightKg = v; const cp = document.getElementById('cpWt'); if (cp) cp.value = v; });
      bindNum('infRate', (v) => { st.infusion.targetRate = v; });
      document.getElementById('infDf')?.addEventListener('change', (e) => { st.infusion.dropFactor = Number(e.target.value); updateLiveOutputs(); });
      document.getElementById('infUnit')?.addEventListener('change', (e) => { st.infusion.drugUnit = e.target.value; updateLiveOutputs(); });
      document.getElementById('infRateU')?.addEventListener('change', (e) => { st.infusion.rateUnit = e.target.value; updateLiveOutputs(); });
    } else if (st.tab === 'age') {
      document.getElementById('aDob')?.addEventListener('change', (e) => { st.ageCalc.dob = e.target.value; updateLiveOutputs(); });
      document.getElementById('aRef')?.addEventListener('change', (e) => { st.ageCalc.ref = e.target.value; updateLiveOutputs(); });
      document.getElementById('aPreterm')?.addEventListener('change', (e) => { st.ageCalc.preterm = e.target.checked; saveState(); render(ctx); });
      bindNum('aGa', (v) => { st.ageCalc.gaWeeks = clamp(v, 22, 36); });
    } else if (st.tab === 'convert') {
      document.getElementById('cvCat')?.addEventListener('change', (e) => {
        const nextCat = e.target.value;
        st.conv.category = nextCat;
        const defaults = { weight: ['kg', p.weightKg], height: ['cm', p.heightCm], temp: ['c', 37], scr: [p.scrUnit, p.scr], bili: [p.biliUnit, p.bili], alb: [p.albUnit, p.alb], glucose: ['mgdl', 110] };
        const [u, val] = defaults[nextCat] || ['kg', 1];
        st.conv.fromUnit = u;
        st.conv.value = val;
        saveState();
        render(ctx);
      });
      bindNum('cvVal', (v) => { st.conv.value = v; });
      document.getElementById('cvUnit')?.addEventListener('change', (e) => { st.conv.fromUnit = e.target.value; updateLiveOutputs(); });
    } else if (st.tab === 'cost') {
      bindNum('pPrice', (v) => { st.cost.packPrice = v; });
      bindNum('pUnits', (v) => { st.cost.unitsInPack = Math.max(1, v); });
      bindNum('pStrips', (v) => { st.cost.stripsInPack = Math.max(1, v); });
      bindNum('pDaily', (v) => { st.cost.unitsPerDay = Math.max(0, v); });
      bindNum('pDays', (v) => { st.cost.courseDays = Math.max(1, v); });
    }

    bindResultActions(document.getElementById('calcPatientPills'));
    bindResultActions(document.getElementById('calcResultPane'));
  }

  return {
    render,
    linkDrug,
    math: {
      calcBSA,
      calcIBW,
      calcBMI,
      calcRenalAdult,
      calcRenalPed,
      calcDose,
      calcChildPugh,
      calcMeld,
      calcInfusion,
      calcAge,
      convertUnits,
      calcCost,
      parseDrugStrength,
      matchDoseRule,
      extractDosageExcerpt,
    },
  };
});
