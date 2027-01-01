import React, { useState } from 'react';
import { CheckCircle2, XCircle, Terminal, ArrowRight, ShieldCheck, ShieldAlert } from 'lucide-react';
import { encodeBase64, caesarCipher } from '../utils/crypto';

export interface ScorecardItem {
  id: string;
  label: string;
  detail: string;
  holdsWithoutFix: boolean;
  holdsWithFix: boolean;
  noteBroken: string;
  noteHeld: string;
}

export interface ModuleVisualConfig {
  title: string;
  subtitle: string;
  toggleOffLabel: string;
  toggleOnLabel: string;
  items: ScorecardItem[];
  miniDiagram?: {
    type: 'mitm' | 'handshake' | 'privesc' | 'cipher' | 'terminal';
    caption: string;
    sampleCommand?: string;
    sampleOutput?: string;
  };
}

export function getScorecardForModule(moduleId: number): ModuleVisualConfig {
  switch (moduleId) {
    case 1:
      return {
        title: 'SCORECARD: CIA Triad Impact',
        subtitle: 'Neeche defense toggle karke dekho kaunse pillars HOLDS rehte hain aur kaunse BREAKS.',
        toggleOffLabel: 'Unprotected System',
        toggleOnLabel: 'Baseline Controls ON',
        items: [
          {
            id: 'cia-c',
            label: 'Confidentiality',
            detail: 'Unauthorized read access blocked?',
            holdsWithoutFix: false,
            holdsWithFix: true,
            noteBroken: 'Plaintext data leak ho sakta hai.',
            noteHeld: 'TLS encryption + MFA se data private rehta hai.',
          },
          {
            id: 'cia-i',
            label: 'Integrity',
            detail: 'Data tamper detection active?',
            holdsWithoutFix: false,
            holdsWithFix: true,
            noteBroken: 'Records silently badle ja sakte hain.',
            noteHeld: 'SHA-256 checksums + signatures tamper pakadte hain.',
          },
          {
            id: 'cia-a',
            label: 'Availability',
            detail: 'Service uptime under attack?',
            holdsWithoutFix: false,
            holdsWithFix: true,
            noteBroken: 'DDoS ya ransomware se portal down ho jaata hai.',
            noteHeld: 'Immutable backups + rate limiting service zinda rakhte hain.',
          },
          {
            id: 'cia-l',
            label: 'Legal Scope (RoE)',
            detail: 'Written authorization present?',
            holdsWithoutFix: false,
            holdsWithFix: true,
            noteBroken: 'Bina permission scan karna illegal ho sakta hai.',
            noteHeld: 'Signed scope document legal safety guarantee karta hai.',
          },
        ],
        miniDiagram: {
          type: 'terminal',
          caption: 'Quick Scope Check (Authorized Lab Only)',
          sampleCommand: 'whois kavach.local | head -n 5',
          sampleOutput: `Domain Name: KAVACH.LOCAL\nScope Status: AUTHORIZED FOR LAB TRAINING\nIn-Scope Targets: 10.10.42.15, 10.10.99.7`,
        },
      };
    case 2:
      return {
        title: 'SCORECARD: Network & Linux Hygiene',
        subtitle: 'Plaintext services aur loose permissions system ko kaise expose karte hain?',
        toggleOffLabel: 'Legacy Defaults (777 / FTP)',
        toggleOnLabel: 'Hardened (600 / SSH)',
        items: [
          {
            id: 'net-1',
            label: 'SSH Key Protection (chmod)',
            detail: 'id_rsa sirf owner readable?',
            holdsWithoutFix: false,
            holdsWithFix: true,
            noteBroken: 'chmod 777 par har local user key chura sakta hai.',
            noteHeld: 'chmod 600 sirf owner ko read/write allow karta hai.',
          },
          {
            id: 'net-2',
            label: 'File Transfer Channel',
            detail: 'Credentials encrypted on wire?',
            holdsWithoutFix: false,
            holdsWithFix: true,
            noteBroken: 'FTP port 21 USER/PASS plaintext bhejta hai.',
            noteHeld: 'SFTP/SSH port 22 traffic encrypted rakhta hai.',
          },
          {
            id: 'net-3',
            label: 'Web Transport (HTTP vs HTTPS)',
            detail: 'Session cookie sniffing safe?',
            holdsWithoutFix: false,
            holdsWithFix: true,
            noteBroken: 'Port 80 par koi bhi sniffer cookie padh sakta hai.',
            noteHeld: 'Port 443 TLS encryption protect karta hai.',
          },
          {
            id: 'net-4',
            label: 'SMB Port 445 Exposure',
            detail: 'Blocked from untrusted subnets?',
            holdsWithoutFix: false,
            holdsWithFix: true,
            noteBroken: 'Open SMBv1 worms (WannaCry) ko invite karta hai.',
            noteHeld: 'Firewall par 445 blocked aur SMBv1 disabled hai.',
          },
        ],
        miniDiagram: {
          type: 'handshake',
          caption: 'Interactive TCP 3-Way Handshake Visual',
        },
      };
    case 3:
      return {
        title: 'SCORECARD: Attack Surface Visibility',
        subtitle: 'Exposure audit karo: public OSINT aur open ports attacker ko kya dikhate hain.',
        toggleOffLabel: 'Before Recon Cleanup',
        toggleOnLabel: 'After Surface Hardening',
        items: [
          {
            id: 'rec-1',
            label: 'Google Dork Leaks',
            detail: 'Sensitive .env / PDFs hidden?',
            holdsWithoutFix: false,
            holdsWithFix: true,
            noteBroken: 'site:example.com filetype:pdf internal reports dikhata hai.',
            noteHeld: 'Internal docs auth ke peeche aur noindex hain.',
          },
          {
            id: 'rec-2',
            label: 'Non-Standard Admin Ports',
            detail: 'Tomcat 8443 internal-only?',
            holdsWithoutFix: false,
            holdsWithFix: true,
            noteBroken: 'nmap -p- se hidden port 8443 discover ho jaata hai.',
            noteHeld: 'Admin consoles VPN / IP allow-list ke peeche hain.',
          },
          {
            id: 'rec-3',
            label: 'Service Banner Leaks',
            detail: 'Exact version numbers masked?',
            holdsWithoutFix: false,
            holdsWithFix: true,
            noteBroken: 'nmap -sV exact vulnerable version print karta hai.',
            noteHeld: 'Server tokens disabled aur software patched hai.',
          },
        ],
        miniDiagram: {
          type: 'terminal',
          caption: 'Nmap Version Probe Preview',
          sampleCommand: 'nmap -sV -p 22,80,8443 10.10.42.15',
          sampleOutput: `22/tcp   open  ssh        OpenSSH 9.2p1\n80/tcp   open  http       nginx 1.22.1\n8443/tcp open  https-alt  Apache Tomcat 9.0.65`,
        },
      };
    case 4:
      return {
        title: 'SCORECARD: Session & JWT Security',
        subtitle: 'Dekho missing cookie flags aur weak JWT validation se auth kaise toot jaata hai.',
        toggleOffLabel: 'Weak Defaults',
        toggleOnLabel: 'Hardened Auth',
        items: [
          {
            id: 'jwt-1',
            label: 'Cookie HttpOnly Flag',
            detail: 'document.cookie se blocked?',
            holdsWithoutFix: false,
            holdsWithFix: true,
            noteBroken: 'XSS script session token seedha chura sakti hai.',
            noteHeld: 'Browser JS ko cookie access nahi deta.',
          },
          {
            id: 'jwt-2',
            label: 'Cookie Secure Flag',
            detail: 'Sirf HTTPS par bheji jaati hai?',
            holdsWithoutFix: false,
            holdsWithFix: true,
            noteBroken: 'Plain HTTP request mein cookie leak ho jaati hai.',
            noteHeld: 'Encrypted TLS ke bina cookie send nahi hoti.',
          },
          {
            id: 'jwt-3',
            label: 'JWT alg: "none" Check',
            detail: 'Unsigned tokens rejected?',
            holdsWithoutFix: false,
            holdsWithFix: true,
            noteBroken: 'Attacker role: admin likh kar login kar leta hai.',
            noteHeld: 'Strict server allow-list sirf verified HS256/RS256 maanta hai.',
          },
          {
            id: 'jwt-4',
            label: 'Authorization (IDOR)',
            detail: 'Object owner verify hota hai?',
            holdsWithoutFix: false,
            holdsWithFix: true,
            noteBroken: '/api/orders/102 se doosre user ka invoice dikh jaata hai.',
            noteHeld: 'Server har request par owner match check karta hai.',
          },
        ],
        miniDiagram: {
          type: 'cipher',
          caption: 'Quick Base64 & Caesar Inspector',
        },
      };
    case 5:
      return {
        title: 'SCORECARD: Web Exploitation Defense',
        subtitle: 'Input sanitization aur output escaping toggle karke SQLi/XSS risk compare karo.',
        toggleOffLabel: 'Vulnerable Code',
        toggleOnLabel: 'Parameterized + Escaped',
        items: [
          {
            id: 'web-1',
            label: 'SQL Injection Resistance',
            detail: 'Prepared statements active?',
            holdsWithoutFix: false,
            holdsWithFix: true,
            noteBroken: `' OR '1'='1' -- se login bypass ho jaata hai.`,
            noteHeld: 'Bound parameters data ko code banne se rokte hain.',
          },
          {
            id: 'web-2',
            label: 'Reflected / Stored XSS',
            detail: 'HTML output properly escaped?',
            holdsWithoutFix: false,
            holdsWithFix: true,
            noteBroken: '<script> payload victim browser mein run hota hai.',
            noteHeld: 'textContent + CSP scripts block kar dete hain.',
          },
          {
            id: 'web-3',
            label: 'SameSite CSRF Guard',
            detail: 'Cross-site requests blocked?',
            holdsWithoutFix: false,
            holdsWithFix: true,
            noteBroken: 'Malicious site se user action trigger ho sakta hai.',
            noteHeld: 'SameSite=Lax + CSRF token requests verify karte hain.',
          },
        ],
        miniDiagram: {
          type: 'terminal',
          caption: 'Safe vs Unsafe SQL Query Preview',
          sampleCommand: 'sql-check --payload "admin\' OR \'1\'=\'1\' --"',
          sampleOutput: `[VULN] SELECT * FROM users WHERE email='admin' OR '1'='1' --'\n[SAFE] SELECT * FROM users WHERE email=$1  (literal string)`,
        },
      };
    case 6:
      return {
        title: 'SCORECARD: Traffic & Credential Exposure',
        subtitle: 'MITM, ARP Spoofing aur Hydra/John attacks ke against system kitna hold karta hai?',
        toggleOffLabel: 'Plaintext LAN (HTTP/FTP)',
        toggleOnLabel: 'TLS + MFA + DAI Active',
        items: [
          {
            id: 'm6-1',
            label: 'ARP Spoofing Defense',
            detail: 'Dynamic ARP Inspection active?',
            holdsWithoutFix: false,
            holdsWithFix: true,
            noteBroken: 'Rogue host khud ko gateway 192.168.1.1 bata sakta hai.',
            noteHeld: 'Switch untrusted ARP replies turant drop karta hai.',
          },
          {
            id: 'm6-2',
            label: 'Wire Confidentiality',
            detail: 'Wireshark se password hidden?',
            holdsWithoutFix: false,
            holdsWithFix: true,
            noteBroken: 'http.request.method=="POST" & ftp plaintext dikhate hain.',
            noteHeld: 'TLSv1.3 AES-GCM payload unreadable bana deta hai.',
          },
          {
            id: 'm6-3',
            label: 'Hydra Brute-Force Guard',
            detail: 'Rate limit & lockout enabled?',
            holdsWithoutFix: false,
            holdsWithFix: true,
            noteBroken: 'Unlimited SSH/HTTP login guesses chal jaate hain.',
            noteHeld: 'Fail2Ban + MFA automated guessing fail kar dete hain.',
          },
          {
            id: 'm6-4',
            label: 'Offline Hash Strength (John)',
            detail: 'Salted Argon2 / bcrypt?',
            holdsWithoutFix: false,
            holdsWithFix: true,
            noteBroken: 'Unsalted MD5 seconds mein GPU par crack hota hai.',
            noteHeld: 'Memory-hard Argon2id offline cracking slow karta hai.',
          },
        ],
        miniDiagram: {
          type: 'mitm',
          caption: 'Normal Flow vs ARP Poisoned MITM Flow',
        },
      };
    case 9:
      return {
        title: 'SCORECARD: Enterprise Multi-Domain Security',
        subtitle: 'Android, Cloud (AWS/Azure), Wi-Fi, Active Directory, aur DFIR ke controls ek saath compare karo.',
        toggleOffLabel: 'Exposed Defaults',
        toggleOnLabel: 'Enterprise Hardened',
        items: [
          {
            id: 'm9-sc-apk',
            label: 'Android APK & SSL Pinning',
            detail: 'No hardcoded keys + HTTPS + Keystore?',
            holdsWithoutFix: false,
            holdsWithFix: true,
            noteBroken: 'JADX se payment secret aur HTTP traffic leak ho jaata hai.',
            noteHeld: 'Backend Vault + R8 + SSL Pinning mobile risk rokte hain.',
          },
          {
            id: 'm9-sc-cloud',
            label: 'AWS S3 & Azure Least Privilege',
            detail: 'Block Public Access + IAM Roles?',
            holdsWithoutFix: false,
            holdsWithFix: true,
            noteBroken: 'Principal: "*" public KYC/backup leak kar deta hai.',
            noteHeld: 'Scoped IAM role + HTTPS Deny + CloudTrail/GuardDuty safe rakhte hain.',
          },
          {
            id: 'm9-sc-wifi',
            label: 'Wireless (WPA3 + 802.1X + WIDS)',
            detail: 'Rogue AP & handshake crack protected?',
            holdsWithoutFix: false,
            holdsWithFix: true,
            noteBroken: 'Weak PSK handshake crack & Evil Twin fake portal chal jaate hain.',
            noteHeld: 'WPA3-SAE / Enterprise + isolated Guest VLAN safe rakhta hai.',
          },
          {
            id: 'm9-sc-ad',
            label: 'Active Directory (LAPS + Tiering + gMSA)',
            detail: 'Kerberoasting & Pass-the-Hash blocked?',
            holdsWithoutFix: false,
            holdsWithFix: true,
            noteBroken: 'Shared local admin + weak SPN password domain takeover de deta hai.',
            noteHeld: 'LAPS + gMSA + Protected Users attack path tod dete hain.',
          },
          {
            id: 'm9-sc-dfir',
            label: 'DFIR Readiness (SHA-256 + 6-Step IR)',
            detail: 'Chain of Custody & CERT-In ready?',
            holdsWithoutFix: false,
            holdsWithFix: true,
            noteBroken: 'Logs missing hone se incident timeline aur IOCs prove nahi ho paate.',
            noteHeld: 'Verified SHA-256 hashes + 180-day logs + IR playbook active.',
          },
        ],
      };
    default:
      return {
        title: 'SCORECARD: Host Hardening & Blue Team',
        subtitle: 'Linux Privilege Escalation, Malware, aur lateral movement ke against defense scorecard.',
        toggleOffLabel: 'Misconfigured Host',
        toggleOnLabel: 'Blue Team Hardened',
        items: [
          {
            id: 'm7-1',
            label: 'Sudo Least Privilege',
            detail: 'No NOPASSWD shell binaries?',
            holdsWithoutFix: false,
            holdsWithFix: true,
            noteBroken: 'NOPASSWD: /usr/bin/find instant root shell deta hai.',
            noteHeld: 'Strict scoped sudo entries shell escape rokte hain.',
          },
          {
            id: 'm7-2',
            label: 'SUID & Cron Integrity',
            detail: 'Root scripts non-writable?',
            holdsWithoutFix: false,
            holdsWithFix: true,
            noteBroken: 'Writable cron script se 1 minute mein root access.',
            noteHeld: 'Root-owned 750 scripts unauthorized edits block karte hain.',
          },
          {
            id: 'm7-3',
            label: 'Firewall & IPS Layer',
            detail: 'Unneeded ports & exploits dropped?',
            holdsWithoutFix: false,
            holdsWithFix: true,
            noteBroken: 'Port 8080 debug console sabke liye open tha.',
            noteHeld: 'UFW + IPS inbound traffic & RCE signatures block karte hain.',
          },
          {
            id: 'm7-4',
            label: 'SIEM Log Correlation',
            detail: 'Escalation alerts in real time?',
            holdsWithoutFix: false,
            holdsWithFix: true,
            noteBroken: 'Attacker bina alert ke root flag read kar leta hai.',
            noteHeld: 'Wazuh/Splunk sudo anomalies turant flag karte hain.',
          },
        ],
        miniDiagram: {
          type: 'privesc',
          caption: 'Privilege Escalation Path: www-data → root',
        },
      };
  }
}

