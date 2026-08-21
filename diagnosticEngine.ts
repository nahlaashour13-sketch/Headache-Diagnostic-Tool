import { 
  Answer, 
  DiagnosticEngineResult, 
  DiagnosticEvaluation, 
  CriterionEvaluation, 
  RedFlagEvaluation, 
  CriterionStatus, 
  DiagnosticStatus, 
  Localized,
  NormalizedClinicalState,
  Snoop10StructuredState,
  Snoop10Value
} from './types';
import { ICHD3_DIAGNOSTIC_CRITERIA } from './diagnosticCriteria';

/**
 * Construct authoritative normalized clinical state for SNOOP10 and key phenotype variables.
 * Single source of truth across the diagnostic engine, AI analysis, and presentation layers.
 */
export function buildNormalizedClinicalState(canonicalAnswers: Answer): NormalizedClinicalState {
  // General Neurological Aura
  const rawHasAura = canonicalAnswers.has_aura !== undefined ? String(canonicalAnswers.has_aura).toLowerCase() : undefined;
  let auraState: 'YES' | 'NO' | 'UNKNOWN' = 'UNKNOWN';
  if (rawHasAura === 'yes' || rawHasAura === 'true' || canonicalAnswers.has_aura === true) {
    auraState = 'YES';
  } else if (rawHasAura === 'no' || rawHasAura === 'false' || rawHasAura === 'none' || canonicalAnswers.has_aura === false) {
    auraState = 'NO';
  } else if (rawHasAura === 'unknown') {
    auraState = 'UNKNOWN';
  }

  // 1. SNOOP10: Thunderclap / Sudden Onset (<1 min)
  const rawThunderclap = canonicalAnswers.thunderclap_onset !== undefined ? String(canonicalAnswers.thunderclap_onset).toLowerCase() : undefined;
  let thunderclapState: Snoop10Value = 'UNKNOWN';
  if (rawThunderclap === 'yes' || rawThunderclap === 'true' || canonicalAnswers.thunderclap_onset === true) {
    thunderclapState = 'YES';
  } else if (rawThunderclap === 'no' || rawThunderclap === 'false' || canonicalAnswers.thunderclap_onset === false) {
    thunderclapState = 'NO';
  } else if (rawThunderclap === 'unknown') {
    thunderclapState = 'UNKNOWN';
  }

  // 2. SNOOP10: Systemic Symptoms / Immunosuppression / Cancer History
  const rawSystemic = canonicalAnswers.red_flag_systemic_symptoms !== undefined ? String(canonicalAnswers.red_flag_systemic_symptoms).toLowerCase() : undefined;
  let systemicState: Snoop10Value = 'UNKNOWN';
  if (rawSystemic === 'yes' || rawSystemic === 'true' || canonicalAnswers.red_flag_systemic_symptoms === true) {
    systemicState = 'YES';
  } else if (rawSystemic === 'no' || rawSystemic === 'false' || canonicalAnswers.red_flag_systemic_symptoms === false) {
    systemicState = 'NO';
  } else if (rawSystemic === 'unknown') {
    systemicState = 'UNKNOWN';
  }

  // 3. SNOOP10: Persistent Neurological Deficits
  const rawNeuro = canonicalAnswers.red_flag_neuro_deficits !== undefined ? String(canonicalAnswers.red_flag_neuro_deficits).toLowerCase() : undefined;
  let neuroDeficitState: Snoop10Value = 'UNKNOWN';
  if (rawNeuro === 'yes' || rawNeuro === 'true' || canonicalAnswers.red_flag_neuro_deficits === true) {
    neuroDeficitState = 'YES';
  } else if (rawNeuro === 'no' || rawNeuro === 'false' || canonicalAnswers.red_flag_neuro_deficits === false) {
    neuroDeficitState = 'NO';
  } else if (rawNeuro === 'unknown') {
    neuroDeficitState = 'UNKNOWN';
  }

  // 4. SNOOP10: Positional Impact (Low CSF pressure vs High ICP)
  const rawPositional = canonicalAnswers.positional_headache_pattern !== undefined ? String(canonicalAnswers.positional_headache_pattern).toLowerCase() : undefined;
  let positionalState: Snoop10Value = 'UNKNOWN';
  if (rawPositional === 'low_pressure_pattern' || rawPositional === 'high_pressure_pattern' || rawPositional === 'yes' || rawPositional === 'true') {
    positionalState = 'YES';
  } else if (rawPositional === 'none' || rawPositional === 'cervicogenic_pattern' || rawPositional === 'no' || rawPositional === 'false') {
    positionalState = 'NO';
  } else if (rawPositional === 'unknown') {
    positionalState = 'UNKNOWN';
  }

  // 5. SNOOP10: Valsalva / Exertional Trigger
  const rawValsalva = canonicalAnswers.valsalva_cough_trigger !== undefined ? String(canonicalAnswers.valsalva_cough_trigger).toLowerCase() : undefined;
  let valsalvaState: Snoop10Value = 'UNKNOWN';
  if (rawValsalva === 'yes' || rawValsalva === 'true' || canonicalAnswers.valsalva_cough_trigger === true) {
    valsalvaState = 'YES';
  } else if (rawValsalva === 'no' || rawValsalva === 'false' || canonicalAnswers.valsalva_cough_trigger === false) {
    valsalvaState = 'NO';
  } else if (rawValsalva === 'unknown') {
    valsalvaState = 'UNKNOWN';
  }

  // 6. SNOOP10: Giant Cell Arteritis / Jaw Claudication (Age > 50)
  const ageNum = canonicalAnswers.age !== undefined && canonicalAnswers.age !== null ? Number(canonicalAnswers.age) : undefined;
  const rawJaw = canonicalAnswers.red_flag_jaw_claudication !== undefined ? String(canonicalAnswers.red_flag_jaw_claudication).toLowerCase() : undefined;
  let jawClaudicationState: Snoop10Value = 'UNKNOWN';
  if (rawJaw === 'yes' || rawJaw === 'true' || canonicalAnswers.red_flag_jaw_claudication === true) {
    jawClaudicationState = 'YES';
  } else if (ageNum !== undefined && ageNum <= 50) {
    jawClaudicationState = 'NO'; // Confirmed negative / not applicable for younger patients
  } else if (rawJaw === 'no' || rawJaw === 'false' || canonicalAnswers.red_flag_jaw_claudication === false) {
    jawClaudicationState = 'NO';
  } else if (rawJaw === 'unknown') {
    jawClaudicationState = 'UNKNOWN';
  }

  // 7. SNOOP10: Older Age of Onset >50
  const onsetAgeNum = canonicalAnswers.headache_onset_age !== undefined && canonicalAnswers.headache_onset_age !== null ? Number(canonicalAnswers.headache_onset_age) : undefined;
  let olderOnsetAgeState: Snoop10Value = 'UNKNOWN';
  if (ageNum !== undefined && onsetAgeNum !== undefined && ageNum >= 50 && onsetAgeNum >= 50) {
    olderOnsetAgeState = 'YES';
  } else if ((ageNum !== undefined && ageNum < 50) || (onsetAgeNum !== undefined && onsetAgeNum < 50)) {
    olderOnsetAgeState = 'NO';
  }

  // 8. SNOOP10: Motor Aura / Prolonged Aura
  const rawMotor = canonicalAnswers.aura_motor !== undefined ? String(canonicalAnswers.aura_motor).toLowerCase() : undefined;
  const rawDuration = canonicalAnswers.aura_duration !== undefined ? String(canonicalAnswers.aura_duration).toLowerCase() : undefined;
  let motorAuraState: Snoop10Value = 'UNKNOWN';
  if (rawMotor === 'yes' || rawMotor === 'true' || rawDuration === '>60min' || canonicalAnswers.aura_motor === true) {
    motorAuraState = 'YES';
  } else if (auraState === 'NO') {
    motorAuraState = 'NO';
  } else if (auraState === 'YES' && (rawMotor === 'no' || rawMotor === 'false' || canonicalAnswers.aura_motor === false) && (rawDuration === '<5min' || rawDuration === '5-60min')) {
    motorAuraState = 'NO';
  }

  // Structured ICHD-3 Aura Criterion C features
  const rawGradual = canonicalAnswers.auraGradualSpread !== undefined ? String(canonicalAnswers.auraGradualSpread).toLowerCase() : canonicalAnswers.aura_gradual_spread !== undefined ? String(canonicalAnswers.aura_gradual_spread).toLowerCase() : undefined;
  let auraGradualSpread: 'YES' | 'NO' | 'UNKNOWN' | undefined = undefined;
  if (rawGradual === 'yes' || rawGradual === 'true' || canonicalAnswers.auraGradualSpread === true) {
    auraGradualSpread = 'YES';
  } else if (rawGradual === 'no' || rawGradual === 'false' || canonicalAnswers.auraGradualSpread === false) {
    auraGradualSpread = 'NO';
  } else if (rawGradual === 'unknown') {
    auraGradualSpread = 'UNKNOWN';
  }

  const rawSuccessive = canonicalAnswers.auraSuccessiveSymptoms !== undefined ? String(canonicalAnswers.auraSuccessiveSymptoms).toLowerCase() : canonicalAnswers.aura_successive_symptoms !== undefined ? String(canonicalAnswers.aura_successive_symptoms).toLowerCase() : undefined;
  let auraSuccessiveSymptoms: 'YES' | 'NO' | 'UNKNOWN' | undefined = undefined;
  if (rawSuccessive === 'yes' || rawSuccessive === 'true' || canonicalAnswers.auraSuccessiveSymptoms === true) {
    auraSuccessiveSymptoms = 'YES';
  } else if (rawSuccessive === 'no' || rawSuccessive === 'false' || canonicalAnswers.auraSuccessiveSymptoms === false) {
    auraSuccessiveSymptoms = 'NO';
  } else if (rawSuccessive === 'unknown') {
    auraSuccessiveSymptoms = 'UNKNOWN';
  }

  const rawPositive = canonicalAnswers.auraPositiveSymptom !== undefined ? String(canonicalAnswers.auraPositiveSymptom).toLowerCase() : canonicalAnswers.aura_positive_symptom !== undefined ? String(canonicalAnswers.aura_positive_symptom).toLowerCase() : undefined;
  let auraPositiveSymptom: 'YES' | 'NO' | 'UNKNOWN' | undefined = undefined;
  if (rawPositive === 'yes' || rawPositive === 'true' || canonicalAnswers.auraPositiveSymptom === true) {
    auraPositiveSymptom = 'YES';
  } else if (rawPositive === 'no' || rawPositive === 'false' || canonicalAnswers.auraPositiveSymptom === false) {
    auraPositiveSymptom = 'NO';
  } else if (rawPositive === 'unknown') {
    auraPositiveSymptom = 'UNKNOWN';
  }

  const rawUnilateral = canonicalAnswers.auraUnilateralSymptom !== undefined ? String(canonicalAnswers.auraUnilateralSymptom).toLowerCase() : canonicalAnswers.aura_unilateral_symptom !== undefined ? String(canonicalAnswers.aura_unilateral_symptom).toLowerCase() : undefined;
  let auraUnilateralSymptom: 'YES' | 'NO' | 'UNKNOWN' | undefined = undefined;
  if (rawUnilateral === 'yes' || rawUnilateral === 'true' || canonicalAnswers.auraUnilateralSymptom === true) {
    auraUnilateralSymptom = 'YES';
  } else if (rawUnilateral === 'no' || rawUnilateral === 'false' || canonicalAnswers.auraUnilateralSymptom === false) {
    auraUnilateralSymptom = 'NO';
  } else if (rawUnilateral === 'unknown') {
    auraUnilateralSymptom = 'UNKNOWN';
  }

  const snoop10: Snoop10StructuredState = {
    thunderclap: thunderclapState,
    systemicSymptoms: systemicState,
    persistentNeurologicalDeficits: neuroDeficitState,
    positionalImpact: positionalState,
    valsalvaExertionalTrigger: valsalvaState,
    jawClaudication: jawClaudicationState,
    olderOnsetAge: olderOnsetAgeState,
    motorAura: motorAuraState,
  };

  return {
    aura: auraState,
    auraGradualSpread,
    auraSuccessiveSymptoms,
    auraPositiveSymptom,
    auraUnilateralSymptom,
    snoop10,
    thunderclap: thunderclapState,
    systemicSymptoms: systemicState,
    persistentNeurologicalDeficit: neuroDeficitState,
    positionalTrigger: positionalState,
    valsalvaTrigger: valsalvaState,
    jawClaudication: jawClaudicationState,
    olderOnsetAge: olderOnsetAgeState,
    motorAura: motorAuraState,
    headacheFrequency: canonicalAnswers.headache_frequency as string | number | undefined,
    severityVAS: canonicalAnswers.severity_vas as string | number | undefined,
    attackDuration: canonicalAnswers.duration as string | undefined,
  };
}

/**
 * Deterministic Clinical Diagnostic Engine for ICHD-3 Criteria.
 * 
 * STRICT CLINICAL DIRECTIVES:
 * 1. Missing or uncollected information MUST NOT be interpreted as absent or false.
 * 2. Headache days/month != lifetime number of attacks. Criterion A requires >= 5 lifetime attacks.
 * 3. Duration > 72 hours does NOT satisfy ICHD-3 1.1 Criterion B (4-72 hours).
 * 4. Pain characteristics (Criterion C) & associated symptoms (Criterion D) must strictly differentiate
 *    between confirmed true, confirmed false, and unknown/uncaptured features.
 * 5. Uncollected ICHD-3 criteria (e.g. gradual aura spread over >=5m, prospective 3-cycle menstrual diary)
 *    must be explicitly marked as 'unknown' and tracked in missingInformationList.
 * 6. Do NOT use >=10 medication days/month as a universal MOH threshold without structured drug class
 *    breakdown (triptan/combination vs simple NSAID) and duration >3 months.
 */

