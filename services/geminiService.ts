import { Answer, DiagnosisResult, Section, FollowUpResponse, FollowUpAnswers } from '../types';

export const generateFollowUpQuestions = async (
  answers: Answer, 
  sections: Section[],
  alreadyAskedQuestionIds: string[] = [],
  adaptiveQuestionCount: number = 0
): Promise<FollowUpResponse> => {
  try {
    const response = await fetch('/api/generate-follow-up', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ 
        answers, 
        visibleSections: sections, 
        alreadyAskedQuestionIds, 
        adaptiveQuestionCount 
      }),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || `Server responded with status ${response.status}`);
    }

    const data: FollowUpResponse = await response.json();
    return data;
  } catch (error) {
    console.error("Error generating follow-up questions:", error);
    return {
      questions: [],
      stop: true,
      stopReason: 'error',
      context: {
        en: "Adaptive questioning process encountered an error. Proceeding directly to clinical diagnostic summary.",
        ar: "حدث خطأ أثناء عملية الأسئلة التكيفية. الجاري الانتقال مباشرة إلى الملخص التشخيصي السريري."
      }
    };
  }
};

export const analyzeHeadacheData = async (
  answers: Answer, 
  sections: Section[], 
  followUpResponse: FollowUpResponse, 
  followUpAnswers: FollowUpAnswers
): Promise<DiagnosisResult> => {
  try {
    const response = await fetch('/api/analyze-headache', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        answers,
        finalAnswers: answers,
        visibleSections: sections,
        followUpResponse,
        followUpAnswers,
      }),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || `Server responded with status ${response.status}`);
    }

    const data: DiagnosisResult = await response.json();
    return data;
  } catch (error) {
    console.error("Error analyzing headache data:", error);
    throw new Error(error instanceof Error ? error.message : "Failed to analyze headache data.");
  }
};
