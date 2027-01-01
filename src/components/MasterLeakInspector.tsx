import React, { useState } from 'react';
import {
  CheckCircle2,
  Columns2,
  RotateCcw,
  ScanSearch,
  ShieldCheck,
  Smartphone,
  Cloud,
  Wrench,
} from 'lucide-react';

export interface Finding {
  id: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  title: string;
  explanation: string;
  fix: string;
  penalty: number;
}

const VULN_ANDROID_CONFIG = `{
  "app_name": "AcmePay_Mobile_Lab",
  "environment": "production",
  "android_debuggable": true,
  "exported_activity": "com.acmepay.AdminDebugActivity",
  "api_base_url": "http://api.acmepay.local/v1",
  "payment_secret_key": "sk_live_SIMULATED_994827_FAKE",
  "jwt_dev_token": "eyJhbGciOiJub25lIn0.SIMULATED_TOKEN",
  "ssl_pinning_enabled": false,
  "storage_mode": "MODE_WORLD_READABLE"
}`;

const SECURE_ANDROID_CONFIG = `{
  "app_name": "AcmePay_Mobile_Lab",
  "environment": "production",
  "android_debuggable": false,
  "exported_activity": "none",
  "api_base_url": "https://api.acmepay.local/v1",
  "payment_secret_key": "MANAGED_ON_BACKEND_VAULT",
  "jwt_dev_token": "ROTATED_SHORT_LIVED_SESSION",
  "ssl_pinning_enabled": true,
  "storage_mode": "ANDROID_KEYSTORE_ENCRYPTED"
}`;

const VULN_S3_POLICY = `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "SimulatedPublicAccess",
      "Effect": "Allow",
      "Principal": "*",
      "Action": ["s3:*"],
      "Resource": "arn:aws:s3:::acme-bank-kyc-backups/*"
    }
  ]
}`;

const SECURE_S3_POLICY = `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AllowOnlyAppRoleRead",
      "Effect": "Allow",
      "Principal": { "AWS": "arn:aws:iam::123456789012:role/acme-backend-read" },
      "Action": ["s3:GetObject"],
      "Resource": "arn:aws:s3:::acme-bank-kyc-backups/reports/*"
    },
    {
      "Sid": "DenyInsecureHTTP",
      "Effect": "Deny",
      "Principal": "*",
      "Action": "s3:*",
      "Resource": "arn:aws:s3:::acme-bank-kyc-backups/*",
      "Condition": { "Bool": { "aws:SecureTransport": "false" } }
    }
  ]
}`;

function scanAndroidConfig(code: string): Finding[] {
  const f: Finding[] = [];
  if (/sk_live_|AIza|AKIA|SECRET_KEY|hardcoded/i.test(code) && !/MANAGED_ON_BACKEND_VAULT/i.test(code)) {
    f.push({
      id: 'apk-secret',
      severity: 'Critical',
      title: 'Hardcoded Payment / API Secret Key Exposed',
      explanation: 'JADX se APK decompile karne par yeh key 10 second mein nikal jaati hai — attackers unauthorized billing/API calls kar sakte hain.',
      fix: 'Key ko immediately rotate karo aur backend Vault / proxy ke through call karo ("MANAGED_ON_BACKEND_VAULT").',
      penalty: 30,
    });
  }
  if (/eyJ[A-Za-z0-9_-]*\.|jwt_dev_token":\s*"(?!ROTATED)/i.test(code)) {
    f.push({
      id: 'apk-token',
      severity: 'Critical',
      title: 'Hardcoded Auth / JWT Token Found',
      explanation: 'Static dev token leak hone se bina login kiye backend APIs hijack ho sakti hain.',
      fix: 'Static token hatao; short-lived OAuth/JWT tokens login ke baad Keystore mein store karo.',
      penalty: 20,
    });
  }
  if (/"api_base_url":\s*"http:\/\//i.test(code)) {
    f.push({
      id: 'apk-http',
      severity: 'High',
      title: 'Insecure Cleartext HTTP Endpoint',
      explanation: 'Plain HTTP traffic Wi-Fi MITM attackers aur Wireshark mein plaintext dikh jaata hai.',
      fix: 'URL ko `https://` par upgrade karo aur `cleartextTrafficPermitted="false"` lagao.',
      penalty: 15,
    });
  }
  if (/"ssl_pinning_enabled":\s*false/i.test(code)) {
    f.push({
      id: 'apk-pin',
      severity: 'High',
      title: 'SSL Certificate Pinning Disabled',
      explanation: 'Proxy/rogue CA certificate install karke HTTPS requests intercept aur tamper ho sakti hain.',
      fix: '`"ssl_pinning_enabled": true` karo aur backup SHA-256 certificate pins configure karo.',
      penalty: 15,
    });
  }
  if (/"android_debuggable":\s*true/i.test(code)) {
    f.push({
      id: 'apk-debug',
      severity: 'Medium',
      title: 'Release Build Debuggable Enabled',
      explanation: 'Attacker debugger attach karke runtime memory aur login checks modify kar sakta hai.',
      fix: 'Production release build mein `android:debuggable` hamesha `false` rakho.',
      penalty: 10,
    });
  }
  if (/MODE_WORLD_READABLE/i.test(code)) {
    f.push({
      id: 'apk-storage',
      severity: 'Medium',
      title: 'Insecure World-Readable Local Storage',
      explanation: 'Device par doosre malicious apps yeh sensitive preferences file read kar sakte hain.',
      fix: 'Use `EncryptedSharedPreferences` backed by `ANDROID_KEYSTORE_ENCRYPTED`.',
      penalty: 5,
    });
  }
  if (/"exported_activity":\s*"com\./i.test(code)) {
    f.push({
      id: 'apk-exp',
      severity: 'Low',
      title: 'Exported Internal Debug Activity',
      explanation: 'Bina permission ke exported component ko koi bhi local app Intent se khol sakta hai.',
      fix: 'Set `android:exported="false"` (ya `"exported_activity": "none"`).',
      penalty: 5,
    });
  }
  return f;
}

