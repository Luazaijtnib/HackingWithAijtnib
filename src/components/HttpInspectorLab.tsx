import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileCheck2,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';

type ScenarioId = 'idor' | 'jwt' | 'headers';

export interface HttpReportSeed {
  title: string;
  target: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  vulnClass: string;
  evidence: string;
}

interface HttpInspectorLabProps {
  onOpenReport?: (seed: HttpReportSeed) => void;
}

interface HttpResponse {
  status: number;
  statusText: string;
  latencyMs: number;
  headers: Record<string, string>;
  body: string;
  exploited: boolean;
  flag?: string;
  analysis: string;
  fixHint: string;
}

interface ScenarioConfig {
  id: ScenarioId;
  badge: string;
  title: string;
  subtitle: string;
  goal: string;
  method: string;
  defaultPath: string;
  defaultHeaders: string;
  defaultBody: string;
  quickActions: { label: string; path?: string; headers?: string; body?: string }[];
  evaluate: (path: string, headers: string, body: string) => HttpResponse;
  reportSeed: HttpReportSeed;
}

const SCENARIOS: ScenarioConfig[] = [
  {
    id: 'idor',
    badge: 'OWASP A01',
    title: 'IDOR — Invoice Access Bypass',
    subtitle: 'URL parameter (`user_id`) badal kar doosre user ka private data check karo.',
    goal: 'Normal user ID `1042` sirf apna invoice dekh sakta hai. Path mein `1001` (CEO Admin) try karke dekho server ownership check karta hai ya nahi!',
    method: 'GET',
    defaultPath: '/api/v1/users/1042/invoices',
    defaultHeaders: `Host: portal.megacorp.local
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJ1aWQiOjEwNDIsInJvbGUiOiJ1c2VyIn0.sig91
Accept: application/json
User-Agent: Mozilla/5.0 HackingWithAijtnib-Repeater`,
    defaultBody: '',
    quickActions: [
      { label: 'Own Account (1042)', path: '/api/v1/users/1042/invoices' },
      { label: 'Try Admin ID (1001)', path: '/api/v1/users/1001/invoices' },
      { label: 'Try Random ID (1005)', path: '/api/v1/users/1005/invoices' },
    ],
    evaluate: (path): HttpResponse => {
      const match = path.match(/\/users\/(\d+)\/invoices/i);
      const id = match ? match[1] : '';

      if (id === '1042') {
        return {
          status: 200,
          statusText: 'OK',
          latencyMs: 42,
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'X-Powered-By': 'Express',
            'Cache-Control': 'no-store',
          },
          body: JSON.stringify(
            {
              user_id: 1042,
              account_name: 'rahul.sharma@megacorp.local',
              plan: 'Starter Monthly',
              invoices: [{ id: 'INV-9901', amount: 'INR 1,499', status: 'PAID' }],
            },
            null,
            2
          ),
          exploited: false,
          analysis:
            'Normal request: Tum apne khud ke account (1042) ka invoice dekh rahe ho. Ab URL mein user ID `1001` daal kar bhejo!',
          fixHint:
            'Backend ko sirf URL ke ID par bharosa nahi karna chahiye — hamesha verify karo ki `req.params.id === req.auth.userId`.',
        };
      }

      if (id === '1001') {
        return {
          status: 200,
          statusText: 'OK',
          latencyMs: 56,
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'X-Data-Sensitivity': 'CONFIDENTIAL',
          },
          body: JSON.stringify(
            {
              user_id: 1001,
              account_name: 'ceo.admin@megacorp.local',
              plan: 'Enterprise Internal',
              corporate_card_last4: '4829',
              invoices: [
                { id: 'INV-0001', amount: 'INR 12,40,000', status: 'INTERNAL_AUDIT' },
              ],
              flag: 'FLAG{IDOR_INVOICE_EXPOSED}',
            },
            null,
            2
          ),
          exploited: true,
          flag: 'FLAG{IDOR_INVOICE_EXPOSED}',
          analysis:
            'CRITICAL IDOR mila! Server ne JWT check kiya ki user logged-in hai, par yeh check nahi kiya ki invoice 1001 uska hai ya nahi — seedha `200 OK` ke saath CEO data leak ho gaya.',
          fixHint:
            'Fix: Ownership validation lagao (`WHERE id = $1 AND owner_id = $2`) aur predictable integer IDs ke bajaye UUIDv4 use karo.',
        };
      }

      if (id === '1005') {
        return {
          status: 403,
          statusText: 'Forbidden',
          latencyMs: 28,
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
          },
          body: JSON.stringify(
            {
              error: 'FORBIDDEN',
              message: 'Account 1005 is locked by compliance policy.',
            },
            null,
            2
          ),
          exploited: false,
          analysis:
            '403 Forbidden: Account 1005 blocked hai — aise secure/forbidden errors par app rukti hai. Lekin `1001` try karo jo miss ho gaya tha!',
          fixHint: 'Hamesha deny-by-default authorization policies har endpoint par apply karo.',
        };
      }

      return {
        status: 404,
        statusText: 'Not Found',
        latencyMs: 19,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          { error: 'NOT_FOUND', message: 'Use /api/v1/users/{id}/invoices' },
          null,
          2
        ),
        exploited: false,
        analysis: 'Valid path format rakho: `/api/v1/users/1001/invoices`.',
        fixHint: 'Consistent error responses return karo taaki enumeration na ho.',
      };
    },
    reportSeed: {
      title: 'IDOR on /api/v1/users/{id}/invoices Leaks Executive Billing Data',
      target: 'GET https://portal.megacorp.local/api/v1/users/1001/invoices',
      severity: 'High',
      vulnClass: 'Broken Access Control (IDOR / CWE-639)',
      evidence:
        'Replacing user_id 1042 with 1001 returned HTTP 200 OK with ceo.admin@megacorp.local billing data and FLAG{IDOR_INVOICE_EXPOSED}.',
    },
  },
  {
    id: 'jwt',
    badge: 'AUTH FLAW',
    title: 'JWT Tampering — alg: "none" Bypass',
    subtitle: 'JWT token header/payload modify karke `admin` panel access karo.',
    goal: 'Authorization header mein decoded JSON token edit karo: `role` ko `"admin"` aur `alg` ko `"none"` karke signature hatao!',
    method: 'GET',
    defaultPath: '/api/v1/admin/dashboard',
    defaultHeaders: `Host: api.megacorp.local
Accept: application/json
X-JWT-Header: {"alg":"HS256","typ":"JWT"}
X-JWT-Payload: {"uid":1042,"user":"rahul","role":"guest"}
X-JWT-Signature: k8f92x_valid_hmac_sig`,
    defaultBody: '',
    quickActions: [
      {
        label: 'Reset Guest Token',
        headers: `Host: api.megacorp.local
Accept: application/json
X-JWT-Header: {"alg":"HS256","typ":"JWT"}
X-JWT-Payload: {"uid":1042,"user":"rahul","role":"guest"}
X-JWT-Signature: k8f92x_valid_hmac_sig`,
      },
      {
        label: 'Tamper role -> admin only',
        headers: `Host: api.megacorp.local
Accept: application/json
X-JWT-Header: {"alg":"HS256","typ":"JWT"}
X-JWT-Payload: {"uid":1042,"user":"rahul","role":"admin"}
X-JWT-Signature: k8f92x_valid_hmac_sig`,
      },
      {
        label: 'Exploit alg:"none" + admin',
        headers: `Host: api.megacorp.local
Accept: application/json
X-JWT-Header: {"alg":"none","typ":"JWT"}
X-JWT-Payload: {"uid":1042,"user":"rahul","role":"admin"}
X-JWT-Signature: `,
      },
    ],
    evaluate: (_path, headers): HttpResponse => {
      const algNone = /"alg"\s*:\s*"none"/i.test(headers);
      const isAdmin = /"role"\s*:\s*"admin"/i.test(headers);
      const hasSig = /X-JWT-Signature:\s*\S+/i.test(headers);

      if (isAdmin && algNone && !hasSig) {
        return {
          status: 200,
          statusText: 'OK',
          latencyMs: 39,
          headers: {
            'Content-Type': 'application/json',
            'X-Auth-Mode': 'unsigned-jwt-accepted',
          },
          body: JSON.stringify(
            {
              access: 'GRANTED',
              role: 'admin',
              message: 'Welcome to Admin Control Panel!',
              total_users: 48210,
              flag: 'FLAG{JWT_ALG_NONE_BYPASS}',
            },
            null,
            2
          ),
          exploited: true,
          flag: 'FLAG{JWT_ALG_NONE_BYPASS}',
          analysis:
            'Exploit successful! Vulnerable server ne `alg: "none"` trust kar liya aur signature check skip karke tumhe Admin bana diya.',
          fixHint:
            'Fix: JWT verify karte waqt strict allow-list lagao: `jwt.verify(token, secret, { algorithms: ["HS256"] })` — kabhi bhi `"none"` accept mat karo!',
        };
      }

      if (isAdmin && !algNone) {
        return {
          status: 401,
          statusText: 'Unauthorized',
          latencyMs: 31,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(
            {
              error: 'INVALID_SIGNATURE',
              message: 'Payload modified! HMAC-SHA256 signature mismatch.',
            },
            null,
            2
          ),
          exploited: false,
          analysis:
            'Good test! Tumne `role` badla, par server ne signature match kiya aur 401 de diya. Ab `alg` ko `"none"` karke signature blank chhod kar dekho!',
          fixHint: 'Strong signing secret aur algorithm pinning hamesha signature tampering rokta hai.',
        };
      }

      return {
        status: 403,
        statusText: 'Forbidden',
        latencyMs: 24,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          {
            error: 'INSUFFICIENT_ROLE',
            current_role: 'guest',
            required_role: 'admin',
          },
          null,
          2
        ),
        exploited: false,
        analysis:
          '403 Forbidden: Tumhara role abhi `guest` hai. Admin dashboard kholne ke liye header mein role aur algorithm tamper karo.',
        fixHint: 'Authorization checks hamesha server-side verified claims par based hone chahiye.',
      };
    },
    reportSeed: {
      title: 'JWT Algorithm Confusion (alg: "none") Allows Full Admin Takeover',
      target: 'GET https://api.megacorp.local/api/v1/admin/dashboard',
      severity: 'Critical',
      vulnClass: 'Authentication Bypass / JWT Tampering (CWE-347)',
      evidence:
        'Setting X-JWT-Header alg to "none", role to "admin", and removing signature returned HTTP 200 OK with FLAG{JWT_ALG_NONE_BYPASS}.',
    },
  },
  {
    id: 'headers',
    badge: 'HEADER SPOOF',
    title: 'Header Manipulation — Internal IP Bypass',
    subtitle: 'Reverse-proxy headers (`X-Forwarded-For`) spoof karke hidden endpoint unlock karo.',
    goal: 'Admin API sirf localhost (`127.0.0.1`) se access allow karti hai. Request header mein `X-Forwarded-For: 127.0.0.1` add karke server ko trick karo!',
    method: 'POST',
    defaultPath: '/internal/api/export-users',
    defaultHeaders: `Host: internal.megacorp.local
Content-Type: application/json
Origin: https://megacorp.local
X-Client-IP: 203.0.113.44`,
    defaultBody: `{"format":"json","include_roles":true}`,
    quickActions: [
      {
        label: 'External IP (Blocked)',
        headers: `Host: internal.megacorp.local
Content-Type: application/json
Origin: https://megacorp.local
X-Client-IP: 203.0.113.44`,
      },
      {
        label: 'Add X-Forwarded-For: 127.0.0.1',
        headers: `Host: internal.megacorp.local
Content-Type: application/json
Origin: https://megacorp.local
X-Forwarded-For: 127.0.0.1`,
      },
      {
        label: 'Test X-Real-IP: 10.0.0.1',
        headers: `Host: internal.megacorp.local
Content-Type: application/json
Origin: https://megacorp.local
X-Real-IP: 10.0.0.1`,
      },
    ],
    evaluate: (_path, headers): HttpResponse => {
      const spoofedLocal =
        /X-Forwarded-For:\s*(127\.0\.0\.1|localhost|::1)/i.test(headers) ||
        /X-Original-URL:\s*\/internal/i.test(headers);
      const spoofedInternal = /X-Real-IP:\s*10\./i.test(headers);

      if (spoofedLocal) {
        return {
          status: 200,
          statusText: 'OK',
          latencyMs: 61,
          headers: {
            'Content-Type': 'application/json',
            'X-Matched-Trust': 'loopback-header',
          },
          body: JSON.stringify(
            {
              status: 'EXPORT_READY',
              trusted_ip: '127.0.0.1',
              records: [
                { user: 'ops_admin', role: 'superadmin', active: true },
                { user: 'deploy_bot', role: 'ci-runner', active: true },
              ],
              flag: 'FLAG{HEADER_SPOOF_ROOT}',
            },
            null,
            2
          ),
          exploited: true,
          flag: 'FLAG{HEADER_SPOOF_ROOT}',
          analysis:
            '200 OK! Backend ne bina trusted proxy check kiye user-supplied `X-Forwarded-For: 127.0.0.1` header maan liya — yeh real-world bug bounty mein kaafi common flaw hai!',
          fixHint:
            'Fix: Client-supplied `X-Forwarded-For` par trust mat karo. Nginx/Cloudflare edge par header overwrite karo aur proper mTLS/session auth use karo.',
        };
      }

      if (spoofedInternal) {
        return {
          status: 403,
          statusText: 'Forbidden',
          latencyMs: 22,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(
            {
              error: 'IP_NOT_LOOPBACK',
              seen_ip: '10.0.0.1',
              note: 'Only loopback interface (127.0.0.1) allowed.',
            },
            null,
            2
          ),
          exploited: false,
          analysis:
            'Nearly there! `10.0.0.1` reject ho gaya. Ab `X-Forwarded-For: 127.0.0.1` try karke dekho!',
          fixHint: 'Internal endpoints ko internet par expose hi mat karo — VPN/private subnet mein rakho.',
        };
      }

      return {
        status: 403,
        statusText: 'Forbidden',
        latencyMs: 18,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          {
            error: 'ACCESS_DENIED',
            message: 'Endpoint restricted to internal localhost (127.0.0.1).',
            client_ip: '203.0.113.44',
          },
          null,
          2
        ),
        exploited: false,
        analysis:
          '403 Forbidden: External IP block ho gaya. Header box mein `X-Forwarded-For: 127.0.0.1` jod kar dobara Send karo!',
        fixHint: 'Never use IP-based HTTP headers alone for authentication.',
      };
    },
    reportSeed: {
      title: 'IP Restriction Bypass via Spoofed X-Forwarded-For Header',
      target: 'POST https://internal.megacorp.local/internal/api/export-users',
      severity: 'High',
      vulnClass: 'Header Spoofing / Broken Access Control (CWE-290)',
      evidence:
        'Adding X-Forwarded-For: 127.0.0.1 bypassed localhost restriction and returned HTTP 200 OK with superadmin export & FLAG{HEADER_SPOOF_ROOT}.',
    },
  },
];

