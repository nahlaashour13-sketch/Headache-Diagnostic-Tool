import express from 'express';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import { evaluateHeadacheAnswers, buildNormalizedClinicalState } from './diagnosticEngine';
import { ICHD3_DIAGNOSTIC_CRITERIA } from './diagnosticCriteria';
import { FollowUpQuestion, FollowUpResponse, DiagnosticEngineResult } from './types';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Approved deterministic mapping allowlist for mappedAnswerKey
const ALLOWED_MAPPED_ANSWER_KEYS: Record<string, { diagnosisId: string; criterionId: string }> = {
  'has_aura': { diagnosisId: '1.2', criterionId: '1.2_criterion_A' },
  'lifetime_headache_attacks': { diagnosisId: '1.1', criterionId: '1.1_criterion_A' },
  'duration': { diagnosisId: '1.1', criterionId: '1.1_criterion_B' },
  'aggravation_activity': { diagnosisId: '1.1', criterionId: '1.1_criterion_C' },
  'location': { diagnosisId: '1.1', criterionId: '1.1_criterion_C' },
  'quality': { diagnosisId: '1.1', criterionId: '1.1_criterion_C' },
  'severity_vas': { diagnosisId: '1.1', criterionId: '1.1_criterion_C' },
  'nausea_vomiting': { diagnosisId: '1.1', criterionId: '1.1_criterion_D' },
  'photophobia_phonophobia': { diagnosisId: '1.1', criterionId: '1.1_criterion_D' },
  'lifetime_aura_attacks': { diagnosisId: '1.2', criterionId: '1.2_criterion_A' },
  'aura_visual': { diagnosisId: '1.2', criterionId: '1.2_criterion_B' },
  'aura_sensory': { diagnosisId: '1.2', criterionId: '1.2_criterion_B' },
  'aura_speech': { diagnosisId: '1.2', criterionId: '1.2_criterion_B' },
  'aura_motor': { diagnosisId: '1.2', criterionId: '1.2_criterion_B' },
  'aura_duration': { diagnosisId: '1.2', criterionId: '1.2_criterion_C' },
  'aura_headache_timing': { diagnosisId: '1.2', criterionId: '1.2_criterion_C' },
  'headache_frequency': { diagnosisId: '1.3', criterionId: '1.3_criterion_A' },
  'medication_overuse_freq': { diagnosisId: '8.2', criterionId: '8.2_criterion_B' },
  'medication_overuse_rebound': { diagnosisId: '8.2', criterionId: '8.2_criterion_C' },
};

const ALL_CRITERIA_IDS = new Set(
  Object.values(ICHD3_DIAGNOSTIC_CRITERIA).flatMap(d => d.criteria.map(c => c.id))
);

const formatAnswersForPrompt = (answers: any, sections: any[]): string => {
  if (!answers || !sections) return '';
  let formatted = "Patient Responses:\n";
  sections.forEach((section: any) => {
    formatted += `\nSection: ${section.title?.en || section.title || ''}\n`;
    if (Array.isArray(section.questions)) {
      section.questions.forEach((question: any) => {
        const answerValue = answers[question.id];

        if (question.id && question.id.endsWith('_other')) return;

        if (question.dependsOn) {
          const dependentAnswer = answers[question.dependsOn.questionId];
          let dependencyMet = false;
          if (Array.isArray(dependentAnswer)) {
            if (dependentAnswer.includes(question.dependsOn.expectedValue)) dependencyMet = true;
          } else if (Array.isArray(question.dependsOn.expectedValue)) {
            if (question.dependsOn.expectedValue.includes(dependentAnswer)) dependencyMet = true;
          } else if (question.dependsOn.questionId === 'age' && typeof question.dependsOn.expectedValue === 'string' && question.dependsOn.expectedValue.startsWith('>')) {
            const ageLimit = parseInt(question.dependsOn.expectedValue.substring(1), 10);
            if (dependentAnswer && Number(dependentAnswer) > ageLimit) dependencyMet = true;
          } else if (dependentAnswer === question.dependsOn.expectedValue) {
            dependencyMet = true;
          }
          if (!dependencyMet && question.type !== 'info') return;
        }

        if (question.type === 'info') return;

        if (answerValue !== undefined && answerValue !== null &&
          (Array.isArray(answerValue) ? answerValue.length > 0 :
            (typeof answerValue === 'object' && question.type === 'menstrual-tracking' ? true :
              String(answerValue).trim() !== ''))
        ) {
          let displayAnswer: string;
          if (question.type === 'multiple-choice' && Array.isArray(answerValue)) {
            let labels = answerValue.map((val: any) => {
              const option = question.options?.find((o: any) => o.value === val);
              return option ? (option.label?.en || option.label) : String(val);
            }).join(', ');

            if (answerValue.includes('other')) {
              const otherAnswer = answers[`${question.id}_other`];
              if (otherAnswer) {
                labels += `: ${otherAnswer}`;
              }
            }
            displayAnswer = labels;
          } else if (question.type === 'yes-no') {
            if (answerValue === 'yes' || answerValue === 'true' || answerValue === true) {
              displayAnswer = 'Yes';
            } else if (answerValue === 'no' || answerValue === 'false' || answerValue === false) {
              displayAnswer = 'No';
            } else if (answerValue === 'unknown') {
              displayAnswer = "I don't know / Not sure (Unknown)";
            } else {
              displayAnswer = String(answerValue);
            }
          } else if ((question.type === 'single-choice' || question.type === 'scale') && question.options) {
            const option = question.options.find((o: any) => o.value === answerValue);
            displayAnswer = option ? (option.label?.en || option.label) : String(answerValue);
          } else if (question.type === 'menstrual-tracking') {
            const trackingData = answerValue;
            if (!trackingData || Object.keys(trackingData).length === 0) {
              displayAnswer = "No tracking data provided.";
            } else {
              let cycleDetails = [];
              for (const monthKey of ['month1', 'month2', 'month3']) {
                const monthEntry = trackingData[monthKey];
                if (monthEntry && monthEntry.hadPeriod === 'yes') {
                  const daysBefore = monthEntry.headacheDaysBefore !== undefined ? monthEntry.headacheDaysBefore : 'N/A';
                  const daysDuring = monthEntry.headacheDaysDuring !== undefined ? monthEntry.headacheDaysDuring : 'N/A';
                  cycleDetails.push(
                    `Cycle ${monthEntry.month || monthKey}: Had period. Headache days Day -2 to -1: ${daysBefore}. Headache days Day 1 to 3: ${daysDuring}.`
                  );
                } else if (monthEntry && monthEntry.hadPeriod === 'no') {
                  cycleDetails.push(`Cycle ${monthEntry.month || monthKey}: No period reported.`);
                }
              }
              displayAnswer = cycleDetails.join('\n');
            }
          } else {
            displayAnswer = String(answerValue);
          }
          const qText = typeof question.question_text?.en === 'string' ? question.question_text.en : question.id;
          formatted += `- ${qText}: ${displayAnswer}\n`;
        }
      });
    }
  });
  return formatted;
};

const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is required.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

const parseJSONResponse = (text: string) => {
  const cleaned = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
  try {
    return JSON.parse(cleaned);
  } catch (e) {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(cleaned.substring(firstBrace, lastBrace + 1));
    }
    throw new Error('Failed to parse AI JSON response');
  }
};

