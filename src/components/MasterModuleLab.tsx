import React, { useEffect, useState } from 'react';
import { computeWebCryptoHash } from '../utils/crypto';
import {
  CheckCircle2,
  Download,
  FileSearch,
  Lock,
  Network,
  ShieldCheck,
  Wifi,
} from 'lucide-react';
import { MasterLeakInspector } from './MasterLeakInspector';

interface ToggleControl {
  id: string;
  domain: 'Wi-Fi' | 'AD';
  issue: string;
  fix: string;
}

const DOMAIN_CONTROLS: ToggleControl[] = [
  {
    id: 'wifi-wpa3',
    domain: 'Wi-Fi',
    issue: 'Weak WPA2 PSK ("Office2024!") + WPS PIN Enabled',
    fix: 'Upgrade to WPA3-SAE / WPA2 Enterprise (802.1X) & disable WPS',
  },
  {
    id: 'wifi-evil',
    domain: 'Wi-Fi',
    issue: 'Rogue AP ("Corp-HQ-WiFi" · unknown BSSID) broadcasting captive portal',
    fix: 'Enable WIDS/WIPS rogue AP alerting & alert staff to avoid captive logins',
  },
  {
    id: 'wifi-guest',
    domain: 'Wi-Fi',
    issue: 'Guest Wi-Fi shares same subnet as internal DB & printers (MAC Filter only)',
    fix: 'Remove MAC-only reliance; isolate Guest Wi-Fi on separate VLAN with client isolation',
  },
  {
    id: 'ad-spn',
    domain: 'AD',
    issue: 'Kerberoastable SQL account `svc_sql_backup` uses weak static password',
    fix: 'Migrate to Group Managed Service Account (gMSA) + AES-only Kerberos',
  },
  {
    id: 'ad-laps',
    domain: 'AD',
    issue: 'Same Local Admin password reused across 200 employee laptops (Pass-the-Hash)',
    fix: 'Deploy Windows LAPS for unique auto-rotated workstation admin passwords',
  },
  {
    id: 'ad-tier',
    domain: 'AD',
    issue: 'Domain Admin logs into regular laptops & missing from Protected Users group',
    fix: 'Apply Tiered Admin Model (Tier 0/1/2) & add admins to Protected Users + Defender monitoring',
  },
];

const FORENSIC_LOG = `2027-01-01 01:48:03 UTC | AUTH     | user=r.verma src=10.10.12.44  status=SUCCESS (Laptop-04)
2027-01-01 01:51:19 UTC | EMAIL    | attachment=Q1_Bonus_Update.docm -> macro_exec=true
2027-01-01 01:52:04 UTC | PROC     | powershell.exe -enc SQBFAFgAIAAoAE4AZQB3AC0ATwBiAGoAZQBjAHQ...
2027-01-01 01:53:41 UTC | NETSCAN  | OUTBOUND TCP -> 185.220.101.77:4444 (C2 Beacon!)
2027-01-01 01:56:12 UTC | WIN-4769 | TGS Request svc_sql_backup enc=0x17 (RC4 Downgrade!)
2027-01-01 02:01:08 UTC | EXFIL    | Archive db_dump.7z (480 MB) staged in C:\\ProgramData\\tmp\\`;

const IOC_OPTIONS = [
  { id: 'c2', label: '185.220.101.77:4444 (Outbound C2 Beacon IP)', isIoc: true },
  { id: 'macro', label: 'Q1_Bonus_Update.docm + powershell.exe -enc', isIoc: true },
  { id: 'kero', label: 'Event 4769 RC4 (0x17) TGS request on svc_sql_backup', isIoc: true },
  { id: 'normal', label: 'Daily scheduled Windows Time Sync (time.windows.com)', isIoc: false },
];

interface MasterModuleLabProps {
  completed: boolean;
  onComplete: (flag?: string) => void;
}

