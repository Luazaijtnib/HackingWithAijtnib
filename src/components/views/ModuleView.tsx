import React, { useEffect, useMemo, useState } from 'react';
import { COURSE_MODULES } from '../../data/modules';
import { CourseModule, ModuleTab, ProgressState } from '../../types';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Copy,
  Check,
  AlertTriangle,
  FlaskConical,
  HelpCircle,
  BookOpen,
} from 'lucide-react';
import { CiaEthicsLab, HttpJwtLab, NmapReconLab, PermissionsPortsLab, SqliXssLab } from '../labs/LabsPart1';
import { WiresharkLab } from '../labs/WiresharkLab';
import { FinalCtfLab } from '../labs/FinalCtfLab';
import { PaperScorecard, getScorecardForModule } from '../PaperScorecard';

interface ModuleViewProps {
  moduleData: CourseModule;
  initialTab: ModuleTab;
  progress: ProgressState;
  onBack: () => void;
  onSelectModule: (moduleId: number, tab?: ModuleTab) => void;
  onToggleLesson: (lessonId: string) => void;
  onCompleteLab: (labId: CourseModule['lab']['id'], flag?: string) => void;
  onSubmitQuiz: (moduleId: number, score: number, total: number, passed: boolean) => void;
}

type StepItem =
  | {
      kind: 'lesson';
      id: string;
      lessonId: string;
      kicker: string;
      title: string;
      summary: string;
      sectionHeading: string;
      body: string;
      bullets?: string[];
      codeBlock?: { label: string; code: string; note?: string };
      callout?: { type: 'tip' | 'warning' | 'defense'; title: string; text: string };
      durationMin: number;
    }
  | {
      kind: 'lab';
      id: string;
      kicker: string;
      title: string;
      summary: string;
    }
  | {
      kind: 'quiz';
      id: string;
      kicker: string;
      title: string;
      summary: string;
    };

