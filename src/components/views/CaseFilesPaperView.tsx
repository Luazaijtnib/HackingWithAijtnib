import React, { useEffect, useMemo, useState } from 'react';
import { CASE_FILES } from '../../data/caseFiles';
import { CheckCircle2, Folder, ShieldCheck } from 'lucide-react';

interface CaseFilesPaperViewProps {
  initialCaseId?: string;
  solvedCases: string[];
  onSolveCase: (caseId: string) => void;
}

export const CaseFilesPaperView: React.FC<CaseFilesPaperViewProps> = ({
  initialCaseId,
  solvedCases,
  onSolveCase,
}) => {
  const [activeCaseId, setActiveCaseId] = useState<string>(initialCaseId || CASE_FILES[0].id);
  const [clueIdx, setClueIdx] = useState(0);
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [verified, setVerified] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (initialCaseId) {
      setActiveCaseId(initialCaseId);
      setClueIdx(0);
    }
  }, [initialCaseId]);

  const activeCase = useMemo(
    () => CASE_FILES.find((c) => c.id === activeCaseId) || CASE_FILES[0],
    [activeCaseId]
  );

  // Build steps: Clue chapters + Blue Team Debrief step
  const totalSteps = activeCase.chapters.length + 1;
  const currentChapter = activeCase.chapters[clueIdx];
  const isDebrief = clueIdx === activeCase.chapters.length;

  const intelScore = solvedCases.length * 450;

  const handleVerifyClue = () => {
    if (!currentChapter) return;
    const choice = picked[currentChapter.id];
    if (choice === undefined) return;
    const ok = choice === currentChapter.question.correctIndex;
    setVerified((prev) => ({ ...prev, [currentChapter.id]: true }));
    if (ok) {
      const allCorrect = activeCase.chapters.every((ch) =>
        ch.id === currentChapter.id ? true : picked[ch.id] === ch.question.correctIndex
      );
      if (allCorrect) onSolveCase(activeCase.id);
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto px-3 sm:px-5 py-4">
      <div className="flex flex-col lg:flex-row gap-4 items-stretch min-h-[calc(100vh-8.5rem)]">
        {/* LEFT SIDEBAR: Case Files List (Screenshot #2 exact match) */}
        <aside className="w-full lg:w-[340px] shrink-0 bg-[#FCFBF7] dark:bg-[#1C1E1A] border border-[#D5D0C3] dark:border-[#343630] rounded-xl flex flex-col overflow-hidden">
          <div className="p-4 border-b border-[#E3DFD3] dark:border-[#2E302A] space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#1B1C1B] dark:text-[#ECEAE2]">
              <Folder className="w-4 h-4 fill-[#FBF0CC] stroke-[#6D4E06] dark:fill-[#3A3014] dark:stroke-[#FCD34D]" />
              <span>Investigative Case Files</span>
            </div>
            <div className="flex flex-wrap gap-2 text-[11px] font-medium">
              <span className="px-2.5 py-1 rounded-full bg-[#EFECE3] dark:bg-[#272A24] border border-[#D5D0C3] dark:border-[#3A3C35] tabular-nums">
                Solved: {solvedCases.length} / {CASE_FILES.length}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#EFECE3] dark:bg-[#272A24] border border-[#D5D0C3] dark:border-[#3A3C35] tabular-nums">
                Intel Score: {intelScore} pts
              </span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
            {CASE_FILES.map((cf, idx) => {
              const solved = solvedCases.includes(cf.id);
              const active = cf.id === activeCase.id;
              return (
                <button
                  key={cf.id}
                  type="button"
                  onClick={() => {
                    setActiveCaseId(cf.id);
                    setClueIdx(0);
                  }}
                  className={`w-full text-left p-3.5 rounded-xl border transition-colors space-y-2 ${
                    active
                      ? 'bg-[#FAF8F2] dark:bg-[#262923] border-[#1B1C1B] dark:border-[#ECEAE2]'
                      : 'bg-[#FCFBF7] dark:bg-[#1E201C] border-[#D5D0C3] dark:border-[#343630] hover:border-[#9E998D]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-xs font-bold text-[#1B1C1B] dark:text-[#ECEAE2] leading-snug">
                      Case #0{idx + 1}:<br />
                      {cf.title}
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      {solved ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold border bg-[#DFF0DF] dark:bg-[#173320] border-[#7DB07D] text-[#1D5C2E] dark:text-[#86EFAC]">
                          Solved ✓
                        </span>
                      ) : active ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold border bg-[#FBF0CC] dark:bg-[#3A3014] border-[#C9A441] text-[#6D4E06] dark:text-[#FCD34D]">
                          Active
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-medium border bg-[#EFECE3] dark:bg-[#252721] border-[#D5D0C3] dark:border-[#363932] text-[#52524C] dark:text-[#BDBBB2]">
                          Ready
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="text-[11px] text-[#52524C] dark:text-[#BDBBB2] leading-relaxed line-clamp-3">
                    {cf.brief}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="p-3.5 border-t border-[#E3DFD3] dark:border-[#2E302A] bg-[#F7F5EE] dark:bg-[#171815] text-xs">
            <div className="font-semibold text-[#1B1C1B] dark:text-[#ECEAE2]">
              Forensic Detective Level:
            </div>
            <div className="text-[#52524C] dark:text-[#BDBBB2] text-[11px] mt-0.5">
              {solvedCases.length === CASE_FILES.length
                ? 'Senior Incident Commander'
                : solvedCases.length >= 2
                  ? 'SOC Field Investigator'
                  : 'Apprentice Inspector'}
            </div>
          </div>
        </aside>

        {/* RIGHT DOSSIER PANEL (Screenshot #2 exact match) */}
        <section className="flex-1 min-w-0 bg-[#FCFBF7] dark:bg-[#1C1E1A] border border-[#D5D0C3] dark:border-[#343630] rounded-xl flex flex-col justify-between overflow-hidden">
          <div className="p-5 sm:p-7 space-y-5 flex-1">
            {/* Case Header */}
            <div className="space-y-2 pb-4 border-b border-[#E3DFD3] dark:border-[#2E302A]">
              <h1 className="text-lg sm:text-xl font-bold text-[#1B1C1B] dark:text-[#ECEAE2] uppercase tracking-tight">
                {activeCase.title} ({activeCase.year})
              </h1>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F9E0DC] dark:bg-[#3B1B18] border border-[#C96A5E] text-[#8F2318] dark:text-[#FCA5A5] text-[11px] font-semibold">
                    Severity: Critical
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FBF0CC] dark:bg-[#3A3014] border border-[#C9A441] text-[#6D4E06] dark:text-[#FCD34D] text-[11px] font-semibold">
                    Type: {activeCase.category}
                  </span>
                </div>
                <span className="text-[#52524C] dark:text-[#BDBBB2] tabular-nums">
                  Step {clueIdx + 1} of {totalSteps}
                </span>
              </div>
            </div>

            {!isDebrief && currentChapter ? (
              <>
                {/* Incident Brief */}
                <div className="space-y-2 text-sm leading-[1.7] text-[#2A2B28] dark:text-[#D5D3CA] max-w-3xl">
                  <p>
                    <strong>Incident Brief:</strong> {activeCase.brief}
                  </p>
                  <p className="text-xs text-[#52524C] dark:text-[#BDBBB2]">
                    {currentChapter.narrative}
                  </p>
                </div>

                {/* Bold-Bordered Evidence & Forensic Logs Card */}
                <div className="rounded-xl border border-[#1B1C1B] dark:border-[#6B6D64] bg-[#FFFFFF] dark:bg-[#141512] overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-[#D5D0C3] dark:border-[#2E302A] bg-[#F2EFE7] dark:bg-[#20221D] text-xs font-bold text-[#1B1C1B] dark:text-[#ECEAE2]">
                    EVIDENCE & FORENSIC LOGS: {currentChapter.evidenceTitle}
                  </div>
                  <pre className="p-4 text-xs text-[#1B1C1B] dark:text-[#E5E3DB] overflow-x-auto leading-relaxed">
                    {currentChapter.evidenceLog}
                  </pre>
                </div>

                {/* Detective Quiz Card */}
                <div className="rounded-xl border border-[#D5D0C3] dark:border-[#343630] bg-[#F4F1E8] dark:bg-[#20221D] p-5 space-y-3.5">
                  <div className="text-xs font-bold text-[#1B1C1B] dark:text-[#ECEAE2]">
                    ? DETECTIVE QUIZ: {currentChapter.question.prompt}
                  </div>

                  <div className="space-y-2">
                    {currentChapter.question.options.map((opt, idx) => {
                      const active = picked[currentChapter.id] === idx;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setPicked((p) => ({ ...p, [currentChapter.id]: idx }));
                            setVerified((v) => ({ ...v, [currentChapter.id]: false }));
                          }}
                          className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-xs flex items-center gap-2.5 transition-colors ${
                            active
                              ? 'bg-[#FFFFFF] dark:bg-[#2A2D26] border-[#1B1C1B] dark:border-[#ECEAE2] font-semibold'
                              : 'bg-[#FCFBF7] dark:bg-[#181A16] border-[#D5D0C3] dark:border-[#363932] text-[#3D3D38] dark:text-[#C7C5BC] hover:border-[#9E998D]'
                          }`}
                        >
                          <span
                            className={`w-3.5 h-3.5 rounded-full border shrink-0 flex items-center justify-center ${
                              active
                                ? 'border-[#1B1C1B] dark:border-[#ECEAE2]'
                                : 'border-[#9E998D]'
                            }`}
                          >
                            {active && (
                              <span className="w-2 h-2 rounded-full bg-[#1B1C1B] dark:bg-[#ECEAE2]" />
                            )}
                          </span>
                          <span>
                            {idx + 1}. {opt}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={handleVerifyClue}
                    className="px-4 py-2 text-xs font-bold rounded-lg border border-[#1B1C1B] dark:border-[#ECEAE2] bg-[#FCFBF7] dark:bg-[#2A2D26] text-[#1B1C1B] dark:text-[#ECEAE2] hover:bg-[#EFECE3]"
                  >
                    Check Answer (Verify Clue)
                  </button>

                  {verified[currentChapter.id] && (
                    <div
                      className={`text-xs pt-1 flex items-start gap-2 ${
                        picked[currentChapter.id] === currentChapter.question.correctIndex
                          ? 'text-[#1D5C2E] dark:text-[#86EFAC]'
                          : 'text-[#8F2318] dark:text-[#FCA5A5]'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>
                        {picked[currentChapter.id] === currentChapter.question.correctIndex
                          ? currentChapter.question.feedbackCorrect
                          : currentChapter.question.feedbackWrong}
                      </span>
                    </div>
                  )}
                </div>
              </>
            ) : (
              /* Debrief & Timeline Step */
              <div className="space-y-5 max-w-3xl">
                <div className="p-5 rounded-xl border border-[#1B1C1B] dark:border-[#6B6D64] bg-[#FFFFFF] dark:bg-[#141512] space-y-3">
                  <div className="text-xs font-bold inline-flex items-center gap-2 text-[#1D5C2E] dark:text-[#86EFAC]">
                    <ShieldCheck className="w-4 h-4" /> BLUE TEAM DEFENSE TAKEAWAYS
                  </div>
                  <ul className="space-y-2 list-disc pl-5 text-xs text-[#2A2B28] dark:text-[#D5D3CA] leading-relaxed">
                    {activeCase.blueTeamTakeaways.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2.5">
                  <div className="text-xs font-bold text-[#1B1C1B] dark:text-[#ECEAE2]">
                    Chronological Attack Timeline
                  </div>
                  <div className="space-y-2">
                    {activeCase.timeline.map((step) => (
                      <div
                        key={step.date}
                        className="p-3 rounded-lg border border-[#D5D0C3] dark:border-[#343630] bg-[#F4F1E8] dark:bg-[#20221D] text-xs flex flex-wrap gap-2"
                      >
                        <span className="font-bold text-[#1B1C1B] dark:text-[#ECEAE2] min-w-[120px]">
                          {step.date}
                        </span>
                        <span className="text-[#4C4C46] dark:text-[#BDBBB2] flex-1">{step.event}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Clue Stepper Bar (Screenshot #2 exact match) */}
          <div className="px-4 sm:px-7 py-3.5 border-t border-[#E3DFD3] dark:border-[#2E302A] bg-[#F7F5EE] dark:bg-[#171815] space-y-3">
            <div className="flex items-center justify-center">
              {Array.from({ length: totalSteps }, (_, idx) => {
                const active = idx === clueIdx;
                return (
                  <React.Fragment key={idx}>
                    <button
                      type="button"
                      onClick={() => setClueIdx(idx)}
                      className={`w-7 h-7 rounded-md text-xs tabular-nums flex items-center justify-center transition-all ${
                        active
                          ? 'border border-[#1B1C1B] dark:border-[#ECEAE2] bg-[#FFFFFF] dark:bg-[#2A2D26] font-bold text-[#1B1C1B] dark:text-[#ECEAE2]'
                          : 'text-[#76756D] hover:text-[#1B1C1B] dark:hover:text-[#ECEAE2]'
                      }`}
                    >
                      {idx + 1}
                    </button>
                    {idx < totalSteps - 1 && (
                      <span
                        className={`w-10 h-[1px] mx-1 ${
                          idx < clueIdx
                            ? 'bg-[#1B1C1B] dark:bg-[#ECEAE2]'
                            : 'bg-[#CBC5B6] dark:bg-[#3A3C35]'
                        }`}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={clueIdx === 0}
                onClick={() => setClueIdx((i) => Math.max(0, i - 1))}
                className="px-4 py-2 rounded-lg border border-[#1B1C1B] dark:border-[#5D6056] bg-[#FCFBF7] dark:bg-[#22241F] text-xs font-semibold disabled:opacity-40 hover:bg-[#EFECE3]"
              >
                ← Previous Clue
              </button>
              <button
                type="button"
                disabled={clueIdx === totalSteps - 1}
                onClick={() => setClueIdx((i) => Math.min(totalSteps - 1, i + 1))}
                className="px-4 py-2 rounded-lg border border-[#1B1C1B] dark:border-[#ECEAE2] bg-[#FCFBF7] dark:bg-[#2A2D26] text-xs font-semibold disabled:opacity-40 hover:bg-[#EFECE3]"
              >
                Next Clue →
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
