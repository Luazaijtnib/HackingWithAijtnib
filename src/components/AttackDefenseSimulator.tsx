import React, { useState } from 'react';
import { Check, Copy, ShieldCheck, Sword, Columns2, AlertTriangle } from 'lucide-react';

interface DualSimScenario {
  title: string;
  attackName: string;
  defaultPayload: string;
  payloadLabel: string;
  attackerCmdLabel: string;
  attackerOutput: (payload: string) => { success: boolean; log: string };
  siemLogs: (payload: string, ran: boolean) => string;
  patchTitle: string;
  patchCode: string;
  defenderNote: string;
}

const MODULE_SIMS: Record<number, DualSimScenario> = {
  1: {
    title: 'Unauthorized Port Probe vs Firewall Detection',
    attackName: 'Scope Violation Check',
    defaultPayload: 'nmap -T4 -p 22,80,445 target.local',
    payloadLabel: 'Recon Command:',
    attackerCmdLabel: 'Run Recon Command',
    attackerOutput: (payload) => ({
      success: true,
      log: `$ ${payload}\nPORT    STATE SERVICE\n22/tcp  open  ssh\n80/tcp  open  http\n445/tcp open  microsoft-ds (Risky!)`,
    }),
    siemLogs: (payload, ran) =>
      `[SIEM ALERT · SEVERITY: MEDIUM] Rule: NET-1002\nTimestamp: 2027-01-01 02:48:11 UTC\nSource IP: 10.10.14.3  ->  Target: 10.10.42.15\nEvent: Rapid TCP SYN probe detected (${payload})\nAction: ${ran ? 'FLAGGED for SOC review (No written RoE ticket found!)' : 'Awaiting traffic...'}`,
    patchTitle: 'Firewall Rule & Authorization Policy',
    patchCode: `# UFW: Sirf Zaroori Ports Open Rakho (Least Privilege)
sudo ufw default deny incoming
sudo ufw allow 22/tcp comment "SSH Admin Only"
sudo ufw allow 443/tcp comment "HTTPS Web"
sudo ufw deny 445/tcp comment "Block SMBv1"
sudo ufw enable`,
    defenderNote:
      'Blue Team insight: Bina written permission (RoE) kisi bhi server ko scan karne par SOC ke SIEM alerts source IP ko turant block kar sakte hain.',
  },
  2: {
    title: 'Plaintext FTP Credential Leak vs SFTP Hardening',
    attackName: 'Unencrypted Protocol Sniff',
    defaultPayload: 'ftp 10.10.50.12 (USER backup_svc)',
    payloadLabel: 'Client Connection:',
    attackerCmdLabel: 'Simulate Plaintext Login',
    attackerOutput: (payload) => ({
      success: true,
      log: `$ ${payload}\n331 Please specify the password.\nPASS NightlySync#88\n230 Login successful. (Sent in CLEARTEXT on port 21!)`,
    }),
    siemLogs: (_payload, ran) =>
      `[IDS ALERT · SEVERITY: HIGH] Rule: PROTO-2104 (Cleartext Auth)\nTimestamp: 2027-01-01 02:48:24 UTC\nFlow: 192.168.1.24:51204 -> 10.10.50.12:21 [TCP/FTP]\nMatched: USER/PASS strings visible without TLS\nStatus: ${ran ? 'ALERT TRIGGERED — Migrate to SFTP (Port 22)' : 'Monitoring port 21...'}`,
    patchTitle: 'Disable FTP & Enforce SSH/SFTP + chmod 600',
    patchCode: `# Legacy insecure FTP band karo
sudo systemctl disable --now vsftpd
# SSH keys ko strictly owner-only permission do
chmod 600 ~/.ssh/id_rsa
chmod 700 ~/.ssh
# Ab sirf encrypted SFTP use karo:
sftp backup_svc@10.10.50.12`,
    defenderNote:
      'Har unencrypted legacy service (FTP/21, Telnet/23, HTTP/80) ko encrypted alternative (SFTP/22, HTTPS/443) se replace karo.',
  },
  3: {
    title: 'Hidden Port Enumeration vs Surface Hardening',
    attackName: 'Full TCP Port Sweep',
    defaultPayload: 'nmap -sV -p- 10.10.42.15',
    payloadLabel: 'Scanner Payload:',
    attackerCmdLabel: 'Run Full Scan',
    attackerOutput: (payload) => ({
      success: true,
      log: `$ ${payload}\n22/tcp   open  ssh        OpenSSH 9.2p1\n80/tcp   open  http       nginx 1.22.1\n8443/tcp open  https-alt  Apache Tomcat 9.0.65 (EXPOSED!)`,
    }),
    siemLogs: (payload, ran) =>
      `[SURICATA IDS · SEVERITY: HIGH] SID: 2009582 (Nmap Sweep)\nSource: 10.10.14.3 | Distinct Dst Ports: 65,535 in 4.1s\nSignature: ${payload}\nAction: ${ran ? 'RATE-LIMITED & IP added to temporary drop list' : 'Idle — watching SYN rate'}`,
    patchTitle: 'Hide Version Banners & Restrict Admin Port',
    patchCode: `# nginx.conf — Exact software version hide karo
server_tokens off;

# iptables — Tomcat admin port 8443 sirf internal VPN ke liye allow
sudo iptables -A INPUT -p tcp --dport 8443 -s 10.8.0.0/24 -j ACCEPT
sudo iptables -A INPUT -p tcp --dport 8443 -j DROP`,
    defenderNote:
      'Attackers exact version numbers se public CVEs dhoondhte hain. Banners hide karna + admin ports internal-only rakhna best defense hai.',
  },
  4: {
    title: 'JWT alg: "none" Forgery vs Strict Verification',
    attackName: 'Token Privilege Tamper',
    defaultPayload: '{"alg":"none","typ":"JWT"}.{"role":"admin"}.',
    payloadLabel: 'Tampered JWT Header.Payload:',
    attackerCmdLabel: 'Send Forged Token',
    attackerOutput: (payload) => ({
      success: true,
      log: `GET /api/admin/users HTTP/1.1\nAuthorization: Bearer ${payload}\n\n<-- 200 OK (Weak server skipped signature check!)`,
    }),
    siemLogs: (_payload, ran) =>
      `[WAF / API GATEWAY · SEVERITY: CRITICAL] Rule: JWT-NONE-ALG\nEndpoint: GET /api/admin/users\nAnomaly: Header contains "alg": "none" with empty signature\nAction: ${ran ? 'INCIDENT LOGGED — Unsigned admin token attempted!' : 'Awaiting API request...'}`,
    patchTitle: 'Enforce Algorithm Allow-List & Secure Cookie Flags',
    patchCode: `// Node.js / Express — Strict algorithm allow-list
const decoded = jwt.verify(token, process.env.JWT_SECRET, {
  algorithms: ['HS256'], // Never allow "none"!
});

// Cookie hardening flags:
res.cookie('session', token, {
  httpOnly: true,   // XSS se protection
  secure: true,     // Sirf HTTPS
  sameSite: 'lax',  // CSRF guard
});`,
    defenderNote:
      'JWT kabhi encrypted nahi hota — hamesha server-side signature aur allowed algorithms strictly validate karo.',
  },
  5: {
    title: 'SQL Injection Bypass vs Prepared Statements',
    attackName: 'SQLi Auth Bypass',
    defaultPayload: "admin' OR '1'='1' --",
    payloadLabel: 'SQLi Email Payload:',
    attackerCmdLabel: 'Execute Exploit',
    attackerOutput: (payload) => {
      const injected = /or\s+['"]?1['"]?\s*=\s*['"]?1|--|'/i.test(payload);
      return {
        success: injected,
        log: injected
          ? `POST /api/login\nQuery: SELECT * FROM users WHERE email='${payload}' AND pass='x'\n\nRESULT: 200 OK — Auth Bypassed as Admin!\nFLAG{SQLI_BYPASS_SUCCESS}`
          : `POST /api/login\nQuery: SELECT * FROM users WHERE email='${payload}'\nRESULT: 401 Invalid credentials. Try: admin' OR '1'='1' --`,
      };
    },
    siemLogs: (payload, ran) =>
      `[WAF / SIEM ALERT · SEVERITY: CRITICAL] Rule: OWASP-CRS-942100 (SQLi)\nTimestamp: 2027-01-01 02:49:02 UTC\nSource IP: 10.10.14.3  ->  POST /api/login\nMatched Payload: ${payload}\nAction: ${ran ? 'BLOCKED (HTTP 403) + Logged to Wazuh SIEM' : 'Monitoring POST body...'}`,
    patchTitle: 'Exact Remediation: Parameterized Query (Prepared Statement)',
    patchCode: `// VULNERABLE (Kabhi mat karo):
// const q = \`SELECT * FROM users WHERE email = '\${email}'\`;

// SECURE PATCH (Data aur SQL code alag rakho):
const result = await db.query(
  'SELECT id, email, password_hash FROM users WHERE email = $1',
  [email] // User input strictly bound as literal data
);
const ok = await bcrypt.compare(password, result.rows[0].password_hash);`,
    defenderNote:
      'Prepared statements SQL Injection ko root level par khatam karte hain — attacker quotes daale ya `--`, woh sirf plain text maana jaata hai.',
  },
  6: {
    title: 'ARP Spoofing / HTTP Sniffing vs TLS + DAI',
    attackName: 'MITM Credential Capture',
    defaultPayload: 'http.request.method == "POST"',
    payloadLabel: 'Wireshark Filter:',
    attackerCmdLabel: 'Inspect Captured Traffic',
    attackerOutput: (payload) => ({
      success: true,
      log: `Filter: ${payload}\nPkt #14: 192.168.1.24 -> 10.10.50.8 [HTTP POST]\nBody: username=arjun.ops&password=Kavach@2027!\n[Warning] Duplicate ARP MAC detected for 192.168.1.1!`,
    }),
    siemLogs: (_payload, ran) =>
      `[SWITCH DAI / NDR · SEVERITY: HIGH] Rule: L2-ARP-POISON\nAlert: Gratuitous ARP claimed gateway 192.168.1.1 at de:ad:be:ef:00:45\nExpected GW MAC: c4:12:f5:88:1a:01\nAction: ${ran ? 'PORT SHUT / ARP packet dropped & SOC paged!' : 'Watching ARP table...'}`,
    patchTitle: 'Enforce HTTPS/HSTS + Dynamic ARP Inspection',
    patchCode: `# Cisco Switch: Dynamic ARP Inspection enable karo
ip arp inspection vlan 10
interface GigabitEthernet0/1
  ip arp inspection trust

# Nginx: Sab HTTP requests ko HTTPS + HSTS par force karo
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
return 301 https://$host$request_uri;`,
    defenderNote:
      'Agar network traffic HTTPS/TLS se encrypted hai, toh Wireshark aur ARP spoofers ko sirf unreadable ciphertext milta hai.',
  },
  7: {
    title: 'Sudo Privilege Escalation vs Least Privilege Policy',
    attackName: 'GTFOBins Root Escape',
    defaultPayload: 'sudo find . -exec /bin/sh \\; -quit',
    payloadLabel: 'Escalation Command:',
    attackerCmdLabel: 'Execute PrivEsc',
    attackerOutput: (payload) => ({
      success: true,
      log: `www-data@megacorp-prod:~$ ${payload}\n# whoami\nroot\n# cat /root/root.txt\nFLAG{PRO_HACKER_2027}`,
    }),
    siemLogs: (payload, ran) =>
      `[AUDITD / SIEM · SEVERITY: CRITICAL] Rule: LINUX-PRIVESC-SUDO\nUser: www-data (uid=33) -> euid=0 (root)\nTTY Cmd: ${payload}\nAction: ${ran ? 'CRITICAL ALERT: Interactive shell spawned from /usr/bin/find!' : 'Monitoring sudoers audit log...'}`,
    patchTitle: 'Fix Sudoers Misconfiguration & Add Auditd Rule',
    patchCode: `# /etc/sudoers.d/webapp — Dangerous NOPASSWD rule HATAO!
# REMOVE: www-data ALL=(ALL) NOPASSWD: /usr/bin/find

# Auditd rule to catch any future root escalation attempts:
-a always,exit -F arch=b64 -S execve -F euid=0 -F auid!=0 -k privesc_alert

# Verify clean sudo rules:
sudo -l -U www-data`,
    defenderNote:
      'Web service users (`www-data`) ko kabhi bhi `/usr/bin/find`, `vim`, `python`, ya `awk` par NOPASSWD sudo mat do.',
  },
  8: {
    title: 'AI Spear Phishing & Anomaly vs AI SOC (UEBA)',
    attackName: 'Impossible Travel DB Dump',
    defaultPayload: 'login 02:14 AM IST from foreign IP (185.220.x.x) -> SELECT * FROM customers',
    payloadLabel: 'Simulated Anomaly Event:',
    attackerCmdLabel: 'Trigger AI Threat Simulation',
    attackerOutput: (payload) => ({
      success: true,
      log: `EVENT: ${payload}\nSpoofed session reused via AI-crafted spear phishing link.\nAttempted export: 250,000 bank customer records.`,
    }),
    siemLogs: (payload, ran) =>
      `[AI SOC / UEBA ENGINE · RISK SCORE: ${ran ? '98 / 100 CRITICAL' : '12 / 100 NORMAL'}]\nUser Baseline: 10:00 AM–06:30 PM · Delhi Office IP (103.x.x.x)\nObserved Event: ${payload}\nAction: ${ran ? 'AUTO-FREEZE: Session revoked + MFA Step-Up + SOC Paged in 140 ms!' : 'Baseline monitoring active...'}`,
    patchTitle: 'Out-of-Band Verification + UEBA Policy Rule',
    patchCode: `# UEBA Rule (YAML): Impossible Travel + Bulk DB Export
rule: high_risk_ai_anomaly
conditions:
  - login_hour_outside_baseline: true
  - geo_velocity_kmh > 900
  - db_rows_exported > 5000
actions:
  - revoke_session_tokens
  - require_hardware_mfa_stepup
  - alert_soc_channel: "#critical-secops"`,
    defenderNote:
      'Deepfake aur AI phishing emails ko sirf grammar se nahi — Out-of-Band callback, Secret Code Word, aur AI UEBA behavior analytics se roka jaata hai.',
  },
  9: {
    title: 'Public S3 / Kerberoasting vs GuardDuty & Defender',
    attackName: 'Multi-Domain Exposure Probe',
    defaultPayload: 'aws s3 ls s3://acme-bank-kyc-backups --no-sign-request',
    payloadLabel: 'Lab Audit Command:',
    attackerCmdLabel: 'Run Cloud Exposure Check',
    attackerOutput: (payload) => ({
      success: true,
      log: `$ ${payload}\n2027-01-01 01:58:12  148MB  kyc_exports_2027.7z (PUBLIC!)\n[AD Audit] Event 4769 RC4 (0x17) -> svc_sql_backup weak SPN ticket`,
    }),
    siemLogs: (payload, ran) =>
      `[CLOUDTRAIL / GUARDDUTY · SEVERITY: CRITICAL]\nEvent: Anonymous s3:ListBucket (${payload})\nSecondary: AD Event ID 4769 (Kerberos RC4 Downgrade)\nAction: ${ran ? 'BLOCKED (403 AccessDenied) + SOC Alert + CERT-In Timer Started' : 'Watching CloudTrail & Windows Event IDs...'}`,
    patchTitle: 'S3 Block Public Access + AD gMSA/LAPS Snippet',
    patchCode: `# 1. AWS: Block Public Access (Account Level)
aws s3api put-public-access-block \\
  --bucket acme-bank-kyc-backups \\
  --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true

# 2. AD: Verify Protected Users & LAPS Active
Get-ADGroupMember -Identity "Protected Users"`,
    defenderNote:
      'Enterprise security ek layer se nahi chalti — Mobile, Cloud, Wi-Fi, AD, aur DFIR sabko milakar verify karna zaroori hai.',
  },
};

