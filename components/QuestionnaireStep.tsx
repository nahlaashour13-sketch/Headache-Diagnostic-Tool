
import React from 'react';
import { Question, Answer, Option, Section, MenstrualCycleTrackingAnswer, MenstrualCycleMonth, Localized } from '../types';

interface QuestionnaireStepProps {
  section: Section;
  answers: Answer;
  onAnswerChange: (questionId: string, value: any) => void;
}

const getPlaceholderText = (placeholder?: Localized<string>): string => {
  if (!placeholder) return '';
  return `${placeholder.en} / ${placeholder.ar}`;
}

const TextInput: React.FC<{ question: Question; value: string | undefined; onChange: (value: string) => void; }> = ({ question, value, onChange }) => (
  <input
    type="text"
    id={question.id}
    value={value || ''}
    onChange={(e) => onChange(e.target.value)}
    placeholder={getPlaceholderText(question.placeholder)}
    className="mt-1 block w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-white"
  />
);

const NumberInput: React.FC<{ question: Question; value: number | undefined; onChange: (value: number | undefined) => void; }> = ({ question, value, onChange }) => (
  <input
    type="number"
    id={question.id}
    value={value === undefined ? '' : value}
    min={question.min}
    max={question.max}
    step={question.step || 1}
    onChange={(e) => onChange(e.target.value === '' ? undefined : parseFloat(e.target.value))}
    placeholder={getPlaceholderText(question.placeholder)}
    className="mt-1 block w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-white"
  />
);

const TextareaInput: React.FC<{ question: Question; value: string | undefined; onChange: (value: string) => void; }> = ({ question, value, onChange }) => (
  <textarea
    id={question.id}
    value={value || ''}
    onChange={(e) => onChange(e.target.value)}
    placeholder={getPlaceholderText(question.placeholder)}
    rows={3}
    className="mt-1 block w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-white"
  />
);

const SingleChoiceInput: React.FC<{ question: Question; value: string | number | undefined; onChange: (value: string | number) => void; }> = ({ question, value, onChange }) => (
  <div className="mt-2 space-y-2">
    {question.options?.map((option: Option) => (
      <label key={option.value.toString()} className="flex items-start p-3 bg-slate-700 rounded-md hover:bg-slate-600 transition-colors cursor-pointer">
        <input
          type="radio"
          name={question.id}
          value={option.value}
          checked={value === option.value}
          onChange={() => onChange(option.value)}
          className="form-radio h-5 w-5 text-blue-500 bg-slate-800 border-slate-600 focus:ring-blue-500 mt-1 flex-shrink-0"
        />
        <span className="ml-3 text-slate-200">
          {option.label.en}
          <span dir="rtl" className="block text-right">{option.label.ar}</span>
        </span>
        {option.description && 
          <span className="ml-2 text-xs text-slate-400">
            {option.description.en}
            <span dir="rtl" className="block text-right">{option.description.ar}</span>
          </span>
        }
      </label>
    ))}
  </div>
);

const MultipleChoiceInput: React.FC<{ question: Question; value: string[] | undefined; onChange: (value: string[]) => void; }> = ({ question, value, onChange }) => {
  const handleChange = (optionValue: string) => {
    const currentValues = value || [];
    let newValues;

    if (optionValue === 'none' || optionValue === 'unknown') {
        // If 'none' or 'unknown' is selected, deselect all others and select only that option.
        newValues = currentValues.includes(optionValue) ? [] : [optionValue];
    } else {
        // If any other option is selected
        let updatedValues = [...currentValues];
        const index = updatedValues.indexOf(optionValue);
        
        if (index > -1) {
            // Deselect the option
            updatedValues.splice(index, 1);
        } else {
            // Select the option
            updatedValues.push(optionValue);
        }
        // Remove 'none' and 'unknown' if any specific option is active
        newValues = updatedValues.filter(v => v !== 'none' && v !== 'unknown');
    }
    
    onChange(newValues);
  };

  return (
    <div className="mt-2 space-y-2">
      {question.options?.map((option: Option) => (
        <label key={option.value.toString()} className="flex items-start p-3 bg-slate-700 rounded-md hover:bg-slate-600 transition-colors cursor-pointer">
          <input
            type="checkbox"
            value={option.value}
            checked={value?.includes(option.value as string)}
            onChange={() => handleChange(option.value as string)}
            className="form-checkbox h-5 w-5 text-blue-500 bg-slate-800 border-slate-600 rounded-md focus:ring-blue-500 mt-1 flex-shrink-0"
          />
          <span className="ml-3 text-slate-200">
            {option.label.en}
            <span dir="rtl" className="block text-right">{option.label.ar}</span>
          </span>
           {option.description && 
            <span className="ml-2 text-xs text-slate-400">
                {option.description.en}
                <span dir="rtl" className="block text-right">{option.description.ar}</span>
            </span>
           }
        </label>
      ))}
    </div>
  );
};

