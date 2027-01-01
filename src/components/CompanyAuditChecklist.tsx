import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  Printer,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';

type ControlCategory =
  | 'All'
  | 'Identity & Access'
  | 'Network & Crypto'
  | 'App & Code'
  | 'Monitoring & Recovery';

interface SecurityControl {
  id: string;
  num: string;
  category: Exclude<ControlCategory, 'All'>;
  title: string;
  standard: string;
  weight: number;
  why: string;
  howToVerify: string;
}

const AUDIT_STORAGE_KEY = 'hwa_company_audit_v1';

const SECURITY_CONTROLS: SecurityControl[] = [
  {
    id: 'ssl-tls',
    num: '01',
    category: 'Network & Crypto',
    title: 'SSL/TLS 1.3 + HSTS Enforcement',
    standard: 'PCI-DSS 4.2 · RBI CSF',
    weight: 7,
    why: 'User aur server ke beech saara traffic encrypt rakhta hai taaki MITM sniffing ya credential theft na ho sake.',
    howToVerify: 'HTTP requests auto-redirect to HTTPS hon, TLS 1.0/1.1 disabled ho, aur HSTS header active ho.',
  },
  {
    id: 'mfa',
    num: '02',
    category: 'Identity & Access',
    title: 'Multi-Factor Authentication (MFA / 2FA)',
    standard: 'ISO 27001 A.9 · Zero Trust',
    weight: 8,
    why: 'Sirf password leak hone par bhi attacker admin email, VPN, ya bank dashboard mein login nahi kar paata.',
    howToVerify: 'Saare employees, cloud consoles, aur SSH/VPN access par hardware key ya TOTP app compulsory ho.',
  },
  {
    id: 'patch-mgmt',
    num: '03',
    category: 'App & Code',
    title: 'Patch Management & Update SLA',
    standard: 'CIS Control 7',
    weight: 7,
    why: 'WannaCry jaise attacks unpatched old software CVEs ka fayda uthate hain.',
    howToVerify: 'Critical CVEs 48–72 hours mein aur OS/library updates har mahine automated patch cycle se lagte hon.',
  },
  {
    id: 'vapt',
    num: '04',
    category: 'App & Code',
    title: 'Regular VAPT Audit (Black/Gray Box)',
    standard: 'CERT-In · RBI Mandate',
    weight: 8,
    why: 'Real hackers ke dhoondhne se pehle authorized pentesters SQLi, IDOR, aur logic bugs pakad lete hain.',
    howToVerify: 'Har major release ke baad aur saal mein minimum 1–2 baar third-party VAPT report + retest close ho.',
  },
  {
    id: 'backups',
    num: '05',
    category: 'Monitoring & Recovery',
    title: 'Encrypted Offline Backups (3-2-1 Rule)',
    standard: 'NIST CSF PR.IP-4',
    weight: 8,
    why: 'Ransomware attack hone par bina ransom diye poora business data safely restore ho jaata hai.',
    howToVerify: '3 copies, 2 media types, 1 air-gapped/immutable offline copy — aur quarterly restore drill pass ho.',
  },
  {
    id: 'siem',
    num: '06',
    category: 'Monitoring & Recovery',
    title: 'SIEM & 24/7 Centralized Log Monitoring',
    standard: 'SOC2 CC7.2 · RBI SOC',
    weight: 7,
    why: 'Brute-force, privilege escalation, aur suspicious logins real-time alert ban kar SOC team tak pahunchte hain.',
    howToVerify: 'Wazuh / Splunk / Sentinel mein Firewall, Auth, DB, aur CloudTrail logs kam se kam 180 din store hon.',
  },
  {
    id: 'waf',
    num: '07',
    category: 'Network & Crypto',
    title: 'WAF & DDoS Rate Limiting',
    standard: 'OWASP Edge Defense',
    weight: 6,
    why: 'SQLi, XSS bots, aur volumetric DDoS floods ko app server tak pahunchne se pehle hi block karta hai.',
    howToVerify: 'Cloudflare / AWS WAF managed rules active hon aur login/OTP APIs par strict rate limits hon.',
  },
  {
    id: 'rbac',
    num: '08',
    category: 'Identity & Access',
    title: 'RBAC & Principle of Least Privilege',
    standard: 'ISO 27001 A.9.2',
    weight: 7,
    why: 'Har employee aur service ko sirf utna access milta hai jitna uske kaam ke liye zaroori hai.',
    howToVerify: 'No shared `admin` accounts, quarterly access review, aur ex-employee offboarding same-day revoke ho.',
  },
  {
    id: 'prepared-queries',
    num: '09',
    category: 'App & Code',
    title: 'Secure Coding (Parameterized Queries & Input Check)',
    standard: 'OWASP Top 10 ASVS',
    weight: 7,
    why: 'SQL Injection, Command Injection, aur IDOR jaise high-impact web bugs ko root level par khatam karta hai.',
    howToVerify: 'ORM/prepared statements use hon, server-side ownership checks hon, aur CI/CD mein SAST scan chale.',
  },
  {
    id: 'secrets',
    num: '10',
    category: 'App & Code',
    title: 'Secrets Management & Strong Hashing (Argon2/bcrypt)',
    standard: 'CWE-798 · CWE-328',
    weight: 7,
    why: 'API keys GitHub mein leak na hon aur passwords MD5/plaintext ke bajaye salted modern hashes mein rahein.',
    howToVerify: '`.env` / Vault use ho, pre-commit secret scanning active ho, aur passwords bcrypt/Argon2id se hashed hon.',
  },
  {
    id: 'segmentation',
    num: '11',
    category: 'Network & Crypto',
    title: 'Network Segmentation & Firewall Hardening',
    standard: 'PCI-DSS 1.3 · Zero Trust',
    weight: 6,
    why: 'Agar public web server hack ho bhi jaaye, toh attacker seedha internal core database/banking LAN tak na pahunche.',
    howToVerify: 'Public DMZ, App subnet, aur DB subnet alag VLANs mein hon; port 22/445/3306 internet par closed hon.',
  },
  {
    id: 'edr',
    num: '12',
    category: 'Monitoring & Recovery',
    title: 'Endpoint Protection (EDR / Antivirus)',
    standard: 'CIS Control 10',
    weight: 6,
    why: 'Employee laptops par aane wale trojans, keyloggers, aur ransomware processes ko turant isolate karta hai.',
    howToVerify: '100% corporate laptops aur servers par centrally managed EDR agent + disk encryption (BitLocker/FileVault) ho.',
  },
  {
    id: 'data-encryption',
    num: '13',
    category: 'Network & Crypto',
    title: 'Encryption at Rest (AES-256 DB & PII)',
    standard: 'DPDP Act · PCI-DSS 3.5',
    weight: 6,
    why: 'Hard disk ya database backup chori hone par bhi bina KMS decryption key ke customer data unreadable rehta hai.',
    howToVerify: 'Databases, S3 buckets, aur card/Aadhaar PII fields AES-256 KMS-managed encryption se protected hon.',
  },
  {
    id: 'ir-plan',
    num: '14',
    category: 'Monitoring & Recovery',
    title: 'Incident Response (IR) Plan & Tabletop Drills',
    standard: 'CERT-In 6-Hour Reporting',
    weight: 5,
    why: 'Breach hone par panic ke bajaye clear playbook se damage turant contain aur legally report hota hai.',
    howToVerify: 'Emergency contacts, containment steps, aur CERT-In 6-hour notification SLA documented & tested ho.',
  },
  {
    id: 'awareness',
    num: '15',
    category: 'Identity & Access',
    title: 'Security Awareness & Phishing Simulation Drills',
    standard: 'ISO 27001 A.7.2',
    weight: 5,
    why: 'Social engineering duniya ka #1 attack vector hai — trained staff fake links aur OTP scams pehchan leta hai.',
    howToVerify: 'Har 6 mahine phishing drill aur mandatory onboarding cyber hygiene training completion log ho.',
  },
];