export function evaluateHeadacheDiagnostic(answers: Answer): DiagnosticEngineResult {
  const evaluations: DiagnosticEvaluation[] = [
    evaluateMigraineWithoutAura(answers),
    evaluateMigraineWithAura(answers),
    evaluateChronicMigraine(answers),
    evaluateMedicationOveruseHeadache(answers),
    evaluatePureMenstrualMigraine(answers),
    evaluateMenstruallyRelatedMigraine(answers),
    evaluateProbableMigraineWithoutAura(answers)
  ];

  const redFlags = evaluateRedFlags(answers);

  // Filter primary candidates (fulfilled or partial), prioritizing fully fulfilled diagnoses over partial ones
  const primaryCandidates = evaluations
    .filter(e => e.overallStatus === 'fulfilled' || e.overallStatus === 'partial')
    .sort((a, b) => {
      if (a.overallStatus === 'fulfilled' && b.overallStatus !== 'fulfilled') return -1;
      if (b.overallStatus === 'fulfilled' && a.overallStatus !== 'fulfilled') return 1;
      return b.fulfilledCriteriaCount - a.fulfilledCriteriaCount;
    });

  const summary = generateEngineSummary(evaluations, redFlags);

  return {
    evaluations,
    redFlags,
    primaryCandidates,
    summary
  };
}

export const evaluateHeadacheAnswers = evaluateHeadacheDiagnostic;

// -------------------------------------------------------------------------
// 1.1 MIGRAINE WITHOUT AURA (ICHD-3 1.1)
// -------------------------------------------------------------------------
function evaluateMigraineWithoutAura(answers: Answer): DiagnosticEvaluation {
  const def = ICHD3_DIAGNOSTIC_CRITERIA['1.1'];
  const criteriaEvaluations: CriterionEvaluation[] = [];

  // -----------------------------------------------------------------------
  // Criterion A: At least 5 attacks fulfilling criteria B–D
  // -----------------------------------------------------------------------
  const lifetimeAttacks = (answers.lifetime_headache_attacks || answers.lifetime_attacks || answers.attack_count) as string | number | undefined;
  let statusA: CriterionStatus = 'unknown';
  let evidenceA: Localized<string> = {
    en: 'Exact lifetime attack count is not explicitly captured in questionnaire. Monthly frequency is not equivalent to lifetime attack count.',
    ar: 'عدد نوبات الصداع التراكمي خلال العمر غير مجمع بشكل صريح في الاستبيان. تكرار الصداع الشهري لا يكافئ عدد النوبات طوال العمر.'
  };
  let missingA: Localized<string> | undefined = {
    en: 'Explicit confirmation of at least 5 lifetime attacks fulfilling criteria B-D',
    ar: 'تأكيد صريح لتعرض المريض لـ ٥ نوبات صداع على الأقل طوال حياته تلبي المعايير ب-د'
  };

  if (lifetimeAttacks !== undefined) {
    const valStr = String(lifetimeAttacks).toLowerCase();
    const numVal = Number(lifetimeAttacks);
    if (!isNaN(numVal) ? numVal >= 5 : (valStr.includes('>=5') || valStr.includes('5_or_more') || valStr.includes('5_to_9') || valStr.includes('10_or_more') || valStr.includes('yes') || valStr.includes('5+'))) {
      statusA = 'fulfilled';
      evidenceA = {
        en: `Reported lifetime attack count is at least 5 attacks (${lifetimeAttacks}), fulfilling Criterion A.`,
        ar: `عدد نوبات الصداع طوال العمر المبلّغ عنه هو ٥ نوبات على الأقل (${lifetimeAttacks})، مما يلبي المعيار أ.`
      };
      missingA = undefined;
    } else if (!isNaN(numVal) ? numVal < 5 : (valStr.includes('<5') || valStr.includes('1_to_4') || valStr === 'no')) {
      statusA = 'not_fulfilled';
      evidenceA = {
        en: `Reported lifetime attack count (${lifetimeAttacks}) is less than the required 5 attacks for ICHD-3 1.1.`,
        ar: `عدد نوبات الصداع طوال العمر المبلّغ عنه (${lifetimeAttacks}) أقل من ٥ نوبات المطلوبة حسب المعيار أ.`
      };
      missingA = undefined;
    }
  }

  criteriaEvaluations.push({
    id: '1.1_criterion_A_eval',
    criterionId: '1.1_criterion_A',
    code: 'A',
    status: statusA,
    evidence: evidenceA,
    missingInformation: missingA
  });

  // -----------------------------------------------------------------------
  // Criterion B: Duration 4–72 hours (untreated or unsuccessfully treated)
  // -----------------------------------------------------------------------
  const duration = answers.duration as string | undefined;
  let statusB: CriterionStatus = 'unknown';
  let evidenceB: Localized<string> = { en: 'Attack duration not specified.', ar: 'مدة النوبة غير محددة.' };
  let missingB: Localized<string> | undefined = { en: 'Untreated attack duration', ar: 'مدة النوبة غير المعالجة' };

  if (duration) {
    if (duration === '4-72hr') {
      statusB = 'fulfilled';
      evidenceB = {
        en: 'Typical untreated attack duration is 4 to 72 hours (1-3 days), fulfilling Criterion B.',
        ar: 'مدة النوبة غير المعالجة تقع بين ٤ إلى ٧٢ ساعة (من يوم إلى ٣ أيام)، مما يلبي المعيار ب.'
      };
      missingB = undefined;
    } else if (duration === '>72hr') {
      statusB = 'not_fulfilled';
      evidenceB = {
        en: 'Attack duration >72 hours exceeds standard ICHD-3 1.1 Criterion B limit (4–72 hours). May represent status migrainosus.',
        ar: 'مدة النوبة أكثر من ٧٢ ساعة تتجاوز الحد الأقصى للمعيار ب في التصنيف القياسي (٤-٧٢ ساعة).'
      };
      missingB = undefined;
    } else if (duration === '<30min' || duration === '30min-4hr') {
      statusB = 'not_fulfilled';
      evidenceB = {
        en: `Attack duration reported as ${duration}, which is shorter than the 4-hour threshold for adult ICHD-3 1.1.`,
        ar: `تم الإبلاغ عن مدة نوبة أقل من ٤ ساعات، وهي أقصر من الحد الأدنى القياسي لـ ICHD-3 1.1.`
      };
      missingB = undefined;
    }
  }

  criteriaEvaluations.push({
    id: '1.1_criterion_B_eval',
    criterionId: '1.1_criterion_B',
    code: 'B',
    status: statusB,
    evidence: evidenceB,
    missingInformation: missingB
  });

  // -----------------------------------------------------------------------
  // Criterion C: At least TWO of the 4 pain characteristics:
  // 1) Unilateral location
  // 2) Pulsating quality
  // 3) Moderate or severe intensity (VAS >= 4)
  // 4) Aggravation by or causing avoidance of routine physical activity
  // -----------------------------------------------------------------------
  const locationRaw = answers.location;
  const locationArr = Array.isArray(locationRaw) ? locationRaw : (typeof locationRaw === 'string' ? [locationRaw] : undefined);
  
  const qualityRaw = answers.quality;
  const qualityArr = Array.isArray(qualityRaw) ? qualityRaw : (typeof qualityRaw === 'string' ? [qualityRaw] : undefined);
  const vas = answers.severity_vas !== undefined && answers.severity_vas !== null ? Number(answers.severity_vas) : undefined;
  const aggravation = answers.aggravation_activity as string | undefined;

  // 3-state evaluation for each feature: 'true' | 'false' | 'unknown'
  let unilateralState: 'true' | 'false' | 'unknown' = 'unknown';
  if (locationArr !== undefined) {
    if (locationArr.includes('unilateral')) {
      unilateralState = 'true';
    } else if (locationArr.includes('bilateral') && !locationArr.includes('unilateral')) {
      unilateralState = 'false';
    } else {
      // Anatomical location labels (temporal, periorbital, frontal, occipital, unknown) do NOT prove laterality
      unilateralState = 'unknown';
    }
  }

  let pulsatingState: 'true' | 'false' | 'unknown' = 'unknown';
  if (qualityArr !== undefined) {
    if (qualityArr.includes('pulsating')) {
      pulsatingState = 'true';
    } else if (qualityArr.includes('unknown')) {
      pulsatingState = 'unknown';
    } else if (qualityArr.length > 0) {
      pulsatingState = 'false';
    } else {
      pulsatingState = 'unknown';
    }
  }

  let severityState: 'true' | 'false' | 'unknown' = 'unknown';
  if (vas !== undefined && !isNaN(vas)) {
    if (vas >= 4) {
      severityState = 'true';
    } else {
      severityState = 'false';
    }
  }

  let aggravationState: 'true' | 'false' | 'unknown' = 'unknown';
  if (aggravation !== undefined) {
    if (aggravation === 'yes') {
      aggravationState = 'true';
    } else if (aggravation === 'no') {
      aggravationState = 'false';
    } else {
      aggravationState = 'unknown';
    }
  }

  const cFeatures = [
    { nameEn: 'Unilateral location', nameAr: 'موقع أحادي الجانب', state: unilateralState },
    { nameEn: 'Pulsating quality', nameAr: 'طبيعة نابضة', state: pulsatingState },
    { nameEn: 'Moderate/severe intensity (VAS >= 4)', nameAr: 'شدة متوسطة إلى شديدة', state: severityState },
    { nameEn: 'Aggravated by routine physical activity', nameAr: 'يتفاقم بالنشاط البدني الروتيني', state: aggravationState },
  ];

  const confirmedPositiveFeatures = cFeatures.filter(f => f.state === 'true').length;
  const confirmedNegativeFeatures = cFeatures.filter(f => f.state === 'false').length;
  const unknownFeatures = cFeatures.filter(f => f.state === 'unknown').length;
  const maxPossiblePositives = confirmedPositiveFeatures + unknownFeatures;

  const cDetailsEn = cFeatures.map(f => `${f.nameEn}: ${f.state.toUpperCase()}`);
  const cDetailsAr = cFeatures.map(f => `${f.nameAr}: ${f.state === 'true' ? 'موجود' : f.state === 'false' ? 'غير موجود' : 'غير محدد'}`);

  const missingCFeaturesEn = cFeatures.filter(f => f.state === 'unknown').map(f => f.nameEn);
  const missingCFeaturesAr = cFeatures.filter(f => f.state === 'unknown').map(f => f.nameAr);

  let statusC: CriterionStatus = 'unknown';
  let missingC: Localized<string> | undefined;

  if (confirmedPositiveFeatures >= 2) {
    statusC = 'fulfilled';
  } else if (maxPossiblePositives < 2) {
    statusC = 'not_fulfilled';
  } else if (confirmedPositiveFeatures === 1) {
    statusC = 'partial';
    missingC = {
      en: `1/4 features confirmed positive. Missing/unknown features: ${missingCFeaturesEn.join(', ')}`,
      ar: `صفة واحدة مؤكدة إيجابياً. الصفات المفقودة/غير المحددة: ${missingCFeaturesAr.join('، ')}`
    };
  } else {
    statusC = 'unknown';
    missingC = {
      en: `Uncollected pain characteristics: ${missingCFeaturesEn.join(', ')}`,
      ar: `خصائص الألم غير المجمعة: ${missingCFeaturesAr.join('، ')}`
    };
  }

  criteriaEvaluations.push({
    id: '1.1_criterion_C_eval',
    criterionId: '1.1_criterion_C',
    code: 'C',
    status: statusC,
    evidence: {
      en: `Pain characteristics evaluated (${confirmedPositiveFeatures} confirmed true, ${confirmedNegativeFeatures} confirmed false, ${unknownFeatures} unknown; Max possible: ${maxPossiblePositives}): ${cDetailsEn.join('; ')}.`,
      ar: `تقييم خصائص الألم (${confirmedPositiveFeatures} مؤكد، ${confirmedNegativeFeatures} غير مؤكد، ${unknownFeatures} غير محدد؛ الأقصى الممكن: ${maxPossiblePositives}): ${cDetailsAr.join('؛ ')}.`
    },
    missingInformation: missingC
  });

  // -----------------------------------------------------------------------
  // Criterion D: During headache at least ONE of:
  // 1) Nausea AND/OR vomiting
  // 2) Photophobia AND phonophobia
  // -----------------------------------------------------------------------
  const nausea = answers.nausea_vomiting as string | undefined;
  const photoPhono = answers.photophobia_phonophobia as string | undefined;

  let giFeatureTrue = false;
  let giFeatureFalse = false;
  let giFeatureUnknown = true;

  if (nausea !== undefined) {
    giFeatureUnknown = false;
    if (nausea === 'nausea_only' || nausea === 'vomiting') {
      giFeatureTrue = true;
    } else if (nausea === 'no') {
      giFeatureFalse = true;
    }
  }

  let sensoryFeatureTrue = false;
  let sensoryFeatureFalse = false;
  let sensoryFeatureUnknown = true;

  if (photoPhono !== undefined) {
    sensoryFeatureUnknown = false;
    if (photoPhono === 'both') {
      sensoryFeatureTrue = true;
    } else if (photoPhono === 'none' || photoPhono === 'photophobia_only' || photoPhono === 'phonophobia_only') {
      sensoryFeatureFalse = true; // Note: Isolated photophobia or isolated phonophobia does NOT fulfill D(2)!
    }
  }

  let statusD: CriterionStatus = 'unknown';
  let missingD: Localized<string> | undefined;

  const dEvidenceEn: string[] = [];
  const dEvidenceAr: string[] = [];

  if (giFeatureTrue) {
    dEvidenceEn.push('Nausea/Vomiting [PRESENT]');
    dEvidenceAr.push('الغثيان/القيء [موجود]');
  } else if (giFeatureFalse) {
    dEvidenceEn.push('Nausea/Vomiting [ABSENT]');
    dEvidenceAr.push('الغثيان/القيء [غير موجود]');
  } else {
    dEvidenceEn.push('Nausea/Vomiting [UNKNOWN]');
    dEvidenceAr.push('الغثيان/القيء [غير محدد]');
  }

  if (sensoryFeatureTrue) {
    dEvidenceEn.push('Photophobia AND Phonophobia [PRESENT]');
    dEvidenceAr.push('رهاب الضوء ورهاب الصوت معاً [موجود]');
  } else if (sensoryFeatureFalse) {
    dEvidenceEn.push(`Photophobia AND Phonophobia dual sensitivity [ABSENT - response: ${photoPhono}]`);
    dEvidenceAr.push(`رهاب الضوء ورهاب الصوت معاً [غير موجود - الإجابة: ${photoPhono}]`);
  } else {
    dEvidenceEn.push('Photophobia/Phonophobia status [UNKNOWN]');
    dEvidenceAr.push('رهاب الضوء والصوت [غير محدد]');
  }

  if (giFeatureTrue || sensoryFeatureTrue) {
    statusD = 'fulfilled';
  } else if (giFeatureFalse && sensoryFeatureFalse) {
    statusD = 'not_fulfilled';
  } else {
    statusD = 'unknown';
    missingD = {
      en: 'Confirmation of gastrointestinal symptoms (nausea/vomiting) or dual sensory sensitivity (photophobia + phonophobia)',
      ar: 'تأكيد أعراض الجهاز الهضمي (الغثيان/القيء) أو الحساسية المزدوجة للضوء والصوت'
    };
  }

  criteriaEvaluations.push({
    id: '1.1_criterion_D_eval',
    criterionId: '1.1_criterion_D',
    code: 'D',
    status: statusD,
    evidence: {
      en: `Criterion D associated features: ${dEvidenceEn.join('; ')}. Note: Isolated photophobia or isolated phonophobia alone does NOT fulfill Criterion D(2).`,
      ar: `أعراض المعيار د المصاحبة: ${dEvidenceAr.join('؛ ')}. ملاحظة: رهاب الضوء المُنْفَرِد أو رهاب الصوت المُنْفَرِد لا يلبي المعيار د(٢).`
    },
    missingInformation: missingD
  });

  // -----------------------------------------------------------------------
  // Criterion E: Not better accounted for by another ICHD-3 diagnosis
  // -----------------------------------------------------------------------
  const hasThunderclap = answers.thunderclap_onset === 'yes';
  const hasSystemic = answers.red_flag_systemic_symptoms === 'yes';
  const hasNeuro = answers.red_flag_neuro_deficits === 'yes';

  let statusE: CriterionStatus = 'unknown';
  let evidenceE: Localized<string> = {
    en: 'Absence of reported red flags in questionnaire screen does not constitute formal clinical exclusion of secondary or alternative ICHD-3 headache disorders.',
    ar: 'عدم وجود علامات خطر مُبلَغ عنها في الاستبيان لا يشكل استبعاداً سريرياً رسمياً لاضطرابات الصداع الثانوية أو البديلة حسب ICHD-3.'
  };
  let missingE: Localized<string> | undefined = {
    en: 'Formal clinical differential diagnosis/exclusion of alternative ICHD-3 diagnoses is not established by the questionnaire.',
    ar: 'الاستبعاد السريري المباشر للتشخيصات البديلة في ICHD-3 غير مثبت من خلال الاستبيان فقط.'
  };

  if (hasThunderclap || hasSystemic || hasNeuro) {
    statusE = 'partial';
    evidenceE = {
      en: 'Secondary headache red flags detected (thunderclap, systemic symptoms, or neurological deficits). Secondary headache causes must be evaluated and ruled out by a specialist.',
      ar: 'تم اكتشاف علامات خطر ثانوية (بداية صاعقة، أعراض جهازية، أو عجز عصبي). يجب تقييم الأسباب الثانوية واستبعادها بواسطة طبيب متخصص.'
    };
    missingE = {
      en: 'Specialist clinical and neuroimaging evaluation to rule out secondary headache etiology',
      ar: 'تقييم سريري وتصوير عصبي متخصص لاستبعاد أسباب الصداع الثانوية'
    };
  }

  criteriaEvaluations.push({
    id: '1.1_criterion_E_eval',
    criterionId: '1.1_criterion_E',
    code: 'E',
    status: statusE,
    evidence: evidenceE,
    missingInformation: missingE
  });

  // Overall status calculation for 1.1
  const fulfilledCount = criteriaEvaluations.filter(c => c.status === 'fulfilled').length;
  const totalCount = criteriaEvaluations.length;
  const missingList = criteriaEvaluations.map(c => c.missingInformation).filter((m): m is Localized<string> => m !== undefined);

  let overallStatus: DiagnosticStatus = 'not_fulfilled';
  if (statusB === 'not_fulfilled' || statusC === 'not_fulfilled' || statusD === 'not_fulfilled') {
    overallStatus = 'not_fulfilled';
  } else if (statusA === 'fulfilled' && statusB === 'fulfilled' && statusC === 'fulfilled' && statusD === 'fulfilled' && statusE === 'fulfilled') {
    overallStatus = 'fulfilled';
  } else if ((statusB === 'fulfilled' || statusC === 'fulfilled' || statusD === 'fulfilled' || statusC === 'partial') &&
             (statusB !== 'not_fulfilled' && statusC !== 'not_fulfilled' && statusD !== 'not_fulfilled')) {
    overallStatus = 'partial';
  } else {
    overallStatus = 'unknown';
  }

  return {
    diagnosisId: '1.1',
    diagnosisName: def.name,
    icd3Code: def.icd3Code,
    overallStatus,
    criteria: criteriaEvaluations,
    fulfilledCriteriaCount: fulfilledCount,
    totalCriteriaCount: totalCount,
    missingInformationList: missingList,
    rationale: {
      en: `Migraine without aura evaluation: Fulfills ${fulfilledCount}/${totalCount} criteria deterministically.`,
      ar: `تقييم الشقيقة بدون أورة: يلبي ${fulfilledCount}/${totalCount} معايير بصورة مباشرة.`
    }
  };
}