const YesNoInput: React.FC<{ question: Question; value: string | undefined; onChange: (value: 'yes' | 'no' | 'unknown') => void; }> = ({ question, value, onChange }) => (
  <div className="mt-2 flex flex-wrap gap-2">
    <button
      type="button"
      onClick={() => onChange('yes')}
      className={`px-5 py-2 rounded-md text-sm font-medium transition-colors ${value === 'yes' ? 'bg-blue-500 text-white ring-2 ring-blue-300' : 'bg-slate-700 hover:bg-slate-600 text-slate-200'}`}
    >
      Yes / نعم
    </button>
    <button
      type="button"
      onClick={() => onChange('no')}
      className={`px-5 py-2 rounded-md text-sm font-medium transition-colors ${value === 'no' ? 'bg-blue-500 text-white ring-2 ring-blue-300' : 'bg-slate-700 hover:bg-slate-600 text-slate-200'}`}
    >
      No / لا
    </button>
    <button
      type="button"
      onClick={() => onChange('unknown')}
      className={`px-5 py-2 rounded-md text-sm font-medium transition-colors ${value === 'unknown' ? 'bg-blue-500 text-white ring-2 ring-blue-300' : 'bg-slate-700 hover:bg-slate-600 text-slate-200'}`}
    >
      I don't know / Not sure / لا أعلم / غير متأكد
    </button>
  </div>
);

const VASInput: React.FC<{ question: Question; value: number | undefined; onChange: (value: number) => void; }> = ({ question, value, onChange }) => (
  <div className="mt-2">
    <input
      type="range"
      id={question.id}
      min={question.min || 0}
      max={question.max || 10}
      step={question.step || 1}
      value={value === undefined ? (question.min || 0) : value}
      onChange={(e) => onChange(parseInt(e.target.value, 10))}
      className="w-full h-3 bg-slate-600 rounded-lg appearance-none cursor-pointer accent-blue-500"
    />
    <div className="flex justify-between text-xs text-slate-400 mt-1">
      <span>{question.min || 0} (No Pain)</span>
      <span>{value === undefined ? '-' : value}</span>
      <span>{question.max || 10} (Worst Pain)</span>
    </div>
    <div className="flex justify-between text-xs text-slate-400 mt-1 text-right" dir="rtl">
        <span>{question.min || 0} (لا يوجد ألم)</span>
        <span>{question.max || 10} (أسوأ ألم)</span>
    </div>
  </div>
);

const ScaleInput: React.FC<{ question: Question; value: string | undefined; onChange: (value: string) => void; }> = ({ question, value, onChange }) => (
    <div className="mt-2 space-y-2">
      {question.options?.map((option) => (
        <label key={option.value.toString()} className="flex items-start p-3 bg-slate-700 rounded-md hover:bg-slate-600 transition-colors cursor-pointer">
          <input
            type="radio"
            name={question.id}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value as string)}
            className="form-radio h-5 w-5 text-blue-500 bg-slate-800 border-slate-600 focus:ring-blue-500 mt-1 flex-shrink-0"
          />
          <span className="ml-3 text-slate-200">
            {option.label.en}
            <span dir="rtl" className="block text-right">{option.label.ar}</span>
          </span>
        </label>
      ))}
    </div>
);

