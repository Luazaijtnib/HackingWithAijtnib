import React, { useMemo, useState } from 'react';
import { Search, ShieldCheck, Globe, Cpu } from 'lucide-react';

type ArsenalCategory = 'All' | 'Recon & OSINT' | 'Vulnerability Research' | 'Malware & Forensics' | 'AI Threat Concepts';

interface ArsenalItem {
  id: string;
  name: string;
  category: Exclude<ArsenalCategory, 'All'>;
  kind: 'Website' | 'Tool' | 'AI Concept';
  usageHinglish: string;
  defenseAction: string;
}

const ARSENAL_ITEMS: ArsenalItem[] = [
  {
    id: 'shodan',
    name: 'Shodan (shodan.io)',
    category: 'Recon & OSINT',
    kind: 'Website',
    usageHinglish:
      'Internet ka search engine! Hackers/researchers isse public IPs par open ports, CCTV cameras, exposed Redis/MongoDB databases, aur outdated servers dhoondhte hain (e.g., `port:27017 "MongoDB"`).',
    defenseAction:
      'Databases aur admin panels kabhi public IP par open mat rakho — Firewall deny-by-default + VPN allow-list lagao aur version banners hide karo.',
  },
  {
    id: 'virustotal',
    name: 'VirusTotal (virustotal.com)',
    category: 'Malware & Forensics',
    kind: 'Website',
    usageHinglish:
      'Suspicious file, APK, hash, ya phishing URL ko 70+ antivirus engines se ek saath scan karne ke liye — SOC analysts roz isse alerts verify karte hain.',
    defenseAction:
      'Warning: Confidential company documents kabhi public VirusTotal par upload mat karo (warna data leak ho sakta hai). Sirf SHA-256 hash ya suspicious link check karo.',
  },
  {
    id: 'crtsh',
    name: 'crt.sh (Certificate Transparency)',
    category: 'Recon & OSINT',
    kind: 'Website',
    usageHinglish:
      'Public SSL certificate logs se kisi company ke hidden subdomains (jaise `staging.target.com`, `dev-api.target.com`) bina ek bhi scan bheje nikalne ke liye use hota hai.',
    defenseAction:
      'Staging aur internal dev subdomains par public access mat do — IP restriction ya SSO auth zaroor lagao taaki attackers bhule-bisre dev servers exploit na karein.',
  },
  {
    id: 'exploitdb',
    name: 'Exploit-DB (exploit-db.com)',
    category: 'Vulnerability Research',
    kind: 'Website',
    usageHinglish:
      'Known CVEs ke verified public Proof-of-Concept (PoC) exploits aur Google Dorks archive. Nmap mein outdated Apache/OpenSSH version milne par researcher yahan check karta hai.',
    defenseAction:
      'Strict Patch Management SLA rakho — critical software updates 48–72 hours mein patch karo aur regular vulnerability scanning chalao.',
  },
  {
    id: 'gtfobins',
    name: 'GTFOBins (gtfobins.github.io)',
    category: 'Vulnerability Research',
    kind: 'Website',
    usageHinglish:
      'Linux binaries (`find`, `vim`, `python`, `awk`) agar galat `sudo` ya `SUID` permission ke saath mil jayein, toh unse root shell kaise lein — iska official reference list.',
    defenseAction:
      'Service users (`www-data`) ko kabhi NOPASSWD sudo ya unnecessary SUID bit mat do. `sudo -l` audits aur `auditd` root escalation alerts active rakho.',
  },
  {
    id: 'hibp',
    name: 'Have I Been Pwned (haveibeenpwned.com)',
    category: 'Recon & OSINT',
    kind: 'Website',
    usageHinglish:
      'Check karne ke liye ki koi email/company domain past data breaches mein leak hua hai ya nahi (password stuffing risks find karne mein kaam aata hai).',
    defenseAction:
      'Domain breach monitoring enable karo, har account par unique password manager + MFA (2FA) mandatory karo.',
  },
  {
    id: 'censys',
    name: 'Censys (search.censys.io)',
    category: 'Recon & OSINT',
    kind: 'Website',
    usageHinglish:
      'Shodan jaisa hi global internet scanner — SSL certificates, cloud IPs, aur misconfigured AWS/Azure assets discover karne ke liye red teams use karti hain.',
    defenseAction:
      'Regular External Attack Surface Management (EASM) audit chalao aur forgotten cloud buckets/load balancers immediately band karo.',
  },
  {
    id: 'wayback',
    name: 'Wayback Machine (web.archive.org)',
    category: 'Recon & OSINT',
    kind: 'Website',
    usageHinglish:
      'Bug bounty hunters purani archived JS files aur deleted URLs (jaise `/old-admin` ya leaked API endpoints) nikalne ke liye use karte hain.',
    defenseAction:
      'Purane endpoints ko sirf frontend se hide mat karo — server se delete/disable karo aur purani API keys rotate kar do.',
  },
  {
    id: 'wormgpt',
    name: 'WormGPT / Malicious AI (Concept)',
    category: 'AI Threat Concepts',
    kind: 'AI Concept',
    usageHinglish:
      'Dark-web marketing concept: bina safety guardrails ke fine-tuned LLMs jo fluent spear-phishing emails, automated recon scripts, aur polymorphic malware snippets banane ke liye misuse hote hain.',
    defenseAction:
      'AI-powered Email Gateways (DMARC/SPF/DKIM), MFA, behavior-based EDR, aur strict user verification policies lagao — sirf grammar checking par bharosa band karo.',
  },
  {
    id: 'voice-clone',
    name: 'Deepfake Voice & Video AI (Concept)',
    category: 'AI Threat Concepts',
    kind: 'AI Concept',
    usageHinglish:
      'Sirf 20–30 second ke public audio/video sample se CEO ya family member ki realistic awaaz/chehra clone karke urgent fraud transfer ya OTP scam karna.',
    defenseAction:
      'Out-of-Band Verification (official number par callback), Secret Team/Family Code Word, aur financial transfers ke liye Dual-Approval rule compulsory karo.',
  },
];