export const MasterModuleLab: React.FC<MasterModuleLabProps> = ({ completed, onComplete }) => {
  const [labTab, setLabTab] = useState<'inspector' | 'wifiad' | 'dfir'>('inspector');
  const [verifiedTools, setVerifiedTools] = useState<string[]>([]);
  const [fixedIds, setFixedIds] = useState<string[]>([]);
  const [selectedIocs, setSelectedIocs] = useState<string[]>([]);
  const [artifactHash, setArtifactHash] = useState('');

  useEffect(() => {
    let active = true;
    computeWebCryptoHash('SHA-256', FORENSIC_LOG).then((h) => {
      if (active) setArtifactHash(h);
    });
    return () => {
      active = false;
    };
  }, []);

  const allWifiAdFixed = fixedIds.length === DOMAIN_CONTROLS.length;
  const iocsCorrect =
    selectedIocs.includes('c2') &&
    selectedIocs.includes('macro') &&
    selectedIocs.includes('kero') &&
    !selectedIocs.includes('normal');

  useEffect(() => {
    if (
      !completed &&
      (allWifiAdFixed || iocsCorrect || verifiedTools.length >= 2)
    ) {
      onComplete('FLAG{MASTER_DOMAIN_DEFENDER_2027}');
    }
  }, [allWifiAdFixed, iocsCorrect, verifiedTools.length, completed, onComplete]);

  const toggleFix = (id: string) => {
    setFixedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleIoc = (id: string) => {
    setSelectedIocs((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const downloadDfirReport = () => {
    const md = `# DFIR Compromised-Machine Investigation Report
**Case ID:** HWA-DFIR-2027-01
**Evidence SHA-256 (Chain of Custody):** \`${artifactHash}\`
**Compromised Host:** Laptop-04 (10.10.12.44) · user: r.verma

## Reconstructed Incident Timeline
1. **01:48 UTC** — Normal login observed from 10.10.12.44.
2. **01:51 UTC** — Malicious macro document \`Q1_Bonus_Update.docm\` opened.
3. **01:52 UTC** — Encoded PowerShell payload spawned.
4. **01:53 UTC** — Outbound C2 beacon to \`185.220.101.77:4444\`.
5. **01:56 UTC** — Kerberoasting indicator: Event ID 4769 (RC4 \`0x17\`) on \`svc_sql_backup\`.
6. **02:01 UTC** — 480 MB \`db_dump.7z\` staged for exfiltration.

## Indicators of Compromise (IOCs)
- IP: \`185.220.101.77:4444\`
- File: \`Q1_Bonus_Update.docm\`
- Account / Event: \`svc_sql_backup\` (Event 4769 RC4)

## NIST 6-Step Response Actions
1. **Containment:** Isolate Laptop-04 & revoke user/Kerberos sessions.
2. **Eradication:** Block C2 IP, remove staged archive, patch macro policy.
3. **Recovery:** Restore from clean offline backup & rotate \`svc_sql_backup\` to gMSA.
4. **Compliance:** Preserve SHA-256 hash & notify CERT-In within 6 hours.
`;
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dfir-incident-report-2027.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Master Lab Suite Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 p-1 rounded-xl border border-[#D5D0C3] dark:border-[#343630] bg-[#EFECE3] dark:bg-[#22241F]">
          {[
            { id: 'inspector', label: 'APK & S3 Leak Inspector', icon: Lock },
            { id: 'wifiad', label: 'Wi-Fi & AD Audit Lab', icon: Wifi },
            { id: 'dfir', label: 'DFIR Log & Hash Lab', icon: FileSearch },
          ].map((t) => {
            const Icon = t.icon;
            const active = labTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setLabTab(t.id as typeof labTab)}
                className={`px-3 py-1.5 rounded-lg text-xs inline-flex items-center gap-1.5 border transition-colors ${
                  active
                    ? 'bg-[#FCFBF7] dark:bg-[#2B2E27] border-[#1B1C1B] dark:border-[#ECEAE2] font-bold'
                    : 'border-transparent text-[#52524C] dark:text-[#BDBBB2]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {t.label}
              </button>
            );
          })}
        </div>

        {completed && (
          <span className="px-3 py-1 rounded-full border border-[#6DA36D] bg-[#DFF0DF] dark:bg-[#173320] text-[#1D5C2E] dark:text-[#86EFAC] text-xs font-bold inline-flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> Master Lab Cleared ✓
          </span>
        )}
      </div>

      {/* TAB 1: ANDROID & AWS S3 LEAK INSPECTOR */}
      {labTab === 'inspector' && (
        <MasterLeakInspector
          onVerified={(tool) =>
            setVerifiedTools((prev) => (prev.includes(tool) ? prev : [...prev, tool]))
          }
        />
      )}

      {/* TAB 2: WI-FI & ACTIVE DIRECTORY AUDIT */}
      {labTab === 'wifiad' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl border border-[#D5D0C3] dark:border-[#343630] bg-[#F4F1E8] dark:bg-[#20221D] flex flex-wrap items-center justify-between gap-3 text-xs">
            <span>
              Weak Wi-Fi aur Active Directory configurations ko click karke harden karo — Score:{' '}
              <strong>
                {Math.round((fixedIds.length / DOMAIN_CONTROLS.length) * 100)}%
              </strong>
            </span>
            <button
              type="button"
              onClick={() => setFixedIds(DOMAIN_CONTROLS.map((c) => c.id))}
              className="px-3 py-1.5 rounded-lg border border-[#1D5C2E] bg-[#DFF0DF] dark:bg-[#173320] text-[#1D5C2E] dark:text-[#86EFAC] font-bold"
            >
              Apply All Hardening Controls
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {DOMAIN_CONTROLS.map((ctrl) => {
              const fixed = fixedIds.includes(ctrl.id);
              return (
                <button
                  key={ctrl.id}
                  type="button"
                  onClick={() => toggleFix(ctrl.id)}
                  className={`text-left p-4 rounded-xl border transition-colors space-y-2 ${
                    fixed
                      ? 'bg-[#DFF0DF]/50 dark:bg-[#173320]/50 border-[#6DA36D]'
                      : 'bg-[#FCFBF7] dark:bg-[#1C1E1A] border-[#D5D0C3] dark:border-[#343630] hover:border-[#1B1C1B]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[10px]">
                    <span className="font-bold uppercase tracking-wider inline-flex items-center gap-1">
                      {ctrl.domain === 'Wi-Fi' ? (
                        <Wifi className="w-3.5 h-3.5" />
                      ) : (
                        <Network className="w-3.5 h-3.5" />
                      )}
                      {ctrl.domain} Audit
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full border font-bold ${
                        fixed
                          ? 'bg-[#DFF0DF] dark:bg-[#173320] border-[#6DA36D] text-[#1D5C2E] dark:text-[#86EFAC]'
                          : 'bg-[#F9E0DC] dark:bg-[#3B1B18] border-[#C96A5E] text-[#8F2318] dark:text-[#FCA5A5]'
                      }`}
                    >
                      {fixed ? 'Verified Fixed ✓' : 'Vulnerable'}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-[#1B1C1B] dark:text-[#ECEAE2]">
                    {ctrl.issue}
                  </div>
                  <div className="text-[11px] text-[#4C4C46] dark:text-[#C7C5BC]">
                    <strong>Defense:</strong> {ctrl.fix}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: DFIR LOG & SHA-256 INVESTIGATION */}
      {labTab === 'dfir' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-[#1B1C1B] dark:border-[#5D6056] bg-[#141512] overflow-hidden">
            <div className="px-4 py-2 bg-[#1E201C] border-b border-[#2A2C27] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#E5E3DB]">
              <span className="font-bold">Evidence Artifact: host_laptop04_timeline.log</span>
              <span className="text-[#86EFAC] font-mono break-all">
                SHA-256: {artifactHash ? `${artifactHash.slice(0, 24)}...` : 'calculating...'}
              </span>
            </div>
            <pre className="p-4 text-[11px] text-[#D7F5DF] overflow-x-auto leading-relaxed">
              {FORENSIC_LOG}
            </pre>
          </div>

          <div className="p-4 rounded-xl border border-[#D5D0C3] dark:border-[#343630] bg-[#FCFBF7] dark:bg-[#1C1E1A] space-y-3 text-xs">
            <div className="font-bold text-[#1B1C1B] dark:text-[#ECEAE2]">
              Task: Upar diye logs se saare 3 asli IOCs (Indicators of Compromise) select karo:
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {IOC_OPTIONS.map((opt) => {
                const picked = selectedIocs.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggleIoc(opt.id)}
                    className={`p-3 rounded-lg border text-left inline-flex items-center gap-2 transition-colors ${
                      picked
                        ? 'bg-[#EFECE3] dark:bg-[#2B2E27] border-[#1B1C1B] dark:border-[#ECEAE2] font-semibold'
                        : 'bg-[#F7F5EE] dark:bg-[#181A16] border-[#D5D0C3] dark:border-[#343630]'
                    }`}
                  >
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${picked ? 'text-[#1D5C2E] dark:text-[#86EFAC]' : 'text-[#9E998D]'}`}
                    />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E3DFD3] dark:border-[#343630]">
              <div className="text-[11px] font-semibold">
                {iocsCorrect ? (
                  <span className="text-[#1D5C2E] dark:text-[#86EFAC]">
                    ✓ Sahi investigation! Saare 3 real IOCs mil gaye aur timeline reconstruct ho gayi.
                  </span>
                ) : (
                  <span className="text-[#52524C] dark:text-[#BDBBB2]">
                    Tip: Normal Windows Time Sync false positive hai — baaki 3 IOCs chuno!
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={downloadDfirReport}
                className="px-3.5 py-1.5 rounded-lg border border-[#1B1C1B] dark:border-[#ECEAE2] bg-[#EFECE3] dark:bg-[#2B2E27] font-bold inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> Download DFIR Report (.md)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
