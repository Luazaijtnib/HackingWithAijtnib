/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { LabId, ModuleTab, ProgressState } from './types';
import { LearnView } from './components/views/LearnView';
import { ChallengesView } from './components/views/ChallengesView';
import { SandboxMode, SandboxView } from './components/views/SandboxView';
import { CaseFilesPaperView } from './components/views/CaseFilesPaperView';
import { ProRoadmapView, RoadmapSection } from './components/views/ProRoadmapView';
import { QuickSearchModal } from './components/QuickSearchModal';
import { CertificateModal } from './components/CertificateModal';
import { PentestReportModal, PentestReportSeed } from './components/PentestReportModal';
import {
  computeTotalXp,
  getAndUpdateStreak,
  getHackerRank,
  isCertificateUnlocked,
} from './utils/rank';
import {
  Award,
  BookOpen,
  Compass,
  FileText,
  Flame,
  Globe,
  Moon,
  Rocket,
  Search,
  Share2,
  Sun,
  TerminalSquare,
} from 'lucide-react';

type MainTab = 'learn' | 'challenges' | 'sandbox' | 'cases' | 'roadmap';

const STORAGE_KEY = 'hackingwithaijtnib_progress_v2';

const DEFAULT_PROGRESS: ProgressState = {
  completedLessons: [],
  completedLabs: [],
  quizScores: {},
  solvedCases: [],
  capturedFlags: [],
  lastModuleId: 1,
};

