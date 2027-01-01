import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Mail,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  XCircle,
} from 'lucide-react';

interface PhishingScenario {
  id: string;
  channel: 'Email' | 'Bank SMS' | 'Login Alert' | 'Voice Call Transcript';
  title: string;
  sender: string;
  timestamp: string;
  body: string;
  urlPreview?: string;
  isScam: boolean;
  redFlags: string[];
  explanation: string;
}

const SCENARIOS: PhishingScenario[] = [
  {
    id: 'scam-1',
    channel: 'Email',
    title: 'Urgent Payroll Re-Verification (Perfect Grammar!)',
    sender: 'HR Payroll Desk <hr-payroll@megacorp-benefits-verify.in>',
    timestamp: 'Today · 11:04 AM',
    body: `Hi Team,\n\nDue to our Q1 banking migration, please re-confirm your salary account details and corporate SSO password within the next 20 minutes so today's disbursement is not delayed.\n\nRegards,\nMeera Nair — People Operations`,
    urlPreview: 'https://megacorp-benefits-verify.in/sso/login',
    isScam: true,
    redFlags: [
      'Lookalike external domain: `megacorp-benefits-verify.in` (asli domain `megacorp.com` hota).',
      'AI-crafted perfect English + artificial 20-minute urgency pressure.',
      'Asli HR kabhi email link se tumhara SSO password nahi maangta.',
    ],
    explanation:
      'AI Spear Phishing! Grammar bilkul perfect hai, isliye sirf typos dhoondhne se nahi bacha ja sakta — sender domain aur credential demand pakadna zaroori hai.',
  },
  {
    id: 'legit-2',
    channel: 'Login Alert',
    title: 'GitHub Security Notification — New SSH Key',
    sender: 'GitHub <noreply@github.com>',
    timestamp: 'Today · 09:42 AM',
    body: `Hey developer,\n\nA new SSH key ("work-laptop-ubuntu") was added to your account from Bengaluru, India at 09:41 IST.\n\nIf this was you, no action is needed. If you do not recognize this activity, please visit your GitHub Settings -> SSH and GPG keys directly from your browser.`,
    urlPreview: 'No clickable password link included',
    isScam: false,
    redFlags: [
      'Verified official domain `noreply@github.com`.',
      'Koi urgency pressure ya password maangne wala external link nahi diya gaya.',
      'Safely guides user to open Settings manually from browser.',
    ],
    explanation:
      'Asli (Legit) alert! Official domain, clear context, aur direct manual navigation instruction — yeh safe security alert pattern hai.',
  },
  {
    id: 'scam-3',
    channel: 'Bank SMS',
    title: 'KYC Freeze Warning SMS',
    sender: 'VM-612098 (Unregistered Mobile Header)',
    timestamp: 'Yesterday · 08:55 PM',
    body: `Dear Customer, your HDFC NetBanking KYC expires tonight at 11:59 PM. Your debit card & UPI will be blocked immediately. Tap bit.ly/hdfc-kyc-now27 to update PAN & OTP.`,
    urlPreview: 'http://bit.ly/hdfc-kyc-now27',
    isScam: true,
    redFlags: [
      'Shortened `bit.ly` HTTP link — banks kabhi shortened links par KYC nahi karwate.',
      'Unregistered numeric sender header instead of official bank sender ID.',
      'Explicitly asks for PAN & OTP to unlock account under fear of blocking.',
    ],
    explanation:
      'Classic Smishing (SMS Phishing)! Bank kabhi SMS link se OTP ya PAN nahi maangta — hamesha official app ya branch se verify karo.',
  },
  {
    id: 'scam-4',
    channel: 'Voice Call Transcript',
    title: 'CEO Deepfake Voice Call Request',
    sender: '+44 20 7946 0192 (Sounds 100% like CEO Vikram)',
    timestamp: 'Today · 04:18 PM',
    body: `"Arjun, main board meeting se bol raha hoon — ek confidential vendor merger close kar rahe hain. Kisi ko Slack mat karna, bas agle 15 minute mein ₹45 Lakh is new escrow account mein wire kar do. Main baad mein PO mail kar dunga."`,
    isScam: true,
    redFlags: [
      'Secrecy demand ("Kisi ko Slack mat karna") — classic social engineering trigger.',
      'Unusual foreign spoofed number claiming to be in a local meeting.',
      'High-value transfer bypassing PO & dual approval — AI voice cloning ka textbook scam!',
    ],
    explanation:
      'Deepfake Voice Scam! Call kaat kar company directory ke verified number par callback karo aur team ka Secret Code Word verify karo (Out-of-Band Verification).',
  },
  {
    id: 'legit-5',
    channel: 'Email',
    title: 'Monthly Cloud Invoice PDF Statement',
    sender: 'Billing <no-reply-aws@amazonaws.com>',
    timestamp: '2 days ago · 06:00 AM',
    body: `Hello,\n\nYour monthly statement for Account ID ending in **4829 is now available inside the AWS Billing Console. For your protection, we never ask for card details or login credentials via email.\n\nSign in directly at console.aws.amazon.com to view or download the invoice.`,
    urlPreview: 'https://console.aws.amazon.com/billing',
    isScam: false,
    redFlags: [
      'Authentic domain `amazonaws.com` + masked Account ID (`**4829`).',
      'Explicitly reminds users NOT to share card/password via email.',
      'Directs cleanly to official root console domain.',
    ],
    explanation:
      'Asli (Legit) billing notification! Safe sender, zero panic pressure, aur koi suspicious redirect domain nahi.',
  },
];