export const PaperScorecard: React.FC<{ config: ModuleVisualConfig }> = ({ config }) => {
  const [hardened, setHardened] = useState(false);
  const [cipherText, setCipherText] = useState('Kavach2027');
  const [shift, setShift] = useState(3);
  const [ranMiniTerm, setRanMiniTerm] = useState(false);

  const holdsCount = config.items.filter((item) =>
    hardened ? item.holdsWithFix : item.holdsWithoutFix
  ).length;

  return (
    <div className="space-y-5">
      {/* Main SCORECARD Box */}
      <div className="bg-surface border border-border-subtle rounded-lg overflow-hidden paper-card">
        <div className="px-5 py-4 bg-surface-elevated border-b border-border-subtle flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-mono font-semibold tracking-wider text-ink-muted uppercase">
              {config.title}
            </div>
            <div className="text-xs text-ink-secondary mt-0.5">{config.subtitle}</div>
          </div>
          <span className="text-xs font-mono font-semibold text-ink-primary tabular-nums">
            {holdsCount}/{config.items.length} HOLDS
          </span>
        </div>

        {/* Toggle Bar */}
        <div className="px-5 py-3 border-b border-border-subtle bg-canvas flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-medium text-ink-primary">
            {hardened ? (
              <ShieldCheck className="w-4 h-4 text-safe" />
            ) : (
              <ShieldAlert className="w-4 h-4 text-danger" />
            )}
            <span>{hardened ? config.toggleOnLabel : config.toggleOffLabel}</span>
          </div>
          <button
            type="button"
            onClick={() => setHardened((h) => !h)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 ${
              hardened
                ? 'bg-surface border-border-strong text-ink-primary hover:bg-surface-elevated'
                : 'bg-ink-primary border-ink-primary text-white hover:bg-slate-800'
            }`}
          >
            {hardened ? 'Simulate Attack' : 'Apply Fix'}
          </button>
        </div>

        {/* Scorecard Rows with HOLDS / BREAKS Pills */}
        <div className="divide-y divide-border-subtle">
          {config.items.map((item) => {
            const holds = hardened ? item.holdsWithFix : item.holdsWithoutFix;
            return (
              <div key={item.id} className="px-5 py-3.5 flex items-start justify-between gap-4">
                <div className="space-y-0.5 min-w-0">
                  <div className="text-sm font-semibold text-ink-primary">{item.label}</div>
                  <div className="text-xs text-ink-secondary leading-relaxed">
                    {holds ? item.noteHeld : item.noteBroken}
                  </div>
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold border whitespace-nowrap shrink-0 ${
                    holds
                      ? 'bg-[#E6F4F1] border-[#99D5C9] text-[#0F766E]'
                      : 'bg-[#FDECEC] border-[#F4B6B6] text-[#B91C1C]'
                  }`}
                >
                  {holds ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                  {holds ? 'HOLDS' : 'BREAKS'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Contextual Interactive Mini Diagram / Widget */}
      {config.miniDiagram && (
        <div className="bg-surface border border-border-subtle rounded-lg p-5 paper-card space-y-3">
          <div className="text-xs font-mono font-semibold text-ink-muted uppercase tracking-wider">
            {config.miniDiagram.caption}
          </div>

          {config.miniDiagram.type === 'mitm' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono p-3 rounded-md bg-canvas border border-border-subtle">
                <span className="px-2.5 py-1.5 rounded bg-surface border border-border-strong text-ink-primary">
                  Victim (192.168.1.24)
                </span>
                <ArrowRight className="w-4 h-4 text-ink-muted" />
                <span
                  className={`px-2.5 py-1.5 rounded border font-semibold ${
                    hardened
                      ? 'bg-[#E6F4F1] border-[#99D5C9] text-[#0F766E]'
                      : 'bg-[#FDECEC] border-[#F4B6B6] text-[#B91C1C]'
                  }`}
                >
                  {hardened ? 'TLS Tunnel (Encrypted)' : 'Attacker (ARP Poisoned)'}
                </span>
                <ArrowRight className="w-4 h-4 text-ink-muted" />
                <span className="px-2.5 py-1.5 rounded bg-surface border border-border-strong text-ink-primary">
                  Gateway (.1.1)
                </span>
              </div>
              <p className="text-xs text-ink-secondary leading-relaxed">
                {hardened
                  ? 'Ab packet attacker ke paas se guzre bhi toh ciphertext hi milega — plaintext password kabhi leak nahi hoga.'
                  : 'Bina HTTPS aur DAI ke victim ka HTTP/FTP login seedha attacker ke Wireshark screen par aa jaata hai.'}
              </p>
            </div>
          )}

          {config.miniDiagram.type === 'handshake' && (
            <div className="space-y-2 font-mono text-xs">
              {[
                { step: '1. SYN', arrow: 'Client → Server', desc: 'Connection shuru karne ki request (Seq=0)' },
                { step: '2. SYN-ACK', arrow: 'Server → Client', desc: 'Server ready hai aur acknowledge karta hai (Ack=1)' },
                { step: '3. ACK', arrow: 'Client → Server', desc: '3-Way Handshake complete — data stream ready!' },
              ].map((s) => (
                <div
                  key={s.step}
                  className="p-2.5 rounded-md bg-canvas border border-border-subtle flex flex-wrap items-center justify-between gap-2"
                >
                  <span className="font-semibold text-accent">{s.step}</span>
                  <span className="text-ink-primary">{s.arrow}</span>
                  <span className="text-ink-muted text-[11px] w-full sm:w-auto">{s.desc}</span>
                </div>
              ))}
            </div>
          )}

          {config.miniDiagram.type === 'privesc' && (
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              {[
                { label: 'nmap -sV', active: true },
                { label: '/dev-console RCE', active: true },
                { label: 'www-data shell', active: true },
                { label: 'sudo -l (find)', active: !hardened },
                { label: hardened ? 'Blocked by Policy' : 'root + FLAG', active: true },
              ].map((node, idx, arr) => (
                <React.Fragment key={node.label}>
                  <span
                    className={`px-2.5 py-1.5 rounded border ${
                      hardened && idx === arr.length - 1
                        ? 'bg-[#E6F4F1] border-[#99D5C9] text-[#0F766E] font-semibold'
                        : !hardened && idx === arr.length - 1
                          ? 'bg-[#FDECEC] border-[#F4B6B6] text-[#B91C1C] font-semibold'
                          : 'bg-canvas border-border-subtle text-ink-primary'
                    }`}
                  >
                    {node.label}
                  </span>
                  {idx < arr.length - 1 && <ArrowRight className="w-3.5 h-3.5 text-ink-muted shrink-0" />}
                </React.Fragment>
              ))}
            </div>
          )}

          {config.miniDiagram.type === 'cipher' && (
            <div className="space-y-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={cipherText}
                  onChange={(e) => setCipherText(e.target.value)}
                  className="flex-1 min-w-[140px] px-3 py-1.5 bg-canvas border border-border-strong rounded font-mono text-xs text-ink-primary"
                  placeholder="Type text..."
                />
                <label className="text-ink-muted font-mono">
                  ROT{shift}
                  <input
                    type="range"
                    min={1}
                    max={25}
                    value={shift}
                    onChange={(e) => setShift(Number(e.target.value))}
                    className="ml-2 w-20 align-middle accent-[#0F4C81]"
                  />
                </label>
              </div>
              <div className="grid grid-cols-1 gap-2 font-mono text-[11px]">
                <div className="p-2 bg-canvas border border-border-subtle rounded flex justify-between gap-2">
                  <span className="text-ink-muted">Base64:</span>
                  <span className="text-accent break-all text-right">{encodeBase64(cipherText)}</span>
                </div>
                <div className="p-2 bg-canvas border border-border-subtle rounded flex justify-between gap-2">
                  <span className="text-ink-muted">Caesar:</span>
                  <span className="text-ink-primary break-all text-right">{caesarCipher(cipherText, shift)}</span>
                </div>
              </div>
            </div>
          )}

          {config.miniDiagram.type === 'terminal' && config.miniDiagram.sampleCommand && (
            <div className="rounded-md overflow-hidden border border-[#1E2430] bg-[#12161E] text-slate-100 font-mono text-xs">
              <div className="px-3 py-2 bg-[#1B212C] border-b border-[#283141] flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-slate-300 text-[11px]">
                  <Terminal className="w-3.5 h-3.5 text-sky-400" /> Mini Kali Preview
                </span>
                <button
                  type="button"
                  onClick={() => setRanMiniTerm(true)}
                  className="px-2.5 py-1 bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-[11px] rounded transition-colors"
                >
                  {ranMiniTerm ? 'Re-run' : 'Run Command'}
                </button>
              </div>
              <div className="p-3 space-y-2">
                <div className="text-emerald-400">
                  kali@kavach:~$ <span className="text-slate-100">{config.miniDiagram.sampleCommand}</span>
                </div>
                {ranMiniTerm ? (
                  <pre className="text-slate-300 whitespace-pre-wrap leading-relaxed">
                    {config.miniDiagram.sampleOutput}
                  </pre>
                ) : (
                  <div className="text-slate-500 text-[11px]">
                    Output dekhne ke liye &ldquo;Run Command&rdquo; par click karo.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