// -------------------------------------------------------------------------
// 1.5.1 PROBABLE MIGRAINE WITHOUT AURA (ICHD-3 1.5.1)
// -------------------------------------------------------------------------
function evaluateProbableMigraineWithoutAura(answers: Answer): DiagnosticEvaluation {
  const def = ICHD3_DIAGNOSTIC_CRITERIA['1.5.1'];
  const criteriaEvaluations: CriterionEvaluation[] = [];

  // 1. Check Aura status: Aura MUST be explicitly NO
  const rawHasAura = answers.has_aura !== undefined ? String(answers.has_aura).toLowerCase() : undefined;
  const isAuraExplicitNo = rawHasAura === 'no' || rawHasAura === 'false' || rawHasAura === 'none' || answers.has_aura === false;

  // 2. Check Lifetime attacks: MUST be explicitly known to be LESS THAN 5
  const lifetimeAttacks = (answers.lifetime_headache_attacks || answers.lifetime_attacks || answers.attack_count) as string | number | undefined;
  let isAttacksExplicitlyLessThan5 = false;
  let isAttacksExplicitly5OrMore = false;
  if (lifetimeAttacks !== undefined) {
    const numVal = Number(lifetimeAttacks);
    const valStr = String(lifetimeAttacks).toLowerCase();
    if (!isNaN(numVal) ? numVal < 5 : (valStr.includes('<5') || valStr.includes('1_to_4') || valStr === 'no')) {
      isAttacksExplicitlyLessThan5 = true;
    } else if (!isNaN(numVal) ? numVal >= 5 : (valStr.includes('>=5') || valStr.includes('5_or_more') || valStr.includes('5_to_9') || valStr.includes('10_or_more') || valStr.includes('yes') || valStr.includes('5+'))) {
      isAttacksExplicitly5OrMore = true;
    }
  }

  // 3. Check Duration (4–72 hours)
  const duration = answers.duration as string | undefined;
  const isDurationFulfilled = duration === '4-72hr';

  // 4. Check Pain characteristics (at least 2 of 4)
  const locationRaw = answers.location;
  const locationArr = Array.isArray(locationRaw) ? locationRaw : (typeof locationRaw === 'string' ? [locationRaw] : undefined);
  const qualityRaw = answers.quality;
  const qualityArr = Array.isArray(qualityRaw) ? qualityRaw : (typeof qualityRaw === 'string' ? [qualityRaw] : undefined);
  const vas = answers.severity_vas !== undefined && answers.severity_vas !== null ? Number(answers.severity_vas) : undefined;
  const aggravation = answers.aggravation_activity as string | undefined;

  let unilateralState = false;
  if (locationArr && locationArr.includes('unilateral')) {
    unilateralState = true;
  }

  let pulsatingState = false;
  if (qualityArr && qualityArr.includes('pulsating')) {
    pulsatingState = true;
  }

  let severityState = false;
  if (vas !== undefined && !isNaN(vas) && vas >= 4) {
    severityState = true;
  }

  let aggravationState = false;
  if (aggravation === 'yes') {
    aggravationState = true;
  }

  const cFeaturesPositiveCount = [unilateralState, pulsatingState, severityState, aggravationState].filter(Boolean).length;
  const isPainFeaturesFulfilled = cFeaturesPositiveCount >= 2;

  // 5. Check Associated symptoms (nausea/vomiting OR photophobia + phonophobia)
  const nausea = answers.nausea_vomiting as string | undefined;
  const photoPhono = answers.photophobia_phonophobia as string | undefined;
  const giFeatureTrue = nausea === 'nausea_only' || nausea === 'vomiting';
  const sensoryFeatureTrue = photoPhono === 'both';
  const isAssociatedSymptomsFulfilled = giFeatureTrue || sensoryFeatureTrue;

  // Criterion A for 1.5.1: Attacks fulfilling all but one of criteria A-D for 1.1 (missing only the >=5 attacks threshold)
  let statusA: CriterionStatus = 'not_fulfilled';
  let evidenceA: Localized<string>;
  let missingA: Localized<string> | undefined;

  if (isAuraExplicitNo && isAttacksExplicitlyLessThan5 && isDurationFulfilled && isPainFeaturesFulfilled && isAssociatedSymptomsFulfilled) {
    statusA = 'fulfilled';
    evidenceA = {
      en: `Patient exhibits full 1.1 migraine phenotype (duration 4-72h, >=2 pain features [${cFeaturesPositiveCount}/4], nausea/sensory sensitivity) with explicit absence of aura, but with <5 lifetime attacks (${lifetimeAttacks}). Fulfills ICHD-3 1.5.1 Criterion A.`,
      ar: `المريض يستوفي النمط الظاهري الكامل للشقيقة 1.1 (المدة ٤-٧٢ ساعة، صفتان للألم على الأقل [${cFeaturesPositiveCount}/٤]، غثيان أو حساسية حسية مزدوجة) مع النفي الصريح للأورة، ولكن مع عدد نوبات < ٥ طوال العمر (${lifetimeAttacks}). يلبي معيار 1.5.1 أ.`
    };
    missingA = {
      en: 'Prospective tracking needed to document cumulative >=5 lifetime attacks to transition to definitive 1.1 Migraine without aura.',
      ar: 'متابعة مستقبلية مطلوبة لتوثيق تراكم ٥ نوبات أو أكثر طوال العمر للانتقال إلى تشخيص الشقيقة بدون أورة 1.1 المؤكد.'
    };
  } else {
    statusA = 'not_fulfilled';
    const reasons: string[] = [];
    if (!isAuraExplicitNo) reasons.push(rawHasAura === 'yes' ? 'Aura reported as present' : 'Aura status not explicitly No');
    if (isAttacksExplicitly5OrMore) reasons.push('Lifetime attacks >= 5 (qualifies for 1.1)');
    if (!isAttacksExplicitlyLessThan5 && !isAttacksExplicitly5OrMore) reasons.push('Lifetime attacks count unknown / unconfirmed < 5');
    if (!isDurationFulfilled) reasons.push('Attack duration is not 4-72 hours');
    if (!isPainFeaturesFulfilled) reasons.push(`Pain characteristics insufficient (${cFeaturesPositiveCount}/4 positive, requires >=2)`);
    if (!isAssociatedSymptomsFulfilled) reasons.push('Missing both nausea/vomiting and dual photophobia+phonophobia');

    evidenceA = {
      en: `Does not qualify for Probable Migraine without Aura (1.5.1): ${reasons.join('; ')}.`,
      ar: `لا يستوفي معايير الشقيقة المحتملة بدون أورة (1.5.1): ${reasons.join('؛ ')}.`
    };
  }

  criteriaEvaluations.push({
    id: '1.5.1_criterion_A_eval',
    criterionId: '1.5.1_criterion_A',
    code: 'A',
    status: statusA,
    evidence: evidenceA,
    missingInformation: missingA
  });

  // Criterion B: Not fulfilling criteria for other headache disorders
  const statusB: CriterionStatus = statusA === 'fulfilled' ? 'fulfilled' : 'not_fulfilled';
  criteriaEvaluations.push({
    id: '1.5.1_criterion_B_eval',
    criterionId: '1.5.1_criterion_B',
    code: 'B',
    status: statusB,
    evidence: {
      en: statusA === 'fulfilled' ? 'Does not meet criteria for 1.1 (due to <5 attacks) or other primary headache disorders.' : 'Not evaluated / criteria not met.',
      ar: statusA === 'fulfilled' ? 'لا يستوفي معايير 1.1 (بسبب عدد النوبات < ٥) أو اضطرابات الصداع الأولية الأخرى.' : 'لم يتم التقييم / لم يتم استيفاء المعايير.'
    }
  });

  // Criterion C: Not better accounted for by another ICHD-3 diagnosis
  const hasThunderclap = answers.thunderclap_onset === 'yes';
  const hasSystemic = answers.red_flag_systemic_symptoms === 'yes';
  const hasNeuro = answers.red_flag_neuro_deficits === 'yes';

  let statusC: CriterionStatus = 'unknown';
  let evidenceC: Localized<string> = {
    en: 'Absence of reported red flags in questionnaire screen does not constitute formal clinical exclusion of secondary headache disorders.',
    ar: 'عدم وجود علامات خطر مُبلَغ عنها في الاستبيان لا يشكل استبعاداً سريرياً رسمياً لاضطرابات الصداع الثانوية.'
  };
  let missingC: Localized<string> | undefined;

  if (hasThunderclap || hasSystemic || hasNeuro) {
    statusC = 'partial';
    evidenceC = {
      en: 'Secondary headache red flags detected. Specialist evaluation required.',
      ar: 'تم اكتشاف علامات خطر ثانوية. يتطلب تقييماً تخصصياً.'
    };
    missingC = {
      en: 'Specialist clinical evaluation to rule out secondary headache etiology',
      ar: 'تقييم سريري متخصص لاستبعاد أسباب الصداع الثانوية'
    };
  }

  criteriaEvaluations.push({
    id: '1.5.1_criterion_C_eval',
    criterionId: '1.5.1_criterion_C',
    code: 'C',
    status: statusC,
    evidence: evidenceC,
    missingInformation: missingC
  });

  const fulfilledCount = criteriaEvaluations.filter(c => c.status === 'fulfilled').length;
  const totalCount = criteriaEvaluations.length;
  const missingList = criteriaEvaluations.map(c => c.missingInformation).filter((m): m is Localized<string> => m !== undefined);

  let overallStatus: DiagnosticStatus = 'not_fulfilled';
  if (statusA === 'fulfilled') {
    overallStatus = 'fulfilled';
  } else {
    overallStatus = 'not_fulfilled';
  }

  return {
    diagnosisId: '1.5.1',
    diagnosisName: def.name,
    icd3Code: def.icd3Code,
    overallStatus,
    criteria: criteriaEvaluations,
    fulfilledCriteriaCount: fulfilledCount,
    totalCriteriaCount: totalCount,
    missingInformationList: missingList,
    rationale: {
      en: statusA === 'fulfilled' 
        ? `Probable migraine without aura (ICHD-3 1.5.1) confirmed: Full migraine phenotype established with < 5 lifetime attacks and explicit absence of aura.`
        : `Does not meet criteria for Probable migraine without aura (1.5.1).`,
      ar: statusA === 'fulfilled'
        ? `تم تأكيد الشقيقة المحتملة بدون أورة (ICHD-3 1.5.1): النمط الظاهري للشقيقة مكتمل مع عدد نوبات < ٥ طوال العمر والنفي الصريح للأورة.`
        : `لا يستوفي معايير الشقيقة المحتملة بدون أورة (1.5.1).`
    }
  };
}

