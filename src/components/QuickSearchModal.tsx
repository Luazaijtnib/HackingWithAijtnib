import React, { useEffect, useMemo, useRef, useState } from 'react';
import { COURSE_MODULES } from '../data/modules';
import { KALI_COMMANDS } from '../data/commands';
import { CASE_FILES } from '../data/caseFiles';
import { CTF_CHALLENGES } from '../data/challenges';
import { Search, X, BookOpen, Terminal, FileText, Rocket } from 'lucide-react';

interface SearchResult {
  id: string;
  kind: 'Module' | 'Lesson' | 'Challenge' | 'Command' | 'Case File';
  title: string;
  subtitle: string;
  action: () => void;
}

interface QuickSearchModalProps {
  open: boolean;
  onClose: () => void;
  onJumpModule: (moduleId: number, tab?: 'lessons' | 'lab' | 'quiz', lessonId?: string) => void;
  onJumpChallenge: (challengeId: string) => void;
  onJumpKaliSheet: () => void;
  onJumpSandbox: () => void;
  onJumpHttpInspector: () => void;
  onJumpArsenal: () => void;
  onJumpAiPhishing: () => void;
  onJumpRoadmap: () => void;
  onJumpAudit: () => void;
  onOpenReport: () => void;
  onJumpCase: (caseId: string) => void;
}

