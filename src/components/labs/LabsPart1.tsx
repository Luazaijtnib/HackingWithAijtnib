import React, { useMemo, useState } from 'react';
import { CheckCircle2, Lock, ShieldCheck, AlertTriangle, Terminal, RefreshCw, Eye } from 'lucide-react';
import { decodeBase64, encodeBase64 } from '../../utils/crypto';

interface LabProps {
  completed: boolean;
  onComplete: () => void;
}

// ==========================================
// Module 1: CIA Triad & Ethics Triage Lab
// ==========================================
const CIA_SCENARIOS = [
  {
    id: 's1',
    text: 'Attacker ne database dump karke 50,000 customer Aadhaar/email records Dark Web par publish kar diye.',
    correctPillar: 'Confidentiality',
    correctLegal: 'Black Hat (Illegal)',
    explanation: 'Private data unauthorized logon ko dikha — Confidentiality breach aur pure crime.',
  },
  {
    id: 's2',
    text: 'Written permission aur RoE ke saath security researcher ne payment amount tamper flaw pakad kar report kiya.',
    correctPillar: 'Integrity',
    correctLegal: 'White Hat (Authorized)',
    explanation: 'Payment amount tamper hona Integrity issue hai, aur written scope ke andar kaam White Hat hai.',
  },
  {
    id: 's3',
    text: 'Botnet DDoS traffic ne exam registration website ko result day par 8 ghante offline kar diya.',
    correctPillar: 'Availability',
    correctLegal: 'Black Hat (Illegal)',
    explanation: 'Legitimate users service access nahi kar paaye — Availability attack.',
  },
];