export const ModuleView: React.FC<ModuleViewProps> = ({
  moduleData,
  initialTab,
  progress,
  onBack,
  onSelectModule,
  onToggleLesson,
  onCompleteLab,
  onSubmitQuiz,
}) => {
  // Flatten all lesson sections + lab + quiz into a clean numbered Step Timeline
  const steps = useMemo<StepItem[]>(() => {
    const list: StepItem[] = [];
    moduleData.lessons.forEach((lesson, lIdx) => {
      lesson.sections.forEach((sec, sIdx) => {
        list.push({
          kind: 'lesson',
          id: `${lesson.id}-s${sIdx}`,
          lessonId: lesson.id,
          kicker: `Lesson ${lIdx + 1}`,
          title: lesson.title,
          summary: lesson.summary,
          sectionHeading: sec.heading,
          body: sec.body,
          bullets: sec.bullets,
          codeBlock: sec.codeBlock,
          callout: sec.callout,
          durationMin: lesson.durationMin,
        });
      });
    });

    list.push({
      kind: 'lab',
      id: `${moduleData.lab.id}-step`,
      kicker: `Hands-On Lab · ${moduleData.lab.difficulty}`,
      title: moduleData.lab.title,
      summary: moduleData.lab.objective,
    });

    list.push({
      kind: 'quiz',
      id: `mod-${moduleData.id}-quiz`,
      kicker: 'Knowledge Check',
      title: `Module 0${moduleData.id} Quiz`,
      summary: 'Pass mark: 75% ya zyada. Har sawal ka detailed Hinglish explanation submit karne ke baad dikhega.',
    });

    return list;
  }, [moduleData]);

  const initialStepIndex = useMemo(() => {
    if (initialTab === 'lab') {
      const idx = steps.findIndex((s) => s.kind === 'lab');
      return idx >= 0 ? idx : 0;
    }
    if (initialTab === 'quiz') {
      const idx = steps.findIndex((s) => s.kind === 'quiz');
      return idx >= 0 ? idx : 0;
    }
    return 0;
  }, [initialTab, steps]);

  const [stepIdx, setStepIdx] = useState(initialStepIndex);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const currentStep = steps[stepIdx] || steps[0];
  const scorecardConfig = useMemo(() => getScorecardForModule(moduleData.id), [moduleData.id]);
  const labCompleted = progress.completedLabs.includes(moduleData.lab.id);
  const savedQuiz = progress.quizScores[moduleData.id];

  // Keyboard ← / → step navigation when user is not typing in an input
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight' && stepIdx < steps.length - 1) {
        setStepIdx((i) => i + 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (e.key === 'ArrowLeft' && stepIdx > 0) {
        setStepIdx((i) => i - 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stepIdx, steps.length]);

  const goToStep = (index: number) => {
    const bounded = Math.max(0, Math.min(steps.length - 1, index));
    setStepIdx(bounded);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      // Clipboard fallback
    }
  };

  const handleGradeQuiz = () => {
    let score = 0;
    moduleData.quiz.forEach((q) => {
      if (quizAnswers[q.id] === q.correctIndex) score += 1;
    });
    const passed = score >= Math.ceil(moduleData.quiz.length * 0.75);
    setQuizSubmitted(true);
    onSubmitQuiz(moduleData.id, score, moduleData.quiz.length, passed);
  };

  const isStepDone = (step: StepItem) => {
    if (step.kind === 'lesson') return progress.completedLessons.includes(step.lessonId);
    if (step.kind === 'lab') return labCompleted;
    return Boolean(savedQuiz?.passed);
  };

  const nextModule = COURSE_MODULES.find((m) => m.id === moduleData.id + 1);

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col justify-between">
      {/* Main Paper Split-Screen Reading Stage */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-7 pb-28 space-y-6">
        {/* Quiet Editorial Breadcrumb Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle">
          <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-ink-secondary hover:text-ink-primary font-medium transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Roadmap
            </button>
            <span aria-hidden="true">/</span>
            <span>Module 0{moduleData.id}: {moduleData.title}</span>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-ink-secondary tabular-nums">
            <span>Step {stepIdx + 1} of {steps.length}</span>
            <span aria-hidden="true" className="text-border-strong">·</span>
            <span className="text-ink-muted">{moduleData.level}</span>
          </div>
        </div>

        {/* Split-Screen Content for Lesson Steps */}
        {currentStep.kind === 'lesson' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Reading Column (Editorial Paper Prose) */}
            <article className="lg:col-span-7 space-y-6">
              <div className="space-y-2.5">
                <div className="text-xs font-mono font-semibold text-accent uppercase tracking-wider inline-flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" />
                  {currentStep.kicker} · {currentStep.durationMin} min
                </div>
                <h1 className="text-3xl sm:text-4xl font-semibold text-ink-primary leading-[1.16]">
                  {currentStep.sectionHeading}
                </h1>
                <p className="text-sm text-ink-muted leading-relaxed">
                  {currentStep.title} — {currentStep.summary}
                </p>
              </div>

              <div className="border-t border-border-subtle pt-5 space-y-5">
                <p className="text-[15.5px] sm:text-base text-ink-secondary leading-[1.75] max-w-[66ch]">
                  {currentStep.body}
                </p>

                {currentStep.bullets && (
                  <ul className="space-y-3 pl-5 list-disc text-[15px] text-ink-primary leading-relaxed max-w-[65ch]">
                    {currentStep.bullets.map((b) => (
                      <li key={b} className="marker:text-accent">
                        {b}
                      </li>
                    ))}
                  </ul>
                )}

                {currentStep.codeBlock && (
                  <div className="rounded-lg overflow-hidden border border-[#232A36] bg-[#12161E]">
                    <div className="px-4 py-2 bg-[#1A202B] border-b border-[#283141] flex items-center justify-between text-xs">
                      <span className="text-slate-300 font-medium">{currentStep.codeBlock.label}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(currentStep.codeBlock!.label, currentStep.codeBlock!.code)}
                        className="text-sky-300 hover:text-sky-200 inline-flex items-center gap-1"
                      >
                        {copiedKey === currentStep.codeBlock.label ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        {copiedKey === currentStep.codeBlock.label ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <pre className="p-4 font-mono text-xs text-slate-100 overflow-x-auto leading-relaxed">
                      {currentStep.codeBlock.code}
                    </pre>
                    {currentStep.codeBlock.note && (
                      <div className="px-4 py-2 text-xs text-slate-400 border-t border-[#232A36] bg-[#0E1218]">
                        {currentStep.codeBlock.note}
                      </div>
                    )}
                  </div>
                )}

                {currentStep.callout && (
                  <div
                    className={`p-4 rounded-lg border text-sm space-y-1 ${
                      currentStep.callout.type === 'warning'
                        ? 'bg-[#FEF6E7] border-[#F3D19E] text-[#7A3B06]'
                        : currentStep.callout.type === 'defense'
                          ? 'bg-[#E6F4F1] border-[#99D5C9] text-[#0B534D]'
                          : 'bg-[#EEF5FC] border-[#BBD4EC] text-[#0D3C66]'
                    }`}
                  >
                    <div className="font-semibold text-xs uppercase tracking-wider font-mono">
                      {currentStep.callout.title}
                    </div>
                    <p className="text-[13.5px] leading-relaxed">{currentStep.callout.text}</p>
                  </div>
                )}
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onToggleLesson(currentStep.lessonId)}
                  className={`px-4 py-2 text-xs font-semibold rounded-md border inline-flex items-center gap-2 transition-colors ${
                    progress.completedLessons.includes(currentStep.lessonId)
                      ? 'bg-[#E6F4F1] border-[#99D5C9] text-[#0F766E]'
                      : 'bg-surface border-border-strong text-ink-primary hover:border-accent hover:text-accent'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {progress.completedLessons.includes(currentStep.lessonId)
                    ? 'Marked Complete'
                    : 'Mark Lesson Complete'}
                </button>
              </div>
            </article>

            {/* Right Interactive Scorecard & Diagram Column */}
            <aside className="lg:col-span-5 lg:sticky lg:top-20">
              <PaperScorecard config={scorecardConfig} />
            </aside>
          </div>
        )}

        {/* Full Interactive Lab Step */}
        {currentStep.kind === 'lab' && (
          <div className="space-y-6">
            <div className="max-w-3xl space-y-2">
              <div className="text-xs font-mono font-semibold text-accent uppercase tracking-wider inline-flex items-center gap-1.5">
                <FlaskConical className="w-3.5 h-3.5" /> {currentStep.kicker}
              </div>
              <h1 className="text-3xl font-semibold text-ink-primary">{currentStep.title}</h1>
              <p className="text-sm text-ink-secondary leading-relaxed">{currentStep.summary}</p>
            </div>

            <div className="bg-surface border border-border-subtle rounded-lg p-5 sm:p-8 paper-card">
              {moduleData.lab.id === 'cia-ethics' && (
                <CiaEthicsLab completed={labCompleted} onComplete={() => onCompleteLab('cia-ethics')} />
              )}
              {moduleData.lab.id === 'permissions-ports' && (
                <PermissionsPortsLab
                  completed={labCompleted}
                  onComplete={() => onCompleteLab('permissions-ports')}
                />
              )}
              {moduleData.lab.id === 'nmap-recon' && (
                <NmapReconLab completed={labCompleted} onComplete={() => onCompleteLab('nmap-recon')} />
              )}
              {moduleData.lab.id === 'http-jwt' && (
                <HttpJwtLab completed={labCompleted} onComplete={() => onCompleteLab('http-jwt')} />
              )}
              {moduleData.lab.id === 'sqli-xss' && (
                <SqliXssLab completed={labCompleted} onComplete={() => onCompleteLab('sqli-xss')} />
              )}
              {moduleData.lab.id === 'wireshark-sniffer' && (
                <WiresharkLab completed={labCompleted} onComplete={() => onCompleteLab('wireshark-sniffer')} />
              )}
              {moduleData.lab.id === 'final-ctf' && (
                <FinalCtfLab completed={labCompleted} onComplete={(flag) => onCompleteLab('final-ctf', flag)} />
              )}
            </div>
          </div>
        )}

        {/* Quiz Step (Split-Screen: Questions Left, Live Score Summary Right) */}
        {currentStep.kind === 'quiz' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 bg-surface border border-border-subtle rounded-lg p-6 sm:p-8 space-y-6 paper-card">
              <div className="border-b border-border-subtle pb-4 space-y-1.5">
                <div className="text-xs font-mono font-semibold text-accent uppercase tracking-wider inline-flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5" /> {currentStep.kicker}
                </div>
                <h1 className="text-2xl sm:text-3xl font-semibold text-ink-primary">{currentStep.title}</h1>
                <p className="text-xs text-ink-secondary">{currentStep.summary}</p>
              </div>

              <div className="space-y-6">
                {moduleData.quiz.map((q, qIdx) => {
                  const picked = quizAnswers[q.id];
                  const isRight = picked === q.correctIndex;
                  return (
                    <div key={q.id} className="space-y-3">
                      <p className="text-sm font-semibold text-ink-primary leading-relaxed">
                        <span className="font-mono text-accent mr-2">0{qIdx + 1}.</span>
                        {q.question}
                      </p>
                      <div className="space-y-2">
                        {q.options.map((opt, oIdx) => {
                          const active = picked === oIdx;
                          let style =
                            'bg-canvas border-border-subtle text-ink-secondary hover:border-border-strong hover:text-ink-primary';
                          if (quizSubmitted) {
                            if (oIdx === q.correctIndex) {
                              style = 'bg-[#E6F4F1] border-[#0F766E] text-[#0B534D] font-medium';
                            } else if (active) {
                              style = 'bg-[#FDECEC] border-[#B91C1C] text-[#991B1B]';
                            }
                          } else if (active) {
                            style = 'bg-[#EEF5FC] border-accent text-ink-primary font-medium';
                          }
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => {
                                if (quizSubmitted) setQuizSubmitted(false);
                                setQuizAnswers((prev) => ({ ...prev, [q.id]: oIdx }));
                              }}
                              className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors ${style}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {quizSubmitted && (
                        <div
                          className={`text-xs flex items-start gap-2 pt-1 ${
                            isRight ? 'text-safe' : 'text-warn'
                          }`}
                        >
                          {isRight ? (
                            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                          ) : (
                            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                          )}
                          <span>{q.explanation}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleGradeQuiz}
                className="px-6 py-2.5 bg-accent hover:bg-accent-hover text-white font-semibold text-sm rounded-lg transition-colors"
              >
                Submit Quiz
              </button>
            </div>

            <aside className="lg:col-span-4 bg-surface border border-border-subtle rounded-lg p-6 space-y-4 paper-card lg:sticky lg:top-20">
              <div className="text-xs font-mono font-semibold text-ink-muted uppercase tracking-wider">
                Module 0{moduleData.id} Quiz Status
              </div>
              <div className="text-3xl font-bold font-mono text-ink-primary tabular-nums">
                {savedQuiz ? `${savedQuiz.score} / ${savedQuiz.total}` : `0 / ${moduleData.quiz.length}`}
              </div>
              <div className="text-xs text-ink-secondary leading-relaxed">
                {savedQuiz?.passed
                  ? 'Quiz pass ho gaya! Ab next module par jump kar sakte ho.'
                  : '75% score laane par module quiz passed mark ho jaayega.'}
              </div>
              <div className="pt-3 border-t border-border-subtle flex items-center justify-between text-xs">
                <span className="text-ink-muted">Status</span>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-mono font-semibold border ${
                    savedQuiz?.passed
                      ? 'bg-[#E6F4F1] border-[#99D5C9] text-[#0F766E]'
                      : 'bg-canvas border-border-strong text-ink-secondary'
                  }`}
                >
                  {savedQuiz?.passed ? 'PASSED' : 'PENDING'}
                </span>
              </div>
              {nextModule && (
                <button
                  type="button"
                  onClick={() => onSelectModule(nextModule.id, 'lessons')}
                  className="w-full mt-2 px-4 py-2.5 bg-ink-primary hover:bg-slate-800 text-white text-xs font-semibold rounded-lg inline-flex items-center justify-center gap-2 transition-colors"
                >
                  Next: Module 0{nextModule.id} <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </aside>
          </div>
        )}
      </div>

      {/* Fixed Bottom Paper Stepper Timeline Bar (1 — 2 — 3 — ... N) */}
      <div className="sticky bottom-0 z-30 bg-[#FFFFFF]/95 backdrop-blur-sm border-t border-border-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => goToStep(stepIdx - 1)}
            className="px-3.5 py-2 text-xs font-semibold rounded-md border border-border-strong bg-canvas text-ink-primary hover:bg-surface-elevated disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Previous
          </button>

          {/* Horizontal Numbered Circle Timeline */}
          <div className="flex items-center overflow-x-auto py-2 px-1 gap-0 max-w-full">
            {steps.map((s, idx) => {
              const active = idx === stepIdx;
              const done = isStepDone(s);
              return (
                <React.Fragment key={s.id}>
                  <button
                    type="button"
                    title={`${idx + 1}. ${s.kind === 'lesson' ? s.sectionHeading : s.title}`}
                    onClick={() => goToStep(idx)}
                    className={`w-8 h-8 rounded-full text-xs font-mono font-semibold flex items-center justify-center shrink-0 transition-all border ${
                      active
                        ? 'bg-ink-primary border-ink-primary text-white scale-105'
                        : done
                          ? 'bg-[#E6F4F1] border-[#0F766E] text-[#0F766E]'
                          : 'bg-canvas border-border-strong text-ink-secondary hover:border-ink-primary hover:text-ink-primary'
                    }`}
                  >
                    {done && !active ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                  </button>
                  {idx < steps.length - 1 && (
                    <span
                      aria-hidden="true"
                      className={`w-5 sm:w-8 h-[1.5px] shrink-0 ${
                        idx < stepIdx ? 'bg-ink-primary' : 'bg-border-subtle'
                      }`}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {stepIdx < steps.length - 1 ? (
            <button
              type="button"
              onClick={() => goToStep(stepIdx + 1)}
              className="px-4 py-2 text-xs font-semibold rounded-md bg-ink-primary hover:bg-slate-800 text-white inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              Next <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : nextModule ? (
            <button
              type="button"
              onClick={() => onSelectModule(nextModule.id, 'lessons')}
              className="px-4 py-2 text-xs font-semibold rounded-md bg-accent hover:bg-accent-hover text-white inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              Module 0{nextModule.id} <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-2 text-xs font-semibold rounded-md bg-safe hover:opacity-90 text-white inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              Roadmap <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
