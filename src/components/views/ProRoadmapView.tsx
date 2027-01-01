import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Laptop,
  Scale,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { CompanyAuditChecklist } from '../CompanyAuditChecklist';

export type RoadmapSection = 'kali' | 'certs' | 'platforms' | 'audit';

const CHECKLIST_KEY = 'hwa_kali_setup_checklist_v1';

interface SetupStep {
  id: string;
  step: string;
  title: string;
  desc: string;
  cmd?: string;
}

const KALI_STEPS: SetupStep[] = [
  {
    id: 'vtx',
    step: '01',
    title: 'Hardware Check & BIOS Virtualization (VT-x / AMD-V)',
    desc: 'Laptop mein minimum 8 GB RAM (16 GB ideal) aur 40 GB free SSD space rakho. Task Manager -> Performance -> CPU mein verify karo "Virtualization: Enabled" hai.',
  },
  {
    id: 'vbox',
    step: '02',
    title: 'VirtualBox + Extension Pack Install Karo',
    desc: 'Official website `virtualbox.org` se apne OS (Windows/macOS) ke liye VirtualBox download aur install karo. Phir Extension Pack add karo USB & display support ke liye.',
  },
  {
    id: 'ova',
    step: '03',
    title: 'Kali Linux Pre-Built VirtualBox Image Download Karo',
    desc: '`kali.org/get-kali/#kali-virtual-machines` par jaakar VirtualBox `.7z` image lo (ISO se install karne se 10x fast aur bug-free hota hai!). Extract karke `.vbox` file double-click karo.',
  },
  {
    id: 'net',
    step: '04',
    title: 'Network Mode Safe Set Karo (NAT Network)',
    desc: 'VM Settings -> System mein 4 GB RAM aur 2–4 CPU cores do. Network mein "NAT" rakho taaki tumhara Kali lab router ke peeche isolated aur safe rahe (jab tak local target VM na jodo).',
  },
  {
    id: 'update',
    step: '05',
    title: 'Default Password Badlo & System Update Karo',
    desc: 'Default login `kali / kali` hota hai! Sabse pehle terminal kholkar password badlo aur latest security tools update karo:',
    cmd: 'passwd && sudo apt update && sudo apt full-upgrade -y',
  },
  {
    id: 'snap',
    step: '06',
    title: 'Clean Snapshot Bana Lo (Pro Trick!)',
    desc: 'VirtualBox toolbar se Machine -> Take Snapshot ("Clean-Base-2027") save kar lo. Agar kabhi koi galat command se OS toot jaaye, toh 5 second mein fresh state wapas mil jaati hai!',
  },
];

const CERTS = [
  {
    name: 'eJPT (INE Security)',
    stage: 'Stage 1 · Beginner',
    badge: 'Best First Cert',
    exam: '48-hour 100% hands-on network pentest lab',
    costTier: 'Budget (~$249)',
    focus: 'Nmap, Enumeration, Metasploit, Basic Web & Pivoting',
    verdict:
      'Hinglish verdict: Agar bilkul scratch se shuru kar rahe ho toh eJPT sabse practical aur confidence-building certification hai.',
    tone: 'bg-[#DFF0DF] dark:bg-[#173320] border-[#6DA36D] text-[#1D5C2E] dark:text-[#86EFAC]',
  },
  {
    name: 'CEH (EC-Council)',
    stage: 'Stage 1–2 · HR Filter',
    badge: 'Corporate Friendly',
    exam: '125 MCQ theory (optional 6-hr practical)',
    costTier: 'High (~$1,199)',
    focus: 'Security terminology, frameworks, classic tools & compliance',
    verdict:
      'Hinglish verdict: Government aur Indian IT companies ke HR resumes mein kaam aata hai, lekin real hacking skills ke liye hands-on labs zaroor karo.',
    tone: 'bg-[#FBF0CC] dark:bg-[#3A3014] border-[#C9A441] text-[#6D4E06] dark:text-[#FCD34D]',
  },
  {
    name: 'PNPT (TCM Security)',
    stage: 'Stage 2 · Intermediate',
    badge: 'Real-World Value',
    exam: '5-day full AD pentest + written report + live debrief',
    costTier: 'Value (~$499)',
    focus: 'OSINT, External/Internal Network, Active Directory & Reporting',
    verdict:
      'Hinglish verdict: Real company pentest jaisa feel deta hai — OSINT se domain admin tak aur boss ke saamne live presentation!',
    tone: 'bg-[#E5EDF9] dark:bg-[#1A293B] border-[#6E93BF] text-[#1E446F] dark:text-[#93C5FD]',
  },
  {
    name: 'OSCP (OffSec)',
    stage: 'Stage 3 · Gold Standard',
    badge: 'Industry King',
    exam: '24-hour hands-on exploitation + 24-hour pro report',
    costTier: 'Premium (~$1,649+)',
    focus: 'Manual exploitation, Active Directory, PrivEsc & Try Harder mindset',
    verdict:
      'Hinglish verdict: Cybersecurity hiring mein ultimate badge — agar eJPT/PNPT aur 60+ HTB boxes kar liye toh OSCP crack karne ke liye ready ho!',
    tone: 'bg-[#F9E0DC] dark:bg-[#3B1B18] border-[#C96A5E] text-[#8F2318] dark:text-[#FCA5A5]',
  },
];