// -------------------------------------------------------------------------
// 1.2 MIGRAINE WITH AURA (ICHD-3 1.2)
// -------------------------------------------------------------------------
function evaluateMigraineWithAura(answers: Answer): DiagnosticEvaluation {
  const def = ICHD3_DIAGNOSTIC_CRITERIA['1.2'];
  const criteriaEvaluations: CriterionEvaluation[] = [];

  const rawHasAura = answers.has_aura !== undefined ? String(answers.has_aura).toLowerCase() : undefined;
  const isAuraExplicitNo = rawHasAura === 'no' || rawHasAura === 'false' || rawHasAura === 'none';
  const isAuraExplicitYes = rawHasAura === 'yes' || rawHasAura === 'true';

  const auraVisual = answers.aura_visual === 'yes' || answers.aura_visual === 'true';
  const auraSensory = answers.aura_sensory === 'yes' || answers.aura_sensory === 'true';
  const auraSpeech = answers.aura_speech === 'yes' || answers.aura_speech === 'true';
  const auraMotor = answers.aura_motor === 'yes' || answers.aura_motor === 'true';
  const auraDuration = answers.aura_duration as string | undefined;
  const auraTiming = answers.aura_headache_timing as string | undefined;

  // Criterion A: At least 2 attacks fulfilling criteria B and C
  const lifetimeAuraAttacks = (answers.lifetime_aura_attacks || answers.aura_attack_count) as string | number | undefined;
  let statusA: CriterionStatus = 'unknown';
  let evidenceA: Localized<string> = { en: 'Aura presence history not specified.', ar: 'تاريخ وجود الأورة غير محدد.' };
  let missingA: Localized<string> | undefined;

  if (lifetimeAuraAttacks !== undefined) {
    const valStr = String(lifetimeAuraAttacks).toLowerCase();
    const numVal = Number(lifetimeAuraAttacks);
    if (!isNaN(numVal) ? numVal >= 2 : (valStr.includes('>=2') || valStr.includes('2_or_more') || valStr.includes('2+') || valStr.includes('yes') || valStr === '2')) {
      statusA = 'fulfilled';
      evidenceA = {
        en: `Reported lifetime aura attack count is at least 2 attacks (${lifetimeAuraAttacks}), fulfilling Criterion A.`,
        ar: `عدد نوبات الأورة طوال العمر المبلّغ عنه هو نوبتان على الأقل (${lifetimeAuraAttacks})، مما يلبي المعيار أ.`
      };
      missingA = undefined;
    } else if (!isNaN(numVal) ? numVal < 2 : (valStr.includes('<2') || valStr.includes('fewer_than_2') || valStr === 'no' || valStr === '0' || valStr === '1')) {
      statusA = 'not_fulfilled';
      evidenceA = {
        en: `Reported lifetime aura attack count (${lifetimeAuraAttacks}) is less than the required 2 attacks for ICHD-3 1.2 Criterion A.`,
        ar: `عدد نوبات الأورة طوال العمر المبلّغ عنه (${lifetimeAuraAttacks}) أقل من نوبتين المطلوبة حسب المعيار أ.`
      };
      missingA = undefined;
    }
  } else if (isAuraExplicitNo) {
    statusA = 'not_fulfilled';
    evidenceA = { en: 'Patient explicitly denies experiencing aura symptoms.', ar: 'ينفي المريض صراحة وجود أعراض أورة.' };
  } else if (isAuraExplicitYes) {
    statusA = 'partial';
    evidenceA = {
      en: 'Aura symptoms reported. Exact count of >=2 attacks fulfilling Criteria B and C needs explicit clinical verification.',
      ar: 'تم الإبلاغ عن أعراض أورة. يلزم التحقق السريري الصريح من حدوث نوبتين على الأقل تستوفيان المعيارين ب وج.'
    };
    missingA = { en: 'Confirmation of at least 2 distinct aura attacks', ar: 'تأكيد حدوث نوبتي أورة متميزتين على الأقل' };
  } else {
    missingA = { en: 'Aura presence history', ar: 'تاريخ وجود الأورة' };
  }

  criteriaEvaluations.push({
    id: '1.2_criterion_A_eval',
    criterionId: '1.2_criterion_A',
    code: 'A',
    status: statusA,
    evidence: evidenceA,
    missingInformation: missingA
  });

  // Criterion B: One or more fully reversible aura symptoms: Visual, Sensory, Speech/Language, Motor, Brainstem, Retinal
  let statusB: CriterionStatus = 'unknown';
  const auraTypesEn: string[] = [];
  const auraTypesAr: string[] = [];

  if (auraVisual) { auraTypesEn.push('Visual'); auraTypesAr.push('بصرية'); }
  if (auraSensory) { auraTypesEn.push('Sensory'); auraTypesAr.push('حسية'); }
  if (auraSpeech) { auraTypesEn.push('Speech/Language'); auraTypesAr.push('نطقية'); }
  if (auraMotor) { auraTypesEn.push('Motor Weakness'); auraTypesAr.push('حركية (ضعف)'); }

  const visualAns = answers.aura_visual as string | undefined;
  const sensoryAns = answers.aura_sensory as string | undefined;
  const speechAns = answers.aura_speech as string | undefined;
  const motorAns = answers.aura_motor as string | undefined;

  if (isAuraExplicitNo) {
    statusB = 'not_fulfilled';
  } else if (auraTypesEn.length > 0) {
    statusB = 'fulfilled';
  } else if (isAuraExplicitYes) {
    if (visualAns === 'no' && sensoryAns === 'no' && speechAns === 'no' && motorAns === 'no') {
      statusB = 'not_fulfilled';
    } else {
      statusB = 'unknown';
    }
  }

  criteriaEvaluations.push({
    id: '1.2_criterion_B_eval',
    criterionId: '1.2_criterion_B',
    code: 'B',
    status: statusB,
    evidence: {
      en: auraTypesEn.length > 0 ? `Confirmed reversible aura categories: ${auraTypesEn.join(', ')}.` : isAuraExplicitNo ? 'No aura symptoms present.' : 'Aura reported but specific symptom categories not selected.',
      ar: auraTypesAr.length > 0 ? `فئات الأورة القابلة للشفاء المؤكدة: ${auraTypesAr.join('، ')}.` : isAuraExplicitNo ? 'لا توجد أعراض أورة.' : 'تم الإبلاغ عن أورة دون تحديد الفئات.'
    },
    missingInformation: isAuraExplicitYes && auraTypesEn.length === 0 ? { en: 'Selection of specific aura symptom type', ar: 'تحديد نوع الأورة المحددة' } : undefined
  });

  // Criterion C: At least 3 of the 6 aura characteristics:
  // 1. Gradual spread >= 5 min (CAPTURED by auraGradualSpread)
  // 2. Successive symptoms (CAPTURED by auraSuccessiveSymptoms)
  // 3. Duration 5-60 min (CAPTURED by aura_duration)
  // 4. Unilateral aura symptom (CAPTURED by auraUnilateralSymptom or motor weakness in question text)
  // 5. Positive aura symptom (CAPTURED by auraPositiveSymptom)
  // 6. Accompanied or followed within 60 min by headache (CAPTURED by aura_headache_timing)

  const rawSpread = answers.auraGradualSpread !== undefined ? String(answers.auraGradualSpread).toLowerCase() : answers.aura_gradual_spread !== undefined ? String(answers.aura_gradual_spread).toLowerCase() : undefined;
  let spreadState: 'true' | 'false' | 'unknown' = 'unknown';
  if (rawSpread === 'yes' || rawSpread === 'true' || answers.auraGradualSpread === true) {
    spreadState = 'true';
  } else if (rawSpread === 'no' || rawSpread === 'false' || answers.auraGradualSpread === false) {
    spreadState = 'false';
  } else if (rawSpread === 'unknown') {
    spreadState = 'unknown';
  }

  const rawSuccessive = answers.auraSuccessiveSymptoms !== undefined ? String(answers.auraSuccessiveSymptoms).toLowerCase() : answers.aura_successive_symptoms !== undefined ? String(answers.aura_successive_symptoms).toLowerCase() : undefined;
  let successiveState: 'true' | 'false' | 'unknown' = 'unknown';
  if (rawSuccessive === 'yes' || rawSuccessive === 'true' || answers.auraSuccessiveSymptoms === true) {
    successiveState = 'true';
  } else if (rawSuccessive === 'no' || rawSuccessive === 'false' || answers.auraSuccessiveSymptoms === false) {
    successiveState = 'false';
  } else if (rawSuccessive === 'unknown') {
    successiveState = 'unknown';
  }

  let durationState: 'true' | 'false' | 'unknown' = 'unknown';
  if (auraDuration === '5-60min') {
    durationState = 'true';
  } else if (auraDuration === '<5min' || auraDuration === '>60min') {
    durationState = 'false';
  }

  const rawUnilateral = answers.auraUnilateralSymptom !== undefined ? String(answers.auraUnilateralSymptom).toLowerCase() : answers.aura_unilateral_symptom !== undefined ? String(answers.aura_unilateral_symptom).toLowerCase() : undefined;
  let unilateralAuraState: 'true' | 'false' | 'unknown' = 'unknown';
  if (rawUnilateral === 'yes' || rawUnilateral === 'true' || answers.auraUnilateralSymptom === true || auraMotor) {
    unilateralAuraState = 'true';
  } else if (rawUnilateral === 'no' || rawUnilateral === 'false' || answers.auraUnilateralSymptom === false) {
    unilateralAuraState = 'false';
  } else if (rawUnilateral === 'unknown') {
    unilateralAuraState = 'unknown';
  }

  const rawPositive = answers.auraPositiveSymptom !== undefined ? String(answers.auraPositiveSymptom).toLowerCase() : answers.aura_positive_symptom !== undefined ? String(answers.aura_positive_symptom).toLowerCase() : undefined;
  let positiveAuraState: 'true' | 'false' | 'unknown' = 'unknown';
  if (rawPositive === 'yes' || rawPositive === 'true' || answers.auraPositiveSymptom === true) {
    positiveAuraState = 'true';
  } else if (rawPositive === 'no' || rawPositive === 'false' || answers.auraPositiveSymptom === false) {
    positiveAuraState = 'false';
  } else if (rawPositive === 'unknown') {
    positiveAuraState = 'unknown';
  }

  let timingState: 'true' | 'false' | 'unknown' = 'unknown';
  if (auraTiming === 'before' || auraTiming === 'during') {
    timingState = 'true';
  } else if (auraTiming === 'no_headache') {
    timingState = 'false';
  }

  const cCharacteristics = [
    { nameEn: 'At least 1 aura symptom spreads gradually over >=5 min', nameAr: 'عرض أورة واحد على الأقل ينتشر تدريجياً خلال >=٥ دقائق', state: spreadState, captured: rawSpread !== undefined },
    { nameEn: '2 or more aura symptoms occur in succession', nameAr: 'عرضان أو أكثر للأورة يحدثان بالتتابع', state: successiveState, captured: rawSuccessive !== undefined },
    { nameEn: 'Each individual aura symptom lasts 5-60 minutes', nameAr: 'كل عرض أورة يستمر بين ٥ إلى ٦٠ دقيقة', state: durationState, captured: auraDuration !== undefined },
    { nameEn: 'At least 1 aura symptom is unilateral', nameAr: 'عرض أورة واحد على الأقل أحادي الجانب', state: unilateralAuraState, captured: rawUnilateral !== undefined || auraMotor },
    { nameEn: 'At least 1 aura symptom is positive (e.g. flickering, pins & needles)', nameAr: 'عرض أورة واحد على الأقل إيجابي (مثل الومضات أو التنميل)', state: positiveAuraState, captured: rawPositive !== undefined },
    { nameEn: 'Aura is accompanied or followed within 60 min by headache', nameAr: 'الأورة مصحوبة أو متبوعة خلال ٦٠ دقيقة بصداع', state: timingState, captured: auraTiming !== undefined },
  ];

  const confirmedTrueC = cCharacteristics.filter(c => c.state === 'true').length;
  const confirmedFalseC = cCharacteristics.filter(c => c.state === 'false').length;
  const unknownC = cCharacteristics.filter(c => c.state === 'unknown').length;
  const maxPossibleTrueC = confirmedTrueC + unknownC;

  const cDetailsEn = cCharacteristics.map(c => `${c.nameEn}: ${c.state.toUpperCase()}${!c.captured ? ' [UNCAPTURED]' : ''}`);
  const cDetailsAr = cCharacteristics.map(c => `${c.nameAr}: ${c.state === 'true' ? 'موجود' : c.state === 'false' ? 'غير موجود' : 'غير محدد'}`);

  let statusC: CriterionStatus = 'unknown';
  let missingC: Localized<string> | undefined;

  if (isAuraExplicitNo) {
    statusC = 'not_fulfilled';
  } else if (confirmedTrueC >= 3) {
    statusC = 'fulfilled';
  } else if (maxPossibleTrueC < 3) {
    statusC = 'not_fulfilled';
  } else if (confirmedTrueC >= 1) {
    statusC = 'partial';
    const unconfirmedCEn = cCharacteristics.filter(c => c.state !== 'true').map(c => c.nameEn);
    const unconfirmedCAr = cCharacteristics.filter(c => c.state !== 'true').map(c => c.nameAr);
    missingC = {
      en: `Only ${confirmedTrueC}/6 characteristics confirmed true (need >=3). Unfulfilled/unknown characteristics: ${unconfirmedCEn.join('; ')}`,
      ar: `تم تأكيد ${confirmedTrueC}/٦ خصائص فقط (يلزم >=٣). الخصائص غير المستوفاة/غير المحددة: ${unconfirmedCAr.join('؛ ')}`
    };
  } else {
    statusC = 'unknown';
    missingC = {
      en: 'Confirmation of at least 3 of the 6 ICHD-3 aura Criterion C characteristics',
      ar: 'تأكيد ٣ على الأقل من خصائص الأورة الستة وفق معيار C في ICHD-3'
    };
  }

  criteriaEvaluations.push({
    id: '1.2_criterion_C_eval',
    criterionId: '1.2_criterion_C',
    code: 'C',
    status: statusC,
    evidence: {
      en: `Aura characteristics evaluation (${confirmedTrueC} confirmed true, ${confirmedFalseC} confirmed false, ${unknownC} unknown; Max possible: ${maxPossibleTrueC}): ${cDetailsEn.join('; ')}.`,
      ar: `تقييم خصائص الأورة (${confirmedTrueC} مؤكد إيجابي، ${confirmedFalseC} مؤكد سلبي، ${unknownC} غير محدد؛ الأقصى الممكن: ${maxPossibleTrueC}): ${cDetailsAr.join('؛ ')}.`
    },
    missingInformation: missingC
  });

  // Criterion D: Not better accounted for by another diagnosis
  const hasThunderclap = answers.thunderclap_onset === 'yes';
  const hasSystemic = answers.red_flag_systemic_symptoms === 'yes';
  const hasNeuro = answers.red_flag_neuro_deficits === 'yes';

  let statusD: CriterionStatus = 'unknown';
  let evidenceD: Localized<string> = {
    en: 'Absence of reported red flags in questionnaire screen does not constitute formal clinical exclusion of TIA, stroke mimics, or secondary focal lesions.',
    ar: 'عدم وجود علامات خطر مُبلَغ عنها في الاستبيان لا يشكل استبعاداً سريرياً رسمياً للنوبات العابرة أو محاكيات السكتة أو الآفات البؤرية الثانوية.'
  };
  let missingD: Localized<string> | undefined = {
    en: 'Formal clinical differential diagnosis/exclusion of TIA, stroke mimics, or alternative ICHD-3 focal diagnoses',
    ar: 'الاستبعاد السريري المباشر للنوبات العابرة، محاكيات السكتة، أو التشخيصات البؤرية البديلة حسب ICHD-3'
  };

  if (auraMotor || hasThunderclap || hasSystemic || hasNeuro) {
    statusD = 'partial';
    evidenceD = {
      en: auraMotor
        ? 'Motor weakness reported (Hemiplegic Migraine candidate vs TIA/stroke mimic); requires urgent specialist neurologic evaluation.'
        : 'Secondary headache or focal red flags detected; secondary/lesional causes must be evaluated by a specialist.',
      ar: auraMotor
        ? 'تم الإبلاغ عن ضعف حركي (مرشح للشقيقة الفالجية مقابل نوبة عابرة/سكتة)؛ يتطلب تقييماً عصبياً متخصصاً عاجلاً.'
        : 'تم اكتشاف علامات خطر ثانوية أو بؤرية؛ يجب تقييم الأسباب الثانوية بواسطة طبيب متخصص.'
    };
    missingD = {
      en: 'Specialist neurological examination, vascular imaging, and stroke screening',
      ar: 'فحص عصبي متخصص، تصوير للأوعية الدموية، وفحص السكتة الدماغية'
    };
  }

  criteriaEvaluations.push({
    id: '1.2_criterion_D_eval',
    criterionId: '1.2_criterion_D',
    code: 'D',
    status: statusD,
    evidence: evidenceD,
    missingInformation: missingD
  });

  const fulfilledCount = criteriaEvaluations.filter(c => c.status === 'fulfilled').length;
  const totalCount = criteriaEvaluations.length;
  const missingList = criteriaEvaluations.map(c => c.missingInformation).filter((m): m is Localized<string> => m !== undefined);

  let overallStatus: DiagnosticStatus = 'not_fulfilled';
  if (isAuraExplicitNo || statusA === 'not_fulfilled' || statusB === 'not_fulfilled' || statusC === 'not_fulfilled') {
    overallStatus = 'not_fulfilled';
  } else if (statusA === 'fulfilled' && statusB === 'fulfilled' && statusC === 'fulfilled' && statusD === 'fulfilled') {
    overallStatus = 'fulfilled';
  } else if (isAuraExplicitYes && (statusB === 'fulfilled' || statusB === 'partial' || statusC === 'fulfilled' || statusC === 'partial')) {
    overallStatus = 'partial';
  } else {
    overallStatus = 'unknown';
  }

  return {
    diagnosisId: '1.2',
    diagnosisName: def.name,
    icd3Code: def.icd3Code,
    overallStatus,
    criteria: criteriaEvaluations,
    fulfilledCriteriaCount: fulfilledCount,
    totalCriteriaCount: totalCount,
    missingInformationList: missingList,
    rationale: {
      en: `Migraine with aura evaluation: Fulfills ${fulfilledCount}/${totalCount} criteria deterministically.`,
      ar: `تقييم الشقيقة المصحوبة بأورة: يلبي ${fulfilledCount}/${totalCount} معايير بصورة مباشرة.`
    }
  };
}

