
import React from 'react';
import { DiagnosisResult, Answer, Section, Question, MenstrualCycleTrackingAnswer, MenstrualCycleMonth, Localized, FollowUpResponse, FollowUpAnswers } from '../types';
import { evaluateHeadacheDiagnostic } from '../diagnosticEngine';

interface ResultsDisplayProps {
  result: DiagnosisResult;
  answers: Answer;
  sections: Section[];
  onDownloadPDF: () => void;
  onRestart: () => void;
  followUpResponse: FollowUpResponse | null;
  followUpAnswers: FollowUpAnswers;
}

const getAnswerDisplayValue = (question: Question | undefined, answerValue: any, allAnswers: Answer): React.ReactNode => {
  if (answerValue === undefined || answerValue === null) return 'Not answered';
  if (!question) return String(answerValue);

  if (question.type === 'multiple-choice' && Array.isArray(answerValue)) {
      if (!question.options || answerValue.length === 0) return 'None selected';
      
      const selectedLabels = answerValue.map(val => {
          const foundOption = question.options?.find(o => o.value === val);
          return foundOption ? foundOption.label : { en: String(val), ar: String(val) };
      });
      
      let otherText = '';
      let otherTextAr = '';
      if(answerValue.includes('other')) {
          const otherAnswer = allAnswers[`${question.id}_other`];
          if (otherAnswer) {
              otherText = ` (Details: ${otherAnswer})`;
              otherTextAr = ` (التفاصيل: ${otherAnswer})`;
          }
      }

      return (
          <>
              {selectedLabels.map(l => l.en).join(', ')}{otherText}
              <span dir="rtl" className="block text-right">{selectedLabels.map(l => l.ar).join('، ')}{otherTextAr}</span>
          </>
      );
  }

  if (question.type === 'single-choice' || question.type === 'scale') {
    const selectedOption = question.options?.find(o => o.value === answerValue);
    if (selectedOption) {
        return (
            <>
              {selectedOption.label.en}
              <span dir="rtl" className="block text-right">{selectedOption.label.ar}</span>
            </>
        );
    }
    return String(answerValue);
  }

  if (question.type === 'yes-no') {
      const valStr = String(answerValue).toLowerCase();
      if (valStr === 'yes' || answerValue === true) {
          return <>Yes<span dir="rtl" className="block text-right">نعم</span></>;
      }
      if (valStr === 'no' || answerValue === false) {
          return <>No<span dir="rtl" className="block text-right">لا</span></>;
      }
      if (valStr === 'unknown') {
          return <>I don’t know / Not sure<span dir="rtl" className="block text-right">لا أعلم / غير متأكد</span></>;
      }
      return String(answerValue);
  }
  
  if (question.type === 'menstrual-tracking') {
    const trackingData = answerValue as MenstrualCycleTrackingAnswer;
    if (!trackingData) return "No tracking data."
    let summary = "";
    let summary_ar = "";

    const monthNames = {
        month1: { en: 'Last cycle', ar: 'آخر دورة' },
        month2: { en: 'Cycle before last', ar: 'الدورة قبل الأخيرة' },
        month3: { en: 'Third cycle back', ar: 'الدورة الثالثة السابقة' }
    };

    for (const monthKey of ['month1', 'month2', 'month3']) {
      const monthEntry = trackingData[monthKey as keyof typeof trackingData] as MenstrualCycleMonth;
      if (!monthEntry || !monthEntry.hadPeriod) continue; 
      
      const monthName = monthNames[monthKey as keyof typeof monthNames];
      summary += `${monthName.en}: `;
      summary_ar += `${monthName.ar}: `;

      if (monthEntry.hadPeriod === 'yes') {
        const daysBefore = monthEntry.headacheDaysBefore !== undefined ? monthEntry.headacheDaysBefore : 'N/A';
        const daysDuring = monthEntry.headacheDaysDuring !== undefined ? monthEntry.headacheDaysDuring : 'N/A';
        let totalPeriMenstrualHeadacheDays: number | string = 'N/A';
        if (typeof daysBefore === 'number' && typeof daysDuring === 'number') {
            totalPeriMenstrualHeadacheDays = daysBefore + daysDuring;
        } else if (typeof daysBefore === 'number') {
            totalPeriMenstrualHeadacheDays = daysBefore;
        } else if (typeof daysDuring === 'number') {
            totalPeriMenstrualHeadacheDays = daysDuring;
        }
        
        summary += `Period occurred. Headache days Day -2 to -1: ${daysBefore}. Headache days Day 1 to 3: ${daysDuring}. (Total in D-2 to D+3 window: ${totalPeriMenstrualHeadacheDays}). `;
        summary_ar += `حدثت الدورة. أيام الصداع من اليوم -2 إلى -1: ${daysBefore}. أيام الصداع من اليوم 1 إلى 3: ${daysDuring}. (المجموع في نافذة D-2 إلى D+3: ${totalPeriMenstrualHeadacheDays}). `;
      } else {
        summary += `No period reported. `;
        summary_ar += `لم يتم الإبلاغ عن دورة. `;
      }
    }

    if (!summary) {
        return <>No specific menstrual cycle headache data provided or periods reported. <span dir="rtl" className="block text-right">لم يتم تقديم بيانات محددة عن صداع الدورة الشهرية أو الإبلاغ عن الدورات.</span></>;
    }

    return <>
        {summary}
        <span dir="rtl" className="block text-right">{summary_ar}</span>
    </>;
  }

  return String(answerValue);
};