function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_PROGRESS, ...parsed };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<MainTab>('learn');
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('hwa_theme') === 'dark';
    } catch {
      return false;
    }
  });
  const [searchOpen, setSearchOpen] = useState(false);
  const [certOpen, setCertOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportSeed, setReportSeed] = useState<PentestReportSeed | null>(null);
  const [sandboxMode, setSandboxMode] = useState<SandboxMode>('crypto');
  const [roadmapSection, setRoadmapSection] = useState<RoadmapSection>('kali');
  const [streak] = useState<number>(() => getAndUpdateStreak());

  // Navigation targets for cross-tab jumps (Ctrl+K, etc.)
  const [learnTarget, setLearnTarget] = useState<{
    moduleId: number;
    tab: ModuleTab;
    lessonId?: string;
    nonce: number;
  }>({ moduleId: 1, tab: 'lessons', nonce: 0 });
  const [challengeTarget, setChallengeTarget] = useState<{
    id?: string;
    subView: 'challenges' | 'cheatsheet' | 'phishing';
  }>({ subView: 'challenges' });
  const [caseTargetId, setCaseTargetId] = useState<string | undefined>(undefined);

  const [progress, setProgress] = useState<ProgressState>(loadProgress);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem('hwa_theme', darkMode ? 'dark' : 'light');
    } catch {
      // Ignore
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore
    }
  }, [progress]);

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((o) => !o);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const toggleLesson = (lessonId: string) => {
    setProgress((prev) => {
      const exists = prev.completedLessons.includes(lessonId);
      return {
        ...prev,
        completedLessons: exists
          ? prev.completedLessons.filter((id) => id !== lessonId)
          : [...prev.completedLessons, lessonId],
      };
    });
  };

  const completeLab = (labId: LabId, flag?: string) => {
    setProgress((prev) => ({
      ...prev,
      completedLabs: prev.completedLabs.includes(labId)
        ? prev.completedLabs
        : [...prev.completedLabs, labId],
      capturedFlags:
        flag && !prev.capturedFlags.includes(flag)
          ? [...prev.capturedFlags, flag]
          : prev.capturedFlags,
    }));
  };

  const solveChallenge = (challengeId: string, flag: string) => {
    setProgress((prev) => ({
      ...prev,
      completedLabs: prev.completedLabs.includes(challengeId as LabId)
        ? prev.completedLabs
        : [...prev.completedLabs, challengeId as LabId],
      capturedFlags: prev.capturedFlags.includes(flag)
        ? prev.capturedFlags
        : [...prev.capturedFlags, flag],
    }));
  };

  const submitQuiz = (moduleId: number, score: number, total: number, passed: boolean) => {
    setProgress((prev) => {
      const existing = prev.quizScores[moduleId];
      if (existing && existing.score >= score) return prev;
      return {
        ...prev,
        quizScores: {
          ...prev.quizScores,
          [moduleId]: { score, total, passed: passed || Boolean(existing?.passed) },
        },
      };
    });
  };

  const solveCase = (caseId: string) => {
    setProgress((prev) => ({
      ...prev,
      solvedCases: prev.solvedCases.includes(caseId)
        ? prev.solvedCases
        : [...prev.solvedCases, caseId],
    }));
  };

  const contextTag =
    activeTab === 'learn'
      ? 'designed for\ninteractive learning'
      : activeTab === 'challenges'
        ? 'interactive ctf lab'
        : activeTab === 'sandbox'
          ? 'crypto & http\nrepeater lab'
          : activeTab === 'roadmap'
            ? 'real-world career\n& legal arsenal'
            : 'investigative cyber\ndossiers';

  const navTabs: { id: MainTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'learn', label: 'Learn', icon: BookOpen },
    { id: 'challenges', label: 'Challenges', icon: Rocket },
    { id: 'sandbox', label: 'Sandbox', icon: Share2 },
    { id: 'cases', label: 'Case Files', icon: FileText },
    { id: 'roadmap', label: 'Pro Roadmap', icon: Compass },
  ];

  // Track solved challenge IDs from completedLabs array
  const solvedChallengeIds = progress.completedLabs.filter((id) =>
    String(id).startsWith('ch-')
  ) as string[];

  const totalXp = computeTotalXp(progress);
  const rank = getHackerRank(totalXp);
  const certificateUnlocked = isCertificateUnlocked(progress);
  const hasFinalFlag = progress.capturedFlags.includes('FLAG{PRO_HACKER_2027}');

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F5EE] dark:bg-[#171815] text-[#1B1C1B] dark:text-[#ECEAE2] transition-colors">
      {/* EXACT SCREENSHOT ROW 1: Top Header */}
      <header className="bg-[#FCFBF7] dark:bg-[#1C1E1A] border-b border-[#DED9CC] dark:border-[#2E302A]">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 py-3 flex items-center justify-between gap-4">
          {/* Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('learn')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 group"
          >
            <span className="w-8 h-8 rounded-md bg-[#1B1C1B] dark:bg-[#ECEAE2] text-[#FCFBF7] dark:text-[#171815] flex items-center justify-center">
              <TerminalSquare className="w-5 h-5" />
            </span>
            <span className="font-sans text-lg sm:text-xl font-extrabold tracking-tight text-[#1B1C1B] dark:text-[#ECEAE2] group-hover:opacity-80 transition-opacity">
              HackingWithAijtnib
            </span>
          </button>

          {/* Right Utility Strip */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#D5D0C3] dark:border-[#3A3C35] bg-[#F7F5EE] dark:bg-[#232520] hover:border-[#1B1C1B] dark:hover:border-[#ECEAE2] text-xs text-[#52524C] dark:text-[#BDBBB2] transition-colors whitespace-nowrap"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Ctrl</span>
              <kbd className="hidden sm:inline px-1.5 py-0.5 text-[10px] rounded border border-[#CBC5B6] dark:border-[#40423B] bg-[#FCFBF7] dark:bg-[#1C1E1A]">
                K
              </kbd>
            </button>

            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D5D0C3] dark:border-[#3A3C35] bg-[#F7F5EE] dark:bg-[#232520] text-xs text-[#1B1C1B] dark:text-[#ECEAE2] whitespace-nowrap">
              <Globe className="w-3.5 h-3.5 text-[#52524C] dark:text-[#BDBBB2]" /> Hinglish
            </span>

            <button
              type="button"
              aria-label="Toggle dark mode"
              onClick={() => setDarkMode((d) => !d)}
              className="w-8 h-8 rounded-lg border border-[#D5D0C3] dark:border-[#3A3C35] bg-[#F7F5EE] dark:bg-[#232520] hover:border-[#1B1C1B] dark:hover:border-[#ECEAE2] flex items-center justify-center text-[#1B1C1B] dark:text-[#ECEAE2] transition-colors"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <div className="hidden md:block px-3 py-1 rounded-lg border border-[#E3DFD3] dark:border-[#31332D] bg-[#F7F5EE] dark:bg-[#20221D] text-[10px] leading-tight text-[#52524C] dark:text-[#A3A197] whitespace-pre-line">
              {contextTag}
            </div>
          </div>
        </div>
      </header>

      {/* EXACT SCREENSHOT ROW 2: Primary Tab Navigation Strip + Compact Rank/Streak Status */}
      <nav className="bg-[#F7F5EE] dark:bg-[#171815] border-b border-[#E3DFD3] dark:border-[#2A2C27]">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 py-2.5 flex items-center justify-between gap-4 overflow-x-auto">
          <div className="flex items-center gap-2 shrink-0">
            {navTabs.map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(t.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 border ${
                    active
                      ? 'bg-[#EFECE3] dark:bg-[#272A24] border-[#C9C4B6] dark:border-[#494B43] font-bold text-[#1B1C1B] dark:text-[#ECEAE2]'
                      : 'bg-transparent border-transparent text-[#52524C] dark:text-[#A3A197] hover:bg-[#EFECE3]/60 dark:hover:bg-[#232520] hover:text-[#1B1C1B] dark:hover:text-[#ECEAE2]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {t.label}
                </button>
              );
            })}
          </div>

          <div className="hidden lg:flex items-center gap-2 shrink-0 text-[11px]">
            <span className={`px-2.5 py-1 rounded-full border font-semibold ${rank.badgeStyle}`}>
              {rank.name}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-[#D5D0C3] dark:border-[#3A3C35] bg-[#FCFBF7] dark:bg-[#22241F] text-[#6D4E06] dark:text-[#FCD34D] font-semibold tabular-nums">
              <Flame className="w-3.5 h-3.5" /> {streak}d · {rank.xp} XP
            </span>
            <button
              type="button"
              onClick={() => setCertOpen(true)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border font-semibold transition-colors ${
                certificateUnlocked
                  ? 'bg-[#DFF0DF] dark:bg-[#173320] border-[#6DA36D] text-[#1D5C2E] dark:text-[#86EFAC]'
                  : 'bg-[#FCFBF7] dark:bg-[#22241F] border-[#D5D0C3] dark:border-[#3A3C35] text-[#52524C] dark:text-[#BDBBB2] hover:border-[#1B1C1B]'
              }`}
            >
              <Award className="w-3.5 h-3.5" /> Certificate
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1">
        {activeTab === 'learn' && (
          <LearnView
            initialModuleId={learnTarget.moduleId}
            initialTab={learnTarget.tab}
            initialLessonId={learnTarget.lessonId}
            progress={progress}
            onToggleLesson={toggleLesson}
            onCompleteLab={completeLab}
            onSubmitQuiz={submitQuiz}
            onChangeActiveModule={(modId) =>
              setProgress((prev) => ({ ...prev, lastModuleId: modId }))
            }
            rank={rank}
            streak={streak}
            certificateUnlocked={certificateUnlocked}
            onOpenCertificate={() => setCertOpen(true)}
          />
        )}

        {activeTab === 'challenges' && (
          <ChallengesView
            initialChallengeId={challengeTarget.id}
            initialSubView={challengeTarget.subView}
            completedChallenges={solvedChallengeIds}
            onSolveChallenge={solveChallenge}
            onOpenReport={(seed) => {
              setReportSeed(seed);
              setReportOpen(true);
            }}
          />
        )}

        {activeTab === 'sandbox' && (
          <SandboxView
            initialMode={sandboxMode}
            onOpenReport={(seed) => {
              setReportSeed(seed);
              setReportOpen(true);
            }}
          />
        )}

        {activeTab === 'cases' && (
          <CaseFilesPaperView
            initialCaseId={caseTargetId}
            solvedCases={progress.solvedCases}
            onSolveCase={solveCase}
          />
        )}

        {activeTab === 'roadmap' && <ProRoadmapView initialSection={roadmapSection} />}
      </main>

      {/* Global Ctrl+K Quick Search Modal */}
      <QuickSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onJumpModule={(moduleId, tab = 'lessons', lessonId) => {
          setLearnTarget({ moduleId, tab, lessonId, nonce: Date.now() });
          setActiveTab('learn');
        }}
        onJumpChallenge={(challengeId) => {
          setChallengeTarget({ id: challengeId, subView: 'challenges' });
          setActiveTab('challenges');
        }}
        onJumpKaliSheet={() => {
          setChallengeTarget({ subView: 'cheatsheet' });
          setActiveTab('challenges');
        }}
        onJumpSandbox={() => {
          setSandboxMode('crypto');
          setActiveTab('sandbox');
        }}
        onJumpHttpInspector={() => {
          setSandboxMode('http');
          setActiveTab('sandbox');
        }}
        onJumpArsenal={() => {
          setSandboxMode('arsenal');
          setActiveTab('sandbox');
        }}
        onJumpAiPhishing={() => {
          setChallengeTarget({ subView: 'phishing' });
          setActiveTab('challenges');
        }}
        onJumpRoadmap={() => {
          setRoadmapSection('kali');
          setActiveTab('roadmap');
        }}
        onJumpAudit={() => {
          setRoadmapSection('audit');
          setActiveTab('roadmap');
        }}
        onOpenReport={() => {
          setReportSeed(null);
          setReportOpen(true);
        }}
        onJumpCase={(caseId) => {
          setCaseTargetId(caseId);
          setActiveTab('cases');
        }}
      />

      {/* Retro-Paper Hacker Certificate Generator Modal */}
      <CertificateModal
        open={certOpen}
        onClose={() => setCertOpen(false)}
        unlocked={certificateUnlocked}
        rank={rank}
        streak={streak}
        completedLessonsCount={progress.completedLessons.length}
        completedLabsCount={progress.completedLabs.length}
        hasFinalFlag={hasFinalFlag}
      />

      {/* Retro-Paper Bug Bounty & Pentest Report Builder Modal */}
      <PentestReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        seed={reportSeed}
      />
    </div>
  );
}