/**
 * Robust Gemini model caller with exponential backoff and model fallbacks
 */
async function generateGeminiContentWithRetry(prompt: string, options?: { temperature?: number }): Promise<string> {
  const modelsToTry = ['gemini-3.7-flash', 'gemini-flash-latest', 'gemini-3.1-flash-lite'];
  const maxRetriesPerModel = 2;
  const ai = getGeminiClient();
  let lastError: any = null;

  for (const model of modelsToTry) {
    for (let attempt = 0; attempt <= maxRetriesPerModel; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            temperature: options?.temperature ?? 0.2,
          },
        });
        if (response.text) {
          return response.text;
        }
      } catch (err: any) {
        lastError = err;
        console.warn(`[Gemini API] Error calling model ${model} (attempt ${attempt + 1}/${maxRetriesPerModel + 1}):`, err?.message || err);
        const isTransient = err?.status === 'UNAVAILABLE' || err?.code === 503 || err?.code === 429 || err?.status === 503 || String(err?.message || '').includes('503') || String(err?.message || '').includes('high demand') || String(err?.message || '').includes('RESOURCE_EXHAUSTED');
        if (isTransient && attempt < maxRetriesPerModel) {
          const delayMs = (attempt + 1) * 1000;
          await new Promise(resolve => setTimeout(resolve, delayMs));
        } else {
          break; // Try next fallback model
        }
      }
    }
  }

  throw lastError || new Error('All Gemini models and retries failed');
}

/**
 * Strict helper to determine if a variable has already been resolved with an explicit answer
 */
function isVariableResolved(answers: Record<string, any> | undefined, key: string): boolean {
  if (!answers || !(key in answers)) return false;
  const val = answers[key];
  if (val === undefined || val === null) return false;
  if (typeof val === 'string' && val.trim() === '') return false;
  if (Array.isArray(val) && val.length === 0) return false;
  return true;
}

/**
 * Deterministic clinical fallback report builder when Gemini service is unavailable
 */
function generateDeterministicClinicalReport(engineResult: DiagnosticEngineResult, canonicalFinalAnswers: any) {
  const fulfilledCandidates = engineResult.evaluations.filter(e => e.overallStatus === 'fulfilled');
  const getDiagName = (evalItem: any) => {
    if (!evalItem) return '';
    if (typeof evalItem.diagnosisName === 'object') {
      return evalItem.diagnosisName.en || evalItem.diagnosisName.ar || evalItem.icd3Code;
    }
    return String(evalItem.diagnosisName || evalItem.icd3Code);
  };

  const primary = fulfilledCandidates[0];
  const primaryName = primary ? getDiagName(primary) : 'Headache Disorder Under Clinical Investigation (Criteria Incomplete)';
  const differentials = fulfilledCandidates.slice(1).map(getDiagName).join(', ');
  const potentialDiagnosis = differentials ? `${primaryName} (Differential: ${differentials})` : primaryName;
  const confidence = fulfilledCandidates.length > 0 ? 'High' : (engineResult.evaluations.some(e => e.overallStatus === 'partial') ? 'Medium' : 'Low');

  const confirmedPos = engineResult.redFlags.filter(r => r.status === 'present');
  const confirmedNeg = engineResult.redFlags.filter(r => r.status === 'absent');
  const unknownFlags = engineResult.redFlags.filter(r => r.status === 'unknown');

  const normalized = buildNormalizedClinicalState(canonicalFinalAnswers);

  const auraStatusText = normalized.aura === 'YES'
    ? 'Patient reports transient aura-like symptoms preceding or accompanying headaches.'
    : (normalized.aura === 'NO'
      ? 'Patient explicitly denies experiencing aura symptoms (Aura: Negative / No).'
      : 'Patient-reported aura status is Unknown / Unresolved.');

  const redFlagStatusText = confirmedPos.length > 0
    ? `Alert: Confirmed clinical red flags identified (${confirmedPos.map(f => f.category).join(', ')}). Immediate evaluation is indicated.`
    : (unknownFlags.length > 0
      ? 'Red-flag screening is incomplete; some secondary red-flag items remain unresolved.'
      : 'Red-flag screening: No positive red flags identified among evaluated criteria.');

  const interpretation = `ICHD-3 Comprehensive Clinical Evaluation:
Primary Diagnostic Category: ${primaryName}
Diagnostic Confidence: ${confidence}

Clinical Profile & Phenotype:
- Aura Status: ${auraStatusText}
- Red-Flag Assessment: ${redFlagStatusText}
- Systemic Symptoms: ${normalized.systemicSymptoms === 'NO' ? 'Negative' : normalized.systemicSymptoms}
- Neurological Deficits: ${normalized.persistentNeurologicalDeficit === 'NO' ? 'Negative' : normalized.persistentNeurologicalDeficit}
- Thunderclap Onset: ${normalized.thunderclap === 'NO' ? 'Negative' : normalized.thunderclap}
- Positional Pattern: ${normalized.positionalTrigger === 'NO' ? 'Negative' : normalized.positionalTrigger}
- Frequency: ${normalized.headacheFrequency || 0} days/month
- Typical Intensity: ${normalized.severityVAS || 0}/10 VAS

Diagnostic Criteria Analysis:
${primary ? primary.criteria.map(c => `* ${c.code}: ${c.status === 'fulfilled' ? 'Fulfilled' : (c.status === 'not_fulfilled' ? 'Not Fulfilled' : 'Uncertain')} - ${c.evidence?.en || ''}`).join('\n') : 'No primary headache diagnostic criteria fully confirmed on current structured responses.'}

${differentials ? `Differential Considerations: ${differentials}` : ''}`;

  const recommendations = confirmedPos.length > 0
    ? 'Prompt specialist medical or neurological evaluation is urgently advised to exclude secondary headache etiologies.'
    : '1. Maintain a detailed headache diary to record frequency, duration, severity, and triggers.\n2. Review acute abortive options with your physician to optimize headache relief.\n3. Consider preventive therapy evaluation if headache frequency exceeds 4 days per month.\n4. Avoid frequent use of acute combination analgesics or triptans to minimize medication overuse risk.';

  return {
    interpretation,
    potentialDiagnosis,
    confidence,
    recommendations,
    redFlagsFound: [],
    redFlagsStructured: {
      confirmedPositive: confirmedPos,
      confirmedNegative: confirmedNeg,
      unresolvedUnknown: unknownFlags
    },
    scaleSummaries: {
      MIDAS: `Frequency: ${canonicalFinalAnswers.headache_frequency || 0} headache days/month`,
      HIT6: `Typical Severity: ${canonicalFinalAnswers.severity_vas || 0}/10 VAS`,
      BDI_BAI_Screening: 'Baseline functional screening recorded'
    }
  };
}

/**
 * Strict server-side question validation with Answer Precedence & Variable Locking
 */