// -------------------------------------------------------------------------
// 1.3 CHRONIC MIGRAINE (ICHD-3 1.3)
// -------------------------------------------------------------------------
function evaluateChronicMigraine(answers: Answer): DiagnosticEvaluation {
  const def = ICHD3_DIAGNOSTIC_CRITERIA['1.3'];
  const criteriaEvaluations: CriterionEvaluation[] = [];

  const freq = answers.headache_frequency !== undefined && answers.headache_frequency !== null ? Number(answers.headache_frequency) : undefined;

  // Criterion A: Headache (migraine-like or tension-like) on >= 15 days/month for > 3 months
  let statusA: CriterionStatus = 'unknown';
  let evidenceA: Localized<string> = { en: 'Monthly headache frequency not specified.', ar: 'تكرار الصداع الشهري غير محدد.' };
  let missingA: Localized<string> | undefined;

  if (freq !== undefined) {
    if (freq >= 15) {
      statusA = 'partial';
      evidenceA = {
        en: `Monthly headache frequency is ${freq} days/month (meets >=15 days threshold). However, duration > 3 months is not explicitly verified in questionnaire.`,
        ar: `تكرار الصداع الشهري هو ${freq} يوماً/شهر (يلبي حد الـ ١٥ يوماً). ولكن الاستمرارية لأكثر من ٣ أشهر غير مؤكدة صراحة في الاستبيان.`
      };
      missingA = { en: 'Confirmation that >=15 days/month frequency has persisted for > 3 months', ar: 'تأكيد استمرار تكرار الـ ١٥ يوماً/شهر لأكثر من ٣ أشهر' };
    } else {
      statusA = 'not_fulfilled';
      evidenceA = {
        en: `Monthly headache frequency is ${freq} days/month, which is below the 15 days/month threshold for Chronic Migraine.`,
        ar: `تكرار الصداع الشهري هو ${freq} يوماً/شهر، وهو أقل من حد الـ ١٥ يوماً للشقيقة المزمنة.`
      };
    }
  } else {
    missingA = { en: 'Monthly headache frequency', ar: 'تكرار الصداع الشهري' };
  }

  criteriaEvaluations.push({
    id: '1.3_criterion_A_eval',
    criterionId: '1.3_criterion_A',
    code: 'A',
    status: statusA,
    evidence: evidenceA,
    missingInformation: missingA
  });

  // Criterion B: History of at least 5 attacks fulfilling criteria for migraine with or without aura
  const statusB: CriterionStatus = 'unknown';
  const missingB: Localized<string> = {
    en: 'Explicit history of at least 5 prior migraine attacks fulfilling criteria 1.1 or 1.2',
    ar: 'تاريخ صريح لـ ٥ نوبات شقيقة سابقة على الأقل تلبي المعيارين 1.1 أو 1.2'
  };

  criteriaEvaluations.push({
    id: '1.3_criterion_B_eval',
    criterionId: '1.3_criterion_B',
    code: 'B',
    status: statusB,
    evidence: {
      en: 'Background lifetime migraine attack history is not captured in questionnaire.',
      ar: 'تاريخ نوبات الشقيقة التراكمي غير مجمع في الاستبيان.'
    },
    missingInformation: missingB
  });

  // Criterion C: On >= 8 days/month for > 3 months, fulfilling criteria for migraine or relieved by triptan/ergot
  let statusC: CriterionStatus = 'unknown';
  let evidenceC: Localized<string> = { en: 'Breakdown of migraine-feature days per month is not captured.', ar: 'تقسيم أيام الشقيقة المحددة شهرياً غير مجمع.' };
  let missingC: Localized<string> | undefined;

  if (freq !== undefined && freq < 8) {
    statusC = 'not_fulfilled';
    evidenceC = { en: 'Total headache frequency is less than 8 days/month.', ar: 'إجمالي تكرار الصداع أقل من ٨ أيام/شهر.' };
  } else {
    missingC = {
      en: 'Specific count of days/month (>=8 days) with full migraine characteristics or specific triptan response',
      ar: 'عدد محدد للأيام شهرياً (٨ أيام على الأقل) التي تحمل خصائص شقيقة كاملة أو استجابة للتريبتان'
    };
  }

  criteriaEvaluations.push({
    id: '1.3_criterion_C_eval',
    criterionId: '1.3_criterion_C',
    code: 'C',
    status: statusC,
    evidence: evidenceC,
    missingInformation: missingC
  });

  // Criterion D: Not better accounted for by another ICHD-3 diagnosis
  const medFreq = answers.medication_overuse_freq !== undefined && answers.medication_overuse_freq !== null ? Number(answers.medication_overuse_freq) : undefined;
  const hasThunderclap = answers.thunderclap_onset === 'yes';
  const hasSystemic = answers.red_flag_systemic_symptoms === 'yes';
  const hasNeuro = answers.red_flag_neuro_deficits === 'yes';

  let statusD: CriterionStatus = 'unknown';
  let evidenceD: Localized<string> = {
    en: 'Absence of reported red flags in questionnaire screen does not constitute formal clinical exclusion of secondary chronic headaches or structural etiology.',
    ar: 'عدم وجود علامات خطر مُبلَغ عنها في الاستبيان لا يشكل استبعاداً سريرياً رسمياً للصداع المزمن الثانوي أو الأسباب الهيكلية.'
  };
  let missingD: Localized<string> | undefined = {
    en: 'Formal clinical differential diagnosis/exclusion of secondary chronic headache disorders (including MOH 8.2 and structural lesions)',
    ar: 'الاستبعاد السريري المباشر لاضطرابات الصداع المزمن الثانوي (بما في ذلك الصداع الناتج عن الإفراط في المسكنات والآفات الهيكلية)'
  };

  if (medFreq !== undefined && medFreq >= 10) {
    statusD = 'partial';
    evidenceD = {
      en: 'High acute medication frequency detected (>=10 days/month). Medication Overuse Headache (MOH 8.2) must be evaluated concurrently.',
      ar: 'تم اكتشاف تكرار عالٍ للمسكنات (>=١٠ أيام/شهر). يجب تقييم الصداع الناتج عن الإفراط في الأدوية معاً.'
    };
  } else if (hasThunderclap || hasSystemic || hasNeuro) {
    statusD = 'partial';
    evidenceD = {
      en: 'Secondary red flags detected in chronic headache patient. Specialist investigation required.',
      ar: 'تم اكتشاف علامات خطر ثانوية لدى مريض الصداع المزمن. يتطلب استقصاء متخصصاً.'
    };
  }

  criteriaEvaluations.push({
    id: '1.3_criterion_D_eval',
    criterionId: '1.3_criterion_D',
    code: 'D',
    status: statusD,
    evidence: evidenceD,
    missingInformation: missingD
  });

  const fulfilledCount = criteriaEvaluations.filter(c => c.status === 'fulfilled').length;
  const totalCount = criteriaEvaluations.length;
  const missingList = criteriaEvaluations.map(c => c.missingInformation).filter((m): m is Localized<string> => m !== undefined);

  let overallStatus: DiagnosticStatus = 'not_fulfilled';
  if (freq !== undefined && freq < 15) {
    overallStatus = 'not_fulfilled';
  } else if (freq !== undefined && freq >= 15) {
    overallStatus = 'partial';
  } else {
    overallStatus = 'unknown';
  }

  return {
    diagnosisId: '1.3',
    diagnosisName: def.name,
    icd3Code: def.icd3Code,
    overallStatus,
    criteria: criteriaEvaluations,
    fulfilledCriteriaCount: fulfilledCount,
    totalCriteriaCount: totalCount,
    missingInformationList: missingList,
    rationale: {
      en: `Chronic migraine evaluation: Fulfills ${fulfilledCount}/${totalCount} criteria deterministically.`,
      ar: `تقييم الشقيقة المزمنة: يلبي ${fulfilledCount}/${totalCount} معايير بصورة مباشرة.`
    }
  };
}