function scanS3Policy(code: string): Finding[] {
  const f: Finding[] = [];
  if (/"Effect"\s*:\s*"Allow"[\s\S]*?"Principal"\s*:\s*"\*"/i.test(code)) {
    f.push({
      id: 's3-public',
      severity: 'Critical',
      title: 'Publicly Accessible S3 Bucket (Principal: "*")',
      explanation: 'Internet par koi bhi anonymous user bina login kiye customer KYC backups access kar sakta hai!',
      fix: 'Account-level Block Public Access ON karo aur Principal ko specific IAM Role ARN par restrict karo.',
      penalty: 40,
    });
  }
  if (/"Effect"\s*:\s*"Allow"[\s\S]*?"Action"\s*:\s*(\[\s*)?"s3:\*"/i.test(code)) {
    f.push({
      id: 's3-wildcard',
      severity: 'High',
      title: 'Excessive Wildcard Action (s3:*)',
      explanation: 'Sirf read ki jagah DeleteBucket, PutBucketPolicy, aur full write access diya gaya hai.',
      fix: 'Least Privilege apply karo — sirf `["s3:GetObject"]` allowed rakho exact prefix ke saath.',
      penalty: 25,
    });
  }
  if (!/aws:SecureTransport/i.test(code)) {
    f.push({
      id: 's3-https',
      severity: 'Medium',
      title: 'Missing HTTPS-Only Transport Deny Rule',
      explanation: 'Agar koi client galti se plain HTTP call kare, toh S3 sensitive data bina TLS ke bhej sakta hai.',
      fix: 'Explicit `Deny` statement add karo jab `aws:SecureTransport` `"false"` ho.',
      penalty: 20,
    });
  }
  if (/"Resource"\s*:\s*"arn:aws:s3:::[^"/]+\/\*"/i.test(code) && !/DenyInsecureHTTP/i.test(code)) {
    f.push({
      id: 's3-scope',
      severity: 'Low',
      title: 'Overly Broad Bucket Root Prefix (/*)',
      explanation: 'Whole bucket allow karne ke bajaye specific app folder (`/reports/*`) par scope narrow karo.',
      fix: 'Resource ARN ko `/reports/*` ya exact required subfolder tak restrict karo.',
      penalty: 15,
    });
  }
  return f;
}

const SEV_STYLE: Record<Finding['severity'], string> = {
  Critical: 'bg-[#F9E0DC] dark:bg-[#3B1B18] border-[#C96A5E] text-[#8F2318] dark:text-[#FCA5A5]',
  High: 'bg-[#FBE7D3] dark:bg-[#3A2414] border-[#C9854D] text-[#7A3F08] dark:text-[#FDBA74]',
  Medium: 'bg-[#FBF0CC] dark:bg-[#3A3014] border-[#C9A441] text-[#6D4E06] dark:text-[#FCD34D]',
  Low: 'bg-[#E5EDF9] dark:bg-[#1A293B] border-[#6E93BF] text-[#1E446F] dark:text-[#93C5FD]',
};

interface MasterLeakInspectorProps {
  onVerified?: (tool: 'android' | 's3') => void;
}

