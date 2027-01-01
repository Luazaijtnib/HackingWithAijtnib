import React, { useRef, useState } from 'react';
import { Award, Download, Lock, Printer, X } from 'lucide-react';
import { HackerRankInfo } from '../utils/rank';

interface CertificateModalProps {
  open: boolean;
  onClose: () => void;
  unlocked: boolean;
  rank: HackerRankInfo;
  streak: number;
  completedLessonsCount: number;
  completedLabsCount: number;
  hasFinalFlag: boolean;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  open,
  onClose,
  unlocked,
  rank,
  streak,
  completedLessonsCount,
  completedLabsCount,
  hasFinalFlag,
}) => {
  const [name, setName] = useState('Ethical Hacker');
  const certIdRef = useRef(
    `HWA-2027-${Math.floor(100000 + Math.random() * 899999)}`
  );
  const issueDate = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  if (!open) return null;

  const handleDownloadPng = () => {
    const canvas = document.createElement('canvas');
    const w = 1400;
    const h = 920;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Warm retro paper canvas
    ctx.fillStyle = '#F7F5EE';
    ctx.fillRect(0, 0, w, h);

    // Outer double crisp ink border
    ctx.strokeStyle = '#1B1C1B';
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 36, w - 72, h - 72);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(52, 52, w - 104, h - 104);

    // Corner ticks
    ctx.fillStyle = '#1B1C1B';
    ctx.font = 'bold 20px "IBM Plex Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('>_ HackingWithAijtnib', 90, 118);

    ctx.textAlign = 'right';
    ctx.font = '15px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#52524C';
    ctx.fillText(`CERT ID: ${certIdRef.current}`, w - 90, 116);

    // Subtle divider
    ctx.strokeStyle = '#D5D0C3';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(90, 145);
    ctx.lineTo(w - 90, 145);
    ctx.stroke();

    // Title
    ctx.textAlign = 'center';
    ctx.fillStyle = '#1D5C2E';
    ctx.font = 'bold 18px "IBM Plex Mono", monospace';
    ctx.fillText('CERTIFICATE OF ETHICAL HACKING MASTERY', w / 2, 235);

    ctx.fillStyle = '#52524C';
    ctx.font = '20px "IBM Plex Mono", monospace';
    ctx.fillText('This certifies that', w / 2, 315);

    // Learner name
    ctx.fillStyle = '#1B1C1B';
    ctx.font = 'bold 58px "IBM Plex Mono", monospace';
    ctx.fillText(name.trim() || 'Ethical Hacker', w / 2, 400);

    // Underline under name
    ctx.strokeStyle = '#1B1C1B';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w / 2 - 300, 425);
    ctx.lineTo(w / 2 + 300, 425);
    ctx.stroke();

    // Description
    ctx.fillStyle = '#3D3D38';
    ctx.font = '20px "IBM Plex Mono", monospace';
    ctx.fillText('has completed practical Hinglish cybersecurity training, Attack vs Defense labs,', w / 2, 495);
    ctx.fillText('packet inspection, and privilege escalation challenges at HackingWithAijtnib.', w / 2, 530);

    // Badge Box
    ctx.fillStyle = '#DFF0DF';
    ctx.fillRect(w / 2 - 220, 585, 440, 62);
    ctx.strokeStyle = '#6DA36D';
    ctx.lineWidth = 2;
    ctx.strokeRect(w / 2 - 220, 585, 440, 62);
    ctx.fillStyle = '#1D5C2E';
    ctx.font = 'bold 24px "IBM Plex Mono", monospace';
    ctx.fillText(`RANK: ${rank.name.toUpperCase()}`, w / 2, 625);

    // Bottom Metadata Row
    ctx.textAlign = 'left';
    ctx.fillStyle = '#52524C';
    ctx.font = '16px "IBM Plex Mono", monospace';
    ctx.fillText(`Issued: ${issueDate}`, 90, 770);
    ctx.fillText(`Total XP: ${rank.xp} XP  |  Streak: ${streak} day(s)`, 90, 800);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#1B1C1B';
    ctx.font = 'bold 18px "IBM Plex Mono", monospace';
    ctx.fillText('HackingWithAijtnib Academy', w - 90, 770);
    ctx.fillStyle = '#52524C';
    ctx.font = '15px "IBM Plex Mono", monospace';
    ctx.fillText('Authorized Lab Verification · FLAG{PRO_HACKER_2027}', w - 90, 800);

    const link = document.createElement('a');
    link.download = `HackingWithAijtnib-Certificate-${(name.trim() || 'hacker').replace(/\s+/g, '-')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1B1C1B]/55 backdrop-blur-[1px] flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-[#FCFBF7] dark:bg-[#1C1E1A] border border-[#1B1C1B] dark:border-[#ECEAE2]/50 rounded-xl p-5 sm:p-7 space-y-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#D5D0C3] dark:border-[#343630]">
          <div className="flex items-center gap-2 text-sm font-bold text-[#1B1C1B] dark:text-[#ECEAE2]">
            <Award className="w-5 h-5 text-[#1D5C2E] dark:text-[#86EFAC]" />
            <span>HackingWithAijtnib Certificate Generator</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close certificate modal"
            className="p-1.5 rounded-lg border border-[#D5D0C3] dark:border-[#3A3C35] text-[#52524C] hover:text-[#1B1C1B] dark:hover:text-[#ECEAE2]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!unlocked ? (
          <div className="p-6 rounded-xl border border-[#C9A441] bg-[#FBF0CC] dark:bg-[#332A12] text-[#5C4105] dark:text-[#FDE68A] space-y-3 text-xs leading-relaxed">
            <div className="flex items-center gap-2 font-bold text-sm">
              <Lock className="w-4 h-4" /> Certificate Abhi Locked Hai
            </div>
            <p>
              Official retro-paper certificate unlock karne ke liye ya toh <strong>Final Boss CTF flag (FLAG&#123;PRO_HACKER_2027&#125;)</strong> capture karo, ya saare <strong>7 modules ke labs aur quizzes</strong> complete karo.
            </p>
            <div className="flex flex-wrap gap-3 pt-1 font-semibold tabular-nums">
              <span>Current Rank: {rank.name}</span>
              <span>· XP: {rank.xp}</span>
              <span>· Final Flag: {hasFinalFlag ? 'Captured ✓' : 'Pending'}</span>
              <span>· Labs: {completedLabsCount}</span>
            </div>
          </div>
        ) : (
          <>
            <div className="space-y-1.5">
              <label className="text-xs text-[#52524C] dark:text-[#BDBBB2] block">
                Apna poora naam likho (Certificate par print hoga):
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aijaz Hussain"
                className="w-full px-3.5 py-2 rounded-lg border border-[#1B1C1B] dark:border-[#5D6056] bg-[#FFFFFF] dark:bg-[#141512] text-sm font-semibold text-[#1B1C1B] dark:text-[#ECEAE2]"
              />
            </div>

            {/* Retro Paper Live Preview */}
            <div className="p-3 bg-[#F7F5EE] border-2 border-[#1B1C1B] rounded-md text-[#1B1C1B]">
              <div className="border border-[#1B1C1B] p-6 sm:p-8 text-center space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] pb-3 border-b border-[#D5D0C3]">
                  <span className="font-bold">&gt;_ HackingWithAijtnib</span>
                  <span className="text-[#52524C]">ID: {certIdRef.current}</span>
                </div>

                <div className="text-[11px] font-bold tracking-widest text-[#1D5C2E] uppercase">
                  Certificate of Ethical Hacking Mastery
                </div>

                <div className="text-xs text-[#52524C]">This certifies that</div>
                <div className="text-2xl sm:text-3xl font-bold pb-2 border-b-2 border-[#1B1C1B] inline-block px-6">
                  {name.trim() || 'Ethical Hacker'}
                </div>

                <p className="text-xs text-[#3D3D38] max-w-lg mx-auto leading-relaxed">
                  has successfully completed practical Hinglish cybersecurity modules, Attack vs Defense simulations, and captured the root privilege escalation flag.
                </p>

                <div className="inline-block px-4 py-1.5 rounded-full bg-[#DFF0DF] border border-[#6DA36D] text-[#1D5C2E] text-xs font-bold">
                  RANK: {rank.name.toUpperCase()} · {rank.xp} XP
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#52524C] pt-4 border-t border-[#D5D0C3]">
                  <span>Issued: {issueDate} · {completedLessonsCount} lessons · {streak}d streak</span>
                  <span className="font-bold text-[#1B1C1B]">HackingWithAijtnib Lab</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 text-xs font-semibold rounded-lg border border-[#1B1C1B] dark:border-[#6B6D64] bg-[#FCFBF7] dark:bg-[#262923] text-[#1B1C1B] dark:text-[#ECEAE2] hover:bg-[#EFECE3] inline-flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" /> Print Certificate
              </button>
              <button
                type="button"
                onClick={handleDownloadPng}
                className="px-4 py-2 text-xs font-bold rounded-lg border border-[#1D5C2E] bg-[#DFF0DF] text-[#1D5C2E] hover:bg-[#CEE7CE] inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> Download PNG
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
