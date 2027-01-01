import React, { useEffect, useMemo, useState } from 'react';
import { COURSE_MODULES } from '../../data/modules';
import { CourseModule, ModuleTab, ProgressState } from '../../types';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Folder,
  FileText,
  FlaskConical,
  HelpCircle,
  Check,
  CheckCircle2,
  XCircle,
  PanelLeftOpen,
  X,
  BarChart3,
  ListChecks,
  Copy,
  AlertTriangle,
  Award,
  Flame,
} from 'lucide-react';
import { getScorecardForModule } from '../PaperScorecard';
import { AttackDefenseSimulator } from '../AttackDefenseSimulator';
import { HackerRankInfo } from '../../utils/rank';
import { CiaEthicsLab, HttpJwtLab, NmapReconLab, PermissionsPortsLab, SqliXssLab } from '../labs/LabsPart1';
import { WiresharkLab } from '../labs/WiresharkLab';
import { FinalCtfLab } from '../labs/FinalCtfLab';
import { AiPhishingLab } from '../AiPhishingLab';
import { MasterModuleLab } from '../MasterModuleLab';
import { encodeBase64, caesarCipher } from '../../utils/crypto';

interface LearnViewProps {
  initialModuleId: number;
  initialTab: ModuleTab;
  initialLessonId?: string;
  progress: ProgressState;
  onToggleLesson: (lessonId: string) => void;
  onCompleteLab: (labId: CourseModule['lab']['id'], flag?: string) => void;
  onSubmitQuiz: (moduleId: number, score: number, total: number, passed: boolean) => void;
  onChangeActiveModule: (moduleId: number) => void;
  rank: HackerRankInfo;
  streak: number;
  certificateUnlocked: boolean;
  onOpenCertificate: () => void;
}

type StepItem =
  | {
      kind: 'lesson';
      id: string;
      lessonId: string;
      title: string;
      heading: string;
      summary: string;
      body: string;
      bullets?: string[];
      codeBlock?: { label: string; code: string; note?: string };
      callout?: { type: 'tip' | 'warning' | 'defense'; title: string; text: string };
      durationMin: number;
    }
  | {
      kind: 'lab';
      id: string;
      title: string;
      summary: string;
    }
  | {
      kind: 'quiz';
      id: string;
      title: string;
      summary: string;
    };