export const MasterLeakInspector: React.FC<MasterLeakInspectorProps> = ({ onVerified }) => {
  const [mode, setMode] = useState<'android' | 's3'>('android');
  const [androidCode, setAndroidCode] = useState(VULN_ANDROID_CONFIG);
  const [s3Code, setS3Code] = useState(VULN_S3_POLICY);
  const [androidFindings, setAndroidFindings] = useState<Finding[] | null>(null);
  const [s3Findings, setS3Findings] = useState<Finding[] | null>(null);
  const [showCompare, setShowCompare] = useState(false);

  const isAndroid = mode === 'android';
  const code = isAndroid ? androidCode : s3Code;
  const setCode = isAndroid ? setAndroidCode : setS3Code;
  const findings = isAndroid ? androidFindings : s3Findings;

  const runScan = () => {
    const res = isAndroid ? scanAndroidConfig(androidCode) : scanS3Policy(s3Code);
    if (isAndroid) setAndroidFindings(res);
    else setS3Findings(res);
    if (res.length === 0 && onVerified) onVerified(mode);
  };

  const applySecureFix = () => {
    if (isAndroid) {
      setAndroidCode(SECURE_ANDROID_CONFIG);
      setAndroidFindings(scanAndroidConfig(SECURE_ANDROID_CONFIG));
      onVerified?.('android');
    } else {
      setS3Code(SECURE_S3_POLICY);
      setS3Findings(scanS3Policy(SECURE_S3_POLICY));
      onVerified?.('s3');
    }
  };

  const resetSample = () => {
    if (isAndroid) {
      setAndroidCode(VULN_ANDROID_CONFIG);
      setAndroidFindings(null);
    } else {
      setS3Code(VULN_S3_POLICY);
      setS3Findings(null);
    }
  };

  const score =
    findings === null
      ? null
      : Math.max(0, 100 - findings.reduce((sum, item) => sum + item.penalty, 0));

  return (
    <div className="space-y-4">
      {/* Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 p-1 rounded-xl border border-[#D5D0C3] dark:border-[#343630] bg-[#EFECE3] dark:bg-[#22241F]">
          <button
            type="button"
            onClick={() => setMode('android')}
            className={`px-3 py-1.5 rounded-lg text-xs inline-flex items-center gap-1.5 border transition-colors ${
              isAndroid
                ? 'bg-[#FCFBF7] dark:bg-[#2B2E27] border-[#1B1C1B] dark:border-[#ECEAE2] font-bold'
                : 'border-transparent text-[#52524C] dark:text-[#BDBBB2]'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" /> Feature A: Android Config Inspector
          </button>
          <button
            type="button"
            onClick={() => setMode('s3')}
            className={`px-3 py-1.5 rounded-lg text-xs inline-flex items-center gap-1.5 border transition-colors ${
              !isAndroid
                ? 'bg-[#FCFBF7] dark:bg-[#2B2E27] border-[#1B1C1B] dark:border-[#ECEAE2] font-bold'
                : 'border-transparent text-[#52524C] dark:text-[#BDBBB2]'
            }`}
          >
            <Cloud className="w-3.5 h-3.5" /> Feature B: AWS S3 Policy Inspector
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowCompare((c) => !c)}
          className="px-3 py-1.5 rounded-lg border border-[#CBC5B6] dark:border-[#40423B] bg-[#FCFBF7] dark:bg-[#22241F] text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <Columns2 className="w-3.5 h-3.5" />
          {showCompare ? 'Hide Before/After' : 'Before vs After Compare'}
        </button>
      </div>

      {/* Main Editor + Scan Results */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        {/* Editable Config / Policy */}
        <section className="xl:col-span-6 rounded-xl border border-[#1B1C1B] dark:border-[#5D6056] bg-[#FCFBF7] dark:bg-[#1C1E1A] flex flex-col overflow-hidden">
          <div className="px-4 py-2.5 border-b border-[#D5D0C3] dark:border-[#343630] bg-[#EFECE3] dark:bg-[#22241F] flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold">
              {isAndroid ? 'app_config.json (Simulated APK)' : 'bucket-policy.json (Simulated AWS S3)'}
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={resetSample}
                className="px-2.5 py-1 text-[11px] rounded border border-[#CBC5B6] dark:border-[#40423B] bg-[#FCFBF7] dark:bg-[#2A2D26] inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
              <button
                type="button"
                onClick={applySecureFix}
                className="px-2.5 py-1 text-[11px] font-bold rounded border border-[#1B1C1B] dark:border-[#ECEAE2] bg-[#F7F5EE] dark:bg-[#2B2E27] inline-flex items-center gap-1"
              >
                <Wrench className="w-3 h-3" /> Apply Secure Fix
              </button>
              <button
                type="button"
                onClick={runScan}
                className="px-3 py-1 text-[11px] font-bold rounded border border-[#1D5C2E] bg-[#DFF0DF] dark:bg-[#173320] text-[#1D5C2E] dark:text-[#86EFAC] inline-flex items-center gap-1"
              >
                <ScanSearch className="w-3 h-3" /> {findings ? 'Rescan' : 'Run Scan'}
              </button>
            </div>
          </div>
          <textarea
            rows={14}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
            aria-label={isAndroid ? 'Android config JSON editor' : 'AWS S3 policy JSON editor'}
            className="flex-1 w-full p-4 bg-[#141512] text-[#D7F5DF] text-[11px] leading-relaxed focus:outline-none resize-y"
          />
        </section>

        {/* Live Findings Panel */}
        <section className="xl:col-span-6 rounded-xl border border-[#D5D0C3] dark:border-[#343630] bg-[#FCFBF7] dark:bg-[#1C1E1A] flex flex-col overflow-hidden">
          <div className="px-4 py-2.5 border-b border-[#D5D0C3] dark:border-[#343630] bg-[#EFECE3] dark:bg-[#22241F] flex items-center justify-between gap-2 text-xs">
            <span className="font-bold">Security Scan Report</span>
            {score !== null && (
              <span
                className={`px-2.5 py-0.5 rounded-full border font-bold tabular-nums text-[11px] ${
                  score === 100
                    ? 'bg-[#DFF0DF] dark:bg-[#173320] border-[#6DA36D] text-[#1D5C2E] dark:text-[#86EFAC]'
                    : score >= 60
                      ? 'bg-[#FBF0CC] dark:bg-[#3A3014] border-[#C9A441] text-[#6D4E06] dark:text-[#FCD34D]'
                      : 'bg-[#F9E0DC] dark:bg-[#3B1B18] border-[#C96A5E] text-[#8F2318] dark:text-[#FCA5A5]'
                }`}
              >
                Security Score: {score} / 100
              </span>
            )}
          </div>

          <div className="p-4 space-y-3 flex-1 overflow-y-auto max-h-[380px]">
            {findings === null ? (
              <div className="h-full min-h-[220px] flex flex-col items-center justify-center text-center space-y-2 text-xs text-[#52524C] dark:text-[#BDBBB2]">
                <ScanSearch className="w-6 h-6 text-[#76756D]" />
                <div className="font-bold text-[#1B1C1B] dark:text-[#ECEAE2]">
                  Simulated vulnerability scan chalane ke liye &ldquo;Run Scan&rdquo; dabao
                </div>
                <p className="text-[11px] max-w-xs">
                  Code editable hai — tum khud bhi secrets/wildcards edit karke Rescan verify kar sakte ho!
                </p>
              </div>
            ) : findings.length === 0 ? (
              <div className="p-5 rounded-xl border border-[#6DA36D] bg-[#DFF0DF]/70 dark:bg-[#173320] text-[#1D5C2E] dark:text-[#86EFAC] space-y-1.5 text-xs">
                <div className="font-bold inline-flex items-center gap-1.5 text-sm">
                  <ShieldCheck className="w-5 h-5" /> 100 / 100 — Zero Findings! Verified Secure ✓
                </div>
                <p className="text-[11px] leading-relaxed">
                  {isAndroid
                    ? 'Saare hardcoded secrets, HTTP cleartext URLs, debuggable flags, aur SSL pinning issues fix ho gaye.'
                    : 'Bucket ab Least-Privilege role par locked hai, public access band hai, aur HTTPS-only Deny active hai.'}
                </p>
              </div>
            ) : (
              findings.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl border border-[#D5D0C3] dark:border-[#343630] bg-[#F7F5EE] dark:bg-[#181A16] space-y-1.5 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-[#1B1C1B] dark:text-[#ECEAE2]">
                      {item.title}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${SEV_STYLE[item.severity]}`}>
                      {item.severity}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#4C4C46] dark:text-[#C7C5BC] leading-relaxed">
                    {item.explanation}
                  </p>
                  <p className="text-[11px] text-[#1D5C2E] dark:text-[#86EFAC] border-t border-[#E3DFD3] dark:border-[#343630] pt-1.5">
                    <strong>Fix:</strong> {item.fix}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Before vs After Comparison */}
      {showCompare && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-[11px]">
          <div className="rounded-xl border border-[#C96A5E] overflow-hidden bg-[#141512]">
            <div className="px-3 py-1.5 bg-[#3B1B18] text-[#FCA5A5] font-bold">
              Before (Vulnerable Sample)
            </div>
            <pre className="p-3 text-[#FECACA] overflow-x-auto leading-relaxed">
              {isAndroid ? VULN_ANDROID_CONFIG : VULN_S3_POLICY}
            </pre>
          </div>
          <div className="rounded-xl border border-[#6DA36D] overflow-hidden bg-[#141512]">
            <div className="px-3 py-1.5 bg-[#173320] text-[#86EFAC] font-bold inline-flex w-full items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" /> After (Hardened Production Config)
            </div>
            <pre className="p-3 text-[#BBF7D0] overflow-x-auto leading-relaxed">
              {isAndroid ? SECURE_ANDROID_CONFIG : SECURE_S3_POLICY}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