const PLATFORMS = [
  {
    name: 'TryHackMe',
    type: 'Guided Labs',
    cost: 'Free + Paid',
    bestFor: 'Beginners: Pre-Security, Jr Penetration Tester path, browser-based AttackBox.',
    firstStep: 'Start with: "Intro to Cyber Security" & "Complete Beginner" rooms.',
  },
  {
    name: 'PortSwigger Web Security Academy',
    type: 'Web Hacking Bible',
    cost: '100% Free',
    bestFor: 'Burp Suite, SQLi, XSS, IDOR, CSRF, JWT, SSRF — industry ke sabse best free labs!',
    firstStep: 'Start with: SQL Injection -> Access Control (IDOR) -> JWT Labs.',
  },
  {
    name: 'Hack The Box (HTB)',
    type: 'Real Machines',
    cost: 'Free + VIP',
    bestFor: 'Realistic vulnerable Linux/Windows machines & Active Directory (OSCP prep).',
    firstStep: 'Start with: HTB "Starting Point" Tier 0–2 machines.',
  },
  {
    name: 'HackerOne / Bugcrowd',
    type: 'Live Bug Bounty',
    cost: 'Earn Real $$$',
    bestFor: 'Legally paid vulnerability hunting on authorized company programs.',
    firstStep: 'Pehle VDP (Vulnerability Disclosure Programs) par non-paid practice karke reputation banao.',
  },
];

interface ProRoadmapViewProps {
  initialSection?: RoadmapSection;
}