const CATEGORIES: ControlCategory[] = [
  'All',
  'Identity & Access',
  'Network & Crypto',
  'App & Code',
  'Monitoring & Recovery',
];

export const CompanyAuditChecklist: React.FC = () => {
  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(AUDIT_STORAGE_KEY);
      return raw ? JSON.parse(raw) : ['ssl-tls', 'mfa', 'backups', 'waf'];
    } catch {
      return ['ssl-tls', 'mfa', 'backups', 'waf'];
    }
  });
  const [category, setCategory] = useState<ControlCategory>('All');
  const [companyName, setCompanyName] = useState('Acme FinTech Bank Ltd.');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(checkedIds));
    } catch {
      // Ignore
    }
  }, [checkedIds]);

  const totalWeight = useMemo(
    () => SECURITY_CONTROLS.reduce((sum, c) => sum + c.weight, 0),
    []
  );
  const currentWeight = useMemo(
    () =>
      SECURITY_CONTROLS.filter((c) => checkedIds.includes(c.id)).reduce(
        (sum, c) => sum + c.weight,
        0
      ),
    [checkedIds]
  );

  // Guaranteed exact 100% when all 15 checked
  const scorePct =
    checkedIds.length === SECURITY_CONTROLS.length
      ? 100
      : Math.round((currentWeight / totalWeight) * 100);

  const gradeInfo =
    scorePct === 100
      ? {
          label: 'BANK-GRADE SECURE (100%)',
          note: 'Shabaash! Saare 15 compulsory controls active hain — production bank/startup audit-ready hai!',
          badge:
            'bg-[#DFF0DF] dark:bg-[#173320] border-[#6DA36D] text-[#1D5C2E] dark:text-[#86EFAC]',
          bar: 'bg-[#1D5C2E] dark:bg-[#86EFAC]',
        }
      : scorePct >= 75
        ? {
            label: 'STRONG — NEARLY READY',
            note: 'Achi posture hai, par bache hue critical controls ko jaldi close karo 100% ke liye.',
            badge:
              'bg-[#E5EDF9] dark:bg-[#1A293B] border-[#6E93BF] text-[#1E446F] dark:text-[#93C5FD]',
            bar: 'bg-[#2B6CB0] dark:bg-[#93C5FD]',
          }
        : scorePct >= 40
          ? {
              label: 'MODERATE RISK',
              note: 'Zaroori protections missing hain — real attackers aur ransomware se risk high hai.',
              badge:
                'bg-[#FBF0CC] dark:bg-[#3A3014] border-[#C9A441] text-[#6D4E06] dark:text-[#FCD34D]',
              bar: 'bg-[#B78816] dark:bg-[#FCD34D]',
            }
          : {
              label: 'CRITICAL EXPOSURE',
              note: 'Warning! System highly vulnerable hai — MFA, SSL/TLS, Patch aur Backups turant enable karo.',
              badge:
                'bg-[#F9E0DC] dark:bg-[#3B1B18] border-[#C96A5E] text-[#8F2318] dark:text-[#FCA5A5]',
              bar: 'bg-[#8F2318] dark:bg-[#FCA5A5]',
            };

  const filtered = useMemo(
    () =>
      SECURITY_CONTROLS.filter(
        (c) => category === 'All' || c.category === category
      ),
    [category]
  );

  const toggleControl = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const buildMarkdownGuide = () => {
    const date = new Date().toISOString().slice(0, 10);
    const lines = [
      `# Company & Bank Security Audit Checklist`,
      `**Organization:** ${companyName || 'Company Audit'}`,
      `**Audit Date:** ${date}`,
      `**Bank Security Score:** ${scorePct}% (${checkedIds.length} / ${SECURITY_CONTROLS.length} controls passed)`,
      `**Status:** ${gradeInfo.label}`,
      `**Generated By:** HackingWithAijtnib Security Academy`,
      ``,
      `---`,
      ``,
    ];

    SECURITY_CONTROLS.forEach((c) => {
      const pass = checkedIds.includes(c.id);
      lines.push(
        `- [${pass ? 'x' : ' '}] **${c.num}. ${c.title}** (${c.category} · ${c.standard})`,
        `  - Kyun Zaroori: ${c.why}`,
        `  - Verification: ${c.howToVerify}`,
        ``
      );
    });

    lines.push(
      `---`,
      `*Note: Maintain a 100% score with quarterly VAPT retests, SIEM monitoring, and CERT-In compliance.*`
    );
    return lines.join('\n');
  };

  const handleDownloadGuide = () => {
    const md = buildMarkdownGuide();
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `company-security-audit-${scorePct}pct.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyGuide = async () => {
    try {
      await navigator.clipboard.writeText(buildMarkdownGuide());
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="space-y-4">
      {/* Bank Security Score Banner */}
      <section className="p-5 rounded-xl border-2 border-[#1B1C1B] dark:border-[#6B6D64] bg-[#FCFBF7] dark:bg-[#1C1E1A] space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#52524C] dark:text-[#BDBBB2]">
                Bank Security Score
              </span>
              <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${gradeInfo.badge}`}>
                {gradeInfo.label}
              </span>
            </div>
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-extrabold tabular-nums text-[#1B1C1B] dark:text-[#ECEAE2]">
                {scorePct}%
              </span>
              <span className="text-xs text-[#52524C] dark:text-[#BDBBB2] tabular-nums">
                ({checkedIds.length} / {SECURITY_CONTROLS.length} compulsory controls active)
              </span>
            </div>
            <p className="text-xs text-[#4C4C46] dark:text-[#C7C5BC]">{gradeInfo.note}</p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0 print:hidden">
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              aria-label="Company or bank name"
              placeholder="Company / Startup Name"
              className="px-3 py-2 text-xs rounded-lg border border-[#CBC5B6] dark:border-[#40423B] bg-[#FFFFFF] dark:bg-[#131411] text-[#1B1C1B] dark:text-[#ECEAE2]"
            />
            <button
              type="button"
              onClick={() => setCheckedIds(SECURITY_CONTROLS.map((c) => c.id))}
              className="px-3 py-2 text-xs font-bold rounded-lg border border-[#1D5C2E] bg-[#DFF0DF] dark:bg-[#173320] text-[#1D5C2E] dark:text-[#86EFAC] inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <ShieldCheck className="w-3.5 h-3.5" /> Maintain 100%
            </button>
            <button
              type="button"
              onClick={() => setCheckedIds([])}
              className="px-3 py-2 text-xs font-semibold rounded-lg border border-[#CBC5B6] dark:border-[#40423B] bg-[#F7F5EE] dark:bg-[#252721] inline-flex items-center justify-center gap-1 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-3 rounded-full bg-[#E3DFD3] dark:bg-[#31332D] border border-[#CBC5B6] dark:border-[#40423B] overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${gradeInfo.bar}`}
            style={{ width: `${scorePct}%` }}
          />
        </div>

        {/* Filter Chips + Download Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap gap-1.5 print:hidden">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-2.5 py-1 text-[11px] rounded-md border transition-colors ${
                  category === cat
                    ? 'bg-[#EFECE3] dark:bg-[#2B2E27] border-[#1B1C1B] dark:border-[#ECEAE2] font-bold text-[#1B1C1B] dark:text-[#ECEAE2]'
                    : 'bg-[#FCFBF7] dark:bg-[#20221D] border-[#D5D0C3] dark:border-[#343630] text-[#52524C] dark:text-[#BDBBB2]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 print:hidden">
            <button
              type="button"
              onClick={handleCopyGuide}
              className="px-3 py-1.5 text-[11px] font-semibold rounded-lg border border-[#1B1C1B] dark:border-[#6B6D64] bg-[#FCFBF7] dark:bg-[#262923] inline-flex items-center gap-1.5"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#1D5C2E]" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied Guide' : 'Copy Markdown'}
            </button>
            <button
              type="button"
              onClick={handleDownloadGuide}
              className="px-3 py-1.5 text-[11px] font-bold rounded-lg border border-[#1B1C1B] dark:border-[#ECEAE2] bg-[#EFECE3] dark:bg-[#2B2E27] inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Download Guide (.md)
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3 py-1.5 text-[11px] font-bold rounded-lg border border-[#1D5C2E] bg-[#DFF0DF] dark:bg-[#173320] text-[#1D5C2E] dark:text-[#86EFAC] inline-flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" /> Print / PDF
            </button>
          </div>
        </div>
      </section>

      {/* 15 Compulsory Controls Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        {filtered.map((control) => {
          const isChecked = checkedIds.includes(control.id);
          return (
            <label
              key={control.id}
              className={`cursor-pointer p-4 rounded-xl border transition-colors flex items-start gap-3 ${
                isChecked
                  ? 'bg-[#DFF0DF]/45 dark:bg-[#173320]/45 border-[#6DA36D]'
                  : 'bg-[#FCFBF7] dark:bg-[#1C1E1A] border-[#D5D0C3] dark:border-[#343630] hover:border-[#9E998D]'
              }`}
            >
              <input
                type="checkbox"
                checked={isChecked}
                onChange={() => toggleControl(control.id)}
                className="sr-only"
              />
              <span
                className={`w-6 h-6 mt-0.5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                  isChecked
                    ? 'bg-[#1D5C2E] border-[#1D5C2E] text-[#FCFBF7]'
                    : 'bg-[#FFFFFF] dark:bg-[#131411] border-[#8A877D]'
                }`}
              >
                {isChecked && <CheckCircle2 className="w-4 h-4" />}
              </span>

              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs sm:text-sm font-bold text-[#1B1C1B] dark:text-[#ECEAE2]">
                    {control.num}. {control.title}
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full border text-[10px] font-bold whitespace-nowrap ${
                      isChecked
                        ? 'bg-[#DFF0DF] dark:bg-[#173320] border-[#6DA36D] text-[#1D5C2E] dark:text-[#86EFAC]'
                        : 'bg-[#F9E0DC] dark:bg-[#3B1B18] border-[#C96A5E] text-[#8F2318] dark:text-[#FCA5A5]'
                    }`}
                  >
                    {isChecked ? 'Active ✓' : 'Missing'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[10px] text-[#76756D] dark:text-[#A3A197]">
                  <span>{control.category}</span>
                  <span>•</span>
                  <span>{control.standard}</span>
                </div>
                <p className="text-[11px] text-[#4C4C46] dark:text-[#C7C5BC] leading-relaxed">
                  <strong>Kyun Zaroori:</strong> {control.why}
                </p>
                <p className="text-[11px] p-2 rounded-lg border border-[#E3DFD3] dark:border-[#343630] bg-[#F4F1E8]/80 dark:bg-[#20221D] text-[#2D2E2B] dark:text-[#D5D3CA]">
                  <strong>Verify:</strong> {control.howToVerify}
                </p>
              </div>
            </label>
          );
        })}
      </div>
    </div>
  );
};