// -------------------------------------------------------------------------
// 8.2 MEDICATION-OVERUSE HEADACHE (MOH) (ICHD-3 8.2)
// -------------------------------------------------------------------------
function evaluateMedicationOveruseHeadache(answers: Answer): DiagnosticEvaluation {
  const def = ICHD3_DIAGNOSTIC_CRITERIA['8.2'];
  const criteriaEvaluations: CriterionEvaluation[] = [];

  const freq = answers.headache_frequency !== undefined && answers.headache_frequency !== null ? Number(answers.headache_frequency) : undefined;
  const medFreq = answers.medication_overuse_freq !== undefined && answers.medication_overuse_freq !== null ? Number(answers.medication_overuse_freq) : undefined;
  const rebound = answers.medication_overuse_rebound as string | undefined;

  // Criterion A: Headache occurring on >= 15 days/month in patient with pre-existing primary headache
  let statusA: CriterionStatus = 'unknown';
  if (freq !== undefined) {
    statusA = freq >= 15 ? 'fulfilled' : 'not_fulfilled';
  }

  criteriaEvaluations.push({
    id: '8.2_criterion_A_eval',
    criterionId: '8.2_criterion_A',
    code: 'A',
    status: statusA,
    evidence: {
      en: freq !== undefined ? `Monthly headache frequency is ${freq} days/month (threshold >=15).` : 'Monthly headache frequency missing.',
      ar: freq !== undefined ? `تكرار الصداع الشهري هو ${freq} يوماً/شهر (الحد >=١٥).` : 'تكرار الصداع الشهري غير متوفر.'
    },
    missingInformation: freq === undefined ? { en: 'Monthly headache day count', ar: 'عدد أيام الصداع الشهرية' } : undefined
  });

  // Criterion B: Regular overuse for > 3 months of acute treatment
  // Note: Standard ICHD-3 distinguishes >=10 days/mo for triptans/ergots/combination vs >=15 days/mo for simple NSAIDs/paracetamol.
  // The questionnaire asks for total acute medication days without structured class breakdown or 3-month duration verification.
  let statusB: CriterionStatus = 'unknown';
  let evidenceB: Localized<string> = { en: 'Acute medication frequency not specified.', ar: 'تكرار الأدوية الحادة غير محدد.' };
  let missingB: Localized<string> | undefined;

  if (medFreq !== undefined) {
    if (medFreq >= 10) {
      statusB = 'partial';
      evidenceB = {
        en: `Acute medication taken on ${medFreq} days/month (>=10 threshold). Requires structured verification of medication class (triptans/combination >=10d vs simple NSAIDs >=15d) and duration > 3 months.`,
        ar: `يتم تناول الأدوية الحادة في ${medFreq} يوماً/شهر. يتطلب التحقق من نوع الدواء (تريبتانات/مركبة >=١٠أ أيام مقابل مسكنات بسيطة >=١٥ يوماً) والاستمرارية لأكثر من ٣ أشهر.`
      };
      missingB = {
        en: 'Structured breakdown of acute medication class (triptans/combination vs simple analgesics) and confirmation of sustained overuse for > 3 months',
        ar: 'تصنيف دقيق لنوع المسكنات الحادة وتأكيد الاستمرار لأكثر من ٣ أشهر'
      };
    } else {
      statusB = 'not_fulfilled';
      evidenceB = {
        en: `Acute medication frequency is ${medFreq} days/month, which is below the ICHD-3 overuse threshold.`,
        ar: `تكرار تناول الأدوية الحادة هو ${medFreq} يوماً/شهر، وهو أقل من حد الإفراط حسب ICHD-3.`
      };
    }
  } else {
    missingB = { en: 'Days per month acute painkillers are taken', ar: 'عدد أيام تناول المسكنات الحادة شهرياً' };
  }

  criteriaEvaluations.push({
    id: '8.2_criterion_B_eval',
    criterionId: '8.2_criterion_B',
    code: 'B',
    status: statusB,
    evidence: evidenceB,
    missingInformation: missingB
  });

  // Criterion C: Rebound pattern / Not better accounted for
  let statusC: CriterionStatus = 'unknown';
  let evidenceC: Localized<string> = { en: 'Rebound pattern response not specified.', ar: 'الإجابة عن نمط الارتداد غير محددة.' };
  let missingC: Localized<string> | undefined;

  if (rebound === 'yes') {
    statusC = 'fulfilled';
    evidenceC = {
      en: 'Patient confirms headache worsening or chronic rebound pattern with frequent analgesic use.',
      ar: 'يؤكد المريض تفاقم الصداع أو نمط الارتداد المزمن مع زيادة المسكنات.'
    };
  } else if (rebound === 'no') {
    statusC = 'not_fulfilled';
    evidenceC = {
      en: 'Patient denies rebound worsening pattern with painkiller use.',
      ar: 'ينفي المريض وجود نمط ارتدادي مع تناول المسكنات.'
    };
  } else {
    missingC = { en: 'Rebound worsening pattern confirmation', ar: 'تأكيد نمط الارتداد' };
  }

  criteriaEvaluations.push({
    id: '8.2_criterion_C_eval',
    criterionId: '8.2_criterion_C',
    code: 'C',
    status: statusC,
    evidence: evidenceC,
    missingInformation: missingC
  });

  const fulfilledCount = criteriaEvaluations.filter(c => c.status === 'fulfilled').length;
  const totalCount = criteriaEvaluations.length;
  const missingList = criteriaEvaluations.map(c => c.missingInformation).filter((m): m is Localized<string> => m !== undefined);

  let overallStatus: DiagnosticStatus = 'not_fulfilled';
  if (freq !== undefined && freq < 15) {
    overallStatus = 'not_fulfilled';
  } else if (medFreq !== undefined && medFreq < 10) {
    overallStatus = 'not_fulfilled';
  } else if (fulfilledCount === 3) {
    overallStatus = 'fulfilled';
  } else if (statusA === 'fulfilled' && statusB === 'partial') {
    overallStatus = 'partial';
  } else {
    overallStatus = 'unknown';
  }

  return {
    diagnosisId: '8.2',
    diagnosisName: def.name,
    icd3Code: def.icd3Code,
    overallStatus,
    criteria: criteriaEvaluations,
    fulfilledCriteriaCount: fulfilledCount,
    totalCriteriaCount: totalCount,
    missingInformationList: missingList,
    rationale: {
      en: `Medication Overuse Headache evaluation: Fulfills ${fulfilledCount}/${totalCount} criteria deterministically.`,
      ar: `تقييم الصداع الناتج عن الإفراط في المسكنات: يلبي ${fulfilledCount}/${totalCount} معايير بصورة مباشرة.`
    }
  };
}

// Helper to analyze prospective 3-month menstrual headache tracking log
function processMenstrual3MonthTracking(trackingData: any): {
  cyclesWithPerimenstrualHeadache: number;
  cyclesWithoutPerimenstrualHeadache: number;
  incompleteCycles: number;
  monthDetailsEn: string[];
  monthDetailsAr: string[];
} {
  let cyclesWithPerimenstrualHeadache = 0;
  let cyclesWithoutPerimenstrualHeadache = 0;
  let incompleteCycles = 0;
  const monthDetailsEn: string[] = [];
  const monthDetailsAr: string[] = [];

  if (trackingData && typeof trackingData === 'object') {
    ['month1', 'month2', 'month3'].forEach((mKey, idx) => {
      const monthObj = trackingData[mKey];
      if (!monthObj || typeof monthObj !== 'object') {
        incompleteCycles++;
        monthDetailsEn.push(`Cycle ${idx + 1}: Incomplete log`);
        monthDetailsAr.push(`الدورة ${idx + 1}: سجل غير مكتمل`);
        return;
      }

      const hadPeriod = monthObj.hadPeriod;
      const daysBefore = monthObj.headacheDaysBefore !== undefined && monthObj.headacheDaysBefore !== '' ? Number(monthObj.headacheDaysBefore) : undefined;
      const daysDuring = monthObj.headacheDaysDuring !== undefined && monthObj.headacheDaysDuring !== '' ? Number(monthObj.headacheDaysDuring) : undefined;

      if (hadPeriod === 'no') {
        monthDetailsEn.push(`Cycle ${idx + 1}: No period occurred`);
        monthDetailsAr.push(`الدورة ${idx + 1}: لم تحدث دورة شهرية`);
      } else if (hadPeriod === 'yes') {
        const hasBefore = daysBefore !== undefined && !isNaN(daysBefore) && daysBefore > 0;
        const hasDuring = daysDuring !== undefined && !isNaN(daysDuring) && daysDuring > 0;
        const zeroBefore = daysBefore === 0;
        const zeroDuring = daysDuring === 0;

        if (hasBefore || hasDuring) {
          cyclesWithPerimenstrualHeadache++;
          monthDetailsEn.push(`Cycle ${idx + 1}: Perimenstrual headache documented (${daysBefore ?? 0}d before, ${daysDuring ?? 0}d during)`);
          monthDetailsAr.push(`الدورة ${idx + 1}: تم توثيق صداع حول الحيض (${daysBefore ?? 0} يوم قبل، ${daysDuring ?? 0} يوم أثناء)`);
        } else if (zeroBefore && zeroDuring) {
          cyclesWithoutPerimenstrualHeadache++;
          monthDetailsEn.push(`Cycle ${idx + 1}: Period occurred, no perimenstrual headache (0d before, 0d during)`);
          monthDetailsAr.push(`الدورة ${idx + 1}: حدثت الدورة بدون صداع (٠ يوم قبل، ٠ يوم أثناء)`);
        } else {
          incompleteCycles++;
          monthDetailsEn.push(`Cycle ${idx + 1}: Period occurred, but perimenstrual headache day counts incomplete`);
          monthDetailsAr.push(`الدورة ${idx + 1}: حدثت الدورة ولكن عدد أيام الصداع غير مكتمل`);
        }
      } else {
        incompleteCycles++;
        monthDetailsEn.push(`Cycle ${idx + 1}: Period status incomplete`);
        monthDetailsAr.push(`الدورة ${idx + 1}: حالة الدورة غير مكتملة`);
      }
    });
  } else {
    incompleteCycles = 3;
    monthDetailsEn.push('No 3-month tracking log submitted');
    monthDetailsAr.push('لم يتم تقديم سجل تتبع الـ ٣ أشهر');
  }

  return {
    cyclesWithPerimenstrualHeadache,
    cyclesWithoutPerimenstrualHeadache,
    incompleteCycles,
    monthDetailsEn,
    monthDetailsAr
  };
}

// -------------------------------------------------------------------------
// A1.1.1 PURE MENSTRUAL MIGRAINE WITHOUT AURA (ICHD-3 Appendix A1.1.1)
// -------------------------------------------------------------------------
function evaluatePureMenstrualMigraine(answers: Answer): DiagnosticEvaluation {
  const def = ICHD3_DIAGNOSTIC_CRITERIA['A1.1.1'];
  const criteriaEvaluations: CriterionEvaluation[] = [];

  const gender = answers.gender_at_birth as string | undefined;
  const menstruates = answers.currently_menstruates as string | undefined;
  const menstrualAssoc = answers.headache_menstrual_association as string | undefined;
  const outsidePeriod = answers.headaches_outside_menstrual_period as string | undefined;
  const trackingData = answers.menstrual_tracking_last_3_months as any;

  // Criterion A: Menstruating female fulfilling 1.1 Migraine without aura
  const mwoaEval = evaluateMigraineWithoutAura(answers);
  let statusA: CriterionStatus = 'unknown';
  if (gender === 'male' || menstruates === 'no') {
    statusA = 'not_fulfilled';
  } else if (gender === 'female' && menstruates === 'yes') {
    if (mwoaEval.overallStatus === 'fulfilled') {
      statusA = 'fulfilled';
    } else if (mwoaEval.overallStatus === 'partial') {
      statusA = 'partial';
    } else if (mwoaEval.overallStatus === 'not_fulfilled') {
      statusA = 'not_fulfilled';
    } else {
      statusA = 'unknown';
    }
  }

  criteriaEvaluations.push({
    id: 'A1.1.1_criterion_A_eval',
    criterionId: 'A1.1.1_criterion_A',
    code: 'A',
    status: statusA,
    evidence: {
      en: gender === 'female' && menstruates === 'yes' ? `Patient is a menstruating female; Migraine without aura status: ${mwoaEval.overallStatus.toUpperCase()}.` : 'Patient is not a menstruating female.',
      ar: gender === 'female' && menstruates === 'yes' ? `المريضة أنثى تمارس الدورة الشهرية؛ حالة الشقيقة بدون أورة: ${mwoaEval.overallStatus}.` : 'المريض ليس أنثى تمارس الدورة الشهرية.'
    }
  });

  // Criterion B: Attacks occur exclusively on Day -2 to +3 of menstruation in at least 2 out of 3 menstrual cycles
  const trackingEval = processMenstrual3MonthTracking(trackingData);

  let statusB: CriterionStatus = 'unknown';
  let evidenceB: Localized<string> = { en: 'Perimenstrual headache tracking not provided.', ar: 'تتبع الصداع لما حول الطمث غير متوفر.' };
  let missingB: Localized<string> | undefined;

  if (menstrualAssoc === 'no') {
    statusB = 'not_fulfilled';
    evidenceB = { en: 'Patient explicitly denies association between headache attacks and menstrual period.', ar: 'تنفي المريضة صراحة وجود علاقة بين الصداع والدورة الشهرية.' };
  } else if (trackingEval.cyclesWithPerimenstrualHeadache >= 2) {
    statusB = 'fulfilled';
    evidenceB = {
      en: `Perimenstrual headache documented in ${trackingEval.cyclesWithPerimenstrualHeadache}/3 cycles in the -2 to +3 window: ${trackingEval.monthDetailsEn.join('; ')}.`,
      ar: `تم توثيق الصداع لما حول الطمث في ${trackingEval.cyclesWithPerimenstrualHeadache}/٣ دورات في النافذة من -٢ إلى +٣: ${trackingEval.monthDetailsAr.join('؛ ')}.`
    };
  } else if (trackingEval.cyclesWithPerimenstrualHeadache + trackingEval.incompleteCycles < 2) {
    statusB = 'not_fulfilled';
    evidenceB = {
      en: `Perimenstrual headache documented in only ${trackingEval.cyclesWithPerimenstrualHeadache}/3 cycles, which fails ICHD-3 requirement of >=2 of 3 cycles: ${trackingEval.monthDetailsEn.join('; ')}.`,
      ar: `تم توثيق الصداع لما حول الطمث في ${trackingEval.cyclesWithPerimenstrualHeadache}/٣ دورات فقط، مما لا يلبي معيار ICHD-3 لدورتين على الأقل: ${trackingEval.monthDetailsAr.join('؛ ')}.`
    };
  } else {
    statusB = 'partial';
    evidenceB = {
      en: `Perimenstrual headache documented in ${trackingEval.cyclesWithPerimenstrualHeadache} cycle(s) with ${trackingEval.incompleteCycles} incomplete cycle log(s). Prospective 3-cycle diary completion required: ${trackingEval.monthDetailsEn.join('; ')}.`,
      ar: `تم توثيق الصداع لما حول الطمث في ${trackingEval.cyclesWithPerimenstrualHeadache} دورة مع بقاء ${trackingEval.incompleteCycles} سجل دورة غير مكتمل: ${trackingEval.monthDetailsAr.join('؛ ')}.`
    };
    missingB = {
      en: 'Complete prospective 3-cycle perimenstrual headache diary (confirming attacks in >=2 of 3 cycles)',
      ar: 'إكمال سجل مذكرات الصداع لما حول الطمث لـ ٣ دورات متتالية (تأكيد النوبات في دورتين على الأقل)'
    };
  }

  criteriaEvaluations.push({
    id: 'A1.1.1_criterion_B_eval',
    criterionId: 'A1.1.1_criterion_B',
    code: 'B',
    status: statusB,
    evidence: evidenceB,
    missingInformation: missingB
  });

  // Criterion C: Attacks do NOT occur at any other time of the menstrual cycle
  let statusC: CriterionStatus = 'unknown';
  let evidenceC: Localized<string> = { en: 'Non-menstrual attack frequency not specified.', ar: 'تكرار النوبات خارج الدورة الشهرية غير محدد.' };
  let missingC: Localized<string> | undefined;

  if (outsidePeriod === 'no') {
    statusC = 'fulfilled';
    evidenceC = {
      en: 'Patient confirms attacks occur EXCLUSIVELY during the perimenstrual window (Days -2 to +3).',
      ar: 'تؤكد المريضة حدوث النوبات حصرياً خلال نافذة ما حول الطمث (الأيام -٢ إلى +٣).'
    };
  } else if (outsidePeriod === 'yes') {
    statusC = 'not_fulfilled';
    evidenceC = {
      en: 'Patient reports attacks ALSO occur outside the perimenstrual window (rules out Pure Menstrual subtype in favor of Menstrually-Related).',
      ar: 'تؤكد المريضة حدوث نوبات أيضاً خارج نافذة الطمث (يستبعد النوع النقي لصالح المرتبط بالحيض).'
    };
  } else {
    missingC = { en: 'Confirmation whether attacks occur outside the perimenstrual window', ar: 'تأكيد ما إذا كانت النوبات تحدث خارج فترة الطمث' };
  }

  criteriaEvaluations.push({
    id: 'A1.1.1_criterion_C_eval',
    criterionId: 'A1.1.1_criterion_C',
    code: 'C',
    status: statusC,
    evidence: evidenceC,
    missingInformation: missingC
  });

  const fulfilledCount = criteriaEvaluations.filter(c => c.status === 'fulfilled').length;
  const totalCount = criteriaEvaluations.length;
  const missingList = criteriaEvaluations.map(c => c.missingInformation).filter((m): m is Localized<string> => m !== undefined);

  let overallStatus: DiagnosticStatus = 'not_fulfilled';
  if (statusA === 'not_fulfilled' || statusB === 'not_fulfilled' || statusC === 'not_fulfilled') {
    overallStatus = 'not_fulfilled';
  } else if (fulfilledCount === 3) {
    overallStatus = 'fulfilled';
  } else if ((statusA === 'fulfilled' || statusA === 'partial') && (statusB === 'fulfilled' || statusB === 'partial')) {
    overallStatus = 'partial';
  } else {
    overallStatus = 'unknown';
  }

  return {
    diagnosisId: 'A1.1.1',
    diagnosisName: def.name,
    icd3Code: def.icd3Code,
    overallStatus,
    criteria: criteriaEvaluations,
    fulfilledCriteriaCount: fulfilledCount,
    totalCriteriaCount: totalCount,
    missingInformationList: missingList,
    rationale: {
      en: `Pure Menstrual Migraine evaluation: Fulfills ${fulfilledCount}/${totalCount} criteria deterministically.`,
      ar: `تقييم الشقيقة الطمثية النقية: يلبي ${fulfilledCount}/${totalCount} معايير بصورة مباشرة.`
    }
  };
}

