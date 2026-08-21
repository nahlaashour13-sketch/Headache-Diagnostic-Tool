
import React, { useState, useCallback, useMemo } from 'react';
import { Question, Answer, Section, DiagnosisResult, FollowUpResponse, FollowUpAnswers } from './types';
import { SECTIONS, INITIAL_ANSWERS } from './constants';
import { QuestionnaireStep } from './components/QuestionnaireStep';
import { ResultsDisplay } from './components/ResultsDisplay';
import { ProgressBar } from './components/ProgressBar';
import { Spinner } from './components/Spinner';
import { analyzeHeadacheData, generateFollowUpQuestions } from './services/geminiService';
import { generatePDFReport } from './services/pdfService';

const App: React.FC = () => {
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer>(INITIAL_ANSWERS);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [diagnosisResult, setDiagnosisResult] = useState<DiagnosisResult | null>(null);
  const [showWelcome, setShowWelcome] = useState(true);
  const [followUpResponse, setFollowUpResponse] = useState<FollowUpResponse | null>(null);
  const [followUpAnswers, setFollowUpAnswers] = useState<FollowUpAnswers>({});
  const [askedQuestionIds, setAskedQuestionIds] = useState<string[]>([]);
  const [adaptiveQuestionCount, setAdaptiveQuestionCount] = useState<number>(0);
  const [allAdaptiveAnswers, setAllAdaptiveAnswers] = useState<Record<string, any>>({});

  const visibleSections = useMemo(() => {
    if (answers.gender_at_birth === 'male') {
      return SECTIONS.filter(section => section.id !== 'menstrual_history');
    }
    return SECTIONS;
  }, [answers.gender_at_birth]);

  const totalQuestionsInSection = useMemo(() => {
    return SECTIONS.reduce((acc, section) => {
      acc[section.id] = section.questions.filter(q => q.type !== 'info').length; // Exclude info questions from total
      return acc;
    }, {} as Record<string, number>);
  }, []);

  const checkDependency = (question: Question, currentAnswers: Answer): boolean => {
      if (!question.dependsOn) return true;
      
      const dependentAnswer = currentAnswers[question.dependsOn.questionId];
      let dependencyMet = false;

      if (Array.isArray(dependentAnswer)) { // Dependency is on a multi-choice question
          if (dependentAnswer.includes(question.dependsOn.expectedValue as string)) {
              dependencyMet = true;
          }
      } else if (Array.isArray(question.dependsOn.expectedValue)) {
          if (question.dependsOn.expectedValue.includes(dependentAnswer as string)) {
              dependencyMet = true;
          }
      } else if (question.dependsOn.questionId === 'age' && typeof question.dependsOn.expectedValue === 'string' && question.dependsOn.expectedValue.startsWith('>')) {
          const age = Number(dependentAnswer);
          const ageLimit = parseInt(question.dependsOn.expectedValue.substring(1), 10);
          if (!isNaN(age) && age > ageLimit) {
              dependencyMet = true;
          }
      } else {
          if (dependentAnswer === question.dependsOn.expectedValue) {
              dependencyMet = true;
          }
      }
      return dependencyMet;
  };

  const answeredQuestionsInSection = useMemo(() => {
    return SECTIONS.reduce((acc, section) => {
      acc[section.id] = section.questions.filter(q => {
        if (q.type === 'info') return false; 

        if (!checkDependency(q, answers)) return false;

        const answer = answers[q.id];
        return answer !== undefined && answer !== null && 
               (q.type === 'multiple-choice' ? (Array.isArray(answer) && answer.length > 0) : String(answer).trim() !== '');
      }).length;
      return acc;
    }, {} as Record<string, number>);
  }, [answers]);

  const handleAnswerChange = useCallback((questionId: string, value: string | number | string[] | Date | { day: string, month: string, year: string } | null) => {
    setAnswers(prevAnswers => ({
      ...prevAnswers,
      [questionId]: value,
    }));
  }, []);

  const currentSection: Section = visibleSections[currentSectionIndex];

  const isCurrentSectionCompleted = () => {
    if (!currentSection) return false;

    return currentSection.questions.every(q => {
      if (q.type === 'info') {
        return true;
      }
      if (!checkDependency(q, answers)) {
          return true; // If dependency not met, question is skipped, so it's "complete"
      }
      
      const answer = answers[q.id];
      if (answer === undefined || answer === null) return false; 
      if (q.type === 'multiple-choice') return Array.isArray(answer) && answer.length > 0;
      if (typeof answer === 'string') return answer.trim() !== '';
      return true;
    });
  };
  
  const handleNext = () => {
    if (currentSectionIndex < visibleSections.length - 1) {
      setCurrentSectionIndex(prevIndex => prevIndex + 1);
    } else {
      handleInitialSubmit();
    }
  };

  const handlePrevious = () => {
    if (currentSectionIndex > 0) {
      setCurrentSectionIndex(prevIndex => prevIndex - 1);
    }
  };

  const handleInitialSubmit = async () => {
    setIsLoading(true);
    setError(null);
    setAskedQuestionIds([]);
    setAdaptiveQuestionCount(0);
    setAllAdaptiveAnswers({});

    try {
      const result = await generateFollowUpQuestions(answers, visibleSections, [], 0);
      if (result.questions && result.questions.length > 0 && !result.stop) {
        setFollowUpResponse(result);
        const initialFollowUpAnswers: FollowUpAnswers = {};
        const initialAskedIds: string[] = [];

        result.questions.forEach(q => {
          initialFollowUpAnswers[q.id] = '';
          initialAskedIds.push(q.id);
          if (q.mappedAnswerKey) {
            initialAskedIds.push(q.mappedAnswerKey);
          }
        });

        setAskedQuestionIds(initialAskedIds);
        setAdaptiveQuestionCount(result.questions.length);
        setFollowUpAnswers(initialFollowUpAnswers);
      } else {
        await handleFinalSubmit(answers, result, {});
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unknown error occurred while generating follow-up questions.");
      console.error("Follow-up questions error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFollowUpSubmit = async () => {
    if (!followUpResponse || !followUpResponse.questions) {
      await handleFinalSubmit();
      return;
    }

    setIsLoading(true);
    setError(null);

    // Collect new round adaptive answers
    const newRoundAnswers: Record<string, any> = {};
    followUpResponse.questions.forEach(q => {
      const val = followUpAnswers[q.id];
      if (val !== undefined && val !== null && String(val).trim() !== '') {
        newRoundAnswers[q.id] = val;
        if (q.mappedAnswerKey) {
          // Do NOT overwrite an existing baseline answer
          const existingVal = answers[q.mappedAnswerKey];
          if (existingVal === undefined || existingVal === null || existingVal === '') {
            newRoundAnswers[q.mappedAnswerKey] = val;
          }
        }
      }
    });

    // Merge into cumulative history of all adaptive answers across rounds
    const updatedAdaptiveHistory = { ...allAdaptiveAnswers, ...newRoundAnswers };
    setAllAdaptiveAnswers(updatedAdaptiveHistory);

    // Canonical final answers combining adaptive history with baseline answers (baseline answers ALWAYS take precedence)
    const finalAnswersObj = { ...updatedAdaptiveHistory, ...answers };
    setAnswers(finalAnswersObj);

    try {
      const currentAsked = Array.from(new Set([
        ...askedQuestionIds,
        ...followUpResponse.questions.map(q => q.id),
        ...followUpResponse.questions.map(q => q.mappedAnswerKey).filter(Boolean) as string[]
      ]));

      const nextResult = await generateFollowUpQuestions(
        finalAnswersObj, 
        visibleSections, 
        currentAsked, 
        adaptiveQuestionCount
      );

      if (nextResult.stop || !nextResult.questions || nextResult.questions.length === 0) {
        // Stopping condition met or no further questions needed
        await handleFinalSubmit(finalAnswersObj, nextResult, followUpAnswers);
      } else {
        // Continue adaptive questioning loop with next targeted question
        setFollowUpResponse(nextResult);
        const newAskedIds = Array.from(new Set([
          ...currentAsked,
          ...nextResult.questions.map(q => q.id),
          ...nextResult.questions.map(q => q.mappedAnswerKey).filter(Boolean) as string[]
        ]));
        setAskedQuestionIds(newAskedIds);
        setAdaptiveQuestionCount(prev => prev + nextResult.questions.length);

        const newFuAnswers: FollowUpAnswers = {};
        nextResult.questions.forEach(q => { newFuAnswers[q.id] = ''; });
        setFollowUpAnswers(newFuAnswers);
      }
    } catch (err) {
      console.error("Adaptive loop error:", err);
      await handleFinalSubmit(finalAnswersObj, followUpResponse, followUpAnswers);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFinalSubmit = async (
    currentFinalAnswers: Answer = { ...allAdaptiveAnswers, ...answers },
    fuResponse: FollowUpResponse = followUpResponse!, 
    fuAnswers: FollowUpAnswers = followUpAnswers
  ) => {
    setIsLoading(true);
    setError(null);
    setDiagnosisResult(null);
    try {
      const result = await analyzeHeadacheData(currentFinalAnswers, visibleSections, fuResponse, fuAnswers);
      setDiagnosisResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unknown error occurred during analysis.");
      console.error("Analysis error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFollowUpAnswerChange = (questionId: string, value: string) => {
    setFollowUpAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const handleStartQuiz = () => {
    setShowWelcome(false);
  };
  
  const handleDownloadPDF = () => {
    if (diagnosisResult) {
       const reportData = {
        result: diagnosisResult,
        answers: { ...answers, ...allAdaptiveAnswers },
        sections: visibleSections,
        followUpResponse: followUpResponse,
        followUpAnswers: followUpAnswers
      };
      generatePDFReport(reportData, "Headache_Diagnostic_Report.pdf");
    }
  };

  const handleRestart = () => {
    setCurrentSectionIndex(0);
    setAnswers(INITIAL_ANSWERS);
    setAllAdaptiveAnswers({});
    setDiagnosisResult(null);
    setError(null);
    setShowWelcome(true);
    setFollowUpResponse(null);
    setFollowUpAnswers({});
    setAskedQuestionIds([]);
    setAdaptiveQuestionCount(0);
  };

  if (showWelcome) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-700 flex flex-col items-center justify-center p-6 text-white">
        <div className="bg-slate-800 p-8 md:p-12 rounded-xl shadow-2xl max-w-2xl text-center">
          <h1 className="text-4xl font-bold mb-6 mt-4">
            Headache Diagnostic Assistant
            <span className="block text-3xl mt-2" dir="rtl">مساعد تشخيص الصداع</span>
          </h1>
          <p className="text-lg text-slate-300 mb-8">
            This tool will guide you through a series of questions to help understand your headache patterns. 
            The information you provide will be analyzed to offer insights, with a focus on identifying potential migraine characteristics based on ICHD-3 criteria.
            <span className="block mt-2 text-right" dir="rtl">
              ستقوم هذه الأداة بإرشادك عبر سلسلة من الأسئلة للمساعدة في فهم أنماط الصداع لديك. سيتم تحليل المعلومات التي تقدمها لتقديم رؤى، مع التركيز على تحديد خصائص الصداع النصفي المحتملة، بناءً على معايير ICHD-3.
            </span>
          </p>
          <p className="text-sm text-slate-400 mb-8">
            Disclaimer: This tool is for informational purposes only and does not constitute medical advice. 
            Always consult with a qualified healthcare professional for any health concerns or before making any decisions related to your health or treatment.
            <span className="block mt-2 text-right" dir="rtl">
              إخلاء مسؤولية: هذه الأداة مخصصة للأغراض المعلوماتية فقط ولا تشكل نصيحة طبية. استشر دائمًا أخصائي رعاية صحية مؤهلًا بشأن أي مخاوف صحية أو قبل اتخاذ أي قرارات تتعلق بصحتك أو علاجك.
            </span>
          </p>
          <button
            onClick={handleStartQuiz}
            className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-8 rounded-lg shadow-md transition duration-300 ease-in-out transform hover:scale-105"
          >
            Start Questionnaire / ابدأ الاستبيان
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    const message = followUpResponse
        ? "Analyzing your final responses, please wait..."
        : "Generating follow-up questions based on your responses...";
    const messageAr = followUpResponse
        ? "...جاري تحليل إجاباتك النهائية، يرجى الانتظار"
        : "...جاري إنشاء أسئلة متابعة بناءً على إجاباتك";

    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-900 p-4">
        <Spinner />
        <p className="text-white text-xl mt-4">{message}</p>
        <p className="text-white text-xl mt-2" dir="rtl">{messageAr}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-red-50 text-red-700 p-4">
        <h2 className="text-2xl font-bold mb-4">Analysis Error</h2>
        <p className="mb-4">{error}</p>
        <button
          onClick={handleRestart}
          className="bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-6 rounded-lg"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (diagnosisResult) {
    return (
      <ResultsDisplay 
        result={diagnosisResult} 
        onDownloadPDF={handleDownloadPDF}
        onRestart={handleRestart}
        answers={answers}
        sections={visibleSections}
        followUpResponse={followUpResponse}
        followUpAnswers={followUpAnswers}
      />
    );
  }

  if (followUpResponse && followUpResponse.questions.length > 0) {
    const allFollowUpQuestionsAnswered = followUpResponse.questions.every(q => {
      const val = followUpAnswers[q.id];
      return val !== undefined && val !== null && String(val).trim() !== '';
    });

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-700 flex flex-col items-center justify-center p-4 sm:p-6">
            <div className="bg-slate-800 p-6 sm:p-8 rounded-xl shadow-2xl w-full max-w-3xl">
                <h1 className="text-3xl font-bold text-center text-white mb-2">
                    Adaptive Clinical Follow-up Questions
                    <span className="block text-2xl mt-1" dir="rtl">أسئلة المتابعة السريرية التكيفية</span>
                </h1>
                {followUpResponse.context ? (
                   <p className="text-md text-center text-blue-300 bg-slate-700 p-3 rounded-md mb-6">
                      {followUpResponse.context.en}
                      <span className="block mt-1" dir="rtl">{followUpResponse.context.ar}</span>
                  </p>
                ) : (
                  <p className="text-sm text-center text-slate-400 mb-6">
                      To fulfill ICHD-3 diagnostic criteria deterministically, please answer the targeted clinical follow-up question below.
                      <span className="block mt-1" dir="rtl">لاستيفاء المعايير التشخيصية بصورة مباشرة، يرجى الإجابة على سؤال المتابعة السريري المحدد أدناه.</span>
                  </p>
                )}
                
                <div className="mt-8 space-y-6">
                    {followUpResponse.questions.map((q) => (
                        <div key={q.id} className="bg-slate-750 p-5 rounded-xl border border-slate-700">
                            <label htmlFor={q.id} className="block text-md font-semibold text-slate-100 mb-3">
                                {q.question.en}
                                <span dir="rtl" className="block text-right text-blue-200 mt-1">{q.question.ar}</span>
                            </label>

                            {q.options && q.options.length > 0 ? (
                              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {q.options.map(opt => {
                                  const optVal = String(opt.value);
                                  const isSelected = followUpAnswers[q.id] === optVal;
                                  return (
                                    <button
                                      key={optVal}
                                      type="button"
                                      onClick={() => handleFollowUpAnswerChange(q.id, optVal)}
                                      className={`p-3.5 rounded-lg text-left text-sm font-medium border transition duration-200 ${
                                        isSelected
                                          ? 'bg-blue-600 border-blue-400 text-white shadow-md ring-2 ring-blue-400'
                                          : 'bg-slate-700 border-slate-600 text-slate-200 hover:bg-slate-600 hover:border-slate-500'
                                      }`}
                                    >
                                      <div>{opt.label.en}</div>
                                      <div dir="rtl" className="text-right text-xs mt-1 text-slate-300">{opt.label.ar}</div>
                                    </button>
                                  );
                                })}
                              </div>
                            ) : (
                              <textarea
                                  id={q.id}
                                  value={followUpAnswers[q.id] || ''}
                                  onChange={(e) => handleFollowUpAnswerChange(q.id, e.target.value)}
                                  placeholder="Your response here..."
                                  rows={3}
                                  className="mt-1 block w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-white"
                              />
                            )}
                        </div>
                    ))}
                </div>
                <div className="mt-10 flex justify-end">
                    <button
                        onClick={handleFollowUpSubmit}
                        disabled={!allFollowUpQuestionsAnswered}
                        className="bg-green-500 hover:bg-green-600 text-white font-semibold py-2.5 px-6 rounded-lg shadow-md transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Submit Answers & Continue / إرسال الإجابات والمتابعة
                    </button>
                </div>
            </div>
        </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-700 flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="bg-slate-800 p-6 sm:p-8 rounded-xl shadow-2xl w-full max-w-3xl">
        <h1 className="text-3xl font-bold text-center text-white mb-2">
          {currentSection.title.en}
          <span className="block text-2xl mt-1" dir="rtl">{currentSection.title.ar}</span>
        </h1>
        <p className="text-sm text-center text-slate-400 mb-6">
          {currentSection.description.en}
           <span className="block mt-1" dir="rtl">{currentSection.description.ar}</span>
        </p>
        
        <ProgressBar 
          current={answeredQuestionsInSection[currentSection.id] || 0} 
          total={visibleSections.flatMap(s => s.questions).filter(q => q.sectionId === currentSection.id && q.type !== 'info' && checkDependency(q, answers)).length || 0}
          currentSection={currentSectionIndex + 1}
          totalSections={visibleSections.length}
        />

        <div className="mt-8 space-y-6">
          <QuestionnaireStep
            section={currentSection}
            answers={answers}
            onAnswerChange={handleAnswerChange}
          />
        </div>

        <div className="mt-10 flex justify-between items-center">
          <button
            onClick={handlePrevious}
            disabled={currentSectionIndex === 0}
            className="bg-slate-600 hover:bg-slate-500 text-white font-semibold py-2 px-6 rounded-lg shadow-md transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous / السابق
          </button>
          <button
            onClick={handleNext}
            disabled={!isCurrentSectionCompleted()}
            className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-6 rounded-lg shadow-md transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {currentSectionIndex === visibleSections.length - 1 ? 'Submit for Analysis / إرسال للتحليل' : 'Next / التالي'}
          </button>
        </div>
      </div>
      <footer className="text-center text-slate-400 text-xs mt-8">
          <p>&copy; {new Date().getFullYear()} Headache Diagnostic Assistant. For informational purposes only.</p>
          <p dir="rtl">&copy; {new Date().getFullYear()} مساعد تشخيص الصداع. لأغراض إعلامية فقط.</p>
      </footer>
    </div>
  );
};

export default App;