function validateQuestion(
  q: any,
  candidateSummaries: any[],
  excludedKeys: string[],
  answers: Record<string, any>
): boolean {
  if (!q || typeof q !== 'object') return false;

  // A) Has valid id
  if (!q.id || typeof q.id !== 'string' || q.id.trim() === '') return false;

  // B) Has patient-facing text in English and Arabic
  if (!q.question || typeof q.question !== 'object') return false;
  if (!q.question.en || typeof q.question.en !== 'string' || q.question.en.trim() === '') return false;
  if (!q.question.ar || typeof q.question.ar !== 'string' || q.question.ar.trim() === '') return false;

  // C) Has valid structured answerType (free text and unmapped inputs strictly prohibited)
  const validAnswerTypes = ['single-choice', 'single_choice', 'multiple-choice', 'multiple_choice', 'yes-no', 'yes_no'];
  if (!q.answerType || !validAnswerTypes.includes(String(q.answerType))) return false;

  // D) Has valid options when answerType requires options
  const requiresOptions = ['single-choice', 'single_choice', 'multiple-choice', 'multiple_choice', 'yes-no', 'yes_no'];
  if (requiresOptions.includes(String(q.answerType))) {
    if (!Array.isArray(q.options) || q.options.length === 0) return false;
    for (const opt of q.options) {
      if (!opt || opt.value === undefined || opt.value === null) return false;
      if (!opt.label || typeof opt.label !== 'object') return false;
      if (!opt.label.en || typeof opt.label.en !== 'string' || opt.label.en.trim() === '') return false;
      if (!opt.label.ar || typeof opt.label.ar !== 'string' || opt.label.ar.trim() === '') return false;
    }

    // Ensure options array includes an explicit 'unknown' option for uncertainty representation
    const hasUnknown = q.options.some((opt: any) => String(opt.value).toLowerCase() === 'unknown');
    if (!hasUnknown) {
      q.options.push({
        label: { en: "I don't know / Not sure", ar: "لا أعلم / غير متأكد" },
        value: "unknown"
      });
    }
  }

  // E) Non-empty targetCriterionIds
  if (!Array.isArray(q.targetCriterionIds) || q.targetCriterionIds.length === 0) return false;

  // F) Every targetCriterionId MUST exist in deterministic ICHD-3 criteria definitions
  for (const tcId of q.targetCriterionIds) {
    if (!ALL_CRITERIA_IDS.has(tcId)) return false;
  }

  // G) Every targetCriterionId MUST currently be unresolved (unknown or partial) in candidateSummaries
  const unresolvedCriterionIds = new Set(
    candidateSummaries.flatMap(c => c.unresolvedCriteria.map((uc: any) => uc.criterionId))
  );
  for (const tcId of q.targetCriterionIds) {
    if (!unresolvedCriterionIds.has(tcId)) return false;
  }

  // H) Every targetDiagnosisId MUST correspond to a current candidate diagnosis
  if (!Array.isArray(q.targetDiagnosisIds) || q.targetDiagnosisIds.length === 0) return false;
  const candidateDiagnosisIds = new Set(candidateSummaries.map(c => c.diagnosisId));
  for (const tdId of q.targetDiagnosisIds) {
    if (!candidateDiagnosisIds.has(tdId)) return false;
  }

  // I) Every targetCriterionId MUST belong to one of targetDiagnosisIds
  for (const tcId of q.targetCriterionIds) {
    const matchingCandidate = candidateSummaries.find(c => 
      q.targetDiagnosisIds.includes(c.diagnosisId) &&
      c.unresolvedCriteria.some((uc: any) => uc.criterionId === tcId)
    );
    if (!matchingCandidate) return false;
  }

  // J) mappedAnswerKey MUST be in controlled allowlist
  const targetKey = q.mappedAnswerKey || q.targetVariable;
  if (!targetKey || typeof targetKey !== 'string') return false;
  const allowedMeta = ALLOWED_MAPPED_ANSWER_KEYS[targetKey];
  if (!allowedMeta) return false; // Reject invented keys

  // Ensure mapped key matches target diagnosis and criterion
  if (!q.targetDiagnosisIds.includes(allowedMeta.diagnosisId)) return false;
  if (!q.targetCriterionIds.includes(allowedMeta.criterionId)) return false;

  // K) Variable Locking: If target variable or question id is already resolved in answers, reject
  if (isVariableResolved(answers, targetKey) || isVariableResolved(answers, q.id)) return false;

  // L) Excluded keys check
  if (excludedKeys.includes(targetKey) || excludedKeys.includes(q.id)) return false;

  // M) Aura Lock Check: If aura is denied, reject any aura questions
  const rawAura = answers.has_aura !== undefined ? String(answers.has_aura).toLowerCase() : '';
  const isAuraNo = rawAura === 'no' || rawAura === 'false' || rawAura === 'none' || answers.has_aura === false;
  if (isAuraNo && (targetKey.startsWith('aura') || targetKey.includes('aura') || q.targetDiagnosisIds.includes('1.2') || q.targetCriterionIds.some((tc: string) => tc.startsWith('1.2')))) {
    return false;
  }

  return true;
}

/**
 * Deterministic fallback follow-up questions respecting lock rules
 */
