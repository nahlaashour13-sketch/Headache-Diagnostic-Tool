
import React from 'react';

interface ProgressBarProps {
  current: number;
  total: number;
  currentSection: number;
  totalSections: number;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ current, total, currentSection, totalSections }) => {
  const sectionProgress = total > 0 ? (current / total) * 100 : 0;
  const overallProgress = totalSections > 0 ? ((currentSection -1 + (sectionProgress / 100)) / totalSections) * 100 : 0;


  return (
    <div className="my-4">
      <div className="mb-2 flex justify-between text-sm text-slate-300">
        <span>Section Progress: {current} / {total} Questions</span>
        <span>Section {currentSection} of {totalSections}</span>
      </div>
      <div className="w-full bg-slate-600 rounded-full h-2.5 mb-4">
        <div
          className="bg-blue-500 h-2.5 rounded-full transition-all duration-300 ease-out"
          style={{ width: `${sectionProgress}%` }}
        ></div>
      </div>
       <div className="mb-1 text-sm text-slate-300 text-center">Overall Progress</div>
      <div className="w-full bg-slate-600 rounded-full h-4">
        <div
          className="bg-green-500 h-4 rounded-full transition-all duration-300 ease-out flex items-center justify-center text-xs font-medium text-white"
          style={{ width: `${overallProgress}%` }}
        >
         {overallProgress > 10 && `${Math.round(overallProgress)}%`}
        </div>
      </div>
    </div>
  );
};
    