export const QuickSearchModal: React.FC<QuickSearchModalProps> = ({
  open,
  onClose,
  onJumpModule,
  onJumpChallenge,
  onJumpKaliSheet,
  onJumpSandbox,
  onJumpHttpInspector,
  onJumpArsenal,
  onJumpAiPhishing,
  onJumpRoadmap,
  onJumpAudit,
  onOpenReport,
  onJumpCase,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  const allItems = useMemo<SearchResult[]>(() => {
    const items: SearchResult[] = [];
    COURSE_MODULES.forEach((m) => {
      items.push({
        id: `mod-${m.id}`,
        kind: 'Module',
        title: `0${m.id}. ${m.title}`,
        subtitle: m.subtitle,
        action: () => onJumpModule(m.id, 'lessons'),
      });
      m.lessons.forEach((l) => {
        items.push({
          id: l.id,
          kind: 'Lesson',
          title: l.title,
          subtitle: `Module 0${m.id} · ${l.durationMin} min`,
          action: () => onJumpModule(m.id, 'lessons', l.id),
        });
      });
    });
    CTF_CHALLENGES.forEach((c) => {
      items.push({
        id: c.id,
        kind: 'Challenge',
        title: `${c.code}: ${c.title}`,
        subtitle: `${c.difficulty} · ${c.xp} XP · ${c.category}`,
        action: () => onJumpChallenge(c.id),
      });
    });
    KALI_COMMANDS.forEach((cmd) => {
      items.push({
        id: cmd.id,
        kind: 'Command',
        title: cmd.command,
        subtitle: `${cmd.category} · ${cmd.name}`,
        action: () => onJumpKaliSheet(),
      });
    });
    CASE_FILES.forEach((cf) => {
      items.push({
        id: cf.id,
        kind: 'Case File',
        title: cf.title,
        subtitle: `${cf.year} · ${cf.category}`,
        action: () => onJumpCase(cf.id),
      });
    });
    // High-value keyword concepts for instant jump
    items.push(
      {
        id: 'kw-chmod',
        kind: 'Lesson',
        title: 'chmod & Linux Permissions (rwx / 600 / 755)',
        subtitle: 'Module 02 · Linux Permissions Lab',
        action: () => onJumpModule(2, 'lab'),
      },
      {
        id: 'kw-rsa',
        kind: 'Command',
        title: 'RSA / Cryptography / Hashing & Caesar Sandbox',
        subtitle: 'Cyber Sandbox · Asymmetric & Symmetric Tools',
        action: () => onJumpSandbox(),
      },
      {
        id: 'kw-xss',
        kind: 'Lesson',
        title: 'Cross-Site Scripting (XSS) & Reflected Payload Lab',
        subtitle: 'Module 05 · Web Exploitation',
        action: () => onJumpModule(5, 'lab'),
      },
      {
        id: 'kw-wireshark',
        kind: 'Lesson',
        title: 'Wireshark Packet Sniffing & Display Filters',
        subtitle: 'Module 06 · Interactive Packet Inspector',
        action: () => onJumpModule(6, 'lab'),
      },
      {
        id: 'kw-http-inspector',
        kind: 'Challenge',
        title: 'HTTP Inspector (Burp-Lite): IDOR, JWT & Header Spoofing',
        subtitle: 'Sandbox · Request/Response Repeater Lab',
        action: () => onJumpHttpInspector(),
      },
      {
        id: 'kw-pentest-report',
        kind: 'Case File',
        title: 'Bug Bounty & Pentest Report Builder (CVSS)',
        subtitle: 'Generate Retro-Paper Vulnerability Report',
        action: () => onOpenReport(),
      },
      {
        id: 'kw-pro-roadmap',
        kind: 'Module',
        title: 'Pro Roadmap: VirtualBox + Kali, CEH / eJPT / PNPT / OSCP',
        subtitle: 'TryHackMe, HTB, PortSwigger, HackerOne & Cyber Law',
        action: () => onJumpRoadmap(),
      },
      {
        id: 'kw-company-audit',
        kind: 'Case File',
        title: 'Company & Bank Security Audit Checklist (15 Controls · 100%)',
        subtitle: 'SSL/TLS, MFA, Patch Mgmt, VAPT, Backups, SIEM · Downloadable',
        action: () => onJumpAudit(),
      },
      {
        id: 'kw-hacker-arsenal',
        kind: 'Command',
        title: 'Hacker Arsenal: Shodan, VirusTotal, crt.sh, Exploit-DB, GTFOBins, WormGPT',
        subtitle: 'Sandbox · Websites & AI Tools Directory with Defense Guide',
        action: () => onJumpArsenal(),
      },
      {
        id: 'kw-ai-phishing',
        kind: 'Challenge',
        title: 'Spot the AI Phishing & Deepfake Voice Scam Lab',
        subtitle: 'Challenges · 5 Real-World Emails, Bank SMS & Login Alerts',
        action: () => onJumpAiPhishing(),
      },
      {
        id: 'kw-master-leak',
        kind: 'Lesson',
        title: 'Cloud & APK Leak Inspector (Android JADX, AWS S3 Policy, Rescan)',
        subtitle: 'Module 09 Master Lab · Interactive Editor + Before/After',
        action: () => onJumpModule(9, 'lab'),
      },
      {
        id: 'kw-master-ad-dfir',
        kind: 'Lesson',
        title: 'Active Directory (Kerberoasting, BloodHound, LAPS) & DFIR (Volatility, Autopsy)',
        subtitle: 'Module 09 Master Module · Wi-Fi WPA3, Evil Twin & Final Assessment',
        action: () => onJumpModule(9, 'lessons', 'm9-l4'),
      }
    );
    return items;
  }, [
    onJumpModule,
    onJumpChallenge,
    onJumpKaliSheet,
    onJumpSandbox,
    onJumpHttpInspector,
    onJumpArsenal,
    onJumpAiPhishing,
    onJumpRoadmap,
    onJumpAudit,
    onOpenReport,
    onJumpCase,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 12);
    return allItems
      .filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          i.subtitle.toLowerCase().includes(q) ||
          i.kind.toLowerCase().includes(q)
      )
      .slice(0, 18);
  }, [allItems, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1B1C1B]/40 backdrop-blur-[1px] flex items-start justify-center pt-20 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-[#FCFBF7] dark:bg-[#1E201C] border border-[#1B1C1B] dark:border-[#ECEAE2]/50 rounded-xl overflow-hidden shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[#D5D0C3] dark:border-[#343630]">
          <Search className="w-4 h-4 text-[#76756D] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search modules, lessons, SQLi, Nmap, Wireshark, CTF..."
            className="flex-1 bg-transparent text-sm text-[#1B1C1B] dark:text-[#ECEAE2] placeholder:text-[#76756D] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1 text-[#76756D] hover:text-[#1B1C1B] dark:hover:text-[#ECEAE2]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[380px] overflow-y-auto divide-y divide-[#E7E3D7] dark:divide-[#2D2F2A]">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#76756D]">
              Koi result nahi mila &ldquo;{query}&rdquo; ke liye.
            </div>
          ) : (
            filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  item.action();
                  onClose();
                }}
                className="w-full px-4 py-3 text-left hover:bg-[#EFECE3] dark:hover:bg-[#272A24] flex items-center justify-between gap-3 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {item.kind === 'Module' || item.kind === 'Lesson' ? (
                    <BookOpen className="w-4 h-4 text-[#52524C] dark:text-[#A3A197] shrink-0" />
                  ) : item.kind === 'Challenge' ? (
                    <Rocket className="w-4 h-4 text-[#52524C] dark:text-[#A3A197] shrink-0" />
                  ) : item.kind === 'Command' ? (
                    <Terminal className="w-4 h-4 text-[#52524C] dark:text-[#A3A197] shrink-0" />
                  ) : (
                    <FileText className="w-4 h-4 text-[#52524C] dark:text-[#A3A197] shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#1B1C1B] dark:text-[#ECEAE2] truncate">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-[#76756D] dark:text-[#9A988E] truncate">
                      {item.subtitle}
                    </div>
                  </div>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full border border-[#D5D0C3] dark:border-[#3D4039] text-[#52524C] dark:text-[#BDBBB2] whitespace-nowrap shrink-0">
                  {item.kind}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
