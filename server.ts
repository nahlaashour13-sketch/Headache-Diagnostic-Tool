import express from 'express';
import path from 'path';
import { GoogleGenAI } from '@google/genai';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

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

app.post('/api/generate-follow-up', async (req, res) => {
  try {
    const { answers, visibleSections } = req.body;
    const formattedAnswers = formatAnswersForPrompt(answers, visibleSections);

    const prompt = `
      You are an elite Subspecialized Headache & Migraine Neurologist.
      Review the patient's comprehensive questionnaire responses according to ICHD-3 criteria.

      CLINICAL TASK:
      1. Analyze the presentation and identify the TOP TWO DIFFERENTIAL DIAGNOSTIC POSSIBILITIES (e.g., Migraine without Aura vs. Tension-Type Headache, Migraine with Aura vs. Secondary Headache / TIA, Menstrual Migraine vs. Medication Overuse Headache, Cluster Headache vs. Paroxysmal Hemicrania).
      2. Formulate 2 to 4 highly targeted, clinical discriminatory follow-up questions in both English and Arabic. These questions must be designed to directly differentiate between the candidate possibilities and resolve any remaining ambiguity.
      3. In the "context" field, clearly state the 2 diagnostic possibilities under consideration and explain why these specific follow-up questions are essential for a precise diagnosis.

      Patient Clinical Questionnaire Data:
      ${formattedAnswers}

      Output Format (JSON ONLY):
      {
        "context": { 
          "en": "Differential Possibilities: 1) [Possibility A] vs 2) [Possibility B]. Explanation of why further evaluation is needed...", 
          "ar": "الاحتمالات التشخيصية التفريقية: ١) [الاحتمال الأول] مقابل ٢) [الاحتمال الثاني]. شرح مبررات الأسئلة المتابعة..." 
        },
        "questions": [
          { 
            "id": "q1", 
            "question": { 
              "en": "Discriminatory clinical question in English?", 
              "ar": "سؤال سريري تفريقي باللغة العربية؟" 
            } 
          }
        ]
      }
    `;

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.3,
      },
    });

    const parsedData = parseJSONResponse(response.text || '{}');
    res.json(parsedData);
  } catch (error: any) {
    console.error('Error generating follow-up questions:', error);
    res.status(500).json({ error: error?.message || 'Failed to generate follow-up questions.' });
  }
});

app.post('/api/analyze-headache', async (req, res) => {
  try {
    const { answers, visibleSections, followUpResponse, followUpAnswers } = req.body;
    const formattedAnswers = formatAnswersForPrompt(answers, visibleSections);

    let formattedFollowUpAnswers = '';
    if (followUpResponse && Array.isArray(followUpResponse.questions)) {
      formattedFollowUpAnswers = followUpResponse.questions
        .map((q: any) => `Q (${q.question?.en || ''}):\nResponse: ${followUpAnswers?.[q.id] || 'N/A'}`)
        .join('\n\n');
    }

    const prompt = `
      You are a Senior Subspecialist Headache Neurologist. Analyze the patient questionnaire and follow-up responses according to the International Classification of Headache Disorders (ICHD-3).
      Provide a formal, highly detailed clinical consultation report.

      Patient Questionnaire Data:
      ${formattedAnswers}

      Follow-up Discriminatory Question Responses:
      ${formattedFollowUpAnswers}

      Diagnostic Evaluation Requirements:
      1. Primary & Secondary Differential Diagnostic Impression: Clearly state the primary diagnosis and secondary differential diagnosis considered (e.g., "Primary: Migraine with Typical Aura | Secondary Differential: Tension-Type Headache / Medication Overuse Headache").
      2. Diagnostic Confidence: High, Medium, or Low, with clinical justification based on criteria fulfilled.
      3. SNOOP10 Secondary Red Flag Audit: Detail any red flags (Thunderclap onset, Systemic symptoms, Neurological deficits, Positional CSF low/high pressure pattern, Valsalva trigger, Jaw claudication >50 years).
      4. Detailed Clinical Synthesis: Synthesize attack characteristics, pain quality, triggers (sleep, stress, food, weather, posture), prodrome/postdrome phases, allodynia, vestibular features, and disability scores (MIDAS & HIT-6).
      5. Evidence-based Recommendations & Next Evaluation Steps: Outline acute abortive strategies, preventive management considerations (lifestyle, pharmacotherapy, CGRP pathways), and any further diagnostic evaluations or neuroimaging needed if diagnostic uncertainty remains.

      Output Format (JSON ONLY):
      {
        "interpretation": "Comprehensive medical consultation note synthesizing phenotype, differential diagnosis analysis, triggers, aura/prodrome, disability, and subtype...",
        "potentialDiagnosis": "Primary Diagnosis Name (Secondary Differential: ...)",
        "confidence": "High / Medium / Low",
        "recommendations": "Detailed step-by-step clinical recommendations for acute treatment, preventive options, lifestyle modifications, and recommended specialist diagnostic workup...",
        "redFlagsFound": [
          "List each identified red flag or 'No immediate red flags detected upon screening'"
        ],
        "scaleSummaries": {
          "MIDAS": "Summary score and disability grade (e.g., Grade IV - Severe Disability)...",
          "HIT6": "Summary score and impact category (e.g., Severe Impact on daily life)...",
          "BDI_BAI_Screening": "Mood & anxiety screening assessment..."
        }
      }
    `;

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.2,
      },
    });

    const parsedData = parseJSONResponse(response.text || '{}');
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
