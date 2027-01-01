import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CTF_CHALLENGES, ChallengeCategory } from '../../data/challenges';
import { KALI_COMMANDS } from '../../data/commands';
import { CommandCategory } from '../../types';
import { Check, CheckCircle2, Copy, FileCheck2, Play, Rocket, ShieldAlert, Terminal, Target } from 'lucide-react';
import { PentestReportSeed } from '../PentestReportModal';
import { AiPhishingLab } from '../AiPhishingLab';

interface ChallengesViewProps {
  initialChallengeId?: string;
  initialSubView?: 'challenges' | 'cheatsheet' | 'phishing';
  completedChallenges: string[];
  onSolveChallenge: (challengeId: string, flag: string) => void;
  onOpenReport?: (seed: PentestReportSeed) => void;
}

interface TermEntry {
  id: number;
  prompt: string;
  cmd: string;
  out: string;
}

const CATEGORIES: ChallengeCategory[] = [
  'All Challenges',
  'Kali Linux',
  'Web Security',
  'Networking',
  'PrivEsc',
];

export const ChallengesView: React.FC<ChallengesViewProps> = ({
  initialChallengeId,
  initialSubView = 'challenges',
  completedChallenges,
  onSolveChallenge,
  onOpenReport,
}) => {
  const [subView, setSubView] = useState<'challenges' | 'cheatsheet' | 'phishing'>(initialSubView);
  const [category, setCategory] = useState<ChallengeCategory>('All Challenges');
  const [activeId, setActiveId] = useState<string>(initialChallengeId || CTF_CHALLENGES[0].id);

  // Per-challenge terminal state
  const [input, setInput] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [flagInput, setFlagInput] = useState('');
  const [flagMsg, setFlagMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [simState, setSimState] = useState({ escalated: false, scanned: false, discovered: false });
  const [entries, setEntries] = useState<TermEntry[]>([]);

  // Cheat-sheet filter state
  const [sheetCat, setSheetCat] = useState<'All' | CommandCategory>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const termEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSubView(initialSubView);
  }, [initialSubView]);

  useEffect(() => {
    if (initialChallengeId) setActiveId(initialChallengeId);
  }, [initialChallengeId]);

  const activeChallenge = useMemo(
    () => CTF_CHALLENGES.find((c) => c.id === activeId) || CTF_CHALLENGES[0],
    [activeId]
  );

  useEffect(() => {
    setSimState({ escalated: false, scanned: false, discovered: false });
    setShowHint(false);
    setFlagMsg(null);
    setFlagInput(completedChallenges.includes(activeChallenge.id) ? activeChallenge.flag : '');
    setEntries([
      {
        id: 1,
        prompt: activeChallenge.initialPrompt,
        cmd: 'session --start',
        out: activeChallenge.initialOutput,
      },
    ]);
  }, [activeChallenge.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const filteredChallenges = useMemo(
    () => CTF_CHALLENGES.filter((c) => category === 'All Challenges' || c.category === category),
    [category]
  );

  const totalXp = CTF_CHALLENGES.filter((c) => completedChallenges.includes(c.id)).reduce(
    (sum, c) => sum + c.xp,
    0
  );
  const tierPct = Math.min(100, Math.round((completedChallenges.length / CTF_CHALLENGES.length) * 100));

  const runCmd = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    if (trimmed.toLowerCase() === 'clear') {
      setEntries([]);
      setInput('');
      return;
    }
    const res = activeChallenge.resolveCommand(trimmed, simState);
    if (res.nextState) setSimState((s) => ({ ...s, ...res.nextState }));
    setEntries((prev) => [
      ...prev,
      {
        id: Date.now() + Math.random(),
        prompt: simState.escalated ? 'root@megacorp-prod:/root#' : activeChallenge.initialPrompt,
        cmd: trimmed,
        out: res.output,
      },
    ]);
    setInput('');
    setTimeout(() => termEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }), 30);
  };

  const handleSubmitFlag = (e: React.FormEvent) => {
    e.preventDefault();
    if (flagInput.trim() === activeChallenge.flag) {
      setFlagMsg({
        ok: true,
        text: `Sahi Jawab! Tumhe +${activeChallenge.xp} XP mile. Flag verified!`,
      });
      onSolveChallenge(activeChallenge.id, activeChallenge.flag);
    } else {
      setFlagMsg({
        ok: false,
        text: 'Flag match nahi hua. Terminal mein output dhyan se dekho ya Hint button dabao.',
      });
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Ignore
    }
  };

  const filteredCommands = useMemo(
    () => KALI_COMMANDS.filter((c) => sheetCat === 'All' || c.category === sheetCat),
    [sheetCat]
  );

  return (
    <div className="max-w-[1440px] mx-auto px-3 sm:px-5 py-4">
      <div className="flex flex-col lg:flex-row gap-4 items-stretch min-h-[calc(100vh-8.5rem)]">
        {/* LEFT SIDEBAR (Screenshot #3 exact match) */}
        <aside className="w-full lg:w-[340px] shrink-0 bg-[#FCFBF7] dark:bg-[#1C1E1A] border border-[#D5D0C3] dark:border-[#343630] rounded-xl flex flex-col overflow-hidden">
          <div className="p-4 border-b border-[#E3DFD3] dark:border-[#2E302A] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#1B1C1B] dark:text-[#ECEAE2]">
                <Target className="w-4 h-4 text-[#8F2318] dark:text-[#FCA5A5]" />
                <span>Hacking Challenges</span>
              </div>
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => setSubView('phishing')}
                  className={`text-[10px] px-2 py-1 rounded-md border inline-flex items-center gap-1 transition-colors ${
                    subView === 'phishing'
                      ? 'bg-[#F9E0DC] dark:bg-[#3B1B18] border-[#C96A5E] text-[#8F2318] dark:text-[#FCA5A5] font-bold'
                      : 'bg-[#F7F5EE] dark:bg-[#252721] border-[#CBC5B6] dark:border-[#3D4039] text-[#1B1C1B] dark:text-[#ECEAE2]'
                  }`}
                >
                  <ShieldAlert className="w-3 h-3" /> AI Phishing
                </button>
                <button
                  type="button"
                  onClick={() => setSubView((v) => (v === 'cheatsheet' ? 'challenges' : 'cheatsheet'))}
                  className={`text-[10px] px-2 py-1 rounded-md border transition-colors ${
                    subView === 'cheatsheet'
                      ? 'bg-[#EFECE3] dark:bg-[#2B2E27] border-[#1B1C1B] dark:border-[#ECEAE2] font-bold'
                      : 'bg-[#F7F5EE] dark:bg-[#252721] border-[#CBC5B6] dark:border-[#3D4039] text-[#1B1C1B] dark:text-[#ECEAE2]'
                  }`}
                >
                  {subView === 'cheatsheet' ? 'CTF Terminal' : 'Kali Sheet'}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 text-[11px] font-medium">
              <span className="px-2.5 py-1 rounded-full bg-[#EFECE3] dark:bg-[#272A24] border border-[#D5D0C3] dark:border-[#3A3C35] text-[#1B1C1B] dark:text-[#ECEAE2] tabular-nums">
                Completed: {completedChallenges.length} / {CTF_CHALLENGES.length}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#FBF0CC] dark:bg-[#3A3014] border border-[#D8B85B] dark:border-[#7B611C] text-[#6D4E06] dark:text-[#FCD34D] tabular-nums">
                XP: {totalXp}
              </span>
            </div>

            {/* Category filter chips */}
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSubView('challenges');
                    setCategory(cat);
                  }}
                  className={`px-2.5 py-1 text-[11px] rounded-md border transition-colors ${
                    subView === 'challenges' && category === cat
                      ? 'bg-[#EFECE3] dark:bg-[#2B2E27] border-[#1B1C1B] dark:border-[#ECEAE2] font-semibold text-[#1B1C1B] dark:text-[#ECEAE2]'
                      : 'bg-[#FCFBF7] dark:bg-[#21231E] border-[#D5D0C3] dark:border-[#343630] text-[#52524C] dark:text-[#BDBBB2] hover:border-[#9E998D]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Challenge List */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2.5 max-h-[55vh] lg:max-h-[calc(100vh-19rem)]">
            {filteredChallenges.map((ch) => {
              const isSolved = completedChallenges.includes(ch.id);
              const isActive = subView === 'challenges' && ch.id === activeChallenge.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    setSubView('challenges');
                    setActiveId(ch.id);
                  }}
                  className={`w-full text-left p-3.5 rounded-xl border transition-colors space-y-2 ${
                    isActive
                      ? 'bg-[#FAF8F2] dark:bg-[#262923] border-[#1B1C1B] dark:border-[#ECEAE2]'
                      : 'bg-[#FCFBF7] dark:bg-[#1E201C] border-[#D5D0C3] dark:border-[#343630] hover:border-[#9E998D]'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="text-xs font-bold text-[#1B1C1B] dark:text-[#ECEAE2] leading-snug">
                      {ch.code}:<br />
                      {ch.title}
                    </div>
                    <div className="flex flex-wrap items-center gap-1">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                          ch.difficulty === 'Easy'
                            ? 'bg-[#DFF0DF] dark:bg-[#173320] border-[#7DB07D] text-[#1D5C2E] dark:text-[#86EFAC]'
                            : ch.difficulty === 'Medium'
                              ? 'bg-[#FBF0CC] dark:bg-[#3A3014] border-[#C9A441] text-[#6D4E06] dark:text-[#FCD34D]'
                              : 'bg-[#F9E0DC] dark:bg-[#3B1B18] border-[#C96A5E] text-[#8F2318] dark:text-[#FCA5A5]'
                        }`}
                      >
                        {ch.difficulty}
                      </span>
                      {isSolved && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold border bg-[#DFF0DF] dark:bg-[#173320] border-[#7DB07D] text-[#1D5C2E] dark:text-[#86EFAC]">
                          Completed ✓
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="text-[11px] text-[#52524C] dark:text-[#BDBBB2] leading-relaxed">
                    {ch.summary}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Bottom Level Card */}
          <div className="p-3.5 border-t border-[#E3DFD3] dark:border-[#2E302A] bg-[#F7F5EE] dark:bg-[#171815] space-y-1.5">
            <div className="text-xs font-semibold text-[#1B1C1B] dark:text-[#ECEAE2]">
              Level: {tierPct === 100 ? 'Pro Hacker' : tierPct >= 60 ? 'Pentester' : 'Script Kiddie → Pro Hacker'}
            </div>
            <div className="text-[11px] text-[#76756D] dark:text-[#9A988E] tabular-nums">
              ({tierPct}% to next tier)
            </div>
            <div className="h-1.5 bg-[#E3DFD3] dark:bg-[#31332D] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#1D5C2E] dark:bg-[#86EFAC] rounded-full transition-all duration-300"
                style={{ width: `${tierPct}%` }}
              />
            </div>
          </div>
        </aside>

        {/* RIGHT PANEL: Active Challenge OR Kali Cheat-Sheet */}
        {subView === 'challenges' ? (
          <section className="flex-1 min-w-0 bg-[#FCFBF7] dark:bg-[#1C1E1A] border border-[#D5D0C3] dark:border-[#343630] rounded-xl p-5 sm:p-6 space-y-5 flex flex-col">
            <div className="space-y-1.5 pb-3 border-b border-[#E3DFD3] dark:border-[#2E302A]">
              <h1 className="text-lg sm:text-xl font-bold text-[#1B1C1B] dark:text-[#ECEAE2]">
                Active: {activeChallenge.code} — {activeChallenge.title}
              </h1>
              <div className="flex items-center justify-between text-xs text-[#52524C] dark:text-[#BDBBB2]">
                <span>Difficulty: {activeChallenge.difficulty}</span>
                <span className="tabular-nums">Reward: {activeChallenge.xp} XP</span>
              </div>
            </div>

            {/* Task Briefing Box */}
            <div className="p-4 rounded-xl bg-[#F4F1E8] dark:bg-[#22241F] border border-[#D5D0C3] dark:border-[#363932] space-y-2 text-xs leading-relaxed">
              <p className="text-[#1B1C1B] dark:text-[#ECEAE2]">
                <strong>Task:</strong> {activeChallenge.task}
              </p>
              {showHint && (
                <p className="text-[#6D4E06] dark:text-[#FCD34D] pt-1 border-t border-[#DED9CC] dark:border-[#343630]">
                  <strong>Hint:</strong> {activeChallenge.hint}
                </p>
              )}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {activeChallenge.quickCommands.map((qc) => (
                  <button
                    key={qc}
                    type="button"
                    onClick={() => runCmd(qc)}
                    className="px-2 py-1 text-[11px] rounded border border-[#CBC5B6] dark:border-[#40423B] bg-[#FCFBF7] dark:bg-[#2A2D26] hover:border-[#1B1C1B] text-[#1B1C1B] dark:text-[#ECEAE2]"
                  >
                    $ {qc}
                  </button>
                ))}
              </div>
            </div>

            {/* Crisp Paper-Bordered Kali Linux Terminal (exact match Screenshot #3) */}
            <div className="flex-1 min-h-[280px] rounded-xl border border-[#1B1C1B] dark:border-[#5D6056] bg-[#FFFFFF] dark:bg-[#141512] flex flex-col overflow-hidden">
              <div className="px-3.5 py-2 border-b border-[#D5D0C3] dark:border-[#2E302A] bg-[#F2EFE7] dark:bg-[#1E201C] flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#1B1C1B] dark:text-[#ECEAE2]">
                  <Terminal className="w-3.5 h-3.5" /> Terminal — {activeChallenge.initialPrompt.replace('$', '')}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSimState({ escalated: false, scanned: false, discovered: false });
                      setEntries([
                        {
                          id: Date.now(),
                          prompt: activeChallenge.initialPrompt,
                          cmd: 'reset',
                          out: activeChallenge.initialOutput,
                        },
                      ]);
                    }}
                    className="px-2.5 py-0.5 text-[11px] rounded border border-[#1B1C1B] dark:border-[#6B6D64] bg-[#FCFBF7] dark:bg-[#262923] hover:bg-[#EFECE3]"
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setEntries([])}
                    className="px-2.5 py-0.5 text-[11px] rounded border border-[#1B1C1B] dark:border-[#6B6D64] bg-[#FCFBF7] dark:bg-[#262923] hover:bg-[#EFECE3]"
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowHint((h) => !h)}
                    className="px-2.5 py-0.5 text-[11px] rounded border border-[#1B1C1B] dark:border-[#6B6D64] bg-[#FCFBF7] dark:bg-[#262923] hover:bg-[#EFECE3]"
                  >
                    {showHint ? 'Hide Hint' : 'Show Hint'}
                  </button>
                </div>
              </div>

              <div className="flex-1 p-4 space-y-2.5 text-xs overflow-y-auto max-h-[300px]">
                {entries.map((e) => (
                  <div key={e.id} className="space-y-1">
                    <div>
                      <span className="font-semibold text-[#1D5C2E] dark:text-[#86EFAC]">{e.prompt}</span>{' '}
                      <span className="text-[#1B1C1B] dark:text-[#ECEAE2]">{e.cmd}</span>
                    </div>
                    <pre className="whitespace-pre-wrap text-[#3D3D38] dark:text-[#C7C5BC] leading-relaxed">
                      {e.out}
                    </pre>
                  </div>
                ))}
                <div ref={termEndRef} />
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runCmd(input);
                }}
                className="flex items-center gap-2 px-4 py-2.5 border-t border-[#E3DFD3] dark:border-[#2E302A] bg-[#FAF8F2] dark:bg-[#191B17]"
              >
                <span className="text-xs font-semibold text-[#1D5C2E] dark:text-[#86EFAC] shrink-0">
                  {simState.escalated ? 'root@megacorp-prod:/root#' : activeChallenge.initialPrompt}
                </span>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="type command..."
                  className="flex-1 bg-transparent text-xs text-[#1B1C1B] dark:text-[#ECEAE2] placeholder:text-[#76756D] focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-2.5 py-1 text-[11px] font-semibold rounded border border-[#1B1C1B] dark:border-[#ECEAE2] bg-[#FCFBF7] dark:bg-[#2A2D26] hover:bg-[#EFECE3]"
                >
                  Run
                </button>
              </form>
            </div>

            {/* Flag Submission Box */}
            <form
              onSubmit={handleSubmitFlag}
              className="p-4 rounded-xl border border-[#D5D0C3] dark:border-[#343630] bg-[#F4F1E8] dark:bg-[#20221D] space-y-3"
            >
              <div className="text-xs font-bold text-[#1B1C1B] dark:text-[#ECEAE2]">Flag Submission</div>
              <input
                type="text"
                value={flagInput}
                onChange={(e) => setFlagInput(e.target.value)}
                placeholder="Enter Flag (e.g. FLAG{...})"
                className="w-full px-3.5 py-2 text-xs bg-[#FCFBF7] dark:bg-[#181A16] border border-[#CBC5B6] dark:border-[#40423B] rounded-lg text-[#1B1C1B] dark:text-[#ECEAE2]"
              />
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold rounded-lg border border-[#1D5C2E] bg-[#DFF0DF] dark:bg-[#173320] text-[#1D5C2E] dark:text-[#86EFAC] hover:bg-[#CEE7CE] transition-colors"
                >
                  Submit Flag (Verify)
                </button>
                <button
                  type="button"
                  onClick={() => setShowHint(true)}
                  className="px-4 py-2 text-xs font-semibold rounded-lg border border-[#1B1C1B] dark:border-[#6B6D64] bg-[#FCFBF7] dark:bg-[#262923] text-[#1B1C1B] dark:text-[#ECEAE2] hover:bg-[#EFECE3]"
                >
                  Hint (Cost: 0 XP)
                </button>
                {onOpenReport && (
                  <button
                    type="button"
                    onClick={() =>
                      onOpenReport({
                        title: `${activeChallenge.code}: ${activeChallenge.title}`,
                        target: `lab://hackingwithaijtnib/${activeChallenge.id}`,
                        severity:
                          activeChallenge.difficulty === 'Hard'
                            ? 'Critical'
                            : activeChallenge.difficulty === 'Medium'
                              ? 'High'
                              : 'Medium',
                        vulnClass:
                          activeChallenge.category === 'PrivEsc'
                            ? 'Privilege Escalation (SUID / Sudo Misconfig / CWE-269)'
                            : activeChallenge.category === 'Web Security'
                              ? 'SQL Injection (CWE-89)'
                              : 'Broken Access Control (IDOR / CWE-639)',
                        evidence: `Solved ${activeChallenge.code} (${activeChallenge.title}) and captured verified flag: ${
                          completedChallenges.includes(activeChallenge.id) || flagInput.trim() === activeChallenge.flag
                            ? activeChallenge.flag
                            : 'FLAG{PENDING_VERIFICATION}'
                        }`,
                      })
                    }
                    className={`px-4 py-2 text-xs font-bold rounded-lg border inline-flex items-center gap-1.5 transition-colors ${
                      completedChallenges.includes(activeChallenge.id) || flagMsg?.ok
                        ? 'border-[#1B1C1B] dark:border-[#ECEAE2] bg-[#EFECE3] dark:bg-[#2B2E27] text-[#1B1C1B] dark:text-[#ECEAE2]'
                        : 'border-[#CBC5B6] dark:border-[#40423B] bg-[#FCFBF7] dark:bg-[#22241F] text-[#52524C] dark:text-[#BDBBB2] hover:border-[#1B1C1B]'
                    }`}
                  >
                    <FileCheck2 className="w-3.5 h-3.5" /> Write Pentest Report
                  </button>
                )}
              </div>
              {flagMsg && (
                <div
                  className={`p-2.5 rounded-lg border text-xs flex items-center gap-2 ${
                    flagMsg.ok
                      ? 'bg-[#DFF0DF] dark:bg-[#173320] border-[#6DA36D] text-[#1D5C2E] dark:text-[#86EFAC]'
                      : 'bg-[#F9E0DC] dark:bg-[#3B1B18] border-[#C96A5E] text-[#8F2318] dark:text-[#FCA5A5]'
                  }`}
                >
                  {flagMsg.ok && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                  <span>{flagMsg.text}</span>
                </div>
              )}
            </form>
          </section>
        ) : subView === 'phishing' ? (
          <section className="flex-1 min-w-0 bg-[#FCFBF7] dark:bg-[#1C1E1A] border border-[#D5D0C3] dark:border-[#343630] rounded-xl p-5 sm:p-6 space-y-4">
            <AiPhishingLab
              completed={completedChallenges.includes('ch-ai-phishing')}
              onComplete={(flag) => onSolveChallenge('ch-ai-phishing', flag)}
            />
          </section>
        ) : (
          /* Kali Linux Cheat-Sheet View */
          <section className="flex-1 min-w-0 bg-[#FCFBF7] dark:bg-[#1C1E1A] border border-[#D5D0C3] dark:border-[#343630] rounded-xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E3DFD3] dark:border-[#2E302A] pb-4">
              <div>
                <h1 className="text-xl font-bold text-[#1B1C1B] dark:text-[#ECEAE2] inline-flex items-center gap-2">
                  <Rocket className="w-4 h-4" /> Kali Linux Command Cheat-Sheet
                </h1>
                <p className="text-xs text-[#52524C] dark:text-[#BDBBB2] mt-1">
                  Recon, Exploitation, Post-Exploitation, aur Networking commands — Hinglish explanation + one-click Copy.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(['All', 'Recon', 'Exploitation', 'Post-Exploitation', 'Networking'] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSheetCat(c)}
                    className={`px-2.5 py-1 text-[11px] rounded-md border ${
                      sheetCat === c
                        ? 'bg-[#EFECE3] dark:bg-[#2B2E27] border-[#1B1C1B] dark:border-[#ECEAE2] font-semibold'
                        : 'bg-[#FCFBF7] dark:bg-[#20221D] border-[#D5D0C3] dark:border-[#343630] text-[#52524C] dark:text-[#BDBBB2]'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {filteredCommands.map((cmd) => (
                <div
                  key={cmd.id}
                  className="p-4 rounded-xl border border-[#D5D0C3] dark:border-[#343630] bg-[#FAF8F2] dark:bg-[#181A16] space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-[#76756D]">
                        {cmd.category}
                      </div>
                      <div className="text-xs font-bold text-[#1B1C1B] dark:text-[#ECEAE2]">
                        {cmd.name}
                      </div>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCopy(cmd.id, cmd.command)}
                        className="px-2 py-1 text-[11px] rounded border border-[#CBC5B6] dark:border-[#40423B] bg-[#FCFBF7] dark:bg-[#252721] inline-flex items-center gap-1"
                      >
                        {copiedId === cmd.id ? <Check className="w-3 h-3 text-[#1D5C2E]" /> : <Copy className="w-3 h-3" />}
                        {copiedId === cmd.id ? 'Copied' : 'Copy'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSubView('challenges');
                          setTimeout(() => runCmd(cmd.command), 50);
                        }}
                        className="px-2 py-1 text-[11px] rounded border border-[#1B1C1B] dark:border-[#ECEAE2] bg-[#FCFBF7] dark:bg-[#2A2D26] inline-flex items-center gap-1"
                      >
                        <Play className="w-3 h-3" /> Try
                      </button>
                    </div>
                  </div>
                  <pre className="p-2.5 rounded-lg border border-[#D5D0C3] dark:border-[#343630] bg-[#FFFFFF] dark:bg-[#121310] text-xs overflow-x-auto text-[#1B1C1B] dark:text-[#E5E3DB]">
                    {cmd.command}
                  </pre>
                  <p className="text-[11px] text-[#4C4C46] dark:text-[#BDBBB2] leading-relaxed">
                    {cmd.hinglishExplanation}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