export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ result, answers, sections, onDownloadPDF, onRestart, followUpResponse, followUpAnswers }) => {
  
  const allQuestions = sections.flatMap(s => s.questions);
  const durationQuestion = allQuestions.find(q => q.id === 'duration');

  const frequencyValue = answers.headache_frequency;
  const severityValue = answers.severity_vas;
  const durationValue = answers.duration;
  const showFollowUpSection = followUpResponse && followUpResponse.questions.length > 0;

  // Single deterministic source of truth for red flags
  const engineResult = React.useMemo(() => evaluateHeadacheDiagnostic(answers), [answers]);
  const confirmedPositive = engineResult.redFlags.filter(r => r.status === 'present');
  const unresolvedUnknown = engineResult.redFlags.filter(r => r.status === 'unknown');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-700 py-8 px-4 sm:px-6 lg:px-8 text-white">
      <div className="max-w-3xl mx-auto bg-slate-800 shadow-2xl rounded-xl p-6 sm:p-10">
        <div className="text-center mb-8">
           <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-16 h-16 mx-auto mb-4 text-blue-400">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
          </svg>
          <h1 className="text-4xl font-extrabold text-white">
            Diagnostic Analysis Report
            <span dir="rtl" className="block text-3xl mt-2">تقرير التحليل التشخيصي</span>
          </h1>
          <p className="mt-2 text-slate-300">
            Based on your provided responses.
            <span dir="rtl" className="block text-right">بناءً على إجاباتك المقدمة.</span>
            </p>
        </div>

        <div className="space-y-6 mb-8">
          <div className="bg-slate-700 p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-semibold text-blue-300 mb-3">
                AI Interpretation & Potential Diagnosis
                <span dir="rtl" className="block text-right">تفسير الذكاء الاصطناعي والتشخيص المحتمل</span>
            </h2>
            <p className="text-slate-200 whitespace-pre-wrap leading-relaxed">{result.interpretation}</p>
            {result.potentialDiagnosis && (
              <div className="mt-4">
                <p className="text-slate-300 text-lg"><strong>Potential Category:</strong></p>
                <p className="text-2xl font-semibold text-green-400 mt-1">{result.potentialDiagnosis}</p>
              </div>
            )}
            {result.confidence && (
              <p className="mt-2 text-slate-300"><strong>Confidence:</strong> {result.confidence}</p>
            )}
          </div>

          {result.recommendations && (
            <div className="bg-slate-700 p-6 rounded-lg shadow-md">
              <h2 className="text-2xl font-semibold text-blue-300 mb-3">
                Recommendations & Next Steps
                <span dir="rtl" className="block text-right">التوصيات والخطوات التالية</span>
              </h2>
              <p className="text-slate-200 whitespace-pre-wrap leading-relaxed">{result.recommendations}</p>
            </div>
          )}

          {/* Red-Flag Screening Presentation Layer */}
          {confirmedPositive.length > 0 ? (
            <div className="bg-red-800/90 border border-red-600 p-6 rounded-lg shadow-md">
              <h2 className="text-2xl font-semibold text-yellow-300 mb-3">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 inline-block mr-2 align-text-bottom text-yellow-300">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
                </svg>
                Alert: Clinical Red Flags Identified
                <span dir="rtl" className="block text-right">تنبيه: تم تحديد علامات خطر سريرية</span>
              </h2>
              <ul className="list-disc list-inside text-yellow-100 space-y-2">
                {confirmedPositive.map(flag => (
                  <li key={flag.id}>
                    <strong className="text-white">{flag.category}:</strong> {flag.rationale.en}
                    <span dir="rtl" className="block text-right text-yellow-200 mt-1">{flag.rationale.ar}</span>
                  </li>
                ))}
              </ul>
              {unresolvedUnknown.length > 0 && (
                <div className="mt-4 pt-3 border-t border-red-600/60 text-xs text-yellow-100/90">
                  <p><strong>Note on Unresolved Items:</strong> Additional red-flag questions ({unresolvedUnknown.map(f => f.category).join(', ')}) remain uncertain or unrecorded and require clinical clarification.</p>
                </div>
              )}
              <p className="mt-4 text-yellow-200 text-sm font-medium">
                The presence of confirmed red flags warrants prompt evaluation by a healthcare professional or emergency care to exclude secondary etiologies.
                <span dir="rtl" className="block text-right mt-1">وجود علامات خطر مؤكدة يستدعي تقييماً عاجلاً من قبل أخصائي رعاية صحية أو طوارئ لاستبعاد الأسباب الثانوية.</span>
              </p>
            </div>
          ) : unresolvedUnknown.length > 0 ? (
            <div className="bg-slate-750 border border-slate-600 p-6 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold text-slate-200 mb-2">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 inline-block mr-2 align-text-bottom text-blue-400">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" />
                </svg>
                Red-Flag Screening: Incomplete
                <span dir="rtl" className="block text-right">فحص علامات الخطر: غير مكتمل</span>
              </h2>
              <p className="text-slate-300 text-sm">
                Some red-flag questions remain unresolved and require clarification.
                <span dir="rtl" className="block text-right mt-1 text-slate-400">بعض أسئلة علامات الخطر لم تتم الإجابة عليها أو غير مؤكدة وتتطلب توضيحاً.</span>
              </p>
              <div className="mt-3 pt-3 border-t border-slate-700">
                <p className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Unresolved / Uncertain Items / بنود غير محسومة أو غير مؤكدة:
                </p>
                <ul className="list-disc list-inside text-slate-300 space-y-1 text-sm">
                  {unresolvedUnknown.map(flag => (
                    <li key={flag.id}>
                      <span className="font-medium text-slate-200">{flag.category}:</span> {flag.rationale.en}
                      <span dir="rtl" className="block text-right text-slate-400 text-xs mt-0.5">{flag.rationale.ar}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="bg-slate-750 border border-slate-600 p-5 rounded-lg shadow-md">
              <h2 className="text-lg font-semibold text-green-400 mb-1">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 inline-block mr-2 align-text-bottom text-green-400">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                </svg>
                Red-Flag Screening: No positive red flags identified.
                <span dir="rtl" className="block text-right">فحص علامات الخطر: لم يتم تحديد أي علامات خطر إيجابية.</span>
              </h2>
              <p className="text-slate-300 text-sm mt-1">
                All evaluated secondary headache red-flag criteria were confirmed negative based on your responses.
                <span dir="rtl" className="block text-right mt-0.5 text-slate-400">تم تأكيد سلبية جميع معايير علامات الخطر الثانوية للصداع التي تم تقييمها بناءً على إجاباتك.</span>
              </p>
            </div>
          )}

          {result.scaleSummaries && (
            <div className="bg-slate-700 p-6 rounded-lg shadow-md">
              <h2 className="text-2xl font-semibold text-blue-300 mb-3">
                Scale Summaries
                <span dir="rtl" className="block text-right">ملخصات المقاييس</span>
              </h2>
              {result.scaleSummaries.MIDAS && <p className="text-slate-200 mb-2"><strong>MIDAS:</strong> {result.scaleSummaries.MIDAS}</p>}
              {result.scaleSummaries.HIT6 && <p className="text-slate-200 mb-2"><strong>HIT-6:</strong> {result.scaleSummaries.HIT6}</p>}
              {result.scaleSummaries.BDI_BAI_Screening && <p className="text-slate-200"><strong>Mood/Anxiety Screening:</strong> {result.scaleSummaries.BDI_BAI_Screening}</p>}
            </div>
          )}
        </div>

        <div className="my-8 bg-slate-750 p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-blue-300 mb-4 border-b border-slate-600 pb-2">
                Key Pain Profile
                <span dir="rtl" className="block text-right">ملف الألم الرئيسي</span>
            </h2>
            <ul className="space-y-2 text-slate-200">
                <li>
                    <strong>Average Headache Frequency:</strong> {frequencyValue !== undefined ? `${String(frequencyValue)} days per month` : 'Not answered'}
                    <strong dir="rtl" className="block text-right">متوسط تكرار الصداع: <span className="font-normal">{frequencyValue !== undefined ? `${String(frequencyValue)} يوماً في الشهر` : 'لم تتم الإجابة'}</span></strong>
                </li>
                <li>
                    <strong>Typical Bad Headache Intensity (0-10 VAS):</strong> {severityValue !== undefined ? String(severityValue) : 'Not answered'}
                    <strong dir="rtl" className="block text-right">شدة الصداع السيئ النموذجي (0-10 VAS): <span className="font-normal">{severityValue !== undefined ? String(severityValue) : 'لم تتم الإجابة'}</span></strong>
                </li>
                <li>
                    <strong>Typical Bad Headache Duration (untreated):</strong> {getAnswerDisplayValue(durationQuestion, durationValue, answers)}
                </li>
            </ul>
        </div>
        
        {showFollowUpSection && (
            <div className="my-8">
                <h2 className="text-2xl font-semibold text-blue-300 mb-4 text-center">
                    Follow-up Questions & Answers
                    <span dir="rtl" className="block text-right">أسئلة المتابعة وإجاباتها</span>
                </h2>
                <div className="mb-6 p-4 bg-slate-750 rounded-lg">
                    {followUpResponse.context && (
                        <div className="p-3 bg-slate-700 rounded-md mb-4 text-blue-200">
                            <p><strong>Purpose of these questions:</strong> {followUpResponse.context.en}</p>
                            <p dir="rtl" className="text-right mt-1"><strong>الغرض من هذه الأسئلة:</strong> {followUpResponse.context.ar}</p>
                        </div>
                    )}
                    <ul className="space-y-4">
                        {followUpResponse.questions.map(question => {
                            const answerValue = followUpAnswers[question.id];
                            if (!answerValue) return null;

                            return (
                                <li key={question.id} className="text-sm py-2 border-b border-slate-700 last:border-b-0">
                                    <strong className="text-slate-300 block">
                                        {question.question.en}
                                        <span dir="rtl" className="block text-right">{question.question.ar}</span>
                                    </strong>
                                    <p className="text-slate-100 block mt-2 whitespace-pre-wrap">{answerValue}</p>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </div>
        )}

        <div className="my-8">
            <h2 className="text-2xl font-semibold text-blue-300 mb-4 text-center">
                Full Summary of Your Responses
                <span dir="rtl" className="block text-right">ملخص كامل لإجاباتك</span>
            </h2>
            {sections.map(section => {
                const hasVisibleAnsweredQuestion = section.questions.some(question => {
                    if (question.type === 'info' || question.id.endsWith('_other')) return false;

                    let isVisible = true;
                    if (question.dependsOn) {
                        const dependentAnswer = answers[question.dependsOn.questionId];
                        let dependencyMet = false;
                        if (Array.isArray(dependentAnswer)) {
                             if(dependentAnswer.includes(question.dependsOn.expectedValue as string)) dependencyMet = true;
                        } else if (Array.isArray(question.dependsOn.expectedValue)) {
                            if (question.dependsOn.expectedValue.includes(dependentAnswer as string)) dependencyMet = true;
                        } else if (question.dependsOn.questionId === 'age' && typeof question.dependsOn.expectedValue === 'string' && question.dependsOn.expectedValue.startsWith('>')) {
                            const ageLimit = parseInt(question.dependsOn.expectedValue.substring(1), 10);
                            if (dependentAnswer && Number(dependentAnswer) > ageLimit) dependencyMet = true;
                        } else if (dependentAnswer === question.dependsOn.expectedValue) {
                            dependencyMet = true;
                        }
                        if (!dependencyMet) isVisible = false;
                    }
                    if (!isVisible) return false;
                    
                    const answerValue = answers[question.id];
                    const isMenstrualTrackingDefault = question.type === 'menstrual-tracking' && answerValue && typeof answerValue === 'object' && Object.values(answerValue as MenstrualCycleTrackingAnswer).every( (month: MenstrualCycleMonth) => month.hadPeriod === '' );
                    const isAnswered = answerValue !== undefined && answerValue !== null && String(answerValue).length > 0 && !isMenstrualTrackingDefault;

                    return isAnswered;
                });

                if (!hasVisibleAnsweredQuestion) return null;


                return (
                    <div key={section.id} className="mb-6 p-4 bg-slate-750 rounded-lg">
                        <h3 className="text-xl font-semibold text-blue-400 mb-3 border-b border-slate-600 pb-2">
                            {section.title.en}
                            <span dir="rtl" className="block text-right">{section.title.ar}</span>
                        </h3>
                        <ul className="space-y-2">
                            {section.questions.map(question => {
                                 if (question.type === 'info' || question.id.endsWith("_other")) return null;

                                 if (question.dependsOn) {
                                    const dependentAnswer = answers[question.dependsOn.questionId];
                                    let dependencyMet = false;
                                    if (Array.isArray(dependentAnswer)) {
                                         if(dependentAnswer.includes(question.dependsOn.expectedValue as string)) dependencyMet = true;
                                    } else if (Array.isArray(question.dependsOn.expectedValue)) {
                                        if (question.dependsOn.expectedValue.includes(dependentAnswer as string)) {
                                            dependencyMet = true;
                                        }
                                    } else if (question.dependsOn.questionId === 'age' && typeof question.dependsOn.expectedValue === 'string' && question.dependsOn.expectedValue.startsWith('>')) {
                                        const ageLimit = parseInt(question.dependsOn.expectedValue.substring(1), 10);
                                        if (dependentAnswer && Number(dependentAnswer) > ageLimit) {
                                          dependencyMet = true;
                                        }
                                    } else if (dependentAnswer === question.dependsOn.expectedValue) {
                                        dependencyMet = true;
                                    }
                                    if (!dependencyMet) return null;
                                 }

                                const answerValue = answers[question.id];
                                const isMenstrualTrackingDefault = question.type === 'menstrual-tracking' && answerValue && typeof answerValue === 'object' && Object.values(answerValue as MenstrualCycleTrackingAnswer).every( (month: MenstrualCycleMonth) => month.hadPeriod === '' );
                                const isAnswered = answerValue !== undefined && answerValue !== null && String(answerValue).length > 0 && !isMenstrualTrackingDefault;

                                if (!isAnswered) return null;
                                
                                const qText = (typeof question.question_text.en === 'string') 
                                  ? { en: question.question_text.en, ar: question.question_text.ar as string }
                                  : { en: question.id, ar: question.id };

                                return (
                                    <li key={question.id} className="text-sm py-2 border-b border-slate-700 last:border-b-0">
                                        <strong className="text-slate-300 block">
                                            {typeof question.question_text.en === 'string' ? question.question_text.en : question.id}
                                            <span dir="rtl" className="block text-right">{typeof question.question_text.ar === 'string' ? question.question_text.ar : question.id}</span>
                                        </strong>
                                        <div className="text-slate-100 block mt-1">
                                          {getAnswerDisplayValue(question, answerValue, answers)}
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                );
            })}
        </div>

        <div className="text-center mt-10">
            <p className="text-xs text-slate-400 mb-4">
                Disclaimer: This report is generated based on your answers and analyzed by an AI model. It is for informational purposes only and does not substitute for professional medical advice, diagnosis, or treatment.
                <span dir="rtl" className="block text-right mt-1">
                    إخلاء المسؤولية: يتم إنشاء هذا التقرير بناءً على إجاباتك وتحليله بواسطة نموذج ذكاء اصطناعي. إنه للأغراض المعلوماتية فقط ولا يحل محل المشورة الطبية المتخصصة أو التشخيص أو العلاج.
                </span>
            </p>
            <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
                <button 
                    onClick={onDownloadPDF}
                    className="w-full sm:w-auto bg-green-500 hover:bg-green-600 text-white font-semibold py-2 px-6 rounded-lg shadow-md transition duration-300"
                >
                    Download PDF Report / تحميل التقرير PDF
                </button>
                <button
                    onClick={onRestart}
                    className="w-full sm:w-auto bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-6 rounded-lg shadow-md transition duration-300"
                >
                    Start Over / ابدأ من جديد
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};
