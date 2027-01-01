import { ProgressState } from '../types';
import { CTF_CHALLENGES } from '../data/challenges';
import { COURSE_MODULES } from '../data/modules';

export type HackerRankName =
  | 'Script Kiddie'
  | 'Packet Sniffer'
  | 'Exploit Developer'
  | 'Elite Red Teamer';

export interface HackerRankInfo {
  name: HackerRankName;
  xp: number;
  minXp: number;
  nextXp: number | null;
  progressPct: number;
  tierIndex: number;
  badgeStyle: string;
}

const RANK_TIERS: { name: HackerRankName; min: number; max: number | null; style: string }[] = [
  {
    name: 'Script Kiddie',
    min: 0,
    max: 300,
    style: 'bg-[#EFECE3] dark:bg-[#272A24] border-[#CBC5B6] dark:border-[#3D4039] text-[#52524C] dark:text-[#BDBBB2]',
  },
  {
    name: 'Packet Sniffer',
    min: 300,
    max: 700,
    style: 'bg-[#E3ECF5] dark:bg-[#1B2B3A] border-[#96B4D1] dark:border-[#395B7A] text-[#0F4C81] dark:text-[#93C5FD]',
  },
  {
    name: 'Exploit Developer',
    min: 700,
    max: 1300,
    style: 'bg-[#FBF0CC] dark:bg-[#3A3014] border-[#C9A441] dark:border-[#7B611C] text-[#6D4E06] dark:text-[#FCD34D]',
  },
  {
    name: 'Elite Red Teamer',
    min: 1300,
    max: null,
    style: 'bg-[#DFF0DF] dark:bg-[#173320] border-[#6DA36D] dark:border-[#2E6B3E] text-[#1D5C2E] dark:text-[#86EFAC]',
  },
];

export function computeTotalXp(progress: ProgressState): number {
  const lessonXp = progress.completedLessons.length * 35;
  const labXp = progress.completedLabs.reduce((sum, id) => {
    const ch = CTF_CHALLENGES.find((c) => c.id === String(id));
    if (ch) return sum + ch.xp;
    return sum + 120;
  }, 0);
  const quizXp = Object.values(progress.quizScores).filter((q) => q.passed).length * 90;
  const caseXp = progress.solvedCases.length * 100;
  return lessonXp + labXp + quizXp + caseXp;
}

export function getHackerRank(xp: number): HackerRankInfo {
  let idx = 0;
  for (let i = RANK_TIERS.length - 1; i >= 0; i--) {
    if (xp >= RANK_TIERS[i].min) {
      idx = i;
      break;
    }
  }
  const tier = RANK_TIERS[idx];
  const progressPct =
    tier.max === null
      ? 100
      : Math.min(100, Math.round(((xp - tier.min) / (tier.max - tier.min)) * 100));
  return {
    name: tier.name,
    xp,
    minXp: tier.min,
    nextXp: tier.max,
    progressPct,
    tierIndex: idx,
    badgeStyle: tier.style,
  };
}

export function isCertificateUnlocked(progress: ProgressState): boolean {
  const hasFinalFlag = progress.capturedFlags.includes('FLAG{PRO_HACKER_2027}');
  const allQuizzesPassed = COURSE_MODULES.every((m) => Boolean(progress.quizScores[m.id]?.passed));
  const allLabsDone = COURSE_MODULES.every((m) => progress.completedLabs.includes(m.lab.id));
  return hasFinalFlag || (allQuizzesPassed && allLabsDone);
}

const STREAK_KEY = 'hwa_streak_v1';

export function getAndUpdateStreak(): number {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const raw = localStorage.getItem(STREAK_KEY);
    if (!raw) {
      localStorage.setItem(STREAK_KEY, JSON.stringify({ lastDate: today, count: 1 }));
      return 1;
    }
    const parsed = JSON.parse(raw) as { lastDate: string; count: number };
    if (parsed.lastDate === today) return parsed.count || 1;

    const prevTime = new Date(parsed.lastDate).getTime();
    const todayTime = new Date(today).getTime();
    const diffDays = Math.round((todayTime - prevTime) / (1000 * 60 * 60 * 24));
    const nextCount = diffDays === 1 ? (parsed.count || 1) + 1 : 1;
    localStorage.setItem(STREAK_KEY, JSON.stringify({ lastDate: today, count: nextCount }));
    return nextCount;
  } catch {
    return 1;
  }
}
