import React, { useState } from 'react';
import { COURSE_MODULES } from '../../data/modules';
import { ProgressState, RouteView, ModuleTab } from '../../types';
import { ArrowRight, CheckCircle2, Flag, Shield } from 'lucide-react';

interface RoadmapViewProps {
  progress: ProgressState;
  onOpenModule: (moduleId: number, initialTab?: ModuleTab) => void;
  onNavigate: (view: RouteView) => void;
}

const HERO_IMG = '/src/assets/images/hero_cyber_lab_1798798430944.jpg';

export const RoadmapView: React.FC<RoadmapViewProps> = ({
  progress,
  onOpenModule,
  onNavigate,
}) => {
  const [heroFailed, setHeroFailed] = useState(false);

  const totalLessons = COURSE_MODULES.reduce((acc, m) => acc + m.lessons.length, 0);
  const completedLessonsCount = progress.completedLessons.length;
  const completedLabsCount = progress.completedLabs.length;
  const passedQuizzesCount = Object.values(progress.quizScores).filter((q) => q.passed).length;

  const totalItems = totalLessons + COURSE_MODULES.length * 2; // lessons + labs + quizzes
  const doneItems = completedLessonsCount + completedLabsCount + passedQuizzesCount;
  const overallPct = totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 0;

  const totalXp =
    completedLessonsCount * 25 +
    completedLabsCount * 100 +
    passedQuizzesCount * 80 +
    progress.solvedCases.length * 75 +
    progress.capturedFlags.length * 200;

  const getModuleCompletion = (modId: number) => {
    const mod = COURSE_MODULES.find((m) => m.id === modId)!;
    const doneL = mod.lessons.filter((l) => progress.completedLessons.includes(l.id)).length;
    const labDone = progress.completedLabs.includes(mod.lab.id) ? 1 : 0;
    const quizDone = progress.quizScores[mod.id]?.passed ? 1 : 0;
    const total = mod.lessons.length + 2;
    const done = doneL + labDone + quizDone;
    return { done, total, pct: Math.round((done / total) * 100), labDone: Boolean(labDone), quizDone: Boolean(quizDone) };
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Editorial Hero Split */}
      <section className="relative rounded-xl overflow-hidden border border-border-subtle bg-surface grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-8 sm:p-10 lg:p-12 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="text-xs font-medium text-accent">
              7 Modules · Hands-On Labs · Plain Hinglish
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-ink-primary leading-[1.12] tracking-tight">
              Ethical Hacking Seekho, Zero se Root Flag Tak
            </h1>
            <p className="text-sm sm:text-base text-ink-secondary leading-relaxed max-w-2xl">
              Bina boring theory walls ke: har module mein crystal-clear Hinglish lessons, real-world Wireshark & Kali terminal labs, aur graded quizzes. Seedha practice karke seekho.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => onOpenModule(progress.lastModuleId || 1, 'lessons')}
              className="px-5 py-2.5 bg-accent hover:bg-accent-hover text-white font-semibold text-sm rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
            >
              Continue Module {progress.lastModuleId || 1} <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onOpenModule(7, 'lab')}
              className="px-5 py-2.5 border border-border-strong bg-canvas hover:border-accent text-ink-primary font-medium text-sm rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
            >
              <Flag className="w-4 h-4 text-warn" /> Final Boss CTF
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-full bg-surface-elevated border-t lg:border-t-0 lg:border-l border-border-subtle">
          {!heroFailed ? (
            <>
              <img
                src={HERO_IMG}
                alt="Cybersecurity research desk with network packet diagrams"
                referrerPolicy="no-referrer"
                onError={() => setHeroFailed(true)}
                className="w-full h-full object-cover"
              />
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center p-8">
              <Shield className="w-16 h-16 text-accent/40" />
            </div>
          )}
        </div>
      </section>

      {/* Progress Strip (Full-Width 4-Column) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-surface border border-border-subtle rounded-lg space-y-2">
          <div className="text-xs text-ink-muted">Overall Progress</div>
          <div className="text-2xl font-bold font-mono text-ink-primary tabular-nums">{overallPct}%</div>
          <div className="h-1.5 bg-canvas rounded-full overflow-hidden">
            <div className="h-full bg-accent transition-all duration-300" style={{ width: `${overallPct}%` }} />
          </div>
        </div>
        <div className="p-5 bg-surface border border-border-subtle rounded-lg space-y-1">
          <div className="text-xs text-ink-muted">Lessons Completed</div>
          <div className="text-2xl font-bold font-mono text-ink-primary tabular-nums">
            {completedLessonsCount} <span className="text-sm font-normal text-ink-muted">/ {totalLessons}</span>
          </div>
        </div>
        <div className="p-5 bg-surface border border-border-subtle rounded-lg space-y-1">
          <div className="text-xs text-ink-muted">Hands-On Labs</div>
          <div className="text-2xl font-bold font-mono text-ink-primary tabular-nums">
            {completedLabsCount} <span className="text-sm font-normal text-ink-muted">/ {COURSE_MODULES.length}</span>
          </div>
        </div>
        <div className="p-5 bg-surface border border-border-subtle rounded-lg space-y-1">
          <div className="text-xs text-ink-muted">Experience Earned</div>
          <div className="text-2xl font-bold font-mono text-safe tabular-nums">{totalXp.toLocaleString()} XP</div>
        </div>
      </section>

      {/* 7-Module Structured Course Roadmap */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border-subtle pb-4">
          <div>
            <h2 className="text-2xl font-bold text-ink-primary">Course Roadmap</h2>
            <p className="text-sm text-ink-secondary mt-1">
              Koi bhi module locked nahi hai — sequence follow karo ya seedha Module 6 Wireshark Lab aur Module 7 CTF open karo.
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-ink-muted">
            <button type="button" onClick={() => onNavigate('terminal')} className="hover:text-accent transition-colors">
              Kali Cheat-Sheet →
            </button>
            <button type="button" onClick={() => onNavigate('sandbox')} className="hover:text-accent transition-colors">
              Cyber Sandbox →
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {COURSE_MODULES.map((mod) => {
            const stats = getModuleCompletion(mod.id);
            const isMastered = stats.pct === 100;
            const isBoss = mod.id === 7;
            return (
              <div
                key={mod.id}
                className={`p-6 bg-surface border rounded-lg flex flex-col justify-between gap-5 transition-colors ${
                  isBoss ? 'border-amber-500/40 md:col-span-2 lg:col-span-3' : 'border-border-subtle hover:border-border-strong'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
                    <span>
                      Module 0{mod.id} · {mod.level} · {mod.durationLabel}
                    </span>
                    {isMastered ? (
                      <span className="inline-flex items-center gap-1 text-safe font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                      </span>
                    ) : (
                      <span className="font-mono tabular-nums">{stats.pct}%</span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-ink-primary">{mod.title}</h3>
                    <p className="text-sm text-ink-secondary mt-1.5 leading-relaxed">{mod.summary}</p>
                  </div>

                  <div className="text-xs text-ink-muted leading-relaxed">
                    {mod.topics.join(' · ')}
                  </div>
                </div>

                <div className="space-y-4 pt-2 border-t border-border-subtle">
                  <div className="h-1.5 bg-canvas rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${isMastered ? 'bg-safe' : 'bg-accent'}`}
                      style={{ width: `${stats.pct}%` }}
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-4 text-xs">
                      <button
                        type="button"
                        onClick={() => onOpenModule(mod.id, 'lessons')}
                        className="text-ink-primary hover:text-accent font-medium transition-colors"
                      >
                        Lessons ({mod.lessons.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenModule(mod.id, 'lab')}
                        className="text-accent hover:text-accent-hover font-medium transition-colors"
                      >
                        Open Lab
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenModule(mod.id, 'quiz')}
                        className="text-ink-secondary hover:text-ink-primary font-medium transition-colors"
                      >
                        Quiz ({mod.quiz.length})
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenModule(mod.id, 'lessons')}
                      className="text-xs font-semibold text-ink-primary hover:text-accent inline-flex items-center gap-1 transition-colors"
                    >
                      Start <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