function getFallbackQuestion(
  candidateSummaries: any[], 
  excludedKeys: string[], 
  answers: Record<string, any>
): FollowUpQuestion | null {
  const rawAura = answers.has_aura !== undefined ? String(answers.has_aura).toLowerCase() : '';
  const isAuraNo = rawAura === 'no' || rawAura === 'false' || rawAura === 'none' || answers.has_aura === false;

  for (const candidate of candidateSummaries) {
    for (const crit of candidate.unresolvedCriteria) {
      const cId = crit.criterionId;

      if (cId === '1.1_criterion_A' && !isVariableResolved(answers, 'lifetime_headache_attacks') && !excludedKeys.includes('lifetime_headache_attacks')) {
        return {
          id: 'adaptive_fallback_lifetime_attacks',
          question: {
            en: 'How many separate headache attacks have you experienced in your entire lifetime?',
            ar: 'كم عدد نوبات الصداع المنفصلة التي تعرضت لها طوال حياتك؟'
          },
          answerType: 'single-choice',
          options: [
            { label: { en: '5 or more attacks', ar: '٥ نوبات أو أكثر' }, value: '>=5' },
            { label: { en: 'Fewer than 5 attacks (1 to 4)', ar: 'أقل من ٥ نوبات (١ إلى ٤)' }, value: '<5' },
            { label: { en: "I don't know / Not sure", ar: "لا أعلم / غير متأكد" }, value: 'unknown' }
          ],
          targetDiagnosisIds: ['1.1'],
          targetCriterionIds: ['1.1_criterion_A'],
          mappedAnswerKey: 'lifetime_headache_attacks',
          rationale: 'Assessing ICHD-3 1.1 Criterion A requiring at least 5 lifetime attacks'
        };
      }

      if (cId === '1.1_criterion_B' && !isVariableResolved(answers, 'duration') && !excludedKeys.includes('duration')) {
        return {
          id: 'adaptive_fallback_duration',
          question: {
            en: 'Without taking medication, how long does a typical headache attack usually last?',
            ar: 'بدون أخذ علاج، كم تستغرق نوبة الصداع النموذجية عادةً؟'
          },
          answerType: 'single-choice',
          options: [
            { label: { en: '4 to 72 hours (1 to 3 days)', ar: 'من ٤ إلى ٧٢ ساعة (١-٣ أيام)' }, value: '4-72hr' },
            { label: { en: '30 minutes to 4 hours', ar: 'من ٣٠ دقيقة إلى ٤ ساعات' }, value: '30min-4hr' },
            { label: { en: 'Less than 30 minutes', ar: 'أقل من ٣٠ دقيقة' }, value: '<30min' },
            { label: { en: 'More than 72 hours (more than 3 days)', ar: 'أكثر من ٧٢ ساعة (أكثر من ٣ أيام)' }, value: '>72hr' },
            { label: { en: "I don't know / Not sure", ar: "لا أعلم / غير متأكد" }, value: 'unknown' }
          ],
          targetDiagnosisIds: ['1.1'],
          targetCriterionIds: ['1.1_criterion_B'],
          mappedAnswerKey: 'duration',
          rationale: 'Assessing ICHD-3 1.1 Criterion B (untreated duration 4-72 hours)'
        };
      }

      if (cId === '1.1_criterion_C' && !isVariableResolved(answers, 'aggravation_activity') && !excludedKeys.includes('aggravation_activity')) {
        return {
          id: 'adaptive_fallback_aggravation',
          question: {
            en: 'Does routine physical activity (like walking or climbing stairs) make your headache noticeably worse, or do you avoid such activity during an attack?',
            ar: 'هل يسبب النشاط البدني الروتيني (مثل المشي أو صعود الدرج) تفاقم الصداع بشكل ملحوظ، أو تجنب هذا النشاط أثناء النوبة؟'
          },
          answerType: 'yes-no',
          options: [
            { label: { en: 'Yes', ar: 'نعم' }, value: 'yes' },
            { label: { en: 'No', ar: 'لا' }, value: 'no' },
            { label: { en: "I don't know / Not sure", ar: "لا أعلم / غير متأكد" }, value: 'unknown' }
          ],
          targetDiagnosisIds: ['1.1'],
          targetCriterionIds: ['1.1_criterion_C'],
          mappedAnswerKey: 'aggravation_activity',
          rationale: 'Assessing ICHD-3 1.1 Criterion C feature (aggravation by routine physical activity)'
        };
      }

      // Aura question only if NOT auraDenied and aura is NOT explicitly NO and lifetime_aura_attacks not resolved
      if (cId === '1.2_criterion_A' && !isAuraNo && !isVariableResolved(answers, 'lifetime_aura_attacks') && !excludedKeys.includes('lifetime_aura_attacks')) {
        return {
          id: 'adaptive_fallback_lifetime_aura',
          question: {
            en: 'Have you experienced at least 2 distinct episodes of aura symptoms (such as flashing lights, blind spots, or tingling) preceding or accompanying your headaches?',
            ar: 'هل تعرضت لنوبتي أورة متميزتين على الأقل (مثل أضواء وامرجة أو نقاط بصرية أو تنميل) تسبق الصداع أو تصاحبه؟'
          },
          answerType: 'yes-no',
          options: [
            { label: { en: 'Yes (2 or more times)', ar: 'نعم (مرتين أو أكثر)' }, value: 'yes' },
            { label: { en: 'No (fewer than 2 times)', ar: 'لا (أقل من مرتين)' }, value: 'no' },
            { label: { en: "I don't know / Not sure", ar: "لا أعلم / غير متأكد" }, value: 'unknown' }
          ],
          targetDiagnosisIds: ['1.2'],
          targetCriterionIds: ['1.2_criterion_A'],
          mappedAnswerKey: 'lifetime_aura_attacks',
          rationale: 'Assessing ICHD-3 1.2 Criterion A (requires >=2 aura attacks)'
        };
      }
    }
  }
  return null;
}

/**
 * Build precise bilingual context strictly matched to the questions being returned
 */
function buildFollowUpContext(questions: FollowUpQuestion[]): { en: string; ar: string } {
  if (!questions || questions.length === 0) {
    return {
      en: "No additional discriminatory follow-up questions needed.",
      ar: "لا تلزم أسئلة متابعة تفريقية إضافية."
    };
  }

  const firstQ = questions[0];
  const targetKey = firstQ.mappedAnswerKey || firstQ.id;

  if (targetKey === 'lifetime_headache_attacks' || firstQ.targetCriterionIds?.includes('1.1_criterion_A')) {
    return {
      en: "To assess ICHD-3 diagnostic criteria regarding lifetime headache attack frequency (Criterion A).",
      ar: "لتقييم معايير ICHD-3 التشخيصية المتعلقة بعدد نوبات الصداع طوال الحياة (المعيار أ)."
    };
  }
  if (targetKey === 'duration' || firstQ.targetCriterionIds?.includes('1.1_criterion_B')) {
    return {
      en: "To evaluate typical untreated headache attack duration (Criterion B).",
      ar: "لتقييم مدة نوبة الصداع النموذجية بدون علاج (المعيار ب)."
    };
  }
  if (targetKey === 'aggravation_activity' || targetKey === 'location' || targetKey === 'quality' || targetKey === 'severity_vas' || firstQ.targetCriterionIds?.includes('1.1_criterion_C')) {
    return {
      en: "To evaluate pain characteristics and physical aggravation features (Criterion C).",
      ar: "لتقييم خصائص الألم والتفاقم مع النشاط البدني (المعيار ج)."
    };
  }
  if (targetKey === 'nausea_vomiting' || targetKey === 'photophobia_phonophobia' || firstQ.targetCriterionIds?.includes('1.1_criterion_D')) {
    return {
      en: "To evaluate associated sensory and gastrointestinal symptoms (Criterion D).",
      ar: "لتقييم الأعراض المصاحبة الهضمية والحسية (المعيار د)."
    };
  }
  if (targetKey === 'lifetime_aura_attacks' || targetKey === 'has_aura' || firstQ.targetCriterionIds?.includes('1.2_criterion_A')) {
    return {
      en: "To evaluate the recurrence of transient neurological aura episodes (Criterion A).",
      ar: "لتقييم تكرار نوبات الأورة العصبية المؤقتة (المعيار أ)."
    };
  }
  if (targetKey === 'aura_duration' || targetKey === 'aura_headache_timing' || firstQ.targetCriterionIds?.includes('1.2_criterion_C')) {
    return {
      en: "To evaluate the duration and progression of aura symptoms (Criterion C).",
      ar: "لتقييم مدة وتطور أعراض الأورة (المعيار ج)."
    };
  }
  if (targetKey === 'aura_visual' || targetKey === 'aura_sensory' || targetKey === 'aura_speech' || targetKey === 'aura_motor' || firstQ.targetCriterionIds?.includes('1.2_criterion_B')) {
    return {
      en: "To characterize specific reversible neurological aura symptoms (Criterion B).",
      ar: "لتوصيف أعراض الأورة العصبية القابلة للشفاء المحددة (المعيار ب)."
    };
  }
  if (targetKey === 'headache_frequency' || firstQ.targetCriterionIds?.includes('1.3_criterion_A')) {
    return {
      en: "To evaluate monthly headache frequency to assess for chronification (Criterion A).",
      ar: "لتقييم عدد أيام الصداع شهرياً لفحص احتمالية الصداع المزمن (المعيار أ)."
    };
  }
  if (targetKey === 'medication_overuse_freq' || targetKey === 'medication_overuse_rebound' || firstQ.targetCriterionIds?.some(tc => tc.startsWith('8.2'))) {
    return {
      en: "To evaluate acute headache medication usage frequency for medication overuse risk assessment.",
      ar: "لتقييم معدل استخدام مسكنات الصداع الحادة لفحص احتمالية صداع فرط استخدام الأدوية."
    };
  }

  return {
    en: `To evaluate specific diagnostic criteria: ${firstQ.rationale || 'Targeted diagnostic assessment.'}`,
    ar: `لتقييم المعايير التشخيصية المحددة: ${firstQ.rationale || 'تقييم تشخيصي محدد.'}`
  };
}