export const ProRoadmapView: React.FC<ProRoadmapViewProps> = ({ initialSection = 'kali' }) => {
  const [section, setSection] = useState<RoadmapSection>(initialSection);

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);
  const [checked, setChecked] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(CHECKLIST_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CHECKLIST_KEY, JSON.stringify(checked));
    } catch {
      // Ignore
    }
  }, [checked]);

  const toggleStep = (id: string) => {
    setChecked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleCopy = async (id: string, cmd: string) => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Ignore
    }
  };

  const pct = Math.round((checked.length / KALI_STEPS.length) * 100);

  return (
    <div className="max-w-[1440px] mx-auto px-3 sm:px-5 py-5 space-y-5">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#DED9CC] dark:border-[#2E302A] pb-4">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold text-[#1B1C1B] dark:text-[#ECEAE2]">
            Pro Roadmap & Legal Arsenal — Zero se Real-World Pentester
          </h1>
          <p className="text-xs sm:text-sm text-[#52524C] dark:text-[#BDBBB2]">
            Apne laptop par Kali lab setup, certifications (CEH, eJPT, PNPT, OSCP), Bug Bounty platforms, aur Cyber Law rules.
          </p>
        </div>

        {/* Sub-tab switcher */}
        <div className="flex flex-wrap gap-1.5 p-1 rounded-xl border border-[#D5D0C3] dark:border-[#343630] bg-[#EFECE3] dark:bg-[#22241F] shrink-0">
          {[
            { id: 'kali', label: 'Kali Lab Setup', icon: Laptop },
            { id: 'certs', label: 'Certs Roadmap', icon: Award },
            { id: 'platforms', label: 'Bug Bounty & Law', icon: Scale },
            { id: 'audit', label: 'Audit Checklist (15)', icon: ClipboardCheck },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = section === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSection(tab.id as RoadmapSection)}
                className={`px-3 py-1.5 rounded-lg text-xs inline-flex items-center gap-1.5 border transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#FCFBF7] dark:bg-[#2B2E27] border-[#1B1C1B] dark:border-[#ECEAE2] font-bold text-[#1B1C1B] dark:text-[#ECEAE2]'
                    : 'border-transparent text-[#52524C] dark:text-[#BDBBB2] hover:text-[#1B1C1B]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION 1: VIRTUALBOX + KALI LINUX */}
      {section === 'kali' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl border border-[#D5D0C3] dark:border-[#343630] bg-[#FCFBF7] dark:bg-[#1C1E1A] flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-[#1B1C1B] dark:text-[#ECEAE2]">
                Laptop Setup Checklist ({checked.length} / {KALI_STEPS.length} complete)
              </div>
              <div className="text-[11px] text-[#52524C] dark:text-[#BDBBB2]">
                Har step complete karne ke baad tick karo — progress tumhare browser mein save rehta hai.
              </div>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-56">
              <div className="flex-1 h-2 bg-[#E3DFD3] dark:bg-[#31332D] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#1D5C2E] dark:bg-[#86EFAC] rounded-full transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="text-xs font-bold tabular-nums">{pct}%</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {KALI_STEPS.map((item) => {
              const done = checked.includes(item.id);
              return (
                <article
                  key={item.id}
                  className={`p-4 rounded-xl border transition-colors space-y-2.5 ${
                    done
                      ? 'bg-[#DFF0DF]/45 dark:bg-[#173320]/40 border-[#6DA36D]'
                      : 'bg-[#FCFBF7] dark:bg-[#1C1E1A] border-[#D5D0C3] dark:border-[#343630]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <span className="w-7 h-7 rounded-lg border border-[#1B1C1B] dark:border-[#6B6D64] bg-[#EFECE3] dark:bg-[#272A24] text-xs font-bold flex items-center justify-center shrink-0">
                        {item.step}
                      </span>
                      <div>
                        <h3 className="text-xs sm:text-sm font-bold text-[#1B1C1B] dark:text-[#ECEAE2]">
                          {item.title}
                        </h3>
                        <p className="text-[11px] sm:text-xs text-[#4C4C46] dark:text-[#C7C5BC] mt-1 leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleStep(item.id)}
                      className={`px-2.5 py-1 rounded-md border text-[11px] font-semibold shrink-0 inline-flex items-center gap-1 ${
                        done
                          ? 'bg-[#DFF0DF] dark:bg-[#173320] border-[#6DA36D] text-[#1D5C2E] dark:text-[#86EFAC]'
                          : 'bg-[#F7F5EE] dark:bg-[#252721] border-[#CBC5B6] dark:border-[#40423B] text-[#52524C] dark:text-[#BDBBB2]'
                      }`}
                    >
                      {done && <CheckCircle2 className="w-3.5 h-3.5" />}
                      {done ? 'Done' : 'Mark'}
                    </button>
                  </div>

                  {item.cmd && (
                    <div className="rounded-lg border border-[#2A2C27] bg-[#141512] p-2.5 flex items-center justify-between gap-2">
                      <code className="text-[11px] text-[#D7F5DF] overflow-x-auto">
                        $ {item.cmd}
                      </code>
                      <button
                        type="button"
                        onClick={() => handleCopy(item.id, item.cmd!)}
                        className="px-2 py-1 rounded border border-[#494B43] text-[10px] text-[#E5E3DB] inline-flex items-center gap-1 shrink-0"
                      >
                        {copiedId === item.id ? (
                          <Check className="w-3 h-3 text-[#86EFAC]" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        {copiedId === item.id ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 2: CERTIFICATIONS */}
      {section === 'certs' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl border border-[#D5D0C3] dark:border-[#343630] bg-[#F4F1E8] dark:bg-[#20221D] text-xs space-y-1.5">
            <div className="font-bold text-[#1B1C1B] dark:text-[#ECEAE2]">
              Recommended Career Sequence (Hinglish Blueprint):
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] pt-1">
              <span className="px-2.5 py-1 rounded-full border border-[#6DA36D] bg-[#DFF0DF] dark:bg-[#173320] text-[#1D5C2E] dark:text-[#86EFAC] font-bold">
                1. Fundamentals + TryHackMe
              </span>
              <span>→</span>
              <span className="px-2.5 py-1 rounded-full border border-[#6DA36D] bg-[#DFF0DF] dark:bg-[#173320] text-[#1D5C2E] dark:text-[#86EFAC] font-bold">
                2. eJPT (First Practical Cert)
              </span>
              <span>→</span>
              <span className="px-2.5 py-1 rounded-full border border-[#6E93BF] bg-[#E5EDF9] dark:bg-[#1A293B] text-[#1E446F] dark:text-[#93C5FD] font-bold">
                3. PNPT (AD + Reporting)
              </span>
              <span>→</span>
              <span className="px-2.5 py-1 rounded-full border border-[#C96A5E] bg-[#F9E0DC] dark:bg-[#3B1B18] text-[#8F2318] dark:text-[#FCA5A5] font-bold">
                4. OSCP (Pro Gold Standard)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {CERTS.map((c) => (
              <article
                key={c.name}
                className="p-5 rounded-xl border border-[#D5D0C3] dark:border-[#343630] bg-[#FCFBF7] dark:bg-[#1C1E1A] space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#76756D]">
                      {c.stage}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${c.tone}`}>
                      {c.badge}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#1B1C1B] dark:text-[#ECEAE2]">
                    {c.name}
                  </h3>
                  <div className="grid grid-cols-1 gap-1.5 text-xs bg-[#F4F1E8] dark:bg-[#22241F] border border-[#E3DFD3] dark:border-[#343630] rounded-lg p-3">
                    <div>
                      <strong className="text-[#1B1C1B] dark:text-[#ECEAE2]">Exam Format:</strong>{' '}
                      <span className="text-[#4C4C46] dark:text-[#C7C5BC]">{c.exam}</span>
                    </div>
                    <div>
                      <strong className="text-[#1B1C1B] dark:text-[#ECEAE2]">Approx Cost:</strong>{' '}
                      <span className="text-[#4C4C46] dark:text-[#C7C5BC]">{c.costTier}</span>
                    </div>
                    <div>
                      <strong className="text-[#1B1C1B] dark:text-[#ECEAE2]">Core Skills:</strong>{' '}
                      <span className="text-[#4C4C46] dark:text-[#C7C5BC]">{c.focus}</span>
                    </div>
                  </div>
                </div>
                <p className="text-[11px] text-[#52524C] dark:text-[#BDBBB2] border-t border-[#E3DFD3] dark:border-[#343630] pt-2.5 leading-relaxed">
                  {c.verdict}
                </p>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 3: LEGAL PLATFORMS, BUG BOUNTY & CYBER LAW WARNING */}
      {section === 'platforms' && (
        <div className="space-y-4">
          {/* Strict Cyber Law & Ethics Banner */}
          <div className="p-4 sm:p-5 rounded-xl border-2 border-[#8F2318] bg-[#F9E0DC]/80 dark:bg-[#3B1B18] text-[#6B150D] dark:text-[#FECACA] space-y-2">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold uppercase tracking-wide">
              <AlertTriangle className="w-4 h-4 shrink-0" /> Strict Cyber Law & Ethics Warning
            </div>
            <p className="text-xs leading-relaxed">
              Kisi bhi website, Wi-Fi network, email, ya server ko <strong>bina written permission (Rules of Engagement)</strong> scan ya exploit karna <strong>gair-kanooni (illegal)</strong> hai! India mein <strong>IT Act 2000 (Section 43 & Section 66)</strong> aur internationally <strong>CFAA</strong> ke tahat bhaari jurmana aur jail ho sakti hai. Apni saari hacking skills <strong>sirf legal labs aur authorized Bug Bounty scopes</strong> par practice karo.
            </p>
          </div>

          {/* Legal Practice & Bug Bounty Platforms */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PLATFORMS.map((p) => (
              <article
                key={p.name}
                className="p-4 sm:p-5 rounded-xl border border-[#D5D0C3] dark:border-[#343630] bg-[#FCFBF7] dark:bg-[#1C1E1A] space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#1B1C1B] dark:text-[#ECEAE2] inline-flex items-center gap-1.5">
                    <Target className="w-4 h-4 text-[#1D5C2E] dark:text-[#86EFAC]" /> {p.name}
                  </h3>
                  <span className="px-2 py-0.5 rounded-full border border-[#CBC5B6] dark:border-[#40423B] bg-[#F7F5EE] dark:bg-[#252721] text-[10px] font-semibold">
                    {p.cost}
                  </span>
                </div>
                <div className="text-[11px] font-semibold text-[#76756D]">{p.type}</div>
                <p className="text-xs text-[#4C4C46] dark:text-[#C7C5BC] leading-relaxed">
                  {p.bestFor}
                </p>
                <div className="text-[11px] p-2.5 rounded-lg border border-[#D5D0C3] dark:border-[#343630] bg-[#F4F1E8] dark:bg-[#20221D] text-[#1B1C1B] dark:text-[#ECEAE2]">
                  <strong>First Step:</strong> {p.firstStep}
                </div>
              </article>
            ))}
          </div>

          {/* First Bug Bounty Playbook */}
          <div className="p-5 rounded-xl border border-[#1B1C1B] dark:border-[#5D6056] bg-[#FCFBF7] dark:bg-[#1C1E1A] space-y-3">
            <div className="text-xs font-bold text-[#1B1C1B] dark:text-[#ECEAE2] inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#1D5C2E] dark:text-[#86EFAC]" /> Pehla Valid Bug Kaise Dhundhein (4-Step Playbook)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-[11px]">
              {[
                { n: '1', t: 'Scope Padho', d: 'Sirf in-scope domains (*.example.com) test karo. Out-of-scope assets ko touch mat karo.' },
                { n: '2', t: '2 Test Accounts Banao', d: 'Account A aur Account B bana kar IDOR aur Access Control bugs check karo — beginners ke liye best!' },
                { n: '3', t: 'HTTP Inspector Use Karo', d: 'Har API call (Burp Suite / Repeater) mein IDs, JWT roles, aur headers carefully inspect karo.' },
                { n: '4', t: 'Crisp Report Likho', d: 'Reproducible PoC, clear Business Impact, CVSS severity aur Remediation ke saath submit karo.' },
              ].map((s) => (
                <div
                  key={s.n}
                  className="p-3 rounded-lg border border-[#D5D0C3] dark:border-[#343630] bg-[#F4F1E8] dark:bg-[#22241F] space-y-1"
                >
                  <div className="font-bold text-[#1B1C1B] dark:text-[#ECEAE2]">
                    Step {s.n}: {s.t}
                  </div>
                  <p className="text-[#4C4C46] dark:text-[#C7C5BC] leading-relaxed">{s.d}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 4: COMPANY & BANK SECURITY AUDIT CHECKLIST */}
      {section === 'audit' && <CompanyAuditChecklist />}
    </div>
  );
};
