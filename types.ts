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

export interface FollowUpQuestion {
  id: string;
  question: Localized<string>;
}

export interface FollowUpResponse {
  context?: Localized<string> | null;
  questions: FollowUpQuestion[];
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