app.post('/api/generate-follow-up', async (req, res) => {
  try {
    const { answers = {}, visibleSections = [], alreadyAskedQuestionIds = [], adaptiveQuestionCount = 0 } = req.body;

    // 1. Run Deterministic ICHD-3 Diagnostic Engine
    const engineResult: DiagnosticEngineResult = evaluateHeadacheAnswers(answers);

    console.log('[Adaptive Engine] Candidates:', engineResult.primaryCandidates.map(c => `${c.diagnosisId}: ${c.overallStatus}`));
    console.log('[Adaptive Engine] Red Flags Present:', engineResult.redFlags.filter(r => r.status === 'present').map(r => r.nameEn));

    // 2. Urgent Safety Check: Stop if Red Flag Present
    const activeRedFlags = engineResult.redFlags.filter(r => r.status === 'present');
    if (activeRedFlags.length > 0) {
      return res.json({
        stop: true,
        stopReason: 'red_flag',
        adaptiveQuestionCount,
        questions: [],
        context: {
          en: `Urgent clinical red flag(s) identified (${activeRedFlags.map(r => r.nameEn).join(', ')}). For patient safety, adaptive questioning is halted. Specialist medical evaluation is strongly recommended.`,
          ar: `تم تحديد علامة/علامات خطر سريرية عاجلة. لحماية المريض، تم إيقاف الأسئلة التكيفية. يُوصى بشدة بطلب تقييم طبي عاجل.`
        }
      });
    }

    // 3. Stopping Condition: Max Adaptive Questions (STRICT CAP AT 4)
    const MAX_ADAPTIVE_QUESTIONS = 4;
    const remainingSlots = MAX_ADAPTIVE_QUESTIONS - adaptiveQuestionCount;

    if (remainingSlots <= 0) {
      return res.json({
        stop: true,
        stopReason: 'max_questions_reached',
        adaptiveQuestionCount,
        questions: [],
        context: {
          en: `Maximum follow-up question limit reached (${MAX_ADAPTIVE_QUESTIONS} questions). Proceeding directly to diagnostic analysis.`,
          ar: `تم الوصول إلى الحد الأقصى لأسئلة المتابعة (${MAX_ADAPTIVE_QUESTIONS} أسئلة). الجاري الانتقال إلى التحليل التشخيصي النهائي.`
        }
      });
    }

    // 4. Extract Active Candidate Summaries & Unresolved Criteria
    const candidateSummaries = engineResult.evaluations
      .filter(e => e.overallStatus === 'fulfilled' || e.overallStatus === 'partial' || e.overallStatus === 'unknown')
      .map(e => ({
        diagnosisId: e.diagnosisId,
        diagnosisName: e.diagnosisName,
        overallStatus: e.overallStatus,
        fulfilledCriteria: e.criteria
          .filter(c => c.status === 'fulfilled')
          .map(c => ({ code: c.code, criterionId: c.criterionId, evidence: c.evidence?.en || '' })),
        notFulfilledCriteria: e.criteria
          .filter(c => c.status === 'not_fulfilled')
          .map(c => ({ code: c.code, criterionId: c.criterionId, evidence: c.evidence?.en || '' })),
        unresolvedCriteria: e.criteria
          .filter(c => c.status === 'unknown' || c.status === 'partial')
          .map(c => ({
            criterionId: c.criterionId,
            code: c.code,
            status: c.status,
            evidence: c.evidence?.en || '',
            missingInformation: c.missingInformation?.en || ''
          }))
      }))
      .filter(c => c.unresolvedCriteria.length > 0);

    if (candidateSummaries.length === 0) {
      return res.json({
        stop: true,
        stopReason: 'clarity_reached',
        adaptiveQuestionCount,
        questions: [],
        context: {
          en: "All mandatory diagnostic criteria evaluated with clarity. Proceeding to clinical report.",
          ar: "تم تقييم جميع المعايير التشخيصية الإلزامية بوضوح. الجاري الانتقال إلى التقرير السريري."
        }
      });
    }

    // Check if aura is explicitly denied
    const rawHasAuraStr = answers.has_aura !== undefined ? String(answers.has_aura).toLowerCase() : '';
    const auraDenied = rawHasAuraStr === 'no' || rawHasAuraStr === 'false' || rawHasAuraStr === 'none' || answers.has_aura === false;

    // Combine already asked question IDs and keys present in answers
    const excludedKeys = Array.from(new Set([
      ...alreadyAskedQuestionIds,
      ...Object.keys(answers),
      ...(auraDenied ? ['has_aura', 'lifetime_aura_attacks', 'aura_duration', 'aura_headache_timing', 'aura_visual', 'aura_sensory', 'aura_speech', 'aura_motor', '1.2_criterion_A', '1.2_criterion_B', '1.2_criterion_C', '1.2_criterion_D'] : [])
    ]));

    // 5. Build Structured Gemini Prompt
    const prompt = `
You are an AI Clinical Question Selection Assistant for an ICHD-3 headache diagnostic system.

CRITICAL ARCHITECTURAL BOUNDARIES:
1. The deterministic clinical rule engine is the SOLE SOURCE OF TRUTH.
2. You MUST NOT determine whether an ICHD-3 diagnostic criterion is fulfilled.
3. You MUST NOT declare a diagnosis or assign diagnostic confidence.
4. You MUST NOT invent new ICHD-3 criteria or code labels.
5. Your ONLY task is to select 1 targeted, patient-friendly follow-up question that directly resolves an unresolved criterion below.
6. Do NOT ask any question that has already been asked or answered in the list of excluded keys.
7. Present questions in a clear, accessible tone (do NOT mention technical labels like "Criterion C1" in patient question text).
8. Every question MUST use a mappedAnswerKey from the approved allowlist: ${JSON.stringify(Object.keys(ALLOWED_MAPPED_ANSWER_KEYS))}.
9. EVERY QUESTION OPTIONS ARRAY MUST INCLUDE A 3RD OPTION FOR UNCERTAINTY:
   { "label": { "en": "I don't know / Not sure", "ar": "لا أعلم / غير متأكد" }, "value": "unknown" }

CLINICAL SELECTION PRIORITY:
Rank questions using this priority:
- Priority 1: Unresolved mandatory criteria required to establish or exclude a current leading candidate diagnosis (e.g. 1.1 Criterion A, B, C).
- Priority 2: Questions that distinguish between two or more current active candidate diagnoses.
- Priority 3: Questions that resolve clinically important differential diagnoses.
- Priority 4: Questions that resolve lower-impact descriptive information.

Candidate Diagnoses and Unresolved Criteria:
${JSON.stringify(candidateSummaries, null, 2)}

Excluded Question IDs / Keys (DO NOT REPEAT):
${JSON.stringify(excludedKeys, null, 2)}

Output Format (JSON ONLY):
{
  "context": {
    "en": "Short clinical rationale for the follow-up question...",
    "ar": "المبرر السريري المباشر لسؤال المتابعة..."
  },
  "questions": [
    {
      "id": "adaptive_q_lifetime_attacks",
      "question": {
        "en": "Approximately how many separate headache attacks have you experienced in your lifetime?",
        "ar": "كم عدد نوبات الصداع المنفصلة التي تعرضت لها طوال حياتك تقريباً؟"
      },
      "answerType": "single-choice",
      "options": [
        { "label": { "en": "5 or more attacks", "ar": "٥ نوبات أو أكثر" }, "value": ">=5" },
        { "label": { "en": "Fewer than 5 attacks (1 to 4)", "ar": "أقل من ٥ نوبات (١ إلى ٤)" }, "value": "<5" },
        { "label": { "en": "I don't know / Not sure", "ar": "لا أعلم / غير متأكد" }, "value": "unknown" }
      ],
      "targetDiagnosisIds": ["1.1"],
      "targetCriterionIds": ["1.1_criterion_A"],
      "mappedAnswerKey": "lifetime_headache_attacks",
      "rationale": "Resolves ICHD-3 1.1 Criterion A requiring at least 5 lifetime attacks."
    }
  ]
}
`;

    let parsedData: any = {};
    try {
      const responseText = await generateGeminiContentWithRetry(prompt, { temperature: 0.2 });
      parsedData = parseJSONResponse(responseText);
    } catch (aiErr: any) {
      console.warn('[Adaptive Engine] Gemini generateContent failed or unavailable. Falling back to deterministic logic:', aiErr?.message || aiErr);
    }

    let rawQuestions: FollowUpQuestion[] = Array.isArray(parsedData.questions) ? parsedData.questions : [];

    // 6. Strict Server-Side Validation
    let validatedQuestions = rawQuestions.filter(q => validateQuestion(q, candidateSummaries, excludedKeys, answers));

    // 7. Fallback if no valid questions returned from Gemini
    if (validatedQuestions.length === 0) {
      console.log('[Adaptive Engine] Invoking deterministic question fallback...');
      const fallback = getFallbackQuestion(candidateSummaries, excludedKeys, answers);
      if (fallback) {
        validatedQuestions = [fallback];
      }
    }

    if (validatedQuestions.length === 0) {
      return res.json({
        stop: true,
        stopReason: 'clarity_reached',
        adaptiveQuestionCount,
        questions: [],
        context: {
          en: "No additional discriminatory questions needed.",
          ar: "لا تلزم أسئلة تفريقية إضافية."
        }
      });
    }

    // Cap questions returned in this round to remainingSlots (and max 2 per round)
    const maxAllowedInRound = Math.min(remainingSlots, 2);
    const finalQuestions = validatedQuestions.slice(0, maxAllowedInRound);

    return res.json({
      stop: false,
      adaptiveQuestionCount: adaptiveQuestionCount + finalQuestions.length,
      context: buildFollowUpContext(finalQuestions),
      questions: finalQuestions
    });

  } catch (error: any) {
    console.error('Error in adaptive follow-up pipeline:', error);
    res.status(500).json({ error: error?.message || 'Failed to generate follow-up questions.' });
  }
});

