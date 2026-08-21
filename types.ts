// Fix: Import React
import React from 'react';

// New type for localized content
export type Localized<T> = {
  en: T;
  ar: T;
};

export interface Option {
  label: Localized<string>;
  value: string | number;
  description?: Localized<string>;
}

export type QuestionType = 
  | 'text' 
  | 'number' 
  | 'single-choice' 
  | 'multiple-choice' 
  | 'yes-no' 
  | 'vas' /* Visual Analogue Scale */
  | 'date' /* For menarche, or simplified date */
  | 'textarea'
  | 'info' /* For informational text, no input */
  | 'scale' /* For Likert-type scales like HIT-6, BDI/BAI items */
  | 'menstrual-tracking'; /* Specific for last 3 months */

export interface Question {
  id: string;
  sectionId: string;
  question_text: Localized<string | React.ReactNode>;
  type: QuestionType;
  options?: Option[];
  symptom_category: string; // As requested: e.g., "duration", "nausea"
  placeholder?: Localized<string>;
  possible_answers_description?: Localized<string>;
  validation?: (value: any) => string | null;
  min?: number;
  max?: number;
  step?: number;
  dependsOn?: {
    questionId: string;
    expectedValue: any | any[]; // Can be a single value, an array of possible values, or check for inclusion in a multi-select answer
  };
  sub_questions?: Question[]; // For complex questions like menstrual tracking
  info_text?: Localized<string>; // For 'info' type questions
}

export interface Section {
  id: string;
  title: Localized<string>;
  description: Localized<string>;
  questions: Question[];
}

export interface Answer {
  [questionId: string]: string | number | string[] | Date | { day: string, month: string, year: string } | MenstrualCycleMonth | null | undefined | MenstrualCycleTrackingAnswer;
}

export interface MenstrualCycleMonth {
  month: number; // 1-3 for last three months
  hadPeriod: 'yes' | 'no' | '';
  headacheDaysBefore?: number;
  headacheDaysDuring?: number;
  headacheDaysAfter?: number; // Retained for potential future use, though not currently primary for diagnosis
}

export interface MenstrualCycleTrackingAnswer {
  [monthKey: string]: MenstrualCycleMonth; // e.g., "month1", "month2", "month3"
}

export interface AdaptiveOption {
  label: Localized<string>;
  value: string | number;
  description?: Localized<string>;
}

export interface FollowUpQuestion {
  id: string;
  question: Localized<string>;
  answerType?: QuestionType | 'single-choice' | 'single_choice' | 'multiple-choice' | 'multiple_choice' | 'yes-no' | 'yes_no' | 'number' | 'text' | 'textarea';
  options?: AdaptiveOption[];
  targetDiagnosisIds?: string[];
  targetCriterionIds?: string[];
  mappedAnswerKey?: string;
  rationale?: Localized<string> | string;
}

export interface FollowUpResponse {
  context?: Localized<string> | null;
  questions: FollowUpQuestion[];
  stop?: boolean;
  stopReason?: 'red_flag' | 'max_questions_reached' | 'clarity_reached' | 'no_unresolved_criteria' | 'error';
  adaptiveQuestionCount?: number;
}

export interface FollowUpAnswers {
  [questionId: string]: string;
}

export interface DiagnosisResult {
  interpretation: string;
  potentialDiagnosis: string;
  confidence?: string; // e.g., "High", "Medium", "Low"
  recommendations: string;
  redFlagsFound: string[];
  scaleSummaries?: {
    MIDAS?: string;
    HIT6?: string;
    BDI_BAI_Screening?: string;
  };
  rawResponse?: string; // For debugging or full detail
}

// Deterministic Diagnostic Engine Types
export type DiagnosticStatus = 'fulfilled' | 'not_fulfilled' | 'unknown' | 'partial';
export type CriterionStatus = 'fulfilled' | 'not_fulfilled' | 'unknown' | 'partial';
export type RedFlagStatus = 'present' | 'absent' | 'unknown';
export type RedFlagSeverity = 'high' | 'medium' | 'low';

export interface ICHD3Criterion {
  id: string;
  diagnosisId: string;
  code: string; // e.g. "A", "B", "C", "D", "E"
  label: Localized<string>;
  icd3Reference: string; // e.g. "ICHD-3 1.1 Criterion B"
  description?: Localized<string>;
}

export interface ICHD3DiagnosisDefinition {
  id: string; // e.g., "1.1", "1.2", "1.3", "8.2", "A1.1.1", "A1.1.2"
  icd3Code: string;
  name: Localized<string>;
  category: Localized<string>;
  criteria: ICHD3Criterion[];
}

export interface CriterionEvaluation {
  id: string;
  criterionId: string;
  code: string;
  status: CriterionStatus;
  evidence: Localized<string>;
  missingInformation?: Localized<string>;
  rationale?: Localized<string>;
}

export interface DiagnosticEvaluation {
  diagnosisId: string;
  diagnosisName: Localized<string>;
  icd3Code: string;
  overallStatus: DiagnosticStatus;
  criteria: CriterionEvaluation[];
  rationale: Localized<string>;
  fulfilledCriteriaCount: number;
  totalCriteriaCount: number;
  missingInformationList: Localized<string>[];
}

export interface RedFlagEvaluation {
  id: string;
  category: string;
  status: RedFlagStatus;
  severity: RedFlagSeverity;
  rationale: Localized<string>;
}

export interface DiagnosticEngineResult {
  evaluations: DiagnosticEvaluation[];
  redFlags: RedFlagEvaluation[];
  primaryCandidates: DiagnosticEvaluation[];
  summary: Localized<string>;
}

export type Snoop10Value = 'YES' | 'NO' | 'UNKNOWN' | 'NOT_APPLICABLE';

export interface Snoop10StructuredState {
  thunderclap: Snoop10Value;
  systemicSymptoms: Snoop10Value;
  persistentNeurologicalDeficits: Snoop10Value;
  positionalImpact: Snoop10Value;
  valsalvaExertionalTrigger: Snoop10Value;
  jawClaudication: Snoop10Value;
  olderOnsetAge: Snoop10Value;
  motorAura: Snoop10Value;
}

export interface NormalizedClinicalState {
  aura: 'YES' | 'NO' | 'UNKNOWN';
  auraGradualSpread?: 'YES' | 'NO' | 'UNKNOWN';
  auraSuccessiveSymptoms?: 'YES' | 'NO' | 'UNKNOWN';
  auraPositiveSymptom?: 'YES' | 'NO' | 'UNKNOWN';
  auraUnilateralSymptom?: 'YES' | 'NO' | 'UNKNOWN';
  snoop10: Snoop10StructuredState;
  thunderclap: Snoop10Value;
  systemicSymptoms: Snoop10Value;
  persistentNeurologicalDeficit: Snoop10Value;
  positionalTrigger: Snoop10Value;
  valsalvaTrigger: Snoop10Value;
  jawClaudication: Snoop10Value;
  olderOnsetAge: Snoop10Value;
  motorAura: Snoop10Value;
  headacheFrequency?: string | number;
  severityVAS?: string | number;
  attackDuration?: string;
}