export const HttpInspectorLab: React.FC<HttpInspectorLabProps> = ({ onOpenReport }) => {
  const [scenarioId, setScenarioId] = useState<ScenarioId>('idor');
  const scenario = useMemo(
    () => SCENARIOS.find((s) => s.id === scenarioId) || SCENARIOS[0],
    [scenarioId]
  );

  const [path, setPath] = useState(scenario.defaultPath);
  const [headers, setHeaders] = useState(scenario.defaultHeaders);
  const [body, setBody] = useState(scenario.defaultBody);
  const [response, setResponse] = useState<HttpResponse | null>(null);
  const [captured, setCaptured] = useState<string[]>([]);

  const selectScenario = (id: ScenarioId) => {
    const next = SCENARIOS.find((s) => s.id === id) || SCENARIOS[0];
    setScenarioId(id);
    setPath(next.defaultPath);
    setHeaders(next.defaultHeaders);
    setBody(next.defaultBody);
    setResponse(null);
  };

  const handleSend = () => {
    const res = scenario.evaluate(path, headers, body);
    setResponse(res);
    if (res.flag && !captured.includes(res.flag)) {
      setCaptured((c) => [...c, res.flag!]);
    }
  };

  const applyQuick = (qa: { path?: string; headers?: string; body?: string }) => {
    const nextPath = qa.path ?? path;
    const nextHeaders = qa.headers ?? headers;
    const nextBody = qa.body ?? body;
    if (qa.path !== undefined) setPath(nextPath);
    if (qa.headers !== undefined) setHeaders(nextHeaders);
    if (qa.body !== undefined) setBody(nextBody);
    const res = scenario.evaluate(nextPath, nextHeaders, nextBody);
    setResponse(res);
    if (res.flag && !captured.includes(res.flag)) {
      setCaptured((c) => [...c, res.flag!]);
    }
  };

  const statusTone = !response
    ? ''
    : response.status >= 200 && response.status < 300
      ? 'bg-[#DFF0DF] dark:bg-[#173320] border-[#6DA36D] text-[#1D5C2E] dark:text-[#86EFAC]'
      : response.status >= 400
        ? 'bg-[#F9E0DC] dark:bg-[#3B1B18] border-[#C96A5E] text-[#8F2318] dark:text-[#FCA5A5]'
        : 'bg-[#FBF0CC] dark:bg-[#3A3014] border-[#C9A441] text-[#6D4E06] dark:text-[#FCD34D]';

  return (
    <div className="space-y-4">
      {/* Scenario selector cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {SCENARIOS.map((sc) => {
          const active = sc.id === scenario.id;
          const solved = captured.some((f) => sc.reportSeed.evidence.includes(f));
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => selectScenario(sc.id)}
              className={`text-left p-3.5 rounded-xl border transition-colors space-y-1.5 ${
                active
                  ? 'bg-[#EFECE3] dark:bg-[#272A24] border-[#1B1C1B] dark:border-[#ECEAE2]'
                  : 'bg-[#FCFBF7] dark:bg-[#1C1E1A] border-[#D5D0C3] dark:border-[#343630] hover:border-[#9E998D]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border border-[#CBC5B6] dark:border-[#40423B] bg-[#F7F5EE] dark:bg-[#20221D] text-[#52524C] dark:text-[#BDBBB2]">
                  {sc.badge}
                </span>
                {solved && (
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full border border-[#6DA36D] bg-[#DFF0DF] dark:bg-[#173320] text-[#1D5C2E] dark:text-[#86EFAC]">
                    Bypassed ✓
                  </span>
                )}
              </div>
              <div className="text-xs font-bold text-[#1B1C1B] dark:text-[#ECEAE2]">{sc.title}</div>
              <div className="text-[11px] text-[#52524C] dark:text-[#BDBBB2] leading-snug">
                {sc.subtitle}
              </div>
            </button>
          );
        })}
      </div>

      {/* Mission Brief */}
      <div className="p-3.5 rounded-xl border border-[#D5D0C3] dark:border-[#343630] bg-[#F4F1E8] dark:bg-[#20221D] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="space-y-0.5">
          <div className="font-bold text-[#1B1C1B] dark:text-[#ECEAE2] inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#7A5408] dark:text-[#FCD34D]" /> Lab Goal:
          </div>
          <p className="text-[#4C4C46] dark:text-[#C7C5BC] leading-relaxed">{scenario.goal}</p>
        </div>
        <div className="flex flex-wrap gap-1.5 shrink-0">
          {scenario.quickActions.map((qa) => (
            <button
              key={qa.label}
              type="button"
              onClick={() => applyQuick(qa)}
              className="px-2.5 py-1 text-[11px] rounded-md border border-[#CBC5B6] dark:border-[#40423B] bg-[#FCFBF7] dark:bg-[#272A24] hover:border-[#1B1C1B] dark:hover:border-[#ECEAE2] text-[#1B1C1B] dark:text-[#ECEAE2] whitespace-nowrap"
            >
              {qa.label}
            </button>
          ))}
        </div>
      </div>

      {/* Split Burp-Lite Request / Response Panes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
        {/* LEFT: Editable HTTP Request */}
        <section className="rounded-xl border border-[#1B1C1B] dark:border-[#5D6056] bg-[#FCFBF7] dark:bg-[#1C1E1A] flex flex-col overflow-hidden">
          <div className="px-4 py-2.5 border-b border-[#D5D0C3] dark:border-[#343630] bg-[#EFECE3] dark:bg-[#22241F] flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#1B1C1B] dark:text-[#ECEAE2]">
              HTTP Request (Repeater)
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => selectScenario(scenario.id)}
                className="px-2.5 py-1 text-[11px] rounded border border-[#CBC5B6] dark:border-[#40423B] bg-[#FCFBF7] dark:bg-[#2A2D26] inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
              <button
                type="button"
                onClick={handleSend}
                className="px-3 py-1 text-[11px] font-bold rounded border border-[#1D5C2E] bg-[#DFF0DF] dark:bg-[#173320] text-[#1D5C2E] dark:text-[#86EFAC] inline-flex items-center gap-1 hover:opacity-90"
              >
                <Send className="w-3 h-3" /> Send Request
              </button>
            </div>
          </div>

          <div className="p-4 space-y-3 flex-1 flex flex-col">
            {/* Method + Path line */}
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-2 rounded-lg border border-[#1B1C1B] dark:border-[#6B6D64] bg-[#F4F1E8] dark:bg-[#262923] text-xs font-bold text-[#1B1C1B] dark:text-[#ECEAE2]">
                {scenario.method}
              </span>
              <input
                type="text"
                value={path}
                onChange={(e) => setPath(e.target.value)}
                aria-label="HTTP request path"
                className="flex-1 px-3 py-2 rounded-lg border border-[#CBC5B6] dark:border-[#40423B] bg-[#FFFFFF] dark:bg-[#131411] text-xs text-[#1B1C1B] dark:text-[#ECEAE2] focus:border-[#1B1C1B] focus:outline-none"
              />
            </div>

            {/* Editable Headers */}
            <div className="space-y-1 flex-1 flex flex-col">
              <label className="text-[11px] text-[#52524C] dark:text-[#BDBBB2] font-semibold">
                Request Headers (Edit JWT, IP, User-Agent, etc.):
              </label>
              <textarea
                rows={7}
                value={headers}
                onChange={(e) => setHeaders(e.target.value)}
                spellCheck={false}
                className="w-full flex-1 p-3 rounded-lg border border-[#CBC5B6] dark:border-[#40423B] bg-[#FFFFFF] dark:bg-[#131411] text-[11px] leading-relaxed text-[#1B1C1B] dark:text-[#ECEAE2] focus:border-[#1B1C1B] focus:outline-none resize-y"
              />
            </div>

            {/* Optional JSON Body */}
            {scenario.method === 'POST' && (
              <div className="space-y-1">
                <label className="text-[11px] text-[#52524C] dark:text-[#BDBBB2] font-semibold">
                  JSON Request Body:
                </label>
                <textarea
                  rows={2}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  spellCheck={false}
                  className="w-full p-2.5 rounded-lg border border-[#CBC5B6] dark:border-[#40423B] bg-[#FFFFFF] dark:bg-[#131411] text-[11px] text-[#1B1C1B] dark:text-[#ECEAE2] focus:border-[#1B1C1B] focus:outline-none"
                />
              </div>
            )}
          </div>
        </section>

        {/* RIGHT: Live HTTP Response */}
        <section className="rounded-xl border border-[#1B1C1B] dark:border-[#5D6056] bg-[#FCFBF7] dark:bg-[#1C1E1A] flex flex-col overflow-hidden">
          <div className="px-4 py-2.5 border-b border-[#D5D0C3] dark:border-[#343630] bg-[#EFECE3] dark:bg-[#22241F] flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#1B1C1B] dark:text-[#ECEAE2]">
              HTTP Response
            </span>
            {response ? (
              <div className="flex items-center gap-2 text-[11px]">
                <span className={`px-2.5 py-0.5 rounded-full border font-bold tabular-nums ${statusTone}`}>
                  HTTP/1.1 {response.status} {response.statusText}
                </span>
                <span className="text-[#52524C] dark:text-[#BDBBB2] tabular-nums">
                  {response.latencyMs} ms
                </span>
              </div>
            ) : (
              <span className="text-[11px] text-[#76756D]">Waiting for request...</span>
            )}
          </div>

          <div className="p-4 space-y-3 flex-1 flex flex-col">
            {!response ? (
              <div className="flex-1 min-h-[240px] rounded-lg border border-dashed border-[#CBC5B6] dark:border-[#40423B] bg-[#F7F5EE] dark:bg-[#161814] flex flex-col items-center justify-center p-6 text-center space-y-2">
                <Send className="w-5 h-5 text-[#76756D]" />
                <div className="text-xs font-semibold text-[#1B1C1B] dark:text-[#ECEAE2]">
                  Request bhejne ke liye &ldquo;Send Request&rdquo; dabao
                </div>
                <p className="text-[11px] text-[#52524C] dark:text-[#BDBBB2] max-w-xs">
                  Path, JWT payload, ya Headers modify karke dekho server `200 OK`, `401 Unauthorized`, ya `403 Forbidden` kab return karta hai.
                </p>
              </div>
            ) : (
              <>
                {/* Response Headers */}
                <div className="p-2.5 rounded-lg border border-[#D5D0C3] dark:border-[#343630] bg-[#F4F1E8] dark:bg-[#20221D] text-[11px] space-y-0.5">
                  {Object.entries(response.headers).map(([k, v]) => (
                    <div key={k} className="truncate">
                      <span className="font-bold text-[#1B1C1B] dark:text-[#ECEAE2]">{k}:</span>{' '}
                      <span className="text-[#52524C] dark:text-[#C7C5BC]">{v}</span>
                    </div>
                  ))}
                </div>

                {/* JSON Body */}
                <pre className="p-3 rounded-lg border border-[#2A2C27] bg-[#141512] text-[#D7F5DF] text-[11px] leading-relaxed overflow-x-auto flex-1 min-h-[140px]">
                  {response.body}
                </pre>

                {/* Security Analysis Box */}
                <div
                  className={`p-3 rounded-lg border text-xs space-y-1.5 ${
                    response.exploited
                      ? 'bg-[#DFF0DF] dark:bg-[#173320] border-[#6DA36D] text-[#1D5C2E] dark:text-[#86EFAC]'
                      : 'bg-[#FBF0CC]/70 dark:bg-[#2C2512] border-[#C9A441] text-[#4A3604] dark:text-[#FDE68A]'
                  }`}
                >
                  <div className="font-bold inline-flex items-center gap-1.5">
                    {response.exploited ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                    ) : response.status >= 400 ? (
                      <ShieldAlert className="w-4 h-4 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                    )}
                    {response.exploited ? 'Vulnerability Confirmed!' : 'Server Analysis'}
                  </div>
                  <p className="text-[11px] leading-relaxed">{response.analysis}</p>
                  <p className="text-[11px] opacity-90 border-t border-current/20 pt-1.5 leading-relaxed">
                    <strong>Blue Team Fix:</strong> {response.fixHint}
                  </p>

                  {response.exploited && onOpenReport && (
                    <button
                      type="button"
                      onClick={() => onOpenReport(scenario.reportSeed)}
                      className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold rounded-lg border border-[#1D5C2E] bg-[#FCFBF7] dark:bg-[#173320] text-[#1D5C2E] dark:text-[#86EFAC] hover:opacity-90"
                    >
                      <FileCheck2 className="w-3.5 h-3.5" /> Write Pentest Report
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