export const LearnView: React.FC<LearnViewProps> = ({
  initialModuleId,
  initialTab,
  initialLessonId,
  progress,
  onToggleLesson,
  onCompleteLab,
  onSubmitQuiz,
  onChangeActiveModule,
  rank,
  streak,
  certificateUnlocked,
  onOpenCertificate,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [expandedModules, setExpandedModules] = useState<number[]>([initialModuleId]);
  const [activeModuleId, setActiveModuleId] = useState<number>(initialModuleId);
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [hardenedScorecard, setHardenedScorecard] = useState(false);

  // Inline mini-lab state (Screenshot #4 style widget right beneath scorecard!)
  const [sqliPayload, setSqliPayload] = useState("admin' OR '1'='1");
  const [sqliRan, setSqliRan] = useState(false);
  const [miniCipher, setMiniCipher] = useState('Hello Hacker');
  const [miniTermRan, setMiniTermRan] = useState(false);

  // Quiz & copy states
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const activeModule = useMemo(
    () => COURSE_MODULES.find((m) => m.id === activeModuleId) || COURSE_MODULES[0],
    [activeModuleId]
  );

  const steps = useMemo<StepItem[]>(() => {
    const list: StepItem[] = [];
    activeModule.lessons.forEach((lesson) => {
      lesson.sections.forEach((sec, sIdx) => {
        list.push({
          kind: 'lesson',
          id: `${lesson.id}-s${sIdx}`,
          lessonId: lesson.id,
          title: lesson.title,
          heading: sec.heading,
          summary: lesson.summary,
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
      id: `${activeModule.lab.id}-step`,
      title: activeModule.lab.title,
      summary: activeModule.lab.objective,
    });
    list.push({
      kind: 'quiz',
      id: `mod-${activeModule.id}-quiz`,
      title: `Module 0${activeModule.id} Quiz & Recap`,
      summary: 'Pass mark: 75% ya zyada. Submit karke Hinglish explanations dekho.',
    });
    return list;
  }, [activeModule]);

  // Sync external navigation jumps (Ctrl+K, Header button, etc.)
  useEffect(() => {
    setActiveModuleId(initialModuleId);
    setExpandedModules((prev) => (prev.includes(initialModuleId) ? prev : [...prev, initialModuleId]));
    setQuizSubmitted(false);
    setHardenedScorecard(false);
    setSqliRan(false);
    setMiniTermRan(false);
  }, [initialModuleId]);

  useEffect(() => {
    if (initialTab === 'lab') {
      const idx = steps.findIndex((s) => s.kind === 'lab');
      if (idx >= 0) setStepIdx(idx);
    } else if (initialTab === 'quiz') {
      const idx = steps.findIndex((s) => s.kind === 'quiz');
      if (idx >= 0) setStepIdx(idx);
    } else if (initialLessonId) {
      const idx = steps.findIndex((s) => s.kind === 'lesson' && s.lessonId === initialLessonId);
      if (idx >= 0) setStepIdx(idx);
    } else {
      setStepIdx(0);
    }
  }, [initialTab, initialLessonId, steps]);

  const currentStep = steps[stepIdx] || steps[0];
  const scorecard = useMemo(() => getScorecardForModule(activeModule.id), [activeModule.id]);

  // Keyboard arrow stepping
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight' && stepIdx < steps.length - 1) setStepIdx((i) => i + 1);
      if (e.key === 'ArrowLeft' && stepIdx > 0) setStepIdx((i) => i - 1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stepIdx, steps.length]);

  const totalItemsAllModules = COURSE_MODULES.reduce((acc, m) => acc + m.lessons.length + 2, 0);
  const doneItemsAllModules =
    progress.completedLessons.length +
    progress.completedLabs.length +
    Object.values(progress.quizScores).filter((q) => q.passed).length;

  const progressPct = totalItemsAllModules > 0 ? Math.round((doneItemsAllModules / totalItemsAllModules) * 100) : 0;

  const toggleFolder = (modId: number) => {
    setExpandedModules((prev) =>
      prev.includes(modId) ? prev.filter((id) => id !== modId) : [...prev, modId]
    );
  };

  const selectTreeItem = (modId: number, targetStepIndex: number) => {
    setActiveModuleId(modId);
    onChangeActiveModule(modId);
    setExpandedModules((prev) => (prev.includes(modId) ? prev : [...prev, modId]));
    setStepIdx(targetStepIndex);
    setHardenedScorecard(false);
    setQuizSubmitted(false);
    setSqliRan(false);
    setMiniTermRan(false);
    if (window.innerWidth < 1024) setSidebarOpen(false);
  };

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      // Ignore restricted clipboard
    }
  };

  const handleGradeQuiz = () => {
    let score = 0;
    activeModule.quiz.forEach((q) => {
      if (quizAnswers[q.id] === q.correctIndex) score += 1;
    });
    const passed = score >= Math.ceil(activeModule.quiz.length * 0.75);
    setQuizSubmitted(true);
    onSubmitQuiz(activeModule.id, score, activeModule.quiz.length, passed);
  };

  const prevModule = COURSE_MODULES.find((m) => m.id === activeModule.id - 1);
  const nextModule = COURSE_MODULES.find((m) => m.id === activeModule.id + 1);

  return (
    <div className="max-w-[1440px] mx-auto px-3 sm:px-5 py-4">
      <div className="flex flex-col lg:flex-row gap-4 items-stretch min-h-[calc(100vh-8.5rem)]">
        {/* Mobile Sidebar Toggle when closed */}
        {!sidebarOpen && (
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="self-start inline-flex items-center gap-2 px-3 py-2 text-xs font-medium bg-[#FCFBF7] dark:bg-[#1E201C] border border-[#D5D0C3] dark:border-[#343630] rounded-lg hover:border-[#1B1C1B] dark:hover:border-[#ECEAE2] transition-colors"
          >
            <PanelLeftOpen className="w-4 h-4" /> Course Folders
          </button>
        )}

        {/* LEFT SPLIT-SCREEN FOLDER SIDEBAR (Screenshot #4 exact match) */}
        {sidebarOpen && (
          <aside className="w-full lg:w-[320px] xl:w-[340px] shrink-0 bg-[#FCFBF7] dark:bg-[#1C1E1A] border border-[#D5D0C3] dark:border-[#343630] rounded-xl flex flex-col overflow-hidden">
            {/* Sidebar Header */}
            <div className="px-4 py-3 border-b border-[#E3DFD3] dark:border-[#2E302A] flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-[#1B1C1B] dark:text-[#ECEAE2]">
                <Folder className="w-4 h-4 fill-[#1B1C1B] dark:fill-[#ECEAE2]" />
                <span>Course</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-[#76756D] dark:text-[#9A988E] tabular-nums">
                  {totalItemsAllModules} steps
                </span>
                <button
                  type="button"
                  aria-label="Close course sidebar"
                  onClick={() => setSidebarOpen(false)}
                  className="p-1 rounded-full border border-[#D5D0C3] dark:border-[#3A3C35] text-[#52524C] dark:text-[#BDBBB2] hover:bg-[#EFECE3] dark:hover:bg-[#282A24]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Folder Tree List */}
            <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1 max-h-[60vh] lg:max-h-[calc(100vh-15.5rem)]">
              {COURSE_MODULES.map((mod) => {
                const isExpanded = expandedModules.includes(mod.id);
                const doneL = mod.lessons.filter((l) => progress.completedLessons.includes(l.id)).length;
                const labDone = progress.completedLabs.includes(mod.lab.id) ? 1 : 0;
                const quizDone = progress.quizScores[mod.id]?.passed ? 1 : 0;
                const totalModItems = mod.lessons.length + 2;
                const doneModItems = doneL + labDone + quizDone;

                return (
                  <div key={mod.id} className="select-none">
                    <button
                      type="button"
                      onClick={() => toggleFolder(mod.id)}
                      className={`w-full px-2 py-2.5 rounded-lg text-left flex items-start gap-2 transition-colors ${
                        activeModuleId === mod.id
                          ? 'bg-[#EFECE3] dark:bg-[#272A24]'
                          : 'hover:bg-[#F3F0E7] dark:hover:bg-[#232520]'
                      }`}
                    >
                      {isExpanded ? (
                        <ChevronDown className="w-3.5 h-3.5 mt-1 text-[#52524C] dark:text-[#9A988E] shrink-0" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 mt-1 text-[#52524C] dark:text-[#9A988E] shrink-0" />
                      )}
                      <Folder className="w-4 h-4 mt-0.5 text-[#1B1C1B] dark:text-[#ECEAE2] shrink-0" />
                      <span className="flex-1 text-xs font-semibold leading-snug text-[#1B1C1B] dark:text-[#ECEAE2]">
                        0{mod.id}. {mod.title}
                      </span>
                      <span className="text-[11px] text-[#76756D] dark:text-[#9A988E] tabular-nums shrink-0 mt-0.5">
                        {doneModItems}/{totalModItems}
                      </span>
                    </button>

                    {isExpanded && (
                      <div className="ml-5 pl-3 border-l border-[#D5D0C3] dark:border-[#343630] my-1 space-y-0.5">
                        {mod.lessons.map((lesson, lIdx) => {
                          // Compute starting step index for this lesson inside this module
                          let targetIdx = 0;
                          for (let i = 0; i < lIdx; i++) {
                            targetIdx += mod.lessons[i].sections.length;
                          }
                          const isCurrent =
                            activeModuleId === mod.id &&
                            currentStep.kind === 'lesson' &&
                            currentStep.lessonId === lesson.id;
                          const isDone = progress.completedLessons.includes(lesson.id);

                          return (
                            <button
                              key={lesson.id}
                              type="button"
                              onClick={() => selectTreeItem(mod.id, targetIdx)}
                              className={`w-full text-left px-2.5 py-2 rounded-md text-xs flex items-start gap-2 transition-colors ${
                                isCurrent
                                  ? 'bg-[#FFFFFF] dark:bg-[#2B2E27] border border-[#1B1C1B] dark:border-[#ECEAE2]/50 font-semibold text-[#1B1C1B] dark:text-[#ECEAE2]'
                                  : 'text-[#4C4C46] dark:text-[#B5B3AA] hover:bg-[#EFECE3] dark:hover:bg-[#242620] border border-transparent'
                              }`}
                            >
                              {isDone ? (
                                <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 text-[#1D5C2E] dark:text-[#6EE7A0] shrink-0" />
                              ) : (
                                <FileText className="w-3.5 h-3.5 mt-0.5 text-[#76756D] shrink-0" />
                              )}
                              <span className="leading-snug">{lesson.title}</span>
                            </button>
                          );
                        })}

                        {/* Interactive Lab tree item */}
                        {(() => {
                          const labStepIdx = mod.lessons.reduce((acc, l) => acc + l.sections.length, 0);
                          const isCurrent = activeModuleId === mod.id && currentStep.kind === 'lab';
                          const isDone = progress.completedLabs.includes(mod.lab.id);
                          return (
                            <button
                              type="button"
                              onClick={() => selectTreeItem(mod.id, labStepIdx)}
                              className={`w-full text-left px-2.5 py-2 rounded-md text-xs flex items-start gap-2 transition-colors ${
                                isCurrent
                                  ? 'bg-[#FFFFFF] dark:bg-[#2B2E27] border border-[#1B1C1B] dark:border-[#ECEAE2]/50 font-semibold text-[#1B1C1B] dark:text-[#ECEAE2]'
                                  : 'text-[#4C4C46] dark:text-[#B5B3AA] hover:bg-[#EFECE3] dark:hover:bg-[#242620] border border-transparent'
                              }`}
                            >
                              {isDone ? (
                                <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 text-[#1D5C2E] dark:text-[#6EE7A0] shrink-0" />
                              ) : (
                                <FlaskConical className="w-3.5 h-3.5 mt-0.5 text-[#7A5408] dark:text-[#FBBF24] shrink-0" />
                              )}
                              <span className="leading-snug">Lab: {mod.lab.title}</span>
                            </button>
                          );
                        })()}

                        {/* Quiz tree item */}
                        {(() => {
                          const quizStepIdx = mod.lessons.reduce((acc, l) => acc + l.sections.length, 0) + 1;
                          const isCurrent = activeModuleId === mod.id && currentStep.kind === 'quiz';
                          const isDone = Boolean(progress.quizScores[mod.id]?.passed);
                          return (
                            <button
                              type="button"
                              onClick={() => selectTreeItem(mod.id, quizStepIdx)}
                              className={`w-full text-left px-2.5 py-2 rounded-md text-xs flex items-start gap-2 transition-colors ${
                                isCurrent
                                  ? 'bg-[#FFFFFF] dark:bg-[#2B2E27] border border-[#1B1C1B] dark:border-[#ECEAE2]/50 font-semibold text-[#1B1C1B] dark:text-[#ECEAE2]'
                                  : 'text-[#4C4C46] dark:text-[#B5B3AA] hover:bg-[#EFECE3] dark:hover:bg-[#242620] border border-transparent'
                              }`}
                            >
                              {isDone ? (
                                <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 text-[#1D5C2E] dark:text-[#6EE7A0] shrink-0" />
                              ) : (
                                <HelpCircle className="w-3.5 h-3.5 mt-0.5 text-[#76756D] shrink-0" />
                              )}
                              <span className="leading-snug">Quiz & Recap ({mod.quiz.length} Qs)</span>
                            </button>
                          );
                        })()}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Sidebar Rank, Streak, Progress & Certificate Footer */}
            <div className="px-4 py-3 border-t border-[#E3DFD3] dark:border-[#2E302A] bg-[#F7F5EE] dark:bg-[#171815] space-y-2.5">
              {/* Hacker Rank & Daily Streak Row */}
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className={`px-2 py-0.5 rounded-full border font-semibold truncate ${rank.badgeStyle}`}>
                  {rank.name}
                </span>
                <span className="inline-flex items-center gap-1 text-[#6D4E06] dark:text-[#FCD34D] font-semibold shrink-0 tabular-nums">
                  <Flame className="w-3.5 h-3.5" /> {streak}d · {rank.xp} XP
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex-1 space-y-1 min-w-0">
                  <div className="text-[11px] font-medium text-[#52524C] dark:text-[#BDBBB2] tabular-nums">
                    Progress: {doneItemsAllModules} / {totalItemsAllModules} items
                  </div>
                  <div className="h-1.5 bg-[#E3DFD3] dark:bg-[#31332D] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#1B1C1B] dark:bg-[#ECEAE2] rounded-full transition-all duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={!prevModule}
                    onClick={() => prevModule && selectTreeItem(prevModule.id, 0)}
                    aria-label="Previous module"
                    className="w-7 h-7 rounded-md border border-[#CBC5B6] dark:border-[#3D4039] bg-[#FCFBF7] dark:bg-[#232520] flex items-center justify-center text-[#1B1C1B] dark:text-[#ECEAE2] disabled:opacity-40 hover:bg-[#EFECE3]"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={!nextModule}
                    onClick={() => nextModule && selectTreeItem(nextModule.id, 0)}
                    aria-label="Next module"
                    className="w-7 h-7 rounded-md border border-[#CBC5B6] dark:border-[#3D4039] bg-[#FCFBF7] dark:bg-[#232520] flex items-center justify-center text-[#1B1C1B] dark:text-[#ECEAE2] disabled:opacity-40 hover:bg-[#EFECE3]"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenCertificate}
                className={`w-full py-1.5 px-3 rounded-lg border text-[11px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors ${
                  certificateUnlocked
                    ? 'bg-[#DFF0DF] dark:bg-[#173320] border-[#6DA36D] text-[#1D5C2E] dark:text-[#86EFAC] hover:bg-[#CEE7CE]'
                    : 'bg-[#FCFBF7] dark:bg-[#22241F] border-[#CBC5B6] dark:border-[#3D4039] text-[#52524C] dark:text-[#BDBBB2] hover:border-[#1B1C1B]'
                }`}
              >
                <Award className="w-3.5 h-3.5" />
                {certificateUnlocked ? 'Generate Hacker Certificate' : 'Certificate (Locked)'}
              </button>
            </div>
          </aside>
        )}

        {/* RIGHT SPLIT-SCREEN LESSON / LAB / QUIZ PANEL */}
        <section className="flex-1 min-w-0 flex flex-col justify-between bg-[#FCFBF7] dark:bg-[#1C1E1A] border border-[#D5D0C3] dark:border-[#343630] rounded-xl overflow-hidden">
          {/* Top Metadata Strip (exact match to Screenshot #4 pills) */}
          <div className="px-5 sm:px-7 py-4 border-b border-[#E3DFD3] dark:border-[#2E302A] flex flex-wrap items-center justify-between gap-3 bg-[#F7F5EE]/70 dark:bg-[#191B17]">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FBF0CC] dark:bg-[#3A3014] border border-[#D8B85B] dark:border-[#7B611C] text-[#6D4E06] dark:text-[#FCD34D]">
                <Clock className="w-3.5 h-3.5" /> {activeModule.durationLabel}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DFF0DF] dark:bg-[#173320] border border-[#7DB07D] dark:border-[#2E6B3E] text-[#1D5C2E] dark:text-[#86EFAC]">
                <BarChart3 className="w-3.5 h-3.5" /> {activeModule.level}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EAE6F5] dark:bg-[#2A253A] border border-[#B5ACD1] dark:border-[#534678] text-[#3F3366] dark:text-[#DDD6FE]">
                <ListChecks className="w-3.5 h-3.5" /> {steps.length} steps
              </span>
            </div>

            <div className="text-xs text-[#52524C] dark:text-[#BDBBB2] tabular-nums">
              {currentStep.title} — Step {stepIdx + 1} of {steps.length}
            </div>
          </div>

          {/* Scrollable Lesson / Lab / Quiz Body */}
          <div className="flex-1 p-5 sm:p-7 space-y-6 overflow-y-auto">
            {currentStep.kind === 'lesson' && (
              <>
                {/* Crisp Hinglish Lesson Prose */}
                <div className="space-y-3 max-w-3xl">
                  <h1 className="text-xl sm:text-2xl font-bold text-[#1B1C1B] dark:text-[#ECEAE2]">
                    {currentStep.heading}
                  </h1>
                  <p className="text-sm leading-[1.75] text-[#2A2B28] dark:text-[#D5D3CA]">
                    {currentStep.body}
                  </p>
                  {currentStep.bullets && (
                    <ul className="space-y-2 pl-5 list-disc text-[13.5px] leading-relaxed text-[#383834] dark:text-[#C7C5BC]">
                      {currentStep.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Code Block (if present) */}
                {currentStep.codeBlock && (
                  <div className="rounded-xl border border-[#1B1C1B] dark:border-[#494B43] overflow-hidden bg-[#F7F5EE] dark:bg-[#141512]">
                    <div className="px-4 py-2 border-b border-[#D5D0C3] dark:border-[#2E302A] bg-[#EFECE3] dark:bg-[#1E201C] flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#1B1C1B] dark:text-[#ECEAE2]">
                        {currentStep.codeBlock.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(currentStep.codeBlock!.label, currentStep.codeBlock!.code)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#CBC5B6] dark:border-[#40423B] bg-[#FCFBF7] dark:bg-[#262923] text-[#1B1C1B] dark:text-[#ECEAE2] hover:bg-white text-[11px]"
                      >
                        {copiedKey === currentStep.codeBlock.label ? (
                          <Check className="w-3 h-3 text-[#1D5C2E] dark:text-[#86EFAC]" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        {copiedKey === currentStep.codeBlock.label ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <pre className="p-4 text-xs text-[#1B1C1B] dark:text-[#E5E3DB] overflow-x-auto leading-relaxed">
                      {currentStep.codeBlock.code}
                    </pre>
                    {currentStep.codeBlock.note && (
                      <div className="px-4 py-2 text-[11px] text-[#52524C] dark:text-[#A3A197] border-t border-[#D5D0C3] dark:border-[#2E302A]">
                        {currentStep.codeBlock.note}
                      </div>
                    )}
                  </div>
                )}

                {/* Callout */}
                {currentStep.callout && (
                  <div
                    className={`p-4 rounded-xl border text-xs leading-relaxed ${
                      currentStep.callout.type === 'warning'
                        ? 'bg-[#FBF0CC] dark:bg-[#332A12] border-[#C9A441] dark:border-[#7B611C] text-[#5C4105] dark:text-[#FDE68A]'
                        : currentStep.callout.type === 'defense'
                          ? 'bg-[#DFF0DF] dark:bg-[#173320] border-[#6DA36D] dark:border-[#2E6B3E] text-[#144723] dark:text-[#BBF7D0]'
                          : 'bg-[#EAE6F5] dark:bg-[#242032] border-[#A79CC7] dark:border-[#534678] text-[#2F2550] dark:text-[#DDD6FE]'
                    }`}
                  >
                    <div className="font-bold mb-1 uppercase tracking-wide">{currentStep.callout.title}</div>
                    <div>{currentStep.callout.text}</div>
                  </div>
                )}

                {/* EXACT SCREENSHOT #4 SCORECARD BOX */}
                <div className="rounded-xl border border-[#1B1C1B] dark:border-[#6B6D64] bg-[#FAF8F2] dark:bg-[#191B17] overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-[#D5D0C3] dark:border-[#343630] flex flex-wrap items-center justify-between gap-2 bg-[#F2EFE7] dark:bg-[#21231E]">
                    <span className="text-xs font-bold tracking-wide text-[#1B1C1B] dark:text-[#ECEAE2]">
                      {scorecard.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => setHardenedScorecard((h) => !h)}
                      className="px-2.5 py-1 text-[11px] font-semibold rounded-md border border-[#1B1C1B] dark:border-[#808278] bg-[#FFFFFF] dark:bg-[#2A2D26] text-[#1B1C1B] dark:text-[#ECEAE2] hover:bg-[#EFECE3] dark:hover:bg-[#33362E] transition-colors"
                    >
                      {hardenedScorecard ? 'Show Vulnerable State' : 'Apply Defense Fix'}
                    </button>
                  </div>
                  <div className="divide-y divide-[#E3DFD3] dark:divide-[#2D2F2A]">
                    {scorecard.items.map((row) => {
                      const holds = hardenedScorecard ? row.holdsWithFix : row.holdsWithoutFix;
                      return (
                        <div
                          key={row.id}
                          className="px-4 py-2.5 flex items-center justify-between gap-4 text-xs"
                        >
                          <div className="min-w-0">
                            <span className="text-[#1B1C1B] dark:text-[#ECEAE2] font-medium">
                              • {row.label}
                            </span>
                            <span className="hidden sm:inline text-[#76756D] dark:text-[#9A988E] ml-2">
                              ({holds ? row.noteHeld : row.noteBroken})
                            </span>
                          </div>
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap shrink-0 ${
                              holds
                                ? 'bg-[#DFF0DF] dark:bg-[#173320] border-[#6DA36D] dark:border-[#2E6B3E] text-[#1D5C2E] dark:text-[#86EFAC]'
                                : 'bg-[#F9E0DC] dark:bg-[#3B1B18] border-[#C96A5E] dark:border-[#8A3931] text-[#8F2318] dark:text-[#FCA5A5]'
                            }`}
                          >
                            {holds ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                            {holds ? 'holds' : 'breaks'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* LIVE ATTACK VS DEFENSE DUAL-VIEW SIMULATOR */}
                <AttackDefenseSimulator moduleId={activeModule.id} />

                {/* Inline Mini Interactive Widget (matches Screenshot #4 bottom card!) */}
                {activeModule.id === 5 ? (
                  <div className="rounded-xl border border-[#D5D0C3] dark:border-[#343630] bg-[#F4F1E8] dark:bg-[#171915] p-4 space-y-3">
                    <div className="text-xs font-semibold text-[#1B1C1B] dark:text-[#ECEAE2]">
                      Try SQL Injection Payload (Hinglish Lab):
                    </div>
                    <input
                      type="text"
                      value={sqliPayload}
                      onChange={(e) => {
                        setSqliPayload(e.target.value);
                        setSqliRan(false);
                      }}
                      className="w-full px-3 py-2 text-xs bg-[#FCFBF7] dark:bg-[#22241F] border border-[#CBC5B6] dark:border-[#40423B] rounded-lg text-[#1B1C1B] dark:text-[#ECEAE2]"
                    />
                    <button
                      type="button"
                      onClick={() => setSqliRan(true)}
                      className="px-4 py-2 text-xs font-semibold rounded-lg border border-[#1B1C1B] dark:border-[#ECEAE2] bg-[#FCFBF7] dark:bg-[#2A2D26] text-[#1B1C1B] dark:text-[#ECEAE2] hover:bg-[#EFECE3] dark:hover:bg-[#34372F]"
                    >
                      Execute Exploit (Run payload)
                    </button>
                    {sqliRan && (
                      <div className="text-xs space-y-1 pt-1">
                        <div className="text-[#52524C] dark:text-[#BDBBB2]">
                          Query: SELECT * FROM users WHERE user=&apos;{sqliPayload}&apos; --
                        </div>
                        {/or\s+['"]?1['"]?\s*=\s*['"]?1/i.test(sqliPayload) ? (
                          <div className="text-[#1D5C2E] dark:text-[#86EFAC] font-semibold">
                            SUCCESS! Logged in as Admin! FLAG&#123;SQLI_BYPASS_SUCCESS&#125;
                          </div>
                        ) : (
                          <div className="text-[#8F2318] dark:text-[#FCA5A5]">
                            Normal login failed. Try adding &apos; OR &apos;1&apos;=&apos;1
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ) : activeModule.id === 4 ? (
                  <div className="rounded-xl border border-[#D5D0C3] dark:border-[#343630] bg-[#F4F1E8] dark:bg-[#171915] p-4 space-y-2.5 text-xs">
                    <div className="font-semibold text-[#1B1C1B] dark:text-[#ECEAE2]">
                      Quick Base64 & Caesar Mini-Widget:
                    </div>
                    <input
                      type="text"
                      value={miniCipher}
                      onChange={(e) => setMiniCipher(e.target.value)}
                      className="w-full px-3 py-2 bg-[#FCFBF7] dark:bg-[#22241F] border border-[#CBC5B6] dark:border-[#40423B] rounded-lg text-[#1B1C1B] dark:text-[#ECEAE2]"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div className="p-2 bg-[#FCFBF7] dark:bg-[#22241F] border border-[#D5D0C3] dark:border-[#343630] rounded-lg break-all">
                        <span className="text-[#76756D]">Base64: </span>
                        {encodeBase64(miniCipher)}
                      </div>
                      <div className="p-2 bg-[#FCFBF7] dark:bg-[#22241F] border border-[#D5D0C3] dark:border-[#343630] rounded-lg break-all">
                        <span className="text-[#76756D]">Caesar (+3): </span>
                        {caesarCipher(miniCipher, 3)}
                      </div>
                    </div>
                  </div>
                ) : scorecard.miniDiagram?.sampleCommand ? (
                  <div className="rounded-xl border border-[#D5D0C3] dark:border-[#343630] bg-[#F4F1E8] dark:bg-[#171915] p-4 space-y-2.5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-[#1B1C1B] dark:text-[#ECEAE2]">
                        {scorecard.miniDiagram.caption}
                      </span>
                      <button
                        type="button"
                        onClick={() => setMiniTermRan(true)}
                        className="px-3 py-1 rounded-md border border-[#1B1C1B] dark:border-[#ECEAE2] bg-[#FCFBF7] dark:bg-[#2A2D26] font-semibold hover:bg-[#EFECE3]"
                      >
                        {miniTermRan ? 'Re-run' : 'Run in Preview'}
                      </button>
                    </div>
                    <div className="text-[#1B1C1B] dark:text-[#ECEAE2]">
                      <span className="text-[#1D5C2E] dark:text-[#86EFAC] font-semibold">kali@hackingwithaijtnib:~$</span>{' '}
                      {scorecard.miniDiagram.sampleCommand}
                    </div>
                    {miniTermRan && (
                      <pre className="p-3 rounded-lg bg-[#FCFBF7] dark:bg-[#22241F] border border-[#D5D0C3] dark:border-[#343630] text-[#1D5C2E] dark:text-[#86EFAC] whitespace-pre-wrap">
                        {scorecard.miniDiagram.sampleOutput}
                      </pre>
                    )}
                  </div>
                ) : null}

                {/* Mark Lesson Complete Button */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => onToggleLesson(currentStep.lessonId)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-lg border inline-flex items-center gap-1.5 transition-colors ${
                      progress.completedLessons.includes(currentStep.lessonId)
                        ? 'bg-[#DFF0DF] dark:bg-[#173320] border-[#6DA36D] dark:border-[#2E6B3E] text-[#1D5C2E] dark:text-[#86EFAC]'
                        : 'bg-[#FCFBF7] dark:bg-[#262923] border-[#CBC5B6] dark:border-[#40423B] text-[#1B1C1B] dark:text-[#ECEAE2] hover:border-[#1B1C1B]'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {progress.completedLessons.includes(currentStep.lessonId)
                      ? 'Lesson Completed'
                      : 'Mark Lesson Complete'}
                  </button>
                </div>
              </>
            )}

            {/* Full Interactive Lab Step */}
            {currentStep.kind === 'lab' && (
              <div className="space-y-4">
                {activeModule.lab.id === 'cia-ethics' && (
                  <CiaEthicsLab
                    completed={progress.completedLabs.includes('cia-ethics')}
                    onComplete={() => onCompleteLab('cia-ethics')}
                  />
                )}
                {activeModule.lab.id === 'permissions-ports' && (
                  <PermissionsPortsLab
                    completed={progress.completedLabs.includes('permissions-ports')}
                    onComplete={() => onCompleteLab('permissions-ports')}
                  />
                )}
                {activeModule.lab.id === 'nmap-recon' && (
                  <NmapReconLab
                    completed={progress.completedLabs.includes('nmap-recon')}
                    onComplete={() => onCompleteLab('nmap-recon')}
                  />
                )}
                {activeModule.lab.id === 'http-jwt' && (
                  <HttpJwtLab
                    completed={progress.completedLabs.includes('http-jwt')}
                    onComplete={() => onCompleteLab('http-jwt')}
                  />
                )}
                {activeModule.lab.id === 'sqli-xss' && (
                  <SqliXssLab
                    completed={progress.completedLabs.includes('sqli-xss')}
                    onComplete={() => onCompleteLab('sqli-xss')}
                  />
                )}
                {activeModule.lab.id === 'wireshark-sniffer' && (
                  <WiresharkLab
                    completed={progress.completedLabs.includes('wireshark-sniffer')}
                    onComplete={() => onCompleteLab('wireshark-sniffer')}
                  />
                )}
                {activeModule.lab.id === 'final-ctf' && (
                  <FinalCtfLab
                    completed={progress.completedLabs.includes('final-ctf')}
                    onComplete={(flag) => onCompleteLab('final-ctf', flag)}
                  />
                )}
                {activeModule.lab.id === 'ai-phishing' && (
                  <AiPhishingLab
                    completed={progress.completedLabs.includes('ai-phishing')}
                    onComplete={(flag) => onCompleteLab('ai-phishing', flag)}
                  />
                )}
                {activeModule.lab.id === 'master-leak-inspector' && (
                  <MasterModuleLab
                    completed={progress.completedLabs.includes('master-leak-inspector')}
                    onComplete={(flag) => onCompleteLab('master-leak-inspector', flag)}
                  />
                )}
              </div>
            )}

            {/* Quiz & Recap Step */}
            {currentStep.kind === 'quiz' && (
              <div className="space-y-6 max-w-3xl">
                <div className="pb-3 border-b border-[#D5D0C3] dark:border-[#343630] space-y-1">
                  <h2 className="text-xl font-bold text-[#1B1C1B] dark:text-[#ECEAE2]">
                    {currentStep.title}
                  </h2>
                  <p className="text-xs text-[#52524C] dark:text-[#BDBBB2]">{currentStep.summary}</p>
                </div>

                <div className="space-y-5">
                  {activeModule.quiz.map((q, qIdx) => {
                    const picked = quizAnswers[q.id];
                    const isRight = picked === q.correctIndex;
                    return (
                      <div key={q.id} className="space-y-2.5">
                        <div className="text-xs font-semibold text-[#1B1C1B] dark:text-[#ECEAE2] leading-relaxed">
                          {qIdx + 1}. {q.question}
                        </div>
                        <div className="space-y-1.5">
                          {q.options.map((opt, oIdx) => {
                            const active = picked === oIdx;
                            let cls =
                              'bg-[#F7F5EE] dark:bg-[#22241F] border-[#D5D0C3] dark:border-[#363932] text-[#2A2B28] dark:text-[#D5D3CA] hover:border-[#1B1C1B]';
                            if (quizSubmitted) {
                              if (oIdx === q.correctIndex) {
                                cls =
                                  'bg-[#DFF0DF] dark:bg-[#173320] border-[#6DA36D] text-[#1D5C2E] dark:text-[#86EFAC] font-semibold';
                              } else if (active) {
                                cls =
                                  'bg-[#F9E0DC] dark:bg-[#3B1B18] border-[#C96A5E] text-[#8F2318] dark:text-[#FCA5A5]';
                              }
                            } else if (active) {
                              cls =
                                'bg-[#FFFFFF] dark:bg-[#2C2F28] border-[#1B1C1B] dark:border-[#ECEAE2] font-semibold';
                            }
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => {
                                  if (quizSubmitted) setQuizSubmitted(false);
                                  setQuizAnswers((prev) => ({ ...prev, [q.id]: oIdx }));
                                }}
                                className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-xs transition-colors ${cls}`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {quizSubmitted && (
                          <div
                            className={`text-[11px] flex items-start gap-1.5 ${
                              isRight ? 'text-[#1D5C2E] dark:text-[#86EFAC]' : 'text-[#8F2318] dark:text-[#FCA5A5]'
                            }`}
                          >
                            {isRight ? (
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                            ) : (
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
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
                  className="px-5 py-2.5 text-xs font-bold rounded-lg border border-[#1B1C1B] dark:border-[#ECEAE2] bg-[#1B1C1B] dark:bg-[#ECEAE2] text-[#FCFBF7] dark:text-[#171815] hover:opacity-90 transition-opacity"
                >
                  Check Answers (Submit Quiz)
                </button>
              </div>
            )}
          </div>

          {/* EXACT SCREENSHOT #4 BOTTOM STEP-SLIDER (1 — 2 — [3] — 4 ... Recap) */}
          <div className="px-4 sm:px-7 py-3.5 border-t border-[#E3DFD3] dark:border-[#2E302A] bg-[#F7F5EE] dark:bg-[#171815] space-y-3">
            {/* Numbered horizontal timeline */}
            <div className="flex items-center justify-center overflow-x-auto py-1">
              {steps.map((s, idx) => {
                const active = idx === stepIdx;
                const isLast = idx === steps.length - 1;
                return (
                  <React.Fragment key={s.id}>
                    <button
                      type="button"
                      onClick={() => setStepIdx(idx)}
                      className="flex flex-col items-center gap-0.5 shrink-0 group"
                    >
                      <span
                        className={`w-7 h-7 rounded-md flex items-center justify-center text-xs tabular-nums transition-all ${
                          active
                            ? 'border border-[#1B1C1B] dark:border-[#ECEAE2] bg-[#FFFFFF] dark:bg-[#2A2D26] font-bold text-[#1B1C1B] dark:text-[#ECEAE2]'
                            : 'text-[#76756D] dark:text-[#9A988E] hover:text-[#1B1C1B] dark:hover:text-[#ECEAE2]'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      {isLast && (
                        <span className="text-[9px] text-[#76756D] dark:text-[#9A988E] leading-none">
                          Recap
                        </span>
                      )}
                    </button>
                    {idx < steps.length - 1 && (
                      <span
                        aria-hidden="true"
                        className={`w-5 sm:w-8 h-[1px] shrink-0 mx-0.5 ${
                          idx < stepIdx
                            ? 'bg-[#1B1C1B] dark:bg-[#ECEAE2]'
                            : 'bg-[#CBC5B6] dark:bg-[#3A3C35]'
                        }`}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {/* Previous / Next Step Pill Buttons */}
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={stepIdx === 0 && !prevModule}
                onClick={() => {
                  if (stepIdx > 0) setStepIdx((i) => i - 1);
                  else if (prevModule) selectTreeItem(prevModule.id, 0);
                }}
                className="px-4 py-2 rounded-lg border border-[#1B1C1B] dark:border-[#5D6056] bg-[#FCFBF7] dark:bg-[#22241F] text-xs font-semibold text-[#1B1C1B] dark:text-[#ECEAE2] hover:bg-[#EFECE3] dark:hover:bg-[#2D3029] disabled:opacity-40 whitespace-nowrap shrink-0"
              >
                ← Previous Step
              </button>

              <button
                type="button"
                onClick={() => {
                  if (stepIdx < steps.length - 1) setStepIdx((i) => i + 1);
                  else if (nextModule) selectTreeItem(nextModule.id, 0);
                }}
                className="px-4 py-2 rounded-lg border border-[#1B1C1B] dark:border-[#ECEAE2] bg-[#FCFBF7] dark:bg-[#2A2D26] text-xs font-semibold text-[#1B1C1B] dark:text-[#ECEAE2] hover:bg-[#EFECE3] dark:hover:bg-[#353830] whitespace-nowrap shrink-0"
              >
                {stepIdx < steps.length - 1
                  ? 'Next Step →'
                  : nextModule
                    ? `Module 0${nextModule.id} →`
                    : 'Finished ✓'}
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