interface AiPhishingLabProps {
  completed?: boolean;
  onComplete?: (flag: string) => void;
}

export const AiPhishingLab: React.FC<AiPhishingLabProps> = ({
  completed = false,
  onComplete,
}) => {
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [activeIdx, setActiveIdx] = useState(0);
  const current = SCENARIOS[activeIdx];

  const answeredCount = Object.keys(answers).length;
  const correctCount = SCENARIOS.filter((s) => answers[s.id] === s.isScam).length;
  const allDone = answeredCount === SCENARIOS.length;
  const passed = allDone && correctCount >= 4;

  const pickAnswer = (pickedScam: boolean) => {
    const next = { ...answers, [current.id]: pickedScam };
    setAnswers(next);
    const nextCorrect = SCENARIOS.filter((s) => next[s.id] === s.isScam).length;
    if (Object.keys(next).length === SCENARIOS.length && nextCorrect >= 4 && onComplete) {
      onComplete('FLAG{AI_SCAM_HUNTER_2027}');
    }
  };

  const resetLab = () => {
    setAnswers({});
    setActiveIdx(0);
  };

  const picked = answers[current.id];
  const isAnswered = picked !== undefined;
  const isCorrect = isAnswered && picked === current.isScam;

  return (
    <div className="space-y-4">
      {/* Top Status Strip */}
      <div className="p-4 rounded-xl border border-[#D5D0C3] dark:border-[#343630] bg-[#F4F1E8] dark:bg-[#20221D] flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="space-y-0.5">
          <div className="font-bold text-[#1B1C1B] dark:text-[#ECEAE2] inline-flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-[#8F2318] dark:text-[#FCA5A5]" /> Spot the AI Phishing & Deepfake Scam
          </div>
          <p className="text-[11px] text-[#52524C] dark:text-[#BDBBB2]">
            5 messages mein se pehchano kaunsa <strong>Asli (Legit)</strong> hai aur kaunsa <strong>AI Scam</strong>! 4/5 sahi par flag unlock hoga.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="px-2.5 py-1 rounded-full border border-[#CBC5B6] dark:border-[#40423B] bg-[#FCFBF7] dark:bg-[#252721] font-bold tabular-nums">
            Score: {correctCount} / {SCENARIOS.length}
          </span>
          {(completed || passed) && (
            <span className="px-2.5 py-1 rounded-full border border-[#6DA36D] bg-[#DFF0DF] dark:bg-[#173320] text-[#1D5C2E] dark:text-[#86EFAC] font-bold">
              Passed ✓
            </span>
          )}
          <button
            type="button"
            onClick={resetLab}
            className="px-2.5 py-1 rounded-md border border-[#CBC5B6] dark:border-[#40423B] bg-[#FCFBF7] dark:bg-[#252721] inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" /> Reset
          </button>
        </div>
      </div>

      {/* 5 Item Selector Timeline */}
      <div className="flex flex-wrap gap-2">
        {SCENARIOS.map((sc, idx) => {
          const ans = answers[sc.id];
          const done = ans !== undefined;
          const ok = done && ans === sc.isScam;
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors inline-flex items-center gap-1.5 ${
                idx === activeIdx
                  ? 'border-[#1B1C1B] dark:border-[#ECEAE2] bg-[#EFECE3] dark:bg-[#2B2E27]'
                  : 'border-[#D5D0C3] dark:border-[#343630] bg-[#FCFBF7] dark:bg-[#1C1E1A] text-[#52524C] dark:text-[#BDBBB2]'
              }`}
            >
              <span>#{idx + 1}</span>
              <span className="hidden sm:inline">{sc.channel}</span>
              {done &&
                (ok ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#1D5C2E] dark:text-[#86EFAC]" />
                ) : (
                  <XCircle className="w-3.5 h-3.5 text-[#8F2318] dark:text-[#FCA5A5]" />
                ))}
            </button>
          );
        })}
      </div>

      {/* Active Message Inspector Card */}
      <div className="rounded-xl border-2 border-[#1B1C1B] dark:border-[#6B6D64] bg-[#FCFBF7] dark:bg-[#1C1E1A] overflow-hidden">
        <div className="px-4 py-3 border-b border-[#D5D0C3] dark:border-[#343630] bg-[#EFECE3] dark:bg-[#22241F] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="inline-flex items-center gap-2 font-bold text-[#1B1C1B] dark:text-[#ECEAE2]">
            {current.channel === 'Bank SMS' ? (
              <Smartphone className="w-4 h-4" />
            ) : (
              <Mail className="w-4 h-4" />
            )}
            <span>
              Case #{activeIdx + 1}: {current.title}
            </span>
          </div>
          <span className="text-[11px] text-[#52524C] dark:text-[#BDBBB2]">{current.timestamp}</span>
        </div>

        <div className="p-4 sm:p-5 space-y-4 text-xs">
          {/* Sender + Link Metadata */}
          <div className="p-3 rounded-lg border border-[#D5D0C3] dark:border-[#343630] bg-[#F7F5EE] dark:bg-[#161814] space-y-1">
            <div>
              <span className="text-[#76756D]">From:</span>{' '}
              <span className="font-bold text-[#1B1C1B] dark:text-[#ECEAE2] break-all">
                {current.sender}
              </span>
            </div>
            {current.urlPreview && (
              <div>
                <span className="text-[#76756D]">Hover Link Preview:</span>{' '}
                <code className="text-[#8F2318] dark:text-[#FCA5A5] font-semibold break-all">
                  {current.urlPreview}
                </code>
              </div>
            )}
          </div>

          {/* Message Body */}
          <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm leading-relaxed text-[#1B1C1B] dark:text-[#ECEAE2] p-4 rounded-lg border border-[#D5D0C3] dark:border-[#343630] bg-[#FFFFFF] dark:bg-[#131411]">
            {current.body}
          </pre>

          {/* Decision Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => pickAnswer(false)}
              className={`px-4 py-2 rounded-lg border font-bold text-xs inline-flex items-center gap-1.5 transition-colors ${
                picked === false
                  ? 'border-[#1D5C2E] bg-[#DFF0DF] dark:bg-[#173320] text-[#1D5C2E] dark:text-[#86EFAC]'
                  : 'border-[#1B1C1B] dark:border-[#6B6D64] bg-[#FCFBF7] dark:bg-[#262923] hover:bg-[#DFF0DF]/50'
              }`}
            >
              <ShieldCheck className="w-4 h-4" /> Asli (Legit)
            </button>
            <button
              type="button"
              onClick={() => pickAnswer(true)}
              className={`px-4 py-2 rounded-lg border font-bold text-xs inline-flex items-center gap-1.5 transition-colors ${
                picked === true
                  ? 'border-[#8F2318] bg-[#F9E0DC] dark:bg-[#3B1B18] text-[#8F2318] dark:text-[#FCA5A5]'
                  : 'border-[#1B1C1B] dark:border-[#6B6D64] bg-[#FCFBF7] dark:bg-[#262923] hover:bg-[#F9E0DC]/60'
              }`}
            >
              <AlertTriangle className="w-4 h-4" /> AI Scam / Phishing
            </button>

            {activeIdx < SCENARIOS.length - 1 && isAnswered && (
              <button
                type="button"
                onClick={() => setActiveIdx((i) => i + 1)}
                className="ml-auto px-4 py-2 rounded-lg border border-[#1B1C1B] dark:border-[#ECEAE2] bg-[#EFECE3] dark:bg-[#2B2E27] font-bold text-xs"
              >
                Next Message →
              </button>
            )}
          </div>

          {/* Instant Red Flags Feedback */}
          {isAnswered && (
            <div
              className={`p-4 rounded-xl border space-y-2 ${
                isCorrect
                  ? 'bg-[#DFF0DF]/70 dark:bg-[#173320] border-[#6DA36D] text-[#1D5C2E] dark:text-[#BBF7D0]'
                  : 'bg-[#F9E0DC]/80 dark:bg-[#3B1B18] border-[#C96A5E] text-[#8F2318] dark:text-[#FECACA]'
              }`}
            >
              <div className="font-bold flex items-center gap-1.5">
                {isCorrect ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 shrink-0" />
                )}
                {isCorrect ? 'Sahi pehchana!' : 'Oops! Galat guess tha.'} — Verdict:{' '}
                {current.isScam ? 'AI SCAM / PHISHING' : 'LEGIT MESSAGE'}
              </div>
              <p className="text-[11px] leading-relaxed">{current.explanation}</p>
              <div className="pt-1 border-t border-current/20 space-y-1">
                <div className="text-[10px] font-bold uppercase tracking-wider">
                  {current.isScam ? 'Highlighted Red Flags:' : 'Legit Safety Signals:'}
                </div>
                <ul className="list-disc pl-4 text-[11px] space-y-0.5">
                  {current.redFlags.map((rf) => (
                    <li key={rf}>{rf}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Final Completion Banner */}
      {allDone && (
        <div
          className={`p-4 rounded-xl border text-xs flex flex-wrap items-center justify-between gap-3 ${
            passed
              ? 'bg-[#DFF0DF] dark:bg-[#173320] border-[#6DA36D] text-[#1D5C2E] dark:text-[#86EFAC]'
              : 'bg-[#FBF0CC] dark:bg-[#3A3014] border-[#C9A441] text-[#6D4E06] dark:text-[#FCD34D]'
          }`}
        >
          <div className="space-y-0.5">
            <div className="font-bold">
              {passed
                ? 'Challenge Cleared! Flag Unlocked: FLAG{AI_SCAM_HUNTER_2027}'
                : `Tumhara score: ${correctCount}/5 — Pass karne ke liye 4/5 zaroori hain!`}
            </div>
            <div className="text-[11px] opacity-90">
              {passed
                ? 'Tum ab AI-crafted emails, SMS links, aur deepfake calls ke red flags pakadna jaante ho.'
                : 'Reset dabao aur sender domain + urgency pressure dhyan se dekho.'}
            </div>
          </div>
          {!passed && (
            <button
              type="button"
              onClick={resetLab}
              className="px-3 py-1.5 rounded-lg border border-current font-bold"
            >
              Try Again
            </button>
          )}
        </div>
      )}
    </div>
  );
};