const CATEGORIES: ArsenalCategory[] = [
  'All',
  'Recon & OSINT',
  'Vulnerability Research',
  'Malware & Forensics',
  'AI Threat Concepts',
];

export const HackerArsenalDirectory: React.FC = () => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<ArsenalCategory>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ARSENAL_ITEMS.filter((item) => {
      const catOk = category === 'All' || item.category === category;
      if (!catOk) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.usageHinglish.toLowerCase().includes(q) ||
        item.defenseAction.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  return (
    <div className="space-y-4">
      {/* Search & Filter Toolbar */}
      <div className="p-4 rounded-xl border border-[#D5D0C3] dark:border-[#343630] bg-[#FCFBF7] dark:bg-[#1C1E1A] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#76756D] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Shodan, crt.sh, GTFOBins, WormGPT..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-[#CBC5B6] dark:border-[#40423B] bg-[#FFFFFF] dark:bg-[#131411] text-[#1B1C1B] dark:text-[#ECEAE2] focus:border-[#1B1C1B] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`px-2.5 py-1 text-[11px] rounded-md border transition-colors ${
                category === c
                  ? 'bg-[#EFECE3] dark:bg-[#2B2E27] border-[#1B1C1B] dark:border-[#ECEAE2] font-bold text-[#1B1C1B] dark:text-[#ECEAE2]'
                  : 'bg-[#FCFBF7] dark:bg-[#20221D] border-[#D5D0C3] dark:border-[#343630] text-[#52524C] dark:text-[#BDBBB2]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((item) => {
          const isAi = item.kind === 'AI Concept';
          return (
            <article
              key={item.id}
              className="p-4 sm:p-5 rounded-xl border border-[#D5D0C3] dark:border-[#343630] bg-[#FCFBF7] dark:bg-[#1C1E1A] flex flex-col justify-between gap-3"
            >
              <div className="space-y-2.5">
                {/* 1. Tool / Website Name */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#1B1C1B] dark:text-[#ECEAE2] inline-flex items-center gap-1.5">
                    {isAi ? (
                      <Cpu className="w-4 h-4 text-[#8F2318] dark:text-[#FCA5A5]" />
                    ) : (
                      <Globe className="w-4 h-4 text-[#1E446F] dark:text-[#93C5FD]" />
                    )}
                    {item.name}
                  </h3>
                  <span
                    className={`px-2 py-0.5 rounded-full border text-[10px] font-semibold ${
                      isAi
                        ? 'bg-[#F9E0DC] dark:bg-[#3B1B18] border-[#C96A5E] text-[#8F2318] dark:text-[#FCA5A5]'
                        : 'bg-[#E5EDF9] dark:bg-[#1A293B] border-[#6E93BF] text-[#1E446F] dark:text-[#93C5FD]'
                    }`}
                  >
                    {item.category}
                  </span>
                </div>

                {/* 2. Hacker / Researcher Isse Kis Liye Use Karta Hai? */}
                <div className="text-xs text-[#3D3D38] dark:text-[#D5D3CA] leading-relaxed">
                  <strong className="text-[#1B1C1B] dark:text-[#ECEAE2]">
                    Kis liye use hota hai:
                  </strong>{' '}
                  {item.usageHinglish}
                </div>
              </div>

              {/* 3. Isse Kaise Bachein (Defense Action) */}
              <div className="p-3 rounded-lg border border-[#7DB07D] bg-[#DFF0DF]/65 dark:bg-[#173320] text-[#1D5C2E] dark:text-[#BBF7D0] text-[11px] leading-relaxed flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <strong>Isse Kaise Bachein (Defense):</strong> {item.defenseAction}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="p-8 text-center text-xs text-[#76756D] border border-dashed border-[#CBC5B6] rounded-xl">
          Koi tool match nahi hua &ldquo;{query}&rdquo; ke liye.
        </div>
      )}
    </div>
  );
};