// -------------------------------------------------------------------------
// A1.1.2 MENSTRUALLY-RELATED MIGRAINE WITHOUT AURA (ICHD-3 Appendix A1.1.2)
// -------------------------------------------------------------------------
function evaluateMenstruallyRelatedMigraine(answers: Answer): DiagnosticEvaluation {
  const def = ICHD3_DIAGNOSTIC_CRITERIA['A1.1.2'];
  const criteriaEvaluations: CriterionEvaluation[] = [];

  const gender = answers.gender_at_birth as string | undefined;
  const menstruates = answers.currently_menstruates as string | undefined;
  const menstrualAssoc = answers.headache_menstrual_association as string | undefined;
  const outsidePeriod = answers.headaches_outside_menstrual_period as string | undefined;
  const trackingData = answers.menstrual_tracking_last_3_months as any;

  // Criterion A: Menstruating female fulfilling 1.1 Migraine without aura
  const mwoaEval = evaluateMigraineWithoutAura(answers);
  let statusA: CriterionStatus = 'unknown';
  if (gender === 'male' || menstruates === 'no') {
    statusA = 'not_fulfilled';
  } else if (gender === 'female' && menstruates === 'yes') {
    if (mwoaEval.overallStatus === 'fulfilled') {
      statusA = 'fulfilled';
    } else if (mwoaEval.overallStatus === 'partial') {
      statusA = 'partial';
    } else if (mwoaEval.overallStatus === 'not_fulfilled') {
      statusA = 'not_fulfilled';
    } else {
      statusA = 'unknown';
    }
  }

  criteriaEvaluations.push({
    id: 'A1.1.2_criterion_A_eval',
    criterionId: 'A1.1.2_criterion_A',
    code: 'A',
    status: statusA,
    evidence: {
      en: gender === 'female' && menstruates === 'yes' ? `Patient is a menstruating female; Migraine without aura status: ${mwoaEval.overallStatus.toUpperCase()}.` : 'Patient is not a menstruating female.',
      ar: gender === 'female' && menstruates === 'yes' ? `المريضة أنثى تمارس الدورة الشهرية؛ حالة الشقيقة بدون أورة: ${mwoaEval.overallStatus}.` : 'المريض ليس أنثى تمارس الدورة الشهرية.'
    }
  });

  // Criterion B: Attacks occur on Day -2 to +3 of menstruation in at least 2 out of 3 menstrual cycles
  const trackingEval = processMenstrual3MonthTracking(trackingData);

  let statusB: CriterionStatus = 'unknown';
  let evidenceB: Localized<string> = { en: 'Perimenstrual headache tracking not provided.', ar: 'تتبع الصداع لما حول الطمث غير متوفر.' };
  let missingB: Localized<string> | undefined;

  if (menstrualAssoc === 'no') {
    statusB = 'not_fulfilled';
    evidenceB = { en: 'Patient explicitly denies association between headache attacks and menstrual period.', ar: 'تنفي المريضة صراحة وجود علاقة بين الصداع والدورة الشهرية.' };
  } else if (trackingEval.cyclesWithPerimenstrualHeadache >= 2) {
    statusB = 'fulfilled';
    evidenceB = {
      en: `Perimenstrual headache documented in ${trackingEval.cyclesWithPerimenstrualHeadache}/3 cycles in the -2 to +3 window: ${trackingEval.monthDetailsEn.join('; ')}.`,
      ar: `تم توثيق الصداع لما حول الطمث في ${trackingEval.cyclesWithPerimenstrualHeadache}/٣ دورات في النافذة من -٢ إلى +٣: ${trackingEval.monthDetailsAr.join('؛ ')}.`
    };
  } else if (trackingEval.cyclesWithPerimenstrualHeadache + trackingEval.incompleteCycles < 2) {
    statusB = 'not_fulfilled';
    evidenceB = {
      en: `Perimenstrual headache documented in only ${trackingEval.cyclesWithPerimenstrualHeadache}/3 cycles, which fails ICHD-3 requirement of >=2 of 3 cycles: ${trackingEval.monthDetailsEn.join('; ')}.`,
      ar: `تم توثيق الصداع لما حول الطمث في ${trackingEval.cyclesWithPerimenstrualHeadache}/٣ دورات فقط، مما لا يلبي معيار ICHD-3 لدورتين على الأقل: ${trackingEval.monthDetailsAr.join('؛ ')}.`
    };
  } else {
    statusB = 'partial';
    evidenceB = {
      en: `Perimenstrual headache documented in ${trackingEval.cyclesWithPerimenstrualHeadache} cycle(s) with ${trackingEval.incompleteCycles} incomplete cycle log(s). Prospective 3-cycle diary completion required: ${trackingEval.monthDetailsEn.join('; ')}.`,
      ar: `تم توثيق الصداع لما حول الطمث في ${trackingEval.cyclesWithPerimenstrualHeadache} دورة مع بقاء ${trackingEval.incompleteCycles} سجل دورة غير مكتمل: ${trackingEval.monthDetailsAr.join('؛ ')}.`
    };
    missingB = {
      en: 'Complete prospective 3-cycle perimenstrual headache diary (confirming attacks in >=2 of 3 cycles)',
      ar: 'إكمال سجل مذكرات الصداع لما حول الطمث لـ ٣ دورات متتالية (تأكيد النوبات في دورتين على الأقل)'
    };
  }

  criteriaEvaluations.push({
    id: 'A1.1.2_criterion_B_eval',
    criterionId: 'A1.1.2_criterion_B',
    code: 'B',
    status: statusB,
    evidence: evidenceB,
    missingInformation: missingB
  });

  // Criterion C: Additional attacks ALSO occur at other times of the menstrual cycle
  let statusC: CriterionStatus = 'unknown';
  let evidenceC: Localized<string> = { en: 'Non-menstrual attack frequency not specified.', ar: 'تكرار النوبات خارج الدورة الشهرية غير محدد.' };
  let missingC: Localized<string> | undefined;

  if (outsidePeriod === 'yes') {
    statusC = 'fulfilled';
    evidenceC = {
      en: 'Patient confirms additional headache attacks occur at other times of the month outside the perimenstrual window.',
      ar: 'تؤكد المريضة حدوث نوبات صداع إضافية في أوقات أخرى من الشهر خارج فترة الطمث.'
    };
  } else if (outsidePeriod === 'no') {
    statusC = 'not_fulfilled';
    evidenceC = {
      en: 'Patient denies attacks outside the perimenstrual window (indicates Pure Menstrual subtype rather than Menstrually-Related).',
      ar: 'تنفي المريضة حدوث نوبات خارج فترة الطمث (يشير للنوع النقي بدلاً من المرتبط بالحيض).'
    };
  } else {
    missingC = { en: 'Confirmation whether additional attacks occur outside the perimenstrual window', ar: 'تأكيد ما إذا كانت هناك نوبات إضافية خارج فترة الطمث' };
  }

  criteriaEvaluations.push({
    id: 'A1.1.2_criterion_C_eval',
    criterionId: 'A1.1.2_criterion_C',
    code: 'C',
    status: statusC,
    evidence: evidenceC,
    missingInformation: missingC
  });

  const fulfilledCount = criteriaEvaluations.filter(c => c.status === 'fulfilled').length;
  const totalCount = criteriaEvaluations.length;
  const missingList = criteriaEvaluations.map(c => c.missingInformation).filter((m): m is Localized<string> => m !== undefined);

  let overallStatus: DiagnosticStatus = 'not_fulfilled';
  if (statusA === 'not_fulfilled' || statusB === 'not_fulfilled' || statusC === 'not_fulfilled') {
    overallStatus = 'not_fulfilled';
  } else if (fulfilledCount === 3) {
    overallStatus = 'fulfilled';
  } else if ((statusA === 'fulfilled' || statusA === 'partial') && (statusB === 'fulfilled' || statusB === 'partial')) {
    overallStatus = 'partial';
  } else {
    overallStatus = 'unknown';
  }

  return {
    diagnosisId: 'A1.1.2',
    diagnosisName: def.name,
    icd3Code: def.icd3Code,
    overallStatus,
    criteria: criteriaEvaluations,
    fulfilledCriteriaCount: fulfilledCount,
    totalCriteriaCount: totalCount,
    missingInformationList: missingList,
    rationale: {
      en: `Menstrually-Related Migraine evaluation: Fulfills ${fulfilledCount}/${totalCount} criteria deterministically.`,
      ar: `تقييم الشقيقة المرتبطة بالحيض: يلبي ${fulfilledCount}/${totalCount} معايير بصورة مباشرة.`
    }
  };
}