export const AttackDefenseSimulator: React.FC<{ moduleId: number }> = ({ moduleId }) => {
  const sim = MODULE_SIMS[moduleId] || MODULE_SIMS[5];
  const [viewMode, setViewMode] = useState<'attacker' | 'defender' | 'dual'>('dual');
  const [payload, setPayload] = useState(sim.defaultPayload);
  const [ran, setRan] = useState(false);
  const [copied, setCopied] = useState(false);

  // Reset payload when module switches
  React.useEffect(() => {
    setPayload(sim.defaultPayload);
    setRan(false);
  }, [moduleId, sim.defaultPayload]);

  const attackRes = sim.attackerOutput(payload);

  const handleCopyPatch = async () => {
    try {
      await navigator.clipboard.writeText(sim.patchCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  return (
    <div className="rounded-xl border border-[#1B1C1B] dark:border-[#6B6D64] bg-[#FCFBF7] dark:bg-[#191B17] overflow-hidden">
      {/* Simulator Top Header + Dual View Toggle */}
      <div className="px-4 py-3 border-b border-[#D5D0C3] dark:border-[#343630] bg-[#EFECE3] dark:bg-[#22241F] flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#52524C] dark:text-[#BDBBB2]">
            Live Attack vs Defense Simulator
          </div>
          <div className="text-xs font-bold text-[#1B1C1B] dark:text-[#ECEAE2]">{sim.title}</div>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-0.5 rounded-lg border border-[#CBC5B6] dark:border-[#40423B] bg-[#F7F5EE] dark:bg-[#171815]">
          <button
            type="button"
            onClick={() => setViewMode('attacker')}
            className={`px-2.5 py-1 text-[11px] rounded-md inline-flex items-center gap-1 transition-colors whitespace-nowrap ${
              viewMode === 'attacker'
                ? 'bg-[#F9E0DC] dark:bg-[#3B1B18] text-[#8F2318] dark:text-[#FCA5A5] font-bold border border-[#C96A5E]'
                : 'text-[#52524C] dark:text-[#BDBBB2] hover:text-[#1B1C1B]'
            }`}
          >
            <Sword className="w-3 h-3" /> Attacker View
          </button>
          <button
            type="button"
            onClick={() => setViewMode('defender')}
            className={`px-2.5 py-1 text-[11px] rounded-md inline-flex items-center gap-1 transition-colors whitespace-nowrap ${
              viewMode === 'defender'
                ? 'bg-[#DFF0DF] dark:bg-[#173320] text-[#1D5C2E] dark:text-[#86EFAC] font-bold border border-[#6DA36D]'
                : 'text-[#52524C] dark:text-[#BDBBB2] hover:text-[#1B1C1B]'
            }`}
          >
            <ShieldCheck className="w-3 h-3" /> Defender / Blue Team
          </button>
          <button
            type="button"
            onClick={() => setViewMode('dual')}
            className={`hidden sm:inline-flex px-2.5 py-1 text-[11px] rounded-md items-center gap-1 transition-colors whitespace-nowrap ${
              viewMode === 'dual'
                ? 'bg-[#FCFBF7] dark:bg-[#2A2D26] text-[#1B1C1B] dark:text-[#ECEAE2] font-bold border border-[#1B1C1B] dark:border-[#ECEAE2]'
                : 'text-[#52524C] dark:text-[#BDBBB2] hover:text-[#1B1C1B]'
            }`}
          >
            <Columns2 className="w-3 h-3" /> Side-by-Side
          </button>
        </div>
      </div>

      {/* Body Grid */}
      <div
        className={`grid gap-0 ${
          viewMode === 'dual'
            ? 'grid-cols-1 xl:grid-cols-2 divide-y xl:divide-y-0 xl:divide-x divide-[#D5D0C3] dark:divide-[#343630]'
            : 'grid-cols-1'
        }`}
      >
        {/* ATTACKER PANEL */}
        {(viewMode === 'attacker' || viewMode === 'dual') && (
          <div className="p-4 space-y-3 bg-[#FCFBF7] dark:bg-[#1B1D19]">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#8F2318] dark:text-[#FCA5A5] inline-flex items-center gap-1.5">
                <Sword className="w-3.5 h-3.5" /> Red Team — {sim.attackName}
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#F9E0DC] dark:bg-[#3B1B18] border border-[#C96A5E] text-[#8F2318] dark:text-[#FCA5A5]">
                Exploit Mode
              </span>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] text-[#52524C] dark:text-[#BDBBB2] block">
                {sim.payloadLabel}
              </label>
              <input
                type="text"
                value={payload}
                onChange={(e) => {
                  setPayload(e.target.value);
                  setRan(false);
                }}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#CBC5B6] dark:border-[#40423B] bg-[#FFFFFF] dark:bg-[#131411] text-[#1B1C1B] dark:text-[#ECEAE2]"
              />
            </div>

            <button
              type="button"
              onClick={() => setRan(true)}
              className="px-4 py-1.5 text-xs font-bold rounded-lg border border-[#8F2318] bg-[#F9E0DC] dark:bg-[#3B1B18] text-[#8F2318] dark:text-[#FCA5A5] hover:opacity-90 transition-opacity"
            >
              {sim.attackerCmdLabel}
            </button>

            <pre className="p-3 rounded-lg border border-[#D5D0C3] dark:border-[#343630] bg-[#141512] text-[#F1F0EA] text-[11px] overflow-x-auto leading-relaxed min-h-[96px]">
              {ran
                ? attackRes.log
                : `// Click "${sim.attackerCmdLabel}" to test exploit & trigger SIEM logs.`}
            </pre>
          </div>
        )}

        {/* DEFENDER / BLUE TEAM PANEL */}
        {(viewMode === 'defender' || viewMode === 'dual') && (
          <div className="p-4 space-y-3 bg-[#F7F5EE] dark:bg-[#161814]">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#1D5C2E] dark:text-[#86EFAC] inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" /> Blue Team — SIEM Logs & Patch Code
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#DFF0DF] dark:bg-[#173320] border border-[#6DA36D] text-[#1D5C2E] dark:text-[#86EFAC]">
                Defense Active
              </span>
            </div>

            {/* Firewall / SIEM Log Stream */}
            <div className="rounded-lg border border-[#D5D0C3] dark:border-[#343630] bg-[#FBF0CC]/60 dark:bg-[#2C2512] p-3 space-y-1">
              <div className="text-[10px] font-bold text-[#6D4E06] dark:text-[#FCD34D] inline-flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" /> Firewall / SIEM Log Output
              </div>
              <pre className="text-[11px] text-[#3A2B04] dark:text-[#FDE68A] whitespace-pre-wrap leading-relaxed">
                {sim.siemLogs(payload, ran)}
              </pre>
            </div>

            {/* Patch Code Box */}
            <div className="rounded-lg border border-[#1B1C1B] dark:border-[#494B43] overflow-hidden bg-[#141512]">
              <div className="px-3 py-1.5 border-b border-[#2A2C27] bg-[#1E201C] flex items-center justify-between text-[11px] text-[#E5E3DB]">
                <span className="font-semibold truncate">{sim.patchTitle}</span>
                <button
                  type="button"
                  onClick={handleCopyPatch}
                  className="inline-flex items-center gap-1 text-[#86EFAC] hover:opacity-80 shrink-0 ml-2"
                >
                  {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copied ? 'Copied' : 'Copy Fix'}
                </button>
              </div>
              <pre className="p-3 text-[11px] text-[#D7F5DF] overflow-x-auto leading-relaxed">
                {sim.patchCode}
              </pre>
            </div>

            <p className="text-[11px] text-[#52524C] dark:text-[#BDBBB2] leading-relaxed">
              {sim.defenderNote}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