export const CiaEthicsLab: React.FC<LabProps> = ({ completed, onComplete }) => {
  const [answers, setAnswers] = useState<Record<string, { pillar: string; legal: string }>>({});
  const [checked, setChecked] = useState(false);

  const allCorrect = CIA_SCENARIOS.every(
    (s) => answers[s.id]?.pillar === s.correctPillar && answers[s.id]?.legal === s.correctLegal
  );

  const handleCheck = () => {
    setChecked(true);
    if (allCorrect) onComplete();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle">
        <div>
          <h3 className="text-lg font-semibold text-ink-primary">Incident Classification Challenge</h3>
          <p className="text-sm text-ink-secondary mt-1">Har incident ka sahi CIA pillar aur legal status select karo.</p>
        </div>
        {completed && (
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-safe">
            <CheckCircle2 className="w-4 h-4" /> Lab Completed
          </span>
        )}
      </div>

      <div className="space-y-5">
        {CIA_SCENARIOS.map((s, idx) => {
          const picked = answers[s.id] || { pillar: '', legal: '' };
          const isRowRight = picked.pillar === s.correctPillar && picked.legal === s.correctLegal;
          return (
            <div key={s.id} className="p-5 bg-surface border border-border-subtle rounded-lg space-y-4">
              <p className="text-sm text-ink-primary font-medium leading-relaxed">
                <span className="text-accent font-mono mr-2">0{idx + 1}.</span>
                {s.text}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-ink-muted mb-2">CIA Pillar</label>
                  <div className="flex flex-wrap gap-2">
                    {['Confidentiality', 'Integrity', 'Availability'].map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => {
                          setChecked(false);
                          setAnswers((prev) => ({
                            ...prev,
                            [s.id]: { ...picked, pillar: p },
                          }));
                        }}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                          picked.pillar === p
                            ? 'bg-accent/15 border-accent text-ink-primary'
                            : 'bg-canvas border-border-subtle text-ink-secondary hover:border-border-strong'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-ink-muted mb-2">Legal Classification</label>
                  <div className="flex flex-wrap gap-2">
                    {['White Hat (Authorized)', 'Black Hat (Illegal)', 'Grey Hat (No Scope)'].map((l) => (
                      <button
                        key={l}
                        type="button"
                        onClick={() => {
                          setChecked(false);
                          setAnswers((prev) => ({
                            ...prev,
                            [s.id]: { ...picked, legal: l },
                          }));
                        }}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                          picked.legal === l
                            ? 'bg-accent/15 border-accent text-ink-primary'
                            : 'bg-canvas border-border-subtle text-ink-secondary hover:border-border-strong'
                        }`}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              {checked && (
                <div className={`text-xs pt-2 border-t border-border-subtle flex items-start gap-2 ${isRowRight ? 'text-safe' : 'text-warn'}`}>
                  {isRowRight ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />}
                  <span>
                    {isRowRight ? `Sahi! ${s.explanation}` : `Dobara check karo: ${s.correctPillar} · ${s.correctLegal}. ${s.explanation}`}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={handleCheck}
        className="px-5 py-2.5 bg-accent hover:bg-accent-hover text-white font-semibold text-sm rounded-lg transition-colors"
      >
        Verify Answers
      </button>
    </div>
  );
};

// ==========================================
// Module 2: Linux Permissions & Port Mapper
// ==========================================
export const PermissionsPortsLab: React.FC<LabProps> = ({ completed, onComplete }) => {
  const [bits, setBits] = useState([
    [true, true, true], // owner rwx
    [true, false, true], // group r-x
    [true, false, true], // others r-x
  ]);
  const [selectedPorts, setSelectedPorts] = useState<number[]>([]);

  const octal = bits.map((g) => (g[0] ? 4 : 0) + (g[1] ? 2 : 0) + (g[2] ? 1 : 0)).join('');
  const symbolic = bits
    .map((g) => `${g[0] ? 'r' : '-'}${g[1] ? 'w' : '-'}${g[2] ? 'x' : '-'}`)
    .join('');

  const insecureTargetPorts = [21, 80, 445]; // FTP, HTTP, SMBv1
  const portsMatched =
    selectedPorts.length === insecureTargetPorts.length &&
    insecureTargetPorts.every((p) => selectedPorts.includes(p));

  const chmodDone = octal === '600';

  const checkComplete = () => {
    if (chmodDone && portsMatched) onComplete();
  };

  const toggleBit = (groupIdx: number, bitIdx: number) => {
    const next = bits.map((row, r) => (r === groupIdx ? row.map((v, c) => (c === bitIdx ? !v : v)) : row));
    setBits(next);
  };

  const togglePort = (port: number) => {
    setSelectedPorts((prev) => (prev.includes(port) ? prev.filter((p) => p !== port) : [...prev, port]));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle">
        <div>
          <h3 className="text-lg font-semibold text-ink-primary">Interactive Linux chmod & Port Security Lab</h3>
          <p className="text-sm text-ink-secondary mt-1">
            Task 1: SSH private key <code className="text-accent">id_rsa</code> ke liye safe permission <code className="text-ink-primary">600</code> set karo. Task 2: Plaintext / legacy risk wale 3 ports select karo.
          </p>
        </div>
        {completed && (
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-safe">
            <CheckCircle2 className="w-4 h-4" /> Lab Completed
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 bg-surface border border-border-subtle rounded-lg space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-ink-primary">1. chmod Octal Calculator</span>
            <span className={`text-xs font-medium ${chmodDone ? 'text-safe' : 'text-ink-muted'}`}>
              {chmodDone ? 'Target 600 matched' : 'Target: 600'}
            </span>
          </div>
          <div className="p-4 bg-canvas border border-border-subtle rounded-lg flex items-center justify-between font-mono">
            <span className="text-sm text-ink-secondary">chmod {octal} id_rsa</span>
            <span className="text-base font-semibold text-accent">-{symbolic}</span>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center text-xs">
            {['Owner (u)', 'Group (g)', 'Others (o)'].map((groupName, gIdx) => (
              <div key={groupName} className="space-y-2">
                <div className="text-ink-muted font-medium">{groupName}</div>
                <div className="flex flex-col gap-1.5">
                  {(['Read (4)', 'Write (2)', 'Exec (1)'] as const).map((label, bIdx) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => toggleBit(gIdx, bIdx)}
                      className={`py-2 px-2 rounded-md border font-mono text-xs transition-colors ${
                        bits[gIdx][bIdx]
                          ? 'bg-accent/15 border-accent text-ink-primary'
                          : 'bg-canvas border-border-subtle text-ink-muted hover:text-ink-secondary'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-5 bg-surface border border-border-subtle rounded-lg space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-ink-primary">2. Identify 3 Unencrypted / High-Risk Ports</span>
            <span className={`text-xs font-medium ${portsMatched ? 'text-safe' : 'text-ink-muted'}`}>
              {portsMatched ? 'All 3 found' : `${selectedPorts.length}/3 selected`}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { port: 21, name: 'FTP' },
              { port: 22, name: 'SSH' },
              { port: 80, name: 'HTTP' },
              { port: 443, name: 'HTTPS' },
              { port: 445, name: 'SMB' },
              { port: 2222, name: 'SFTP' },
            ].map((item) => {
              const active = selectedPorts.includes(item.port);
              return (
                <button
                  key={item.port}
                  type="button"
                  onClick={() => togglePort(item.port)}
                  className={`p-3 rounded-lg border text-left transition-colors ${
                    active
                      ? 'bg-warn/15 border-warn text-ink-primary'
                      : 'bg-canvas border-border-subtle text-ink-secondary hover:border-border-strong'
                  }`}
                >
                  <div className="font-mono text-sm font-semibold">{item.port}/tcp</div>
                  <div className="text-xs text-ink-muted mt-0.5">{item.name}</div>
                </button>
              );
            })}
          </div>
          <p className="text-xs text-ink-secondary">
            Hint: Plaintext web, unencrypted file transfer, aur EternalBlue wala Windows file-sharing port chuno.
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={checkComplete}
        className="px-5 py-2.5 bg-accent hover:bg-accent-hover text-white font-semibold text-sm rounded-lg transition-colors"
      >
        Verify Lab Completion
      </button>
      {!completed && (!chmodDone || !portsMatched) && (
        <span className="ml-4 text-xs text-ink-muted">
          {!chmodDone ? 'Pehle id_rsa ko 600 set karo. ' : ''}
          {!portsMatched ? 'Sahi 3 insecure ports (21, 80, 445) select karo.' : ''}
        </span>
      )}
    </div>
  );
};

// ==========================================
// Module 3: Simulated Nmap Target Scanner
// ==========================================
export const NmapReconLab: React.FC<LabProps> = ({ completed, onComplete }) => {
  const [flags, setFlags] = useState<string[]>(['-sS']);
  const [output, setOutput] = useState<string>('');
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState('');

  const toggleFlag = (flag: string) => {
    setFlags((prev) => (prev.includes(flag) ? prev.filter((f) => f !== flag) : [...prev, flag]));
  };

  const runScan = () => {
    const hasAllPorts = flags.includes('-p-');
    const hasVersion = flags.includes('-sV');
    const cmd = `nmap ${flags.join(' ')} 10.10.42.15`;

    const lines = [
      `kali@hackingwithaijtnib:~$ ${cmd}`,
      'Starting Nmap 7.95 ( https://nmap.org )',
      'Nmap scan report for staging.kavach.local (10.10.42.15)',
      'Host is up (0.018s latency).',
      '',
      hasVersion ? 'PORT      STATE SERVICE    VERSION' : 'PORT      STATE SERVICE',
      hasVersion
        ? '22/tcp    open  ssh        OpenSSH 9.2p1 Debian'
        : '22/tcp    open  ssh',
      hasVersion
        ? '80/tcp    open  http       nginx 1.22.1'
        : '80/tcp    open  http',
    ];

    if (hasAllPorts) {
      lines.push(
        hasVersion
          ? '8443/tcp  open  https-alt  Apache Tomcat 9.0.65 (Admin Manager)'
          : '8443/tcp  open  https-alt'
      );
    } else {
      lines.push('', 'Note: Only top 1000 ports scanned. Use -p- for all 65535 TCP ports.');
    }

    lines.push('', `Nmap done: 1 IP address (1 host up) scanned in ${hasAllPorts ? '4.12' : '0.84'} seconds`);
    setOutput(lines.join('\n'));
  };

  const verifyAnswer = () => {
    const cleaned = answer.trim().toLowerCase();
    if (cleaned.includes('9.0.65') || cleaned.includes('tomcat')) {
      setFeedback('Exact match! Hidden port 8443 par Apache Tomcat 9.0.65 mila. Lab completed!');
      onComplete();
    } else {
      setFeedback('Hint: `-p-` aur `-sV` dono enable karke scan chalao, phir 8443 port ka Tomcat version enter karo.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle">
        <div>
          <h3 className="text-lg font-semibold text-ink-primary">Target Enumeration: 10.10.42.15</h3>
          <p className="text-sm text-ink-secondary mt-1">Flags combine karo, Nmap scan run karo, aur hidden non-standard port ka software version submit karo.</p>
        </div>
        {completed && (
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-safe">
            <CheckCircle2 className="w-4 h-4" /> Lab Completed
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {[
          { flag: '-sS', label: '-sS (SYN Stealth)' },
          { flag: '-sV', label: '-sV (Versions)' },
          { flag: '-p-', label: '-p- (All 65535 Ports)' },
          { flag: '-T4', label: '-T4 (Fast Timing)' },
          { flag: '-sC', label: '-sC (Default Scripts)' },
        ].map((item) => (
          <button
            key={item.flag}
            type="button"
            onClick={() => toggleFlag(item.flag)}
            className={`px-3 py-1.5 text-xs font-mono rounded-md border transition-colors whitespace-nowrap shrink-0 ${
              flags.includes(item.flag)
                ? 'bg-accent/15 border-accent text-ink-primary'
                : 'bg-canvas border-border-subtle text-ink-secondary hover:border-border-strong'
            }`}
          >
            {item.label}
          </button>
        ))}
        <button
          type="button"
          onClick={runScan}
          className="ml-auto px-4 py-1.5 bg-accent hover:bg-accent-hover text-white font-semibold text-xs rounded-md transition-colors whitespace-nowrap shrink-0"
        >
          Run Scan
        </button>
      </div>

      <pre className="p-4 bg-[#12161E] border border-[#232A36] rounded-lg font-mono text-xs text-slate-100 overflow-x-auto min-h-[200px] leading-relaxed">
        {output || 'kali@hackingwithaijtnib:~$ # Select Nmap flags above and click "Run Scan"'}
      </pre>

      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <input
          type="text"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Hidden port 8443 service version (e.g. Tomcat 9.0.65)"
          className="flex-1 px-3.5 py-2.5 bg-canvas border border-border-strong rounded-lg text-sm font-mono text-ink-primary placeholder:text-ink-muted focus:border-accent focus:outline-none"
        />
        <button
          type="button"
          onClick={verifyAnswer}
          className="px-5 py-2.5 bg-safe hover:opacity-90 text-white font-semibold text-sm rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          Submit Finding
        </button>
      </div>
      {feedback && <p className="text-xs text-ink-secondary">{feedback}</p>}
    </div>
  );
};

// ==========================================
// Module 4: HTTP & JWT Token Inspector
// ==========================================
const SAMPLE_JWT_HEADER = { alg: 'HS256', typ: 'JWT' };
const SAMPLE_JWT_PAYLOAD = { sub: 'u_4821', name: 'Riya Sharma', role: 'student', iat: 1735700000 };

function toBase64Url(obj: object) {
  return encodeBase64(JSON.stringify(obj)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export const HttpJwtLab: React.FC<LabProps> = ({ completed, onComplete }) => {
  const [roleClaim, setRoleClaim] = useState<'student' | 'admin'>('student');
  const [algClaim, setAlgClaim] = useState<'HS256' | 'none'>('HS256');
  const [strictVerify, setStrictVerify] = useState(false);

  const token = useMemo(() => {
    const h = toBase64Url({ ...SAMPLE_JWT_HEADER, alg: algClaim });
    const p = toBase64Url({ ...SAMPLE_JWT_PAYLOAD, role: roleClaim });
    const sig = algClaim === 'none' ? '' : 'SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';
    return `${h}.${p}.${sig}`;
  }, [roleClaim, algClaim]);

  const decodedPayload = useMemo(() => {
    const part = token.split('.')[1] || '';
    const padded = part.replace(/-/g, '+').replace(/_/g, '/');
    return decodeBase64(padded);
  }, [token]);

  const exploited = !strictVerify && algClaim === 'none' && roleClaim === 'admin';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle">
        <div>
          <h3 className="text-lg font-semibold text-ink-primary">JWT Tampering & Verification Lab</h3>
          <p className="text-sm text-ink-secondary mt-1">
            Dekho ki JWT payload kaise plain Base64Url mein readable hota hai. <code className="text-accent">alg: none</code> aur <code className="text-accent">role: admin</code> test karke server response compare karo.
          </p>
        </div>
        {completed && (
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-safe">
            <CheckCircle2 className="w-4 h-4" /> Lab Completed
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 bg-surface border border-border-subtle rounded-lg space-y-4">
          <div className="text-xs text-ink-muted font-medium">Encoded JWT (Header . Payload . Signature)</div>
          <div className="p-3.5 bg-[#070A10] border border-border-subtle rounded-lg font-mono text-xs break-all leading-relaxed">
            <span className="text-sky-400">{token.split('.')[0]}</span>
            <span className="text-ink-muted">.</span>
            <span className="text-amber-400">{token.split('.')[1]}</span>
            <span className="text-ink-muted">.</span>
            <span className="text-emerald-400">{token.split('.')[2] || '(signature stripped)'}</span>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setAlgClaim((a) => (a === 'HS256' ? 'none' : 'HS256'))}
              className="px-3 py-2 text-xs font-mono rounded-md border border-border-strong bg-canvas hover:border-accent text-ink-primary transition-colors"
            >
              Algorithm: {algClaim}
            </button>
            <button
              type="button"
              onClick={() => setRoleClaim((r) => (r === 'student' ? 'admin' : 'student'))}
              className="px-3 py-2 text-xs font-mono rounded-md border border-border-strong bg-canvas hover:border-accent text-ink-primary transition-colors"
            >
              Role Claim: {roleClaim}
            </button>
            <button
              type="button"
              onClick={() => {
                setStrictVerify((s) => !s);
                if (exploited) onComplete();
              }}
              className={`px-3 py-2 text-xs font-medium rounded-md border transition-colors ${
                strictVerify
                  ? 'bg-[#E6F4F1] border-[#0F766E] text-[#0F766E]'
                  : 'bg-[#FDECEC] border-[#B91C1C] text-[#B91C1C]'
              }`}
            >
              {strictVerify ? 'Server: Strict Allow-List ON' : 'Server: Weak Validation'}
            </button>
          </div>
        </div>

        <div className="p-5 bg-surface border border-border-subtle rounded-lg space-y-4">
          <div className="flex items-center gap-2 text-xs text-ink-muted font-medium">
            <Eye className="w-4 h-4" /> Decoded Payload (No secret key required!)
          </div>
          <pre className="p-3.5 bg-[#12161E] border border-[#232A36] rounded-lg font-mono text-xs text-amber-200 overflow-x-auto">
            {decodedPayload}
          </pre>

          <div
            className={`p-3.5 rounded-lg border text-xs leading-relaxed ${
              strictVerify
                ? 'bg-[#E6F4F1] border-[#99D5C9] text-[#0B534D]'
                : exploited
                  ? 'bg-[#FDECEC] border-[#F4B6B6] text-[#991B1B]'
                  : 'bg-canvas border-border-subtle text-ink-secondary'
            }`}
          >
            {strictVerify ? (
              <>
                <strong>401 Unauthorized (Blocked):</strong> Strict server `alg: "none"` aur mismatched HS256 signature dono ko reject karta hai.
              </>
            ) : exploited ? (
              <div className="space-y-2">
                <div>
                  <strong>200 OK — Admin Access Granted (Vulnerable!):</strong> Weak backend ne signature check skip kar diya. Ab &ldquo;Strict Allow-List&rdquo; ON karke patch test karo!
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setStrictVerify(true);
                    onComplete();
                  }}
                  className="px-3 py-1.5 bg-safe text-white font-semibold rounded-md"
                >
                  Apply Fix & Complete Lab
                </button>
              </div>
            ) : (
              'Try switching Algorithm to "none" and Role Claim to "admin" while Server Validation is weak.'
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// Module 5: SQLi & XSS Dual-Mode Sandbox
// ==========================================
export const SqliXssLab: React.FC<LabProps> = ({ completed, onComplete }) => {
  const [secureMode, setSecureMode] = useState(false);
  const [emailInput, setEmailInput] = useState("admin@kavach.local' OR '1'='1' --");
  const [passInput, setPassInput] = useState('anything');
  const [loginStatus, setLoginStatus] = useState<{ type: 'idle' | 'bypass' | 'blocked' | 'fail'; msg: string }>({
    type: 'idle',
    msg: 'Submit login form to test SQL query behavior.',
  });
  const [searchInput, setSearchInput] = useState('<script>alert("XSS")</script>');
  const [xssTested, setXssTested] = useState(false);
  const [sqliBypassed, setSqliBypassed] = useState(false);

  const generatedSql = secureMode
    ? `SELECT id, email, role FROM users WHERE email = $1 AND password_hash = $2;\n-- Bound params: ["${emailInput}", "<bcrypt>"]`
    : `SELECT id, email, role FROM users WHERE email = '${emailInput}' AND password = '${passInput}';`;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const looksLikeSqli = /('|--|\bor\b\s+['"]?1['"]?\s*=\s*['"]?1|union\s+select)/i.test(emailInput);

    if (secureMode) {
      setLoginStatus({
        type: 'blocked',
        msg: 'Blocked safely! Prepared statement ne input ko pure literal text string treat kiya — SQL logic change nahi hua.',
      });
      if (sqliBypassed && xssTested) onComplete();
    } else if (looksLikeSqli) {
      setSqliBypassed(true);
      setLoginStatus({
        type: 'bypass',
        msg: 'Auth Bypass Successful! Logged in as Admin (hwa_admin) bina password jaane.',
      });
      if (xssTested) onComplete();
    } else {
      setLoginStatus({
        type: 'fail',
        msg: 'Invalid credentials. Try SQLi payload like: admin@kavach.local\' OR \'1\'=\'1\' --',
      });
    }
  };

  const hasXssTag = /<script|onerror=|onload=|javascript:/i.test(searchInput);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle">
        <div>
          <h3 className="text-lg font-semibold text-ink-primary">SQLi & XSS Dual-Mode Sandbox</h3>
          <p className="text-sm text-ink-secondary mt-1">Pehle vulnerable mode mein SQLi bypass aur XSS reflection dekho, phir Secure Patch toggle karke defense verify karo.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSecureMode((m) => !m)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg border inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
              secureMode
                ? 'bg-[#E6F4F1] border-[#0F766E] text-[#0F766E]'
                : 'bg-[#FDECEC] border-[#B91C1C] text-[#B91C1C]'
            }`}
          >
            {secureMode ? <ShieldCheck className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            {secureMode ? 'Secure Patch Mode: ON' : 'Vulnerable Mode: ON'}
          </button>
          {completed && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-safe">
              <CheckCircle2 className="w-4 h-4" /> Done
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* SQLi Panel */}
        <div className="p-5 bg-surface border border-border-subtle rounded-lg space-y-4">
          <div className="text-sm font-semibold text-ink-primary flex items-center gap-2">
            <Terminal className="w-4 h-4 text-accent" /> 1. Login Form (SQL Injection Test)
          </div>
          <form onSubmit={handleLogin} className="space-y-3">
            <div>
              <label className="block text-xs text-ink-muted mb-1">Email / Username</label>
              <input
                type="text"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="w-full px-3 py-2 bg-canvas border border-border-strong rounded-md text-xs font-mono text-ink-primary"
              />
            </div>
            <div>
              <label className="block text-xs text-ink-muted mb-1">Password</label>
              <input
                type="text"
                value={passInput}
                onChange={(e) => setPassInput(e.target.value)}
                className="w-full px-3 py-2 bg-canvas border border-border-strong rounded-md text-xs font-mono text-ink-primary"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-accent hover:bg-accent-hover text-white font-semibold text-xs rounded-md transition-colors"
            >
              Execute Login Query
            </button>
          </form>

          <div>
            <div className="text-xs text-ink-muted mb-1">Executed Backend SQL</div>
            <pre className="p-3 bg-[#12161E] border border-[#232A36] rounded-md font-mono text-xs text-amber-200 overflow-x-auto whitespace-pre-wrap">
              {generatedSql}
            </pre>
          </div>

          <div
            className={`text-xs p-3 rounded-md border ${
              loginStatus.type === 'bypass'
                ? 'bg-[#FDECEC] border-[#F4B6B6] text-[#991B1B]'
                : loginStatus.type === 'blocked'
                  ? 'bg-[#E6F4F1] border-[#99D5C9] text-[#0B534D]'
                  : 'bg-canvas border-border-subtle text-ink-secondary'
            }`}
          >
            {loginStatus.msg}
          </div>
        </div>

        {/* XSS Panel */}
        <div className="p-5 bg-surface border border-border-subtle rounded-lg space-y-4">
          <div className="text-sm font-semibold text-ink-primary flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-accent" /> 2. Search Bar (Reflected XSS Simulation)
          </div>
          <div>
            <label className="block text-xs text-ink-muted mb-1">Search Input</label>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full px-3 py-2 bg-canvas border border-border-strong rounded-md text-xs font-mono text-ink-primary"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setXssTested(true);
              if (sqliBypassed) onComplete();
            }}
            className="px-4 py-2 bg-accent hover:bg-accent-hover text-white font-semibold text-xs rounded-md transition-colors"
          >
            Render Search Result
          </button>

          <div className="p-3.5 bg-[#12161E] border border-[#232A36] rounded-md space-y-2 text-xs">
            <div className="text-slate-400">Simulated Browser Output (Safely Sandboxed):</div>
            {secureMode ? (
              <div className="text-emerald-300 font-mono">
                Rendered safely via textContent: {searchInput}
              </div>
            ) : hasXssTag ? (
              <div className="text-red-300 font-mono">
                [ALERT] Unescaped HTML detected! JavaScript payload would execute in victim&apos;s browser: {searchInput}
              </div>
            ) : (
              <div className="text-slate-300 font-mono">Showing results for: {searchInput}</div>
            )}
          </div>

          <p className="text-xs text-ink-secondary">
            Defense checklist: Hamesha <code className="text-ink-primary">textContent</code> / framework auto-escaping use karo + strict <code className="text-ink-primary">Content-Security-Policy</code> + <code className="text-ink-primary">HttpOnly</code> session cookies.
          </p>
        </div>
      </div>
    </div>
  );
};
