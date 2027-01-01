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
  identifyHash,
} from '../../utils/crypto';
import { ArrowLeftRight, Check, CheckCircle2, Copy, AlertTriangle, KeyRound, Hash, Code2 } from 'lucide-react';

type SandboxTab = 'encoder' | 'hasher' | 'password';
type CipherFormat = 'base64' | 'hex' | 'url' | 'caesar';

export const CyberSandboxView: React.FC = () => {
  const [tab, setTab] = useState<SandboxTab>('encoder');

  // Encoder state
  const [format, setFormat] = useState<CipherFormat>('base64');
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [caesarShift, setCaesarShift] = useState(3);
  const [showBruteForce, setShowBruteForce] = useState(false);
  const [encoderInput, setEncoderInput] = useState('FLAG{PRO_HACKER_2027}');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Hasher state
  const [hashInput, setHashInput] = useState('password123');
  const [hashes, setHashes] = useState({
    md5: '',
    sha1: '',
    sha256: '',
    sha384: '',
    sha512: '',
  });
  const [identifyInput, setIdentifyInput] = useState('e10adc3949ba59abbe56e057f20f883e');

  // Password state
  const [pwInput, setPwInput] = useState('Kavach@2027!');
  const pwAnalysis = useMemo(() => analyzePassword(pwInput), [pwInput]);

  const encoderOutput = useMemo(() => {
    if (!encoderInput) return '';
    if (format === 'base64') return mode === 'encode' ? encodeBase64(encoderInput) : decodeBase64(encoderInput);
    if (format === 'hex') return mode === 'encode' ? encodeHex(encoderInput) : decodeHex(encoderInput);
    if (format === 'url') return mode === 'encode' ? encodeUrl(encoderInput) : decodeUrl(encoderInput);
    return mode === 'encode'
      ? caesarCipher(encoderInput, caesarShift)
      : caesarCipher(encoderInput, -caesarShift);
  }, [encoderInput, format, mode, caesarShift]);

  useEffect(() => {
    let active = true;
    const run = async () => {
      const md5 = computeMd5(hashInput);
      const [sha1, sha256, sha384, sha512] = await Promise.all([
        computeWebCryptoHash('SHA-1', hashInput),
        computeWebCryptoHash('SHA-256', hashInput),
        computeWebCryptoHash('SHA-384', hashInput),
        computeWebCryptoHash('SHA-512', hashInput),
      ]);
      if (active) setHashes({ md5, sha1, sha256, sha384, sha512 });
    };
    run();
    return () => {
      active = false;
    };
  }, [hashInput]);

  const hashInfo = useMemo(() => identifyHash(identifyInput), [identifyInput]);

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      // Clipboard fallback in restricted iframe
    }
  };

  const strengthColor =
    pwAnalysis.score >= 4
      ? 'bg-emerald-500'
      : pwAnalysis.score === 3
        ? 'bg-sky-500'
        : pwAnalysis.score === 2
          ? 'bg-amber-500'
          : 'bg-red-500';

  const strengthText =
    pwAnalysis.score >= 4
      ? 'text-emerald-400'
      : pwAnalysis.score === 3
        ? 'text-sky-400'
        : pwAnalysis.score === 2
          ? 'text-amber-400'
          : 'text-red-400';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="max-w-3xl space-y-2">
        <h1 className="text-3xl font-bold text-ink-primary">Cyber Sandbox</h1>
        <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
          All-in-one local security toolkit: Base64/Hex/URL/Caesar Encoder & Decoder, real MD5/SHA Hash Generator + Identifier, aur Entropy-based Password Crack-Time Analyzer. Saari processing 100% aapke browser mein chalti hai.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-surface border border-border-subtle rounded-lg w-fit">
        {[
          { id: 'encoder', label: 'Encoder / Decoder', icon: Code2 },
          { id: 'hasher', label: 'Hash Generator', icon: Hash },
          { id: 'password', label: 'Password Analyzer', icon: KeyRound },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as SandboxTab)}
              className={`px-4 py-2 text-xs font-medium rounded-md inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
                active ? 'bg-accent text-white font-semibold' : 'text-ink-secondary hover:text-ink-primary'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Encoder / Decoder */}
      {tab === 'encoder' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {(['base64', 'hex', 'url', 'caesar'] as CipherFormat[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFormat(f)}
                  className={`px-3.5 py-2 text-xs font-mono rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                    format === f
                      ? 'bg-accent/15 border-accent text-ink-primary'
                      : 'bg-surface border-border-subtle text-ink-secondary hover:border-border-strong'
                  }`}
                >
                  {f === 'base64' ? 'Base64' : f === 'hex' ? 'Hexadecimal' : f === 'url' ? 'URL Encode' : 'Caesar Cipher'}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <div className="flex p-1 bg-surface border border-border-subtle rounded-lg">
                {(['encode', 'decode'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors ${
                      mode === m ? 'bg-surface-elevated text-ink-primary' : 'text-ink-muted hover:text-ink-secondary'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  const prevOut = encoderOutput;
                  setMode((m) => (m === 'encode' ? 'decode' : 'encode'));
                  setEncoderInput(prevOut);
                }}
                className="px-3 py-2 text-xs font-medium rounded-lg border border-border-strong bg-surface hover:border-accent text-ink-secondary hover:text-ink-primary inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" /> Swap
              </button>
            </div>
          </div>

          {format === 'caesar' && (
            <div className="p-4 bg-surface border border-border-subtle rounded-lg flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4 flex-1 min-w-[260px]">
                <label className="text-xs font-medium text-ink-secondary whitespace-nowrap">
                  Shift Key: <span className="font-mono text-accent">{caesarShift}</span>
                </label>
                <input
                  type="range"
                  min={1}
                  max={25}
                  value={caesarShift}
                  onChange={(e) => setCaesarShift(Number(e.target.value))}
                  className="flex-1 accent-[#0EA5E9]"
                />
              </div>
              <button
                type="button"
                onClick={() => setShowBruteForce((b) => !b)}
                className="px-3 py-1.5 text-xs font-medium rounded-md border border-border-strong bg-canvas hover:border-accent text-ink-primary"
              >
                {showBruteForce ? 'Hide All 25 Shifts' : 'Brute-Force All 25 Shifts'}
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-medium text-ink-muted">Input Text</label>
              <textarea
                rows={7}
                value={encoderInput}
                onChange={(e) => setEncoderInput(e.target.value)}
                placeholder="Type text, Base64, Hex, or URL string..."
                className="w-full p-4 bg-[#12161E] border border-[#232A36] rounded-lg font-mono text-sm text-slate-100 placeholder:text-slate-500 focus:border-accent focus:outline-none resize-y"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-ink-muted">
                  Output ({format.toUpperCase()} {mode})
                </label>
                <button
                  type="button"
                  onClick={() => handleCopy('encoder-out', encoderOutput)}
                  className="text-xs text-accent hover:text-accent-hover inline-flex items-center gap-1"
                >
                  {copiedKey === 'encoder-out' ? <Check className="w-3.5 h-3.5 text-safe" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedKey === 'encoder-out' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <textarea
                rows={7}
                readOnly
                value={encoderOutput}
                className="w-full p-4 bg-surface border border-border-strong rounded-lg font-mono text-sm text-safe focus:outline-none resize-y"
              />
            </div>
          </div>

          {format === 'caesar' && showBruteForce && (
            <div className="p-5 bg-surface border border-border-subtle rounded-lg space-y-3">
              <div className="text-sm font-semibold text-ink-primary">Caesar Brute-Force Table (ROT1 – ROT25)</div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 font-mono text-xs max-h-[280px] overflow-y-auto">
                {Array.from({ length: 25 }, (_, i) => i + 1).map((shift) => (
                  <div key={shift} className="p-2 bg-canvas border border-border-subtle rounded flex gap-2">
                    <span className="text-warn font-semibold shrink-0 w-12">ROT{shift}</span>
                    <span className="text-ink-secondary truncate">{caesarCipher(encoderInput, -shift)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Hash Generator & Identifier */}
      {tab === 'hasher' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-medium text-ink-muted">Plaintext Input to Hash</label>
              <input
                type="text"
                value={hashInput}
                onChange={(e) => setHashInput(e.target.value)}
                placeholder="Type text or password..."
                className="w-full px-4 py-3 bg-surface border border-border-strong rounded-lg font-mono text-sm text-ink-primary focus:border-accent focus:outline-none"
              />
            </div>

            <div className="space-y-3">
              {[
                { key: 'md5', label: 'MD5 (128-bit · Legacy/Broken)', val: hashes.md5, warn: true },
                { key: 'sha1', label: 'SHA-1 (160-bit · Deprecated)', val: hashes.sha1, warn: true },
                { key: 'sha256', label: 'SHA-256 (256-bit · Standard Integrity)', val: hashes.sha256 },
                { key: 'sha384', label: 'SHA-384 (384-bit)', val: hashes.sha384 },
                { key: 'sha512', label: 'SHA-512 (512-bit)', val: hashes.sha512 },
              ].map((row) => (
                <div key={row.key} className="p-4 bg-surface border border-border-subtle rounded-lg space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className={row.warn ? 'text-warn font-medium' : 'text-ink-secondary font-medium'}>
                      {row.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(row.key, row.val)}
                      className="text-accent hover:text-accent-hover inline-flex items-center gap-1"
                    >
                      {copiedKey === row.key ? <Check className="w-3.5 h-3.5 text-safe" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedKey === row.key ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <div className="font-mono text-xs text-ink-primary break-all bg-canvas p-2.5 rounded border border-border-subtle">
                    {row.val || 'Calculating...'}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Hash Identifier */}
          <div className="lg:col-span-5 p-6 bg-surface border border-border-subtle rounded-lg space-y-4">
            <div>
              <h2 className="text-base font-semibold text-ink-primary">Hash Identifier</h2>
              <p className="text-xs text-ink-secondary mt-1">Kisi bhi leaked hash ko paste karke format aur cracking risk check karo.</p>
            </div>
            <textarea
              rows={3}
              value={identifyInput}
              onChange={(e) => setIdentifyInput(e.target.value)}
              placeholder="Paste hash here..."
              className="w-full p-3 bg-canvas border border-border-strong rounded-lg font-mono text-xs text-ink-primary focus:border-accent focus:outline-none"
            />
            <div className="p-4 bg-canvas border border-border-subtle rounded-lg space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-ink-muted">Detected Format</span>
                <span className="font-mono font-semibold text-ink-primary">{hashInfo.type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Length</span>
                <span className="font-mono text-ink-secondary">{identifyInput.trim().length} chars</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Security Rating</span>
                <span className={hashInfo.security.includes('Broken') || hashInfo.security.includes('Weak') ? 'text-warn font-medium' : 'text-safe font-medium'}>
                  {hashInfo.security}
                </span>
              </div>
              <p className="text-ink-secondary pt-2 border-t border-border-subtle leading-relaxed">{hashInfo.note}</p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Password Strength & Crack-Time Analyzer */}
      {tab === 'password' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 p-6 bg-surface border border-border-subtle rounded-lg space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-ink-primary">Test Any Password (Never Leaves Browser)</label>
              <input
                type="text"
                value={pwInput}
                onChange={(e) => setPwInput(e.target.value)}
                placeholder="Type a password to analyze entropy..."
                className="w-full px-4 py-3 bg-canvas border border-border-strong rounded-lg font-mono text-sm text-ink-primary focus:border-accent focus:outline-none"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className={`font-semibold ${strengthText}`}>Strength: {pwAnalysis.label}</span>
                <span className="font-mono text-ink-secondary tabular-nums">
                  {pwAnalysis.entropyBits} bits entropy · {pwInput.length} chars
                </span>
              </div>
              <div className="h-2.5 w-full bg-surface-elevated rounded-full overflow-hidden border border-border-subtle">
                <div
                  className={`h-full transition-all duration-200 ${strengthColor}`}
                  style={{ width: `${pwInput ? Math.min(100, (pwAnalysis.entropyBits / 95) * 100) : 0}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs pt-2">
              {[
                { ok: pwAnalysis.checks.length12, label: '12+ Characters' },
                { ok: pwAnalysis.checks.hasLower, label: 'Lowercase (a-z)' },
                { ok: pwAnalysis.checks.hasUpper, label: 'Uppercase (A-Z)' },
                { ok: pwAnalysis.checks.hasDigit, label: 'Digits (0-9)' },
                { ok: pwAnalysis.checks.hasSymbol, label: 'Symbols (!@#$)' },
                { ok: pwAnalysis.checks.noCommonPattern, label: 'No Dictionary Word' },
              ].map((c) => (
                <div key={c.label} className={`flex items-center gap-2 ${c.ok ? 'text-safe' : 'text-ink-muted'}`}>
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{c.label}</span>
                </div>
              ))}
            </div>

            {pwAnalysis.warnings.length > 0 && (
              <div className="p-3.5 bg-[#FEF6E7] border border-[#F3D19E] rounded-lg space-y-1.5">
                {pwAnalysis.warnings.map((w) => (
                  <div key={w} className="text-xs text-[#7A3B06] flex items-start gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-6 p-6 bg-surface border border-border-subtle rounded-lg space-y-4">
            <div>
              <h2 className="text-base font-semibold text-ink-primary">Estimated Crack-Time by Threat Model</h2>
              <p className="text-xs text-ink-secondary mt-1">
                Notice karo ki fast hashes (MD5) par multi-GPU rigs kitni fast guesses maarti hain — aur slow KDFs (bcrypt/Argon2) kitna protection dete hain.
              </p>
            </div>
            <div className="divide-y divide-border-subtle border border-border-subtle rounded-lg bg-canvas">
              {pwAnalysis.crackTimes.map((ct) => (
                <div key={ct.label} className="p-4 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-medium text-ink-primary">{ct.label}</div>
                    <div className="text-xs font-mono text-ink-muted mt-0.5">{ct.speed}</div>
                  </div>
                  <div className="text-sm font-mono font-semibold text-accent text-right tabular-nums">
                    {ct.time}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