// -------------------------------------------------------------------------
// DETERMINISTIC SNOOP10 RED FLAGS EVALUATION
// -------------------------------------------------------------------------
function evaluateRedFlags(answers: Answer): RedFlagEvaluation[] {
  const normalized = buildNormalizedClinicalState(answers);
  const { snoop10 } = normalized;
  const redFlags: RedFlagEvaluation[] = [];

  // 1. Thunderclap Onset
  const isThunderclapYes = snoop10.thunderclap === 'YES';
  const isThunderclapNo = snoop10.thunderclap === 'NO';

  redFlags.push({
    id: 'redflag_thunderclap',
    category: 'Thunderclap / Sudden Onset (<1 min)',
    status: isThunderclapYes ? 'present' : isThunderclapNo ? 'absent' : 'unknown',
    severity: 'high',
    rationale: {
      en: isThunderclapYes 
        ? 'CRITICAL RED FLAG: Headache reaching maximum intensity in <1 minute (thunderclap onset). Urgent neuroimaging required to exclude subarachnoid hemorrhage or RCVS.' 
        : isThunderclapNo 
          ? 'Confirmed negative: Patient explicitly denies sudden-onset headache reaching peak intensity in <1 minute.' 
          : 'Thunderclap onset status unknown (Patient response was Unknown / Not sure).',
      ar: isThunderclapYes 
        ? 'علامة خطر حرجة: صداع وصل للشدة القصوى خلال أقل من دقيقة. يتطلب تصويراً عصبياً طارئاً لاستبعاد النزيف تحت العنكبوتي.' 
        : isThunderclapNo 
          ? 'سلبي مؤكد: نفى المريض صراحة وجود صداع صاعق يصل لأقصى شدة خلال أقل من دقيقة.' 
          : 'حالة البداية الصاعقة غير محددة (إجابة المريض: لا أعلم / غير متأكد).'
    }
  });

  // 2. Systemic Symptoms / History of Cancer
  const isSystemicYes = snoop10.systemicSymptoms === 'YES';
  const isSystemicNo = snoop10.systemicSymptoms === 'NO';

  redFlags.push({
    id: 'redflag_systemic',
    category: 'Systemic Symptoms / Immunosuppression / Cancer History',
    status: isSystemicYes ? 'present' : isSystemicNo ? 'absent' : 'unknown',
    severity: 'high',
    rationale: {
      en: isSystemicYes 
        ? 'RED FLAG: Presence of systemic symptoms (fever, weight loss) or history of malignancy/immunosuppression. Rule out intracranial infection or brain metastasis.' 
        : isSystemicNo 
          ? 'Confirmed negative: Patient explicitly denies fever, night sweats, unexplained weight loss, cancer history, or immunosuppression.' 
          : 'Systemic symptoms status unknown (Patient response was Unknown / Not sure).',
      ar: isSystemicYes 
        ? 'علامة خطر: وجود أعراض جهازية (حمى، فقدان وزن) أو تاريخ أورام/نقص مناعة. يتطلب استبعاد الانتان أو النقائل الدماغية.' 
        : isSystemicNo 
          ? 'سلبي مؤكد: نفى المريض صراحة وجود حمى أو تعرق ليلي أو فقدان وزن أو تاريخ أورام أو نقص مناعة.' 
          : 'حالة الأعراض الجهازية غير محددة (إجابة المريض: لا أعلم / غير متأكد).'
    }
  });

  // 3. Neurological Deficits
  const isNeuroYes = snoop10.persistentNeurologicalDeficits === 'YES';
  const isNeuroNo = snoop10.persistentNeurologicalDeficits === 'NO';

  redFlags.push({
    id: 'redflag_neuro',
    category: 'Persistent Neurological Deficits',
    status: isNeuroYes ? 'present' : isNeuroNo ? 'absent' : 'unknown',
    severity: 'high',
    rationale: {
      en: isNeuroYes 
        ? 'RED FLAG: Persistent focal neurological deficit (permanent weakness, facial droop, double vision, loss of vision, ataxia). Brain MRI/MRA mandatory.' 
        : isNeuroNo 
          ? 'Confirmed negative: Patient explicitly denies persistent, non-resolving neurological deficits.' 
          : 'Neurological deficit status unknown (Patient response was Unknown / Not sure).',
      ar: isNeuroYes 
        ? 'علامة خطر: وجود عجز عصبي بؤري مستمر (ضعف دائم، ارتخاء بالوجه، رؤية مزدوجة، فقدان رؤية، اختلال اتزان). يتطلب رنين مغناطيسي للدماغ.' 
        : isNeuroNo 
          ? 'سلبي مؤكد: نفى المريض صراحة وجود عجز عصبي مستمر أو دائم.' 
          : 'حالة العجز العصبي غير محددة (إجابة المريض: لا أعلم / غير متأكد).'
    }
  });

  // 4. Positional Impact (Low CSF vs High intracranial pressure)
  const isPositionalLow = String(answers.positional_headache_pattern || '').toLowerCase() === 'low_pressure_pattern';
  const isPositionalHigh = String(answers.positional_headache_pattern || '').toLowerCase() === 'high_pressure_pattern';
  const isPositionalYes = snoop10.positionalImpact === 'YES';
  const isPositionalNo = snoop10.positionalImpact === 'NO';

  redFlags.push({
    id: 'redflag_positional',
    category: 'Positional CSF Pressure Pattern',
    status: isPositionalYes ? 'present' : isPositionalNo ? 'absent' : 'unknown',
    severity: 'high',
    rationale: {
      en: isPositionalLow 
        ? 'RED FLAG: Orthostatic headache pattern (worsens upright, resolves lying flat) suggests Spontaneous Intracranial Hypotension / Low CSF pressure.' 
        : isPositionalHigh 
          ? 'RED FLAG: Headache worse lying flat, waking from sleep, or with morning vomiting suggests Elevated Intracranial Pressure / Papilledema.' 
          : isPositionalNo 
            ? 'Confirmed negative: Patient confirms headache is not exacerbated by upright/recumbent postural shifts (or is cervicogenic in nature).' 
            : 'Unresolved / Unknown: Positional impact on headache is unknown (Patient answered Unknown / Not sure). Requires physician clarification to exclude CSF pressure abnormalities.',
      ar: isPositionalLow 
        ? 'علامة خطر: نمط الانتصابي (يزداد عند الوقوف ويزول بالاستلقاء) يشير لانخفاض ضغط السائل النخاعي.' 
        : isPositionalHigh 
          ? 'علامة خطر: يزداد سوءاً عند الاستلقاء أو يوقظ من النوم أو يسبب قيء صباحي يشير لارتفاع الضغط داخل الجمجمة.' 
          : isPositionalNo 
            ? 'سلبي مؤكد: أكد المريض عدم تأثر الصداع بتغيرات الوضعية الانتصابية/الاستلقاء.' 
            : 'غير محسوم / غير محدد: تأثير الوضعية على الصداع غير معروف (إجابة المريض: لا أعلم / غير متأكد). يتطلب توضيحاً طبياً.'
    }
  });

  // 5. Valsalva / Cough / Exertion Trigger
  const isValsalvaYes = snoop10.valsalvaExertionalTrigger === 'YES';
  const isValsalvaNo = snoop10.valsalvaExertionalTrigger === 'NO';

  redFlags.push({
    id: 'redflag_valsalva',
    category: 'Valsalva / Cough / Exertional Trigger',
    status: isValsalvaYes ? 'present' : isValsalvaNo ? 'absent' : 'unknown',
    severity: 'medium',
    rationale: {
      en: isValsalvaYes 
        ? 'RED FLAG: Headache sharply provoked by coughing, sneezing, straining, or heavy lifting. Brain MRI with craniocervical junction views recommended to exclude Chiari I malformation or posterior fossa lesion.' 
        : isValsalvaNo 
          ? 'Confirmed negative: Patient explicitly denies Valsalva or exertional triggers (coughing, straining, lifting).' 
          : 'Valsalva trigger status unknown (Patient response was Unknown / Not sure).',
      ar: isValsalvaYes 
        ? 'علامة خطر: صداع ينجم بحادة عن السعال أو العطس أو الحزق أو رفع الأثقال. يُوصى برنين مغناطيسي للدماغ لاستبعاد تشوه كياريا أو آفات الحفرة الخلفية.' 
        : isValsalvaNo 
          ? 'سلبي مؤكد: نفى المريض صراحة وجود محفزات بسبب السعال أو العطس أو الحزق أو رفع الأثقال.' 
          : 'حالة محفز السعال/الحزق غير محددة (إجابة المريض: لا أعلم / غير متأكد).'
    }
  });

  // 6. Giant Cell Arteritis (GCA) Screening (Age > 50 + Jaw claudication / Scalp tenderness)
  const age = answers.age !== undefined && answers.age !== null ? Number(answers.age) : undefined;
  const isGcaYes = snoop10.jawClaudication === 'YES';
  const isGcaNo = snoop10.jawClaudication === 'NO';

  redFlags.push({
    id: 'redflag_gca',
    category: 'Giant Cell Arteritis Screening (Age > 50)',
    status: isGcaYes ? 'present' : isGcaNo ? 'absent' : 'unknown',
    severity: 'high',
    rationale: {
      en: isGcaYes 
        ? 'URGENT RED FLAG: Jaw claudication, scalp tenderness, or sudden vision changes in patient over age 50. High suspicion for Giant Cell (Temporal) Arteritis. Immediate ESR/CRP and temporal artery ultrasound/biopsy needed.' 
        : isGcaNo 
          ? (age !== undefined && age <= 50 ? 'Confirmed negative / Not applicable: Patient age is <= 50 years.' : 'Confirmed negative: Patient over 50 explicitly denies jaw claudication, scalp tenderness, and sudden vision loss.') 
          : 'GCA screening status unknown (Age > 50 without explicit negative jaw claudication response).',
      ar: isGcaYes 
        ? 'علامة خطر عاجلة: ألم الفك عند المضغ أو إيلام فروة الرأس بعمر >٥٠. اشتباه عالٍ لالتهاب الشريان الصدغي. يجب فحص ESR/CRP فوراً.' 
        : isGcaNo 
          ? (age !== undefined && age <= 50 ? 'سلبي مؤكد / غير منطبق: عمر المريض ٥٠ سنة أو أقل.' : 'سلبي مؤكد: نفى المريض بعمر >٥٠ وجود ألم بالفك أو إيلام بالفروة أو فقدان بصر مفاجئ.') 
          : 'حالة فحص التهاب الشريان الصدغي غير محددة (العمر >٥٠ دون إجابة مؤكدة).'
    }
  });

  // 7. New Onset Headache in Older Age (> 50)
  const isOlderOnsetYes = snoop10.olderOnsetAge === 'YES';
  const isOlderOnsetNo = snoop10.olderOnsetAge === 'NO';

  redFlags.push({
    id: 'redflag_older_onset',
    category: 'New Onset Headache in Older Age (>50)',
    status: isOlderOnsetYes ? 'present' : isOlderOnsetNo ? 'absent' : 'unknown',
    severity: 'medium',
    rationale: {
      en: isOlderOnsetYes 
        ? 'RED FLAG: Recurrent headache first started after age 50. Secondary headache etiology must be thoroughly investigated.' 
        : isOlderOnsetNo 
          ? 'Confirmed negative: Headache onset occurred before age 50 or patient age is under 50.' 
          : 'Onset age or current age unknown.',
      ar: isOlderOnsetYes 
        ? 'علامة خطر: بداية الصداع المتكرر بعد سن الخمسين. يجب فحص الأسباب الثانوية.' 
        : isOlderOnsetNo 
          ? 'سلبي مؤكد: بدأ الصداع قبل سن الخمسين أو عمر المريض أقل من ٥٠.' 
          : 'عمر البداية أو العمر الحالي غير محدد.'
    }
  });

  // 8. Motor Aura / Prolonged Aura
  const rawMotor = answers.aura_motor !== undefined ? String(answers.aura_motor).toLowerCase() : undefined;
  const auraDuration = answers.aura_duration !== undefined ? String(answers.aura_duration).toLowerCase() : undefined;
  const isMotorYes = rawMotor === 'yes' || rawMotor === 'true' || answers.aura_motor === true;
  const isMotorAuraYes = snoop10.motorAura === 'YES';
  const isMotorAuraNo = snoop10.motorAura === 'NO';

  redFlags.push({
    id: 'redflag_motor_aura',
    category: 'Motor Weakness Aura / Prolonged Aura (>60m)',
    status: isMotorAuraYes ? 'present' : isMotorAuraNo ? 'absent' : 'unknown',
    severity: 'high',
    rationale: {
      en: isMotorYes 
        ? 'RED FLAG: Unilateral motor weakness aura reported (Hemiplegic Migraine candidate vs TIA/stroke mimic). Requires genetic and stroke screening.' 
        : auraDuration === '>60min' 
          ? 'RED FLAG: Aura duration exceeds 60 minutes (Prolonged aura / Persistent aura without infarction). Neuroimaging recommended.' 
          : isMotorAuraNo 
            ? 'Confirmed negative: No motor weakness aura reported and aura duration does not exceed 60 minutes (or aura explicitly denied).' 
            : 'Motor aura and duration status unknown.',
      ar: isMotorYes 
        ? 'علامة خطر: أورة ضعف حركي أحادي الجانب. يتطلب فحص سكتة وتصويراً عصبياً.' 
        : auraDuration === '>60min' 
          ? 'علامة خطر: مدة الأورة تتجاوز ٦٠ دقيقة (أورة ممتدة).' 
          : isMotorAuraNo 
            ? 'سلبي مؤكد: لا يوجد ضعف حركي ومدة الأورة لا تتجاوز ٦٠ دقيقة (أو الأورة منفية تماماً).' 
            : 'حالة الأورة الحركية أو المدة غير محددة.'
    }
  });

  return redFlags;
}

// -------------------------------------------------------------------------
// SUMMARY GENERATION
// -------------------------------------------------------------------------
function generateEngineSummary(evaluations: DiagnosticEvaluation[], redFlags: RedFlagEvaluation[]): Localized<string> {
  const fulfilled = evaluations.filter(e => e.overallStatus === 'fulfilled');
  const partial = evaluations.filter(e => e.overallStatus === 'partial');
  const presentRedFlags = redFlags.filter(r => r.status === 'present');

  let summaryEn = 'Deterministic ICHD-3 Engine Analysis:\n';
  let summaryAr = 'تحليل محرك المعايير السريرية ICHD-3 المباشر:\n';

  if (fulfilled.length > 0) {
    summaryEn += `- Fully Fulfilled Criteria: ${fulfilled.map(f => `${f.diagnosisName.en} (${f.icd3Code})`).join(', ')}\n`;
    summaryAr += `- المعايير المكتملة بالكامل: ${fulfilled.map(f => `${f.diagnosisName.ar} (${f.icd3Code})`).join('، ')}\n`;
  } else if (partial.length > 0) {
    summaryEn += `- Partially Fulfilled Candidates: ${partial.map(f => `${f.diagnosisName.en} (${f.icd3Code} - ${f.fulfilledCriteriaCount}/${f.totalCriteriaCount} criteria)`).join(', ')}\n`;
    summaryAr += `- المرشحات المستوفاة جزئياً: ${partial.map(f => `${f.diagnosisName.ar} (${f.icd3Code} - ${f.fulfilledCriteriaCount}/${f.totalCriteriaCount} معايير)`).join('، ')}\n`;
  } else {
    summaryEn += `- Insufficient criteria fulfilled for definitive primary ICHD-3 diagnosis based on current answers.\n`;
    summaryAr += `- المعايير الحالية غير كافية للوصول إلى تشخيص أولي محدد حسب ICHD-3.\n`;
  }

  if (presentRedFlags.length > 0) {
    summaryEn += `- SNOOP Red Flags Detected (${presentRedFlags.length}): ${presentRedFlags.map(r => r.category).join(', ')}`;
    summaryAr += `- علامات الخطر المكتشفة (${presentRedFlags.length}): ${presentRedFlags.map(r => r.category).join('، ')}`;
  } else {
    summaryEn += `- No immediate secondary red flags detected in screening.`;
    summaryAr += `- لم يتم اكتشاف علامات خطر ثانوية فورية في الفحص المبدئي.`;
  }

  return { en: summaryEn, ar: summaryAr };
}