const MenstrualTrackingInput: React.FC<{ question: Question; value: MenstrualCycleTrackingAnswer | undefined; onChange: (value: MenstrualCycleTrackingAnswer) => void; }> = ({ question, value, onChange }) => {
  const months = {
      en: ['Last Menstrual Cycle', 'Second to Last Cycle', 'Third to Last Cycle'],
      ar: ['آخر دورة شهرية', 'الدورة قبل الأخيرة', 'الدورة الثالثة السابقة']
  };
  const monthKeys = ['month1', 'month2', 'month3'];

  const handleMonthChange = (monthKey: string, field: keyof MenstrualCycleMonth, fieldValue: any) => {
    // Fix: Ensure currentMonthData always has the full MenstrualCycleMonth structure
    const currentMonthData: MenstrualCycleMonth = 
      (value && value[monthKey])
      ? value[monthKey]
      : { // Default full structure
          month: parseInt(monthKey.slice(-1)),
          hadPeriod: '',
          headacheDaysBefore: undefined,
          headacheDaysDuring: undefined,
          headacheDaysAfter: undefined,
        };
    
    const newMonthData: MenstrualCycleMonth = {
      ...currentMonthData,
      [field]: fieldValue,
    };
    
    if (field === 'hadPeriod' && fieldValue === 'no') {
        newMonthData.headacheDaysBefore = undefined;
        newMonthData.headacheDaysDuring = undefined;
        newMonthData.headacheDaysAfter = undefined; 
    }

    onChange({
      ...(value || {}),
      [monthKey]: newMonthData,
    } as MenstrualCycleTrackingAnswer);
  };

  return (
    <div className="space-y-6">
      {monthKeys.map((monthKey, index) => {
        const monthData = (value && value[monthKey]) ? value[monthKey] : { month: index + 1, hadPeriod: '', headacheDaysBefore: undefined, headacheDaysDuring: undefined, headacheDaysAfter: undefined } as MenstrualCycleMonth;
        const hadPeriod = monthData.hadPeriod;

        return (
          <div key={monthKey} className="p-4 bg-slate-700 rounded-lg shadow">
            <h4 className="text-md font-semibold text-blue-300 mb-3">
                {months.en[index]}
                <span dir="rtl" className="block text-right">{months.ar[index]}</span>
            </h4>
            <div className="mb-3">
              <label className="block text-sm font-medium text-slate-300 mb-1">
                Did you have a menstrual period this cycle?
                <span dir="rtl" className="block text-right">هل كانت لديك دورة شهرية في هذه الدورة؟</span>
              </label>
              <YesNoInput
                question={{ id: `${question.id}_${monthKey}_hadPeriod` } as Question}
                value={hadPeriod as 'yes' | 'no' | ''} // Ensure value type matches YesNoInput expected type
                onChange={(val) => handleMonthChange(monthKey, 'hadPeriod', val)}
              />
            </div>

            {hadPeriod === 'yes' && (
              <div className="space-y-3">
                <div>
                  <label htmlFor={`${question.id}_${monthKey}_headacheDaysBefore`} className="block text-sm font-medium text-slate-300">
                    Number of headache days in the 2 days BEFORE this period started (Day -2, Day -1)?
                    <span dir="rtl" className="block text-right">عدد أيام الصداع في اليومين قبل بدء هذه الدورة (اليوم -2، اليوم -1)؟</span>
                  </label>
                  <NumberInput
                    question={{ id: `${question.id}_${monthKey}_headacheDaysBefore`, min:0, max:2, placeholder:{en:"0-2", ar:"٠-٢"} } as Question}
                    value={monthData.headacheDaysBefore}
                    onChange={(val) => handleMonthChange(monthKey, 'headacheDaysBefore', val)}
                  />
                </div>
                <div>
                  <label htmlFor={`${question.id}_${monthKey}_headacheDaysDuring`} className="block text-sm font-medium text-slate-300">
                    Number of headache days during the first 3 days of this period (Day 1, Day 2, Day 3)?
                    <span dir="rtl" className="block text-right">عدد أيام الصداع خلال الأيام الثلاثة الأولى من هذه الدورة (اليوم 1، اليوم 2، اليوم 3)؟</span>
                  </label>
                  <NumberInput
                    question={{ id: `${question.id}_${monthKey}_headacheDaysDuring`, min:0, max:3, placeholder:{en:"0-3", ar:"٠-٣"} } as Question}
                    value={monthData.headacheDaysDuring}
                    onChange={(val) => handleMonthChange(monthKey, 'headacheDaysDuring', val)}
                  />
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};


export const QuestionnaireStep: React.FC<QuestionnaireStepProps> = ({ section, answers, onAnswerChange }) => {
  return (
    <>
      {section.questions.map((question) => {
        if (question.dependsOn) {
          const dependentAnswer = answers[question.dependsOn.questionId];
          let dependencyMet = false;

          if (Array.isArray(dependentAnswer)) { // Check if dependent question is multi-choice
            if (dependentAnswer.includes(question.dependsOn.expectedValue as string)) {
              dependencyMet = true;
            }
          } else if (Array.isArray(question.dependsOn.expectedValue)) { // Check if expected value is an array
             if (question.dependsOn.expectedValue.includes(dependentAnswer as string)) {
                 dependencyMet = true;
             }
          } else if (question.dependsOn.questionId === 'age' && typeof question.dependsOn.expectedValue === 'string' && question.dependsOn.expectedValue.startsWith('>')) {
            const ageLimit = parseInt(question.dependsOn.expectedValue.substring(1), 10);
            if (dependentAnswer && Number(dependentAnswer) > ageLimit) {
              dependencyMet = true;
            }
          }
          else if (dependentAnswer === question.dependsOn.expectedValue) {
            dependencyMet = true;
          }
          
          if (!dependencyMet) {
            return null;
          }
        }

        let inputComponent;
        switch (question.type) {
          case 'text':
            inputComponent = <TextInput question={question} value={answers[question.id] as string | undefined} onChange={(val) => onAnswerChange(question.id, val)} />;
            break;
          case 'number':
            inputComponent = <NumberInput question={question} value={answers[question.id] as number | undefined} onChange={(val) => onAnswerChange(question.id, val)} />;
            break;
          case 'textarea':
            inputComponent = <TextareaInput question={question} value={answers[question.id] as string | undefined} onChange={(val) => onAnswerChange(question.id, val)} />;
            break;
          case 'single-choice':
            inputComponent = <SingleChoiceInput question={question} value={answers[question.id] as string | number | undefined} onChange={(val) => onAnswerChange(question.id, val)} />;
            break;
          case 'multiple-choice':
            inputComponent = <MultipleChoiceInput question={question} value={answers[question.id] as string[] | undefined} onChange={(val) => onAnswerChange(question.id, val)} />;
            break;
          case 'yes-no':
            inputComponent = <YesNoInput question={question} value={answers[question.id] as string | undefined} onChange={(val) => onAnswerChange(question.id, val)} />;
            break;
          case 'vas':
            inputComponent = <VASInput question={question} value={answers[question.id] as number | undefined} onChange={(val) => onAnswerChange(question.id, val)} />;
            break;
          case 'scale':
            inputComponent = <ScaleInput question={question} value={answers[question.id] as string | undefined} onChange={(val) => onAnswerChange(question.id, val)} />;
            break;
          case 'menstrual-tracking':
            inputComponent = <MenstrualTrackingInput question={question} value={answers[question.id] as MenstrualCycleTrackingAnswer | undefined} onChange={(val) => onAnswerChange(question.id, val)} />;
            break;
          case 'info':
            return (
              <div key={question.id} className="p-4 bg-slate-750 rounded-md text-slate-300 my-2">
                 {question.question_text.en}
                 <div dir="rtl" className="text-right">
                    {question.question_text.ar}
                 </div>
                {question.info_text && 
                  <p className="mt-2 text-sm">
                    {question.info_text.en}
                    <span dir="rtl" className="block text-right">{question.info_text.ar}</span>
                  </p>
                }
              </div>
            );
          default:
            inputComponent = <p className="text-red-400">Unsupported question type: {question.type}</p>;
        }

        return (
          <div key={question.id} className="py-4 border-b border-slate-700 last:border-b-0">
            <label htmlFor={question.id} className="block text-md font-medium text-slate-200 mb-2">
              {question.question_text.en}
              <span dir="rtl" className="block text-right">{question.question_text.ar}</span>
            </label>
            {question.possible_answers_description && 
                <p className="text-xs text-slate-400 mb-2">
                    {question.possible_answers_description.en}
                    <span dir="rtl" className="block text-right">{question.possible_answers_description.ar}</span>
                </p>
            }
            {inputComponent}
            {answers[question.id] !== undefined && question.validation && question.validation(answers[question.id]) && (
              <p className="mt-1 text-xs text-red-400">{question.validation(answers[question.id])}</p>
            )}
          </div>
        );
      })}
    </>
  );
};
