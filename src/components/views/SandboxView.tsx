import React, { useEffect, useMemo, useState } from 'react';
import {
  analyzePassword,
  caesarCipher,
  computeMd5,
  computeWebCryptoHash,
  decodeBase64,
  decodeHex,
  decodeUrl,
  encodeBase64,
  encodeHex,
  encodeUrl,
} from '../../utils/crypto';
import { Check, Copy, Eye, EyeOff, Lock, KeyRound, Zap, Globe2, BookMarked } from 'lucide-react';
import { HttpInspectorLab, HttpReportSeed } from '../HttpInspectorLab';
import { HackerArsenalDirectory } from '../HackerArsenalDirectory';

type ToolType = 'caesar' | 'base64' | 'rot13' | 'hex' | 'url';
type HashAlgo = 'SHA-256' | 'MD5' | 'SHA-1' | 'SHA-512';
export type SandboxMode = 'crypto' | 'http' | 'arsenal';

interface SandboxViewProps {
  initialMode?: SandboxMode;
  onOpenReport?: (seed: HttpReportSeed) => void;
}

export const SandboxView: React.FC<SandboxViewProps> = ({
  initialMode = 'crypto',
  onOpenReport,
}) => {
  const [sandboxMode, setSandboxMode] = useState<SandboxMode>(initialMode);
  useEffect(() => {
    setSandboxMode(initialMode);
  }, [initialMode]);
  // Cipher & Encoder state
  const [tool, setTool] = useState<ToolType>('caesar');
  const [message, setMessage] = useState('Hello Hacker');
  const [shift, setShift] = useState(3);
  const [cipherMode, setCipherMode] = useState<'encrypt' | 'decrypt'>('encrypt');

  // Hash generator state
  const [hashInput, setHashInput] = useState('secretpassword123');
  const [hashAlgo, setHashAlgo] = useState<HashAlgo>('SHA-256');
  const [hashOutput, setHashOutput] = useState('');

  // Password analyzer state
  const [pw, setPw] = useState('P@ssw0rd_H4ck3r_2027!');
  const [showPw, setShowPw] = useState(true);

  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const cipherOutput = useMemo(() => {
    if (!message) return '';
    if (tool === 'caesar') return caesarCipher(message, cipherMode === 'encrypt' ? shift : -shift);
    if (tool === 'rot13') return caesarCipher(message, 13);
    if (tool === 'base64') return cipherMode === 'encrypt' ? encodeBase64(message) : decodeBase64(message);
    if (tool === 'hex') return cipherMode === 'encrypt' ? encodeHex(message) : decodeHex(message);
    return cipherMode === 'encrypt' ? encodeUrl(message) : decodeUrl(message);
  }, [message, tool, shift, cipherMode]);

  useEffect(() => {
    let active = true;
    const run = async () => {
      if (hashAlgo === 'MD5') {
        if (active) setHashOutput(computeMd5(hashInput));
        return;
      }
      const res = await computeWebCryptoHash(hashAlgo, hashInput);
      if (active) setHashOutput(res);
    };
    run();
    return () => {
      active = false;
    };
  }, [hashInput, hashAlgo]);

  const pwAnalysis = useMemo(() => analyzePassword(pw), [pw]);
  const strengthPct = Math.min(100, Math.round((pwAnalysis.entropyBits / 92) * 100));

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      // Ignore
    }
  };

  const handleClearAll = () => {
    setMessage('');
    setHashInput('');
    setPw('');
  };

  const handleExport = () => {
    const content = [
      'HackingWithAijtnib — Cyber Sandbox Report',
      '==========================================',
      `Cipher Tool: ${tool} (${cipherMode})`,
      `Input: ${message}`,
      `Output: ${cipherOutput}`,
      '',
      `Hash Algorithm: ${hashAlgo}`,
      `Hash Input: ${hashInput}`,
      `Hash Output: ${hashOutput}`,
      '',
      `Password Length: ${pw.length} chars`,
      `Entropy: ${pwAnalysis.entropyBits} bits`,
      `Strength: ${pwAnalysis.label}`,
      `GPU Crack Time Estimate: ${pwAnalysis.crackTimes[2]?.time || '—'}`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cyber-sandbox-report.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-3 sm:px-5 py-5 space-y-5">
      {/* Header matching Screenshot #1 + Sub-mode switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold text-[#1B1C1B] dark:text-[#ECEAE2]">
            {sandboxMode === 'crypto'
              ? 'Cyber Sandbox — All-in-One Cryptography & Testing Tools'
              : sandboxMode === 'http'
                ? 'HTTP Request / Response Inspector (Burp-Lite Repeater)'
                : 'Hacker Arsenal: Websites & AI Tools (With Defense Guide)'}
          </h1>
          <p className="text-xs sm:text-sm text-[#52524C] dark:text-[#BDBBB2]">
            {sandboxMode === 'crypto'
              ? 'Yahan tum bina kisi code ke real-time mein ciphers, hashes, aur password strength test kar sakte ho!'
              : sandboxMode === 'http'
                ? 'Requests edit karke IDOR, JWT tampering, aur Header Manipulation live test karo aur JSON response dekho!'
                : 'Shodan, VirusTotal, crt.sh, Exploit-DB, GTFOBins, aur AI threat concepts — usage + exact defense guide.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 p-1 rounded-xl border border-[#D5D0C3] dark:border-[#343630] bg-[#EFECE3] dark:bg-[#22241F] shrink-0">
          <button
            type="button"
            onClick={() => setSandboxMode('crypto')}
            className={`px-3 py-1.5 rounded-lg text-xs inline-flex items-center gap-1.5 border transition-colors whitespace-nowrap ${
              sandboxMode === 'crypto'
                ? 'bg-[#FCFBF7] dark:bg-[#2B2E27] border-[#1B1C1B] dark:border-[#ECEAE2] font-bold text-[#1B1C1B] dark:text-[#ECEAE2]'
                : 'border-transparent text-[#52524C] dark:text-[#BDBBB2] hover:text-[#1B1C1B]'
            }`}
          >
            <Lock className="w-3.5 h-3.5" /> Crypto & Hash Tools
          </button>
          <button
            type="button"
            onClick={() => setSandboxMode('http')}
            className={`px-3 py-1.5 rounded-lg text-xs inline-flex items-center gap-1.5 border transition-colors whitespace-nowrap ${
              sandboxMode === 'http'
                ? 'bg-[#FCFBF7] dark:bg-[#2B2E27] border-[#1B1C1B] dark:border-[#ECEAE2] font-bold text-[#1B1C1B] dark:text-[#ECEAE2]'
                : 'border-transparent text-[#52524C] dark:text-[#BDBBB2] hover:text-[#1B1C1B]'
            }`}
          >
            <Globe2 className="w-3.5 h-3.5" /> HTTP Inspector
          </button>
          <button
            type="button"
            onClick={() => setSandboxMode('arsenal')}
            className={`px-3 py-1.5 rounded-lg text-xs inline-flex items-center gap-1.5 border transition-colors whitespace-nowrap ${
              sandboxMode === 'arsenal'
                ? 'bg-[#FCFBF7] dark:bg-[#2B2E27] border-[#1B1C1B] dark:border-[#ECEAE2] font-bold text-[#1B1C1B] dark:text-[#ECEAE2]'
                : 'border-transparent text-[#52524C] dark:text-[#BDBBB2] hover:text-[#1B1C1B]'
            }`}
          >
            <BookMarked className="w-3.5 h-3.5" /> Hacker Arsenal
          </button>
        </div>
      </div>

      {sandboxMode === 'http' ? (
        <HttpInspectorLab onOpenReport={onOpenReport} />
      ) : sandboxMode === 'arsenal' ? (
        <HackerArsenalDirectory />
      ) : (
      <>
      {/* Exact 2-Column Split Grid matching Screenshot #1 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* LEFT CARD: Cipher & Encoder Tool */}
        <section className="lg:col-span-5 bg-[#FCFBF7] dark:bg-[#1C1E1A] border border-[#D5D0C3] dark:border-[#343630] rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <h2 className="text-base font-bold text-[#1B1C1B] dark:text-[#ECEAE2] inline-flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#7A5408] dark:text-[#FCD34D]" /> Cipher & Encoder Tool
            </h2>

            <div className="space-y-2">
              <div className="text-xs text-[#52524C] dark:text-[#BDBBB2]">Tool Type:</div>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'caesar', label: 'Caesar Cipher' },
                  { id: 'base64', label: 'Base64' },
                  { id: 'rot13', label: 'ROT13' },
                  { id: 'hex', label: 'Hex Encoder' },
                  { id: 'url', label: 'URL Encode' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTool(t.id as ToolType)}
                    className={`px-3 py-1.5 text-xs rounded-full border transition-colors ${
                      tool === t.id
                        ? 'bg-[#EFECE3] dark:bg-[#2B2E27] border-[#1B1C1B] dark:border-[#ECEAE2] font-semibold text-[#1B1C1B] dark:text-[#ECEAE2]'
                        : 'bg-[#FCFBF7] dark:bg-[#22241F] border-[#D5D0C3] dark:border-[#363932] text-[#4C4C46] dark:text-[#BDBBB2] hover:border-[#9E998D]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs text-[#52524C] dark:text-[#BDBBB2]">
                Apna secret message yahan likho:
              </label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full p-3 rounded-lg bg-[#FFFFFF] dark:bg-[#141512] border border-[#CBC5B6] dark:border-[#3D4039] text-sm text-[#1B1C1B] dark:text-[#ECEAE2] focus:border-[#1B1C1B] focus:outline-none resize-y"
              />
            </div>

            {tool === 'caesar' && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-[#52524C] dark:text-[#BDBBB2]">
                  <span>Shift value:</span>
                  <span className="px-2 py-0.5 rounded border border-[#CBC5B6] dark:border-[#3D4039] bg-[#FFFFFF] dark:bg-[#22241F] font-semibold text-[#1B1C1B] dark:text-[#ECEAE2] tabular-nums">
                    {shift}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={1}
                    max={25}
                    value={shift}
                    onChange={(e) => setShift(Number(e.target.value))}
                    className="flex-1 paper-slider"
                  />
                  <div className="inline-flex rounded-md border border-[#CBC5B6] dark:border-[#3D4039] overflow-hidden bg-[#FCFBF7] dark:bg-[#22241F]">
                    <button
                      type="button"
                      onClick={() => setShift((s) => Math.max(1, s - 1))}
                      className="px-2.5 py-1 text-xs hover:bg-[#EFECE3] dark:hover:bg-[#2E312A]"
                    >
                      −
                    </button>
                    <button
                      type="button"
                      onClick={() => setShift((s) => Math.min(25, s + 1))}
                      className="px-2.5 py-1 text-xs border-l border-[#CBC5B6] dark:border-[#3D4039] hover:bg-[#EFECE3] dark:hover:bg-[#2E312A]"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <div className="text-xs text-[#52524C] dark:text-[#BDBBB2]">Mode:</div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setCipherMode('encrypt')}
                  className={`px-3.5 py-1.5 text-xs rounded-lg border transition-colors ${
                    cipherMode === 'encrypt'
                      ? 'bg-[#EFECE3] dark:bg-[#2B2E27] border-[#1B1C1B] dark:border-[#ECEAE2] font-semibold'
                      : 'bg-[#FCFBF7] dark:bg-[#22241F] border-[#D5D0C3] dark:border-[#363932] text-[#52524C] dark:text-[#BDBBB2]'
                  }`}
                >
                  Encrypt (Lock)
                </button>
                <button
                  type="button"
                  onClick={() => setCipherMode('decrypt')}
                  className={`px-3.5 py-1.5 text-xs rounded-lg border transition-colors ${
                    cipherMode === 'decrypt'
                      ? 'bg-[#EFECE3] dark:bg-[#2B2E27] border-[#1B1C1B] dark:border-[#ECEAE2] font-semibold'
                      : 'bg-[#FCFBF7] dark:bg-[#22241F] border-[#D5D0C3] dark:border-[#363932] text-[#52524C] dark:text-[#BDBBB2]'
                  }`}
                >
                  Decrypt (Unlock)
                </button>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-[#D5D0C3] dark:border-[#343630] bg-[#F4F1E8] dark:bg-[#20221D] space-y-2">
            <div className="flex items-center justify-between text-xs text-[#52524C] dark:text-[#BDBBB2]">
              <span>{cipherMode === 'encrypt' ? 'Encrypted Output (Ciphertext):' : 'Decrypted Output:'}</span>
              <button
                type="button"
                onClick={() => handleCopy('cipher', cipherOutput)}
                className="inline-flex items-center gap-1 hover:text-[#1B1C1B] dark:hover:text-[#ECEAE2]"
              >
                {copiedKey === 'cipher' ? <Check className="w-3.5 h-3.5 text-[#1D5C2E]" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedKey === 'cipher' ? 'Copied' : 'Copy'}
              </button>
            </div>
            <div className="p-2.5 rounded-lg bg-[#FFFFFF] dark:bg-[#141512] border border-[#CBC5B6] dark:border-[#3D4039] text-sm font-semibold text-[#1B1C1B] dark:text-[#ECEAE2] break-all min-h-[42px]">
              {cipherOutput}
            </div>
            <p className="text-[11px] text-[#52524C] dark:text-[#9A988E] leading-relaxed">
              {tool === 'caesar'
                ? `Hinglish note: Caesar cipher har letter ko ${shift} position ${cipherMode === 'encrypt' ? 'aage' : 'peeche'} shift karta hai.`
                : tool === 'base64'
                  ? 'Hinglish note: Base64 encryption nahi hai — yeh binary/text data ko safely transmit karne ki encoding hai.'
                  : tool === 'rot13'
                    ? 'Hinglish note: ROT13 khud ka inverse hai — dobara chalane par original text wapas mil jaata hai.'
                    : 'Hinglish note: Hex aur URL encoding web requests aur packet forensics mein har roz use hoti hain.'}
            </p>
          </div>
        </section>

        {/* RIGHT COLUMN: Hash Generator + Password Analyzer */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          {/* Top Right: Live Hash Generator */}
          <section className="bg-[#FCFBF7] dark:bg-[#1C1E1A] border border-[#D5D0C3] dark:border-[#343630] rounded-xl p-5 space-y-4">
            <h2 className="text-base font-bold text-[#1B1C1B] dark:text-[#ECEAE2] inline-flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#7A5408] dark:text-[#FCD34D]" /> Live {hashAlgo} Hash Generator
            </h2>

            <div className="space-y-1.5">
              <label className="block text-xs text-[#52524C] dark:text-[#BDBBB2]">
                Kuch bhi text type karo (Hashing test karne ke liye):
              </label>
              <input
                type="text"
                value={hashInput}
                onChange={(e) => setHashInput(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFFFFF] dark:bg-[#141512] border border-[#CBC5B6] dark:border-[#3D4039] text-sm text-[#1B1C1B] dark:text-[#ECEAE2] focus:border-[#1B1C1B] focus:outline-none"
              />
            </div>

            <div className="space-y-2">
              <div className="text-xs text-[#52524C] dark:text-[#BDBBB2]">Hash Algorithm Selector:</div>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'SHA-256', label: 'SHA-256 (Recommended)' },
                    { id: 'MD5', label: 'MD5' },
                    { id: 'SHA-1', label: 'SHA-1' },
                    { id: 'SHA-512', label: 'SHA-512' },
                  ] as const
                ).map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setHashAlgo(a.id)}
                    className={`px-3 py-1.5 text-xs rounded-full border transition-colors ${
                      hashAlgo === a.id
                        ? 'bg-[#EFECE3] dark:bg-[#2B2E27] border-[#1B1C1B] dark:border-[#ECEAE2] font-semibold'
                        : 'bg-[#FCFBF7] dark:bg-[#22241F] border-[#D5D0C3] dark:border-[#363932] text-[#52524C] dark:text-[#BDBBB2]'
                    }`}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-xl border border-[#D5D0C3] dark:border-[#343630] bg-[#F4F1E8] dark:bg-[#20221D] space-y-2.5">
              <div className="flex items-center justify-between text-xs text-[#52524C] dark:text-[#BDBBB2]">
                <span>Generated Hash Value ({hashOutput.length}-character hex):</span>
                <button
                  type="button"
                  onClick={() => handleCopy('hash', hashOutput)}
                  className="inline-flex items-center gap-1 hover:text-[#1B1C1B] dark:hover:text-[#ECEAE2]"
                >
                  {copiedKey === 'hash' ? <Check className="w-3.5 h-3.5 text-[#1D5C2E]" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedKey === 'hash' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <div className="p-3 rounded-lg bg-[#FFFFFF] dark:bg-[#141512] border border-[#CBC5B6] dark:border-[#3D4039] text-xs font-semibold text-[#1B1C1B] dark:text-[#ECEAE2] break-all leading-relaxed">
                {hashOutput}
              </div>
              <p className="text-[11px] text-[#52524C] dark:text-[#9A988E] leading-relaxed">
                Avalanche Effect Note (Hinglish): Agar tum ek bhi letter badloge (e.g. &apos;secretpassword124&apos;), toh poora hash badal jayega! Try changing 1 character to see it change live.
              </p>
            </div>
          </section>

          {/* Bottom Right: Password Strength & Crack-Time Analyzer */}
          <section className="flex-1 bg-[#FCFBF7] dark:bg-[#1C1E1A] border border-[#D5D0C3] dark:border-[#343630] rounded-xl p-5 space-y-4">
            <h2 className="text-base font-bold text-[#1B1C1B] dark:text-[#ECEAE2] inline-flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[#7A5408] dark:text-[#FCD34D]" /> Password Strength & Crack-Time Analyzer
            </h2>

            <div className="space-y-1.5">
              <label className="block text-xs text-[#52524C] dark:text-[#BDBBB2]">
                Apna password check karo:
              </label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={pw}
                  onChange={(e) => setPw(e.target.value)}
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-lg bg-[#FFFFFF] dark:bg-[#141512] border border-[#CBC5B6] dark:border-[#3D4039] text-sm text-[#1B1C1B] dark:text-[#ECEAE2] focus:border-[#1B1C1B] focus:outline-none"
                />
                <button
                  type="button"
                  aria-label="Toggle password visibility"
                  onClick={() => setShowPw((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#76756D] hover:text-[#1B1C1B] dark:hover:text-[#ECEAE2]"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div
                className={`p-3 rounded-lg border ${
                  pwAnalysis.score >= 3
                    ? 'bg-[#DFF0DF] dark:bg-[#173320] border-[#7DB07D] text-[#1D5C2E] dark:text-[#86EFAC]'
                    : pwAnalysis.score === 2
                      ? 'bg-[#FBF0CC] dark:bg-[#3A3014] border-[#C9A441] text-[#6D4E06] dark:text-[#FCD34D]'
                      : 'bg-[#F9E0DC] dark:bg-[#3B1B18] border-[#C96A5E] text-[#8F2318] dark:text-[#FCA5A5]'
                }`}
              >
                <div className="text-[11px] opacity-80">Strength:</div>
                <div className="font-bold mt-0.5 tabular-nums">
                  {pwAnalysis.label.toUpperCase()} [ {strengthPct}% ]
                </div>
              </div>
              <div className="p-3 rounded-lg border border-[#D5D0C3] dark:border-[#343630] bg-[#F4F1E8] dark:bg-[#22241F]">
                <div className="text-[11px] text-[#76756D]">Entropy:</div>
                <div className="font-bold text-[#1B1C1B] dark:text-[#ECEAE2] mt-0.5 tabular-nums">
                  {pwAnalysis.entropyBits} bits
                </div>
              </div>
              <div className="p-3 rounded-lg border border-[#D5D0C3] dark:border-[#343630] bg-[#F4F1E8] dark:bg-[#22241F]">
                <div className="text-[11px] text-[#76756D]">Length:</div>
                <div className="font-bold text-[#1B1C1B] dark:text-[#ECEAE2] mt-0.5 tabular-nums">
                  {pw.length} characters
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-xl border border-[#D5D0C3] dark:border-[#343630] bg-[#F4F1E8] dark:bg-[#20221D] space-y-1.5 text-xs">
              <div className="font-semibold text-[#1B1C1B] dark:text-[#ECEAE2]">
                Estimate Crack Time (Single RTX GPU, MD5): {pwAnalysis.crackTimes[2]?.time || '—'}
              </div>
              <div className="text-[11px] text-[#52524C] dark:text-[#9A988E]">
                {pwAnalysis.warnings.length > 0
                  ? pwAnalysis.warnings[0]
                  : 'Hinglish tips: Tumne upper-case, numbers, special character aur length sahi rakhi hai. Strong password hai!'}
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Bottom Sandbox Status Strip (exact match Screenshot #1) */}
      <div className="pt-3 border-t border-[#D5D0C3] dark:border-[#343630] flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="text-[#52524C] dark:text-[#BDBBB2]">
          Sandbox Active • 0 credits needed • Unlimited local browser testing
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleClearAll}
            className="px-3.5 py-1.5 rounded-lg border border-[#1B1C1B] dark:border-[#6B6D64] bg-[#FCFBF7] dark:bg-[#22241F] hover:bg-[#EFECE3] font-medium"
          >
            Clear All
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="px-3.5 py-1.5 rounded-lg border border-[#1B1C1B] dark:border-[#ECEAE2] bg-[#FCFBF7] dark:bg-[#2A2D26] hover:bg-[#EFECE3] font-semibold"
          >
            Export Results
          </button>
        </div>
      </div>
      </>
      )}
    </div>
  );
};