app.post('/api/analyze-headache', async (req, res) => {
  try {
    const { answers, finalAnswers, visibleSections, followUpResponse, followUpAnswers } = req.body;

    // Server-side safety merge: Baseline questionnaire answers ALWAYS take precedence as Source of Truth
    const baselineAnswers = answers || {};
    const followUpOnlyAnswers: Record<string, any> = {};
    if (followUpAnswers) {
      for (const [k, v] of Object.entries(followUpAnswers)) {
        if (baselineAnswers[k] === undefined || baselineAnswers[k] === null || baselineAnswers[k] === '') {
          followUpOnlyAnswers[k] = v;
        }
      }
    }
    if (finalAnswers) {
      for (const [k, v] of Object.entries(finalAnswers)) {
        if (baselineAnswers[k] === undefined || baselineAnswers[k] === null || baselineAnswers[k] === '') {
          followUpOnlyAnswers[k] = v;
        }
      }
    }
    const canonicalFinalAnswers = {
      ...followUpOnlyAnswers,
      ...baselineAnswers
    };

    const formattedAnswers = formatAnswersForPrompt(canonicalFinalAnswers, visibleSections);

    // Run deterministic engine on canonical final answers
    const engineResult = evaluateHeadacheAnswers(canonicalFinalAnswers);

    let formattedFollowUpAnswers = '';
    if (followUpResponse && Array.isArray(followUpResponse.questions)) {
      formattedFollowUpAnswers = followUpResponse.questions
        .map((q: any) => `Q (${q.question?.en || ''}):\nResponse: ${canonicalFinalAnswers?.[q.id] || followUpAnswers?.[q.id] || 'N/A'}`)
        .join('\n\n');
    }

    // Build Normalized Structured Clinical State & SNOOP10 Source-of-Truth dynamically from engineResult.redFlags
    const normalizedClinicalState = buildNormalizedClinicalState(canonicalFinalAnswers);
    const confirmedPositiveRedFlags = engineResult.redFlags.filter(r => r.status === 'present');
    const confirmedNegativeRedFlags = engineResult.redFlags.filter(r => r.status === 'absent');
    const unresolvedUnknownRedFlags = engineResult.redFlags.filter(r => r.status === 'unknown');

    const snoop10StateLines = engineResult.redFlags.map(rf => {
      const statusLabel = rf.status === 'present' 
        ? 'YES (Confirmed Positive Red Flag)' 
        : (rf.status === 'absent' 
          ? 'NO (Confirmed Negative)' 
          : 'UNKNOWN / Unresolved');
      return `- ${rf.category}: ${statusLabel} — ${rf.rationale.en}`;
    }).join('\n');

    const auraStatusStr = normalizedClinicalState.aura === 'YES'
      ? 'YES (Patient reports experiencing temporary neurological aura symptoms)'
      : (normalizedClinicalState.aura === 'NO'
        ? 'NO (Patient explicitly denies experiencing aura symptoms)'
        : 'UNKNOWN (Patient answered Unknown / Not sure)');

    const structuredSourceOfTruth = `
================================================================================
STRUCTURED QUESTIONNAIRE CLINICAL DATA — SOURCE OF TRUTH (MANDATORY & UNALTERABLE)
The normalized structured clinical state is the ONLY source of truth. Treat the structured SNOOP10 state as authoritative. Do not infer, reinterpret, or replace an explicit YES, NO, or UNKNOWN value.
================================================================================
- General Neurological Aura (has_aura): ${auraStatusStr}
${snoop10StateLines}
================================================================================
`;

    const fulfilledEvals = engineResult.evaluations.filter(e => e.overallStatus === 'fulfilled');
    const partialOrIncompleteEvals = engineResult.evaluations.filter(e => e.overallStatus !== 'fulfilled');

    const deterministicEngineSummary = JSON.stringify({
      authoritativeFulfilledDiagnoses: fulfilledEvals.map(c => ({
        diagnosisId: c.diagnosisId,
        diagnosisName: typeof c.diagnosisName === 'object' ? (c.diagnosisName.en || c.diagnosisName.ar) : c.diagnosisName,
        status: 'FULFILLED (ACTIVE CONFIRMED DIAGNOSIS)',
        fulfilledCount: c.fulfilledCriteriaCount,
        totalCriteria: c.totalCriteriaCount
      })),
      unfulfilledOrIncompleteDiagnoses: partialOrIncompleteEvals.map(c => ({
        diagnosisId: c.diagnosisId,
        diagnosisName: typeof c.diagnosisName === 'object' ? (c.diagnosisName.en || c.diagnosisName.ar) : c.diagnosisName,
        status: `${c.overallStatus.toUpperCase()} (NOT FULFILLED - MUST NOT BE PROMOTED TO DIAGNOSIS)`,
        fulfilledCount: c.fulfilledCriteriaCount,
        totalCriteria: c.totalCriteriaCount
      })),
      redFlags: {
        confirmedPositive: confirmedPositiveRedFlags.map(r => ({
          category: r.category,
          severity: r.severity,
          rationale: r.rationale.en
        })),
        confirmedNegative: confirmedNegativeRedFlags.map(r => ({
          category: r.category,
          rationale: r.rationale.en
        })),
        unresolvedUnknown: unresolvedUnknownRedFlags.map(r => ({
          category: r.category,
          rationale: r.rationale.en
        }))
      },
      allEvaluations: engineResult.evaluations.map(e => ({
        diagnosisId: e.diagnosisId,
        diagnosisName: typeof e.diagnosisName === 'object' ? (e.diagnosisName.en || e.diagnosisName.ar) : e.diagnosisName,
        overallStatus: e.overallStatus,
        criteria: e.criteria.map(c => ({
          code: c.code,
          status: c.status,
          evidence: c.evidence?.en
        }))
      }))
    }, null, 2);

    const prompt = `
      You are a Senior Subspecialist Headache Neurologist. Analyze the patient questionnaire, deterministic engine criteria evaluation, and follow-up responses according to the International Classification of Headache Disorders (ICHD-3).
      Provide a formal, highly detailed clinical consultation report.

      ${structuredSourceOfTruth}

      MANDATORY CLINICAL CONSISTENCY RULES:

      1. SOURCE OF TRUTH & HIERARCHY:
         - The structured questionnaire answers and deterministic clinical engine are the ONLY authoritative sources for criterion status and red flag status.
         - Strict Hierarchy: (1) Structured questionnaire answers (Source of Truth), (2) Deterministic diagnostic engine results, (3) AI-generated explanation.
         - The AI must NEVER override, reinterpret, or alter a structured questionnaire answer.
         - The structured SNOOP10 state is authoritative. Do not infer, reinterpret, or replace an explicit YES, NO, or UNKNOWN value.
         - If the structured answer is Yes → treat as Yes (Positive).
         - If the structured answer is No → treat as No (Confirmed Negative).
         - If the structured answer is Unknown → treat as Unknown (Unresolved).
         - Do not describe an explicit NO value as unknown.
         - Do not describe an explicit YES value as unknown.
         - Do not describe an UNKNOWN value as NO or YES.
         - An explicit NO must NEVER be displayed or reported as UNKNOWN. UNKNOWN must NEVER be converted to NO or YES.
         - The AI must not convert explicit NO answers into UNKNOWN merely because the overall diagnosis remains uncertain. Diagnostic uncertainty is separate from the individual red-flag answer state.

      2. GENERAL AURA CONSISTENCY RULES:
         - General Aura (has_aura) structured value is: "${normalizedClinicalState.aura}".
         - If Aura is "NO": You MUST report that the patient explicitly denies experiencing aura symptoms (Aura: Negative / No). You must NOT report aura as Unknown or present.
         - If Aura is "UNKNOWN": You MUST report that patient-reported aura status is Unknown / Unresolved.
         - If Aura is "YES": You MUST report that patient reports experiencing aura symptoms.
         - If Aura is "YES", but specific aura characteristics are incomplete, uncaptured, or Unknown, do NOT describe the aura as a confirmed typical neurological aura. Instead report that patient-reported aura symptoms are present but phenomenology requires detailed characterization.
         - Do NOT invent or infer visual aura, sensory aura, speech/language aura, motor aura, typical aura duration, gradual spread/evolution, or timing relative to headache unless explicitly supported by patient answers.

      3. SNOOP10 RED-FLAG CONSISTENCY RULES:
         - SNOOP10 red flag evaluation must 100% match the structured deterministic state:
${engineResult.redFlags.map(rf => `         * ${rf.category}: ${rf.status === 'present' ? 'Confirmed Positive' : (rf.status === 'absent' ? 'Confirmed Negative' : 'Unresolved / Unknown')}`).join('\n')}
         - In the SNOOP10 Secondary Red Flag Audit and redFlagsFound array: List ONLY confirmed positive items under active red flag alerts. Confirmed negative items MUST be listed under Confirmed Negative Red Flags, NEVER as Unknown or Active alerts.

      4. EXPLAINABILITY & TRACEABILITY:
         - For every major diagnostic conclusion and red flag, explicitly distinguish:
           * Positive evidence (from confirmed Yes answers)
           * Negative evidence (from confirmed No answers)
           * Unknown / missing evidence (from Unknown answers or uncaptured features)

      5. DETERMINISTIC DIAGNOSTIC CONSISTENCY & ELIGIBILITY GATE:
         - The deterministic clinical engine's overallStatus is the ONLY authority for diagnosis eligibility.
         - ONLY diagnoses marked as "fulfilled" in the deterministic clinical engine may appear in "potentialDiagnosis" or be presented as an active, confirmed primary or secondary diagnosis.
         - Diagnoses with overallStatus === "partial", "unknown", or "not_fulfilled" MUST NOT appear in "potentialDiagnosis" and MUST NOT be presented as active or confirmed diagnoses.
         - If ICHD-3 1.2 Migraine with aura is partial, unknown, or not_fulfilled (e.g. Criterion C incomplete with <3 confirmed features), "Migraine with aura (1.2)" MUST NOT appear in potentialDiagnosis. You may explain why it is not confirmed and discuss reported aura symptoms descriptively, but you must clearly state that ICHD-3 1.2 is NOT fulfilled.
         - If NO diagnosis in the deterministic engine has overallStatus === "fulfilled", "potentialDiagnosis" MUST be:
           "Headache Disorder Under Clinical Investigation (Criteria Incomplete)"

      DETERMINISTIC CLINICAL ENGINE EVALUATION (Source of Truth for ICHD-3 Criteria Fulfillment):
      ${deterministicEngineSummary}

      Patient Questionnaire Data:
      ${formattedAnswers}

      Follow-up Discriminatory Question Responses:
      ${formattedFollowUpAnswers}

      Diagnostic Evaluation Requirements:
      1. Primary & Secondary Differential Diagnostic Impression: Clearly state the primary diagnosis and secondary differential diagnosis considered, strictly incorporating the deterministic clinical engine results.
      2. Diagnostic Confidence: High, Medium, or Low, with clinical justification based on criteria fulfilled in the deterministic engine.
      3. SNOOP10 Secondary Red Flag Audit: Detail any red flags distinguishing confirmed positive, confirmed negative, and unresolved/unknown items.
      4. Detailed Clinical Synthesis: Synthesize attack characteristics, pain quality, triggers (sleep, stress, food, weather, posture), prodrome/postdrome phases, allodynia, vestibular features, and disability scores (MIDAS & HIT-6).
      5. Evidence-based Recommendations & Next Evaluation Steps: Outline acute abortive strategies, preventive management considerations, and any further diagnostic evaluations or neuroimaging needed if diagnostic uncertainty remains.

      Output Format (JSON ONLY):
      {
        "interpretation": "Comprehensive medical consultation note synthesizing phenotype, differential diagnosis analysis, positive/negative/unknown evidence, triggers, aura/prodrome, disability, and subtype...",
        "potentialDiagnosis": "Primary Diagnosis Name (Secondary Differential: ...)",
        "confidence": "High / Medium / Low",
        "recommendations": "Detailed step-by-step clinical recommendations for acute treatment, preventive options, lifestyle modifications, and recommended specialist diagnostic workup...",
        "redFlagsFound": [
          "List items clearly indicating: (1) Confirmed Positive Red Flags (if any), (2) Confirmed Negative Red Flags, and (3) Unresolved/Unknown Red Flag Items (if any)"
        ],
        "scaleSummaries": {
          "MIDAS": "Summary score and disability grade (e.g., Grade IV - Severe Disability)...",
          "HIT6": "Summary score and impact category (e.g., Severe Impact on daily life)...",
          "BDI_BAI_Screening": "Mood & anxiety screening assessment..."
        }
      }
    `;

    let parsedData: any = null;
    try {
      const responseText = await generateGeminiContentWithRetry(prompt, { temperature: 0.2 });
      parsedData = parseJSONResponse(responseText);
    } catch (aiErr: any) {
      console.warn('[Clinical Analysis] Gemini generateContent failed or unavailable after retries. Generating deterministic clinical report fallback:', aiErr?.message || aiErr);
      parsedData = generateDeterministicClinicalReport(engineResult, canonicalFinalAnswers);
    }

    // Deterministic Post-Generation Consistency Enforcement (Hierarchy: Structured Answers > Engine > AI)
    parsedData.redFlagsStructured = {
      confirmedPositive: confirmedPositiveRedFlags,
      confirmedNegative: confirmedNegativeRedFlags,
      unresolvedUnknown: unresolvedUnknownRedFlags
    };

    // Ensure redFlagsFound strictly reflects deterministic engine categories
    const deterministicRedFlagStrings: string[] = [];
    if (confirmedPositiveRedFlags.length > 0) {
      confirmedPositiveRedFlags.forEach(rf => {
        deterministicRedFlagStrings.push(`[CONFIRMED POSITIVE ALERT] ${rf.category}: ${rf.rationale.en}`);
      });
    }
    if (unresolvedUnknownRedFlags.length > 0) {
      unresolvedUnknownRedFlags.forEach(rf => {
        deterministicRedFlagStrings.push(`[UNRESOLVED / UNKNOWN] ${rf.category}: ${rf.rationale.en}`);
      });
    }
    if (confirmedNegativeRedFlags.length > 0) {
      confirmedNegativeRedFlags.forEach(rf => {
        deterministicRedFlagStrings.push(`[CONFIRMED NEGATIVE] ${rf.category}: ${rf.rationale.en}`);
      });
    }
    parsedData.redFlagsFound = deterministicRedFlagStrings;

    // -------------------------------------------------------------------------
    // DETERMINISTIC DIAGNOSTIC CONSISTENCY ENFORCEMENT
    // (Structured Answers -> Deterministic Engine -> AI Explanation Layer)
    // -------------------------------------------------------------------------
    const eval12 = engineResult.evaluations.find(e => e.diagnosisId === '1.2');
    const crit12A = eval12?.criteria.find(c => c.code === 'A' || c.criterionId === '1.2_criterion_A');
    const crit12B = eval12?.criteria.find(c => c.code === 'B' || c.criterionId === '1.2_criterion_B');
    const crit12C = eval12?.criteria.find(c => c.code === 'C' || c.criterionId === '1.2_criterion_C');

    const is12CriterionAFulfilled = crit12A?.status === 'fulfilled';
    const is12CriterionBFulfilled = crit12B?.status === 'fulfilled';
    const is12CriterionCFulfilled = crit12C?.status === 'fulfilled';
    const is12EligibleAsConfirmed = is12CriterionAFulfilled && is12CriterionBFulfilled && is12CriterionCFulfilled && eval12?.overallStatus === 'fulfilled';

    // Build authoritative deterministic diagnosis string ONLY from fulfilledCandidates
    const fulfilledCandidates = engineResult.evaluations.filter(e => e.overallStatus === 'fulfilled');
    const partialCandidates = engineResult.evaluations.filter(e => e.overallStatus === 'partial');

    const getDiagName = (evalItem: any) => {
      if (typeof evalItem.diagnosisName === 'object') {
        return evalItem.diagnosisName.en || evalItem.diagnosisName.ar || evalItem.icd3Code;
      }
      return String(evalItem.diagnosisName || evalItem.icd3Code);
    };

    let authoritativePotentialDiagnosis: string;
    if (fulfilledCandidates.length > 0) {
      const topPrimary = fulfilledCandidates[0];
      const otherDiffs = fulfilledCandidates.slice(1).map(getDiagName);
      authoritativePotentialDiagnosis = otherDiffs.length > 0
        ? `${getDiagName(topPrimary)} (Differential: ${otherDiffs.join(', ')})`
        : getDiagName(topPrimary);
    } else {
      authoritativePotentialDiagnosis = 'Headache Disorder Under Clinical Investigation (Criteria Incomplete)';
    }

    // Set potentialDiagnosis strictly to the deterministic fulfilled diagnosis
    parsedData.potentialDiagnosis = authoritativePotentialDiagnosis;

    // If 1.2 was considered or mentioned but not fulfilled, attach audit explanation to interpretation
    if (!is12EligibleAsConfirmed && crit12C && crit12C.status !== 'fulfilled') {
      const note = `\n\n[Deterministic ICHD-3 Engine Audit]: ICHD-3 1.2 Migraine with aura Criterion C is ${crit12C.status === 'not_fulfilled' ? 'NOT fulfilled' : 'incomplete/unconfirmed'} (${crit12C.evidence?.en || 'insufficient confirmed Criterion C features'}). While patient-reported aura symptoms are noted descriptively, definitive diagnostic criteria for 1.2 Migraine with aura are not met.`;
      if (typeof parsedData.interpretation === 'string' && !parsedData.interpretation.includes('[Deterministic ICHD-3 Engine Audit]')) {
        parsedData.interpretation += note;
      }
    }

    // Confidence safeguard: Cannot be 'High' if no diagnosis is fulfilled in deterministic engine
    if (fulfilledCandidates.length === 0) {
      if (parsedData.confidence === 'High' || parsedData.confidence === 'high') {
        parsedData.confidence = partialCandidates.length > 0 ? 'Medium' : 'Low';
      }
    }

    res.json(parsedData);
  } catch (error: any) {
    console.error('Error analyzing headache data:', error);
    res.status(500).json({ error: error?.message || 'Failed to analyze headache data.' });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
