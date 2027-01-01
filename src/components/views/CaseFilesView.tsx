import React, { useState } from 'react';
import { CASE_FILES } from '../../data/caseFiles';
import { CaseFile } from '../../types';
import { ArrowLeft, CheckCircle2, ShieldAlert, ShieldCheck, AlertTriangle } from 'lucide-react';

interface CaseFilesViewProps {
  solvedCases: string[];
  onSolveCase: (caseId: string) => void;
}

const CaseImage: React.FC<{ src: string; alt: string; title: string }> = ({ src, alt, title }) => {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-slate-800 to-slate-950 flex flex-col items-center justify-center p-4 text-center">
        <ShieldAlert className="w-8 h-8 text-accent mb-2" />
        <span className="text-xs text-ink-secondary">{title}</span>
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
    />
  );
};

export const CaseFilesView: React.FC<CaseFilesViewProps> = ({ solvedCases, onSolveCase }) => {
  const [activeCase, setActiveCase] = useState<CaseFile | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  if (activeCase) {
    const allSolved = activeCase.chapters.every(
      (ch) => answers[ch.id] === ch.question.correctIndex
    );

    const handleSelect = (chapterId: string, optionIdx: number) => {
      const next = { ...answers, [chapterId]: optionIdx };
      setAnswers(next);
      const nowAllRight = activeCase.chapters.every(
        (ch) => next[ch.id] === ch.question.correctIndex
      );
      if (nowAllRight) {
        onSolveCase(activeCase.id);
      }
    };

    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <button
          type="button"
          onClick={() => setActiveCase(null)}
          className="inline-flex items-center gap-2 text-sm text-ink-secondary hover:text-ink-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> All Case Files
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-stretch">
          <div className="md:col-span-7 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="text-xs text-ink-muted">
                {activeCase.year} · {activeCase.category}
              </div>
              <h1 className="text-3xl font-bold text-ink-primary">{activeCase.title}</h1>
              <p className="text-sm text-ink-secondary leading-relaxed">{activeCase.brief}</p>
            </div>
            <div className="text-xs font-mono font-medium text-warn">{activeCase.impact}</div>
          </div>
          <div className="md:col-span-5 aspect-[4/3] md:aspect-auto rounded-lg overflow-hidden border border-border-subtle bg-surface">
            <CaseImage src={activeCase.image} alt={activeCase.title} title={activeCase.title} />
          </div>
        </div>

        {/* Timeline */}
        <div className="p-5 bg-surface border border-border-subtle rounded-lg space-y-4">
          <h2 className="text-sm font-semibold text-ink-primary">Attack Timeline</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {activeCase.timeline.map((step) => (
              <div key={step.date} className="space-y-1">
                <div className="text-xs font-mono text-accent">{step.date}</div>
                <p className="text-xs text-ink-secondary leading-relaxed">{step.event}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive Forensic Chapters */}
        <div className="space-y-6">
          {activeCase.chapters.map((ch) => {
            const picked = answers[ch.id];
            const isCorrect = picked === ch.question.correctIndex;
            return (
              <div key={ch.id} className="p-6 bg-surface border border-border-subtle rounded-lg space-y-4">
                <div>
                  <div className="text-xs font-mono text-accent">{ch.stageLabel}</div>
                  <h3 className="text-xl font-semibold text-ink-primary mt-0.5">{ch.title}</h3>
                  <p className="text-sm text-ink-secondary leading-relaxed mt-2">{ch.narrative}</p>
                </div>

                <div>
                  <div className="text-xs text-ink-muted mb-1.5">{ch.evidenceTitle}</div>
                  <pre className="p-4 bg-[#070A10] border border-border-subtle rounded-lg font-mono text-xs text-amber-200 overflow-x-auto leading-relaxed">
                    {ch.evidenceLog}
                  </pre>
                </div>

                <div className="space-y-2.5 pt-2">
                  <div className="text-sm font-medium text-ink-primary">{ch.question.prompt}</div>
                  <div className="space-y-2">
                    {ch.question.options.map((opt, idx) => {
                      const active = picked === idx;
                      const style = active
                        ? idx === ch.question.correctIndex
                          ? 'bg-[#E6F4F1] border-[#0F766E] text-[#0B534D] font-medium'
                          : 'bg-[#FDECEC] border-[#B91C1C] text-[#991B1B]'
                        : 'bg-canvas border-border-subtle text-ink-secondary hover:border-border-strong hover:text-ink-primary';
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => handleSelect(ch.id, idx)}
                          className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors ${style}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {picked !== undefined && (
                    <div className={`text-xs pt-1 flex items-start gap-2 ${isCorrect ? 'text-safe' : 'text-warn'}`}>
                      {isCorrect ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />}
                      <span>{isCorrect ? ch.question.feedbackCorrect : ch.question.feedbackWrong}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Blue Team Takeaways */}
        <div className="p-6 bg-surface border border-border-subtle rounded-lg space-y-3">
          <div className="flex items-center gap-2 text-base font-semibold text-ink-primary">
            <ShieldCheck className="w-5 h-5 text-safe" /> Blue Team Defense Lessons
          </div>
          <ul className="space-y-2 text-sm text-ink-secondary list-disc pl-5">
            {activeCase.blueTeamTakeaways.map((item) => (
              <li key={item} className="leading-relaxed">{item}</li>
            ))}
          </ul>
          {(allSolved || solvedCases.includes(activeCase.id)) && (
            <div className="pt-3 text-xs font-medium text-safe flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Case File Marked Solved in Your Progress
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="max-w-3xl space-y-2">
        <h1 className="text-3xl font-bold text-ink-primary">Real-World Case Files</h1>
        <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
          History ke 4 sabse famous cyber attacks ko ek forensic detective ki tarah investigate karo — Hinglish storytelling, authentic log excerpts, aur Blue Team defense takeaways ke saath.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {CASE_FILES.map((cf) => {
          const solved = solvedCases.includes(cf.id);
          return (
            <button
              key={cf.id}
              type="button"
              onClick={() => setActiveCase(cf)}
              className="group text-left bg-surface border border-border-subtle hover:border-border-strong rounded-lg overflow-hidden transition-colors flex flex-col"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-canvas border-b border-border-subtle">
                <CaseImage src={cf.image} alt={cf.title} title={cf.title} />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
                    <span>{cf.year} · {cf.category}</span>
                    {solved && (
                      <span className="inline-flex items-center gap-1 text-safe font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Solved
                      </span>
                    )}
                  </div>
                  <h2 className="text-xl font-semibold text-ink-primary group-hover:text-accent transition-colors">
                    {cf.title}
                  </h2>
                  <p className="text-sm text-ink-secondary leading-relaxed">{cf.brief}</p>
                </div>
                <div className="text-xs font-mono text-ink-muted pt-3 border-t border-border-subtle">
                  {cf.impact}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
