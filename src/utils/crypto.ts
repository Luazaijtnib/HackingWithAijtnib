// Pure cryptographic utilities for Cyber Sandbox (runs 100% locally in browser)

export function encodeBase64(input: string): string {
  try {
    const bytes = new TextEncoder().encode(input);
    let binary = '';
    bytes.forEach((b) => {
      binary += String.fromCharCode(b);
    });
    return btoa(binary);
  } catch {
    return 'Error: Invalid input for Base64 encoding.';
  }
}

export function decodeBase64(input: string): string {
  try {
    const cleaned = input.trim().replace(/\s+/g, '');
    const binary = atob(cleaned);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  } catch {
    return 'Error: Valid Base64 string nahi hai. Padding (=) ya characters check karo.';
  }
}

export function encodeHex(input: string): string {
  const bytes = new TextEncoder().encode(input);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join(' ');
}

export function decodeHex(input: string): string {
  try {
    const cleaned = input.replace(/[^0-9a-fA-F]/g, '');
    if (cleaned.length % 2 !== 0) {
      return 'Error: Hex string mein even number of characters hone chahiye.';
    }
    const bytes = new Uint8Array(cleaned.length / 2);
    for (let i = 0; i < cleaned.length; i += 2) {
      bytes[i / 2] = parseInt(cleaned.slice(i, i + 2), 16);
    }
    return new TextDecoder().decode(bytes);
  } catch {
    return 'Error: Invalid Hex input.';
  }
}

export function encodeUrl(input: string): string {
  return encodeURIComponent(input);
}

export function decodeUrl(input: string): string {
  try {
    return decodeURIComponent(input);
  } catch {
    return 'Error: Invalid URL-encoded sequence.';
  }
}

export function caesarCipher(input: string, shift: number): string {
  const normalized = ((shift % 26) + 26) % 26;
  return input.replace(/[a-zA-Z]/g, (char) => {
    const base = char <= 'Z' ? 65 : 97;
    return String.fromCharCode(((char.charCodeAt(0) - base + normalized) % 26) + base);
  });
}

// Accurate RFC 1321 MD5 implementation in pure TypeScript
function safeAdd(x: number, y: number): number {
  const lsw = (x & 0xffff) + (y & 0xffff);
  const msw = (x >> 16) + (y >> 16) + (lsw >> 16);
  return (msw << 16) | (lsw & 0xffff);
}

function bitRotateLeft(num: number, cnt: number): number {
  return (num << cnt) | (num >>> (32 - cnt));
}

function md5cmn(q: number, a: number, b: number, x: number, s: number, t: number): number {
  return safeAdd(bitRotateLeft(safeAdd(safeAdd(a, q), safeAdd(x, t)), s), b);
}

function md5ff(a: number, b: number, c: number, d: number, x: number, s: number, t: number) {
  return md5cmn((b & c) | (~b & d), a, b, x, s, t);
}
function md5gg(a: number, b: number, c: number, d: number, x: number, s: number, t: number) {
  return md5cmn((b & d) | (c & ~d), a, b, x, s, t);
}
function md5hh(a: number, b: number, c: number, d: number, x: number, s: number, t: number) {
  return md5cmn(b ^ c ^ d, a, b, x, s, t);
}
function md5ii(a: number, b: number, c: number, d: number, x: number, s: number, t: number) {
  return md5cmn(c ^ (b | ~d), a, b, x, s, t);
}

export function computeMd5(input: string): string {
  const utf8Bytes = new TextEncoder().encode(input);
  const n = utf8Bytes.length;
  const words: number[] = [];
  for (let i = 0; i < n; i++) {
    words[i >> 2] = (words[i >> 2] || 0) | (utf8Bytes[i] << ((i % 4) * 8));
  }
  words[n >> 2] = (words[n >> 2] || 0) | (0x80 << ((n % 4) * 8));
  const wordCount = (((n + 8) >> 6) + 1) * 16;
  while (words.length < wordCount) words.push(0);
  words[wordCount - 2] = n * 8;

  let a = 1732584193;
  let b = -271733879;
  let c = -1732584194;
  let d = 271733878;

  for (let i = 0; i < wordCount; i += 16) {
    const oa = a;
    const ob = b;
    const oc = c;
    const od = d;

    a = md5ff(a, b, c, d, words[i + 0], 7, -680876936);
    d = md5ff(d, a, b, c, words[i + 1], 12, -389564586);
    c = md5ff(c, d, a, b, words[i + 2], 17, 606105819);
    b = md5ff(b, c, d, a, words[i + 3], 22, -1044525330);
    a = md5ff(a, b, c, d, words[i + 4], 7, -176418897);
    d = md5ff(d, a, b, c, words[i + 5], 12, 1200080426);
    c = md5ff(c, d, a, b, words[i + 6], 17, -1473231341);
    b = md5ff(b, c, d, a, words[i + 7], 22, -45705983);
    a = md5ff(a, b, c, d, words[i + 8], 7, 1770035416);
    d = md5ff(d, a, b, c, words[i + 9], 12, -1958414417);
    c = md5ff(c, d, a, b, words[i + 10], 17, -42063);
    b = md5ff(b, c, d, a, words[i + 11], 22, -1990404162);
    a = md5ff(a, b, c, d, words[i + 12], 7, 1804603682);
    d = md5ff(d, a, b, c, words[i + 13], 12, -40341101);
    c = md5ff(c, d, a, b, words[i + 14], 17, -1502002290);
    b = md5ff(b, c, d, a, words[i + 15], 22, 1236535329);

    a = md5gg(a, b, c, d, words[i + 1], 5, -165796510);
    d = md5gg(d, a, b, c, words[i + 6], 9, -1069501632);
    c = md5gg(c, d, a, b, words[i + 11], 14, 643717713);
    b = md5gg(b, c, d, a, words[i + 0], 20, -373897302);
    a = md5gg(a, b, c, d, words[i + 5], 5, -701558691);
    d = md5gg(d, a, b, c, words[i + 10], 9, 38016083);
    c = md5gg(c, d, a, b, words[i + 15], 14, -660478335);
    b = md5gg(b, c, d, a, words[i + 4], 20, -405537848);
    a = md5gg(a, b, c, d, words[i + 9], 5, 568446438);
    d = md5gg(d, a, b, c, words[i + 14], 9, -1019803690);
    c = md5gg(c, d, a, b, words[i + 3], 14, -187363961);
    b = md5gg(b, c, d, a, words[i + 8], 20, 1163531501);
    a = md5gg(a, b, c, d, words[i + 13], 5, -1444681467);
    d = md5gg(d, a, b, c, words[i + 2], 9, -51403784);
    c = md5gg(c, d, a, b, words[i + 7], 14, 1735328473);
    b = md5gg(b, c, d, a, words[i + 12], 20, -1926607734);

    a = md5hh(a, b, c, d, words[i + 5], 4, -378558);
    d = md5hh(d, a, b, c, words[i + 8], 11, -2022574463);
    c = md5hh(c, d, a, b, words[i + 11], 16, 1839030562);
    b = md5hh(b, c, d, a, words[i + 14], 23, -35309556);
    a = md5hh(a, b, c, d, words[i + 1], 4, -1530992060);
    d = md5hh(d, a, b, c, words[i + 4], 11, 1272893353);
    c = md5hh(c, d, a, b, words[i + 7], 16, -155497632);
    b = md5hh(b, c, d, a, words[i + 10], 23, -1094730640);
    a = md5hh(a, b, c, d, words[i + 13], 4, 681279174);
    d = md5hh(d, a, b, c, words[i + 0], 11, -358537222);
    c = md5hh(c, d, a, b, words[i + 3], 16, -722521979);
    b = md5hh(b, c, d, a, words[i + 6], 23, 76029189);
    a = md5hh(a, b, c, d, words[i + 9], 4, -640364487);
    d = md5hh(d, a, b, c, words[i + 12], 11, -421815835);
    c = md5hh(c, d, a, b, words[i + 15], 16, 530742520);
    b = md5hh(b, c, d, a, words[i + 2], 23, -995338651);

    a = md5ii(a, b, c, d, words[i + 0], 6, -198630844);
    d = md5ii(d, a, b, c, words[i + 7], 10, 1126891415);
    c = md5ii(c, d, a, b, words[i + 14], 15, -1416354905);
    b = md5ii(b, c, d, a, words[i + 5], 21, -57434055);
    a = md5ii(a, b, c, d, words[i + 12], 6, 1700485571);
    d = md5ii(d, a, b, c, words[i + 3], 10, -1894986606);
    c = md5ii(c, d, a, b, words[i + 10], 15, -1051523);
    b = md5ii(b, c, d, a, words[i + 1], 21, -2054922799);
    a = md5ii(a, b, c, d, words[i + 8], 6, 1873313359);
    d = md5ii(d, a, b, c, words[i + 15], 10, -30611744);
    c = md5ii(c, d, a, b, words[i + 6], 15, -1560198380);
    b = md5ii(b, c, d, a, words[i + 13], 21, 1309151649);
    a = md5ii(a, b, c, d, words[i + 4], 6, -145523070);
    d = md5ii(d, a, b, c, words[i + 11], 10, -1120210379);
    c = md5ii(c, d, a, b, words[i + 2], 15, 718787259);
    b = md5ii(b, c, d, a, words[i + 9], 21, -343485551);

    a = safeAdd(a, oa);
    b = safeAdd(b, ob);
    c = safeAdd(c, oc);
    d = safeAdd(d, od);
  }

  const toHex = (num: number) => {
    let out = '';
    for (let i = 0; i < 4; i++) {
      out += ((num >> (i * 8)) & 0xff).toString(16).padStart(2, '0');
    }
    return out;
  };
  return toHex(a) + toHex(b) + toHex(c) + toHex(d);
}

export async function computeWebCryptoHash(
  algorithm: 'SHA-1' | 'SHA-256' | 'SHA-384' | 'SHA-512',
  input: string
): Promise<string> {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest(algorithm, data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function identifyHash(rawHash: string): { type: string; security: string; note: string } {
  const h = rawHash.trim();
  if (!h) {
    return { type: 'Waiting for input', security: 'Unknown', note: 'Koi hash paste karo identify karne ke liye.' };
  }
  if (/^\$2[ayb]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(h)) {
    return {
      type: 'bcrypt',
      security: 'Strong',
      note: 'Modern slow adaptive password hash with built-in salt. Offline GPU cracking bahut mushkil hoti hai.',
    };
  }
  if (/^\$argon2(id|i|d)\$/.test(h)) {
    return {
      type: 'Argon2',
      security: 'Very Strong',
      note: 'Memory-hard industry standard password hash. ASIC aur GPU attacks ke khilaf best defense.',
    };
  }
  if (/^[a-fA-F0-9]{32}$/.test(h)) {
    return {
      type: 'MD5 (or NTLM)',
      security: 'Broken',
      note: '128-bit hash — Yahoo breach jaisa kamzor format! GPU par seconds mein crack ho sakta hai.',
    };
  }
  if (/^[a-fA-F0-9]{40}$/.test(h)) {
    return {
      type: 'SHA-1',
      security: 'Weak / Deprecated',
      note: '160-bit hash — collisions proven hain. Password storage ya SSL certificates ke liye avoid karo.',
    };
  }
  if (/^[a-fA-F0-9]{64}$/.test(h)) {
    return {
      type: 'SHA-256',
      security: 'Good for integrity (use bcrypt/Argon2 for passwords)',
      note: '256-bit cryptographic digest. File verification aur signatures ke liye safe hai, par unsalted password hashing ke liye fast hai.',
    };
  }
  if (/^[a-fA-F0-9]{96}$/.test(h)) {
    return {
      type: 'SHA-384',
      security: 'Strong (Integrity)',
      note: '384-bit SHA-2 family hash, high-security TLS aur digital signatures mein common hai.',
    };
  }
  if (/^[a-fA-F0-9]{128}$/.test(h)) {
    return {
      type: 'SHA-512',
      security: 'Strong (Integrity)',
      note: '512-bit hash. Checksums ke liye excellent; password storage ke liye salt + slow KDF zaroor use karo.',
    };
  }
  return {
    type: 'Unrecognized Format',
    security: 'Unknown',
    note: 'Length ya character set standard MD5, SHA-1, SHA-256, SHA-512, bcrypt ya Argon2 se match nahi karta.',
  };
}

export interface PasswordAnalysis {
  entropyBits: number;
  score: number; // 0-4
  label: 'Critical' | 'Weak' | 'Fair' | 'Strong' | 'Very Strong';
  charsetSize: number;
  checks: {
    length12: boolean;
    hasLower: boolean;
    hasUpper: boolean;
    hasDigit: boolean;
    hasSymbol: boolean;
    noCommonPattern: boolean;
  };
  warnings: string[];
  crackTimes: {
    label: string;
    speed: string;
    time: string;
  }[];
}

const COMMON_WORDS = [
  'password', 'admin', 'qwerty', '123456', '12345', 'india', 'welcome', 'letmein', 'kavach', 'hacker', 'iloveyou', 'dragon', 'root', 'pass@123',
];

function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds > 3.154e16) return 'Centuries+ (1B+ years)';
  if (seconds < 0.001) return 'Instant (< 1 ms)';
  if (seconds < 1) return 'Under 1 second';
  if (seconds < 60) return `${Math.round(seconds)} seconds`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
  if (seconds < 2.628e6) return `${Math.round(seconds / 86400)} days`;
  if (seconds < 3.154e7) return `${Math.round(seconds / 2.628e6)} months`;
  const years = seconds / 3.154e7;
  if (years < 1000) return `${Math.round(years).toLocaleString()} years`;
  if (years < 1e6) return `${(years / 1000).toFixed(1)}k years`;
  if (years < 1e9) return `${(years / 1e6).toFixed(1)}M years`;
  return `${(years / 1e9).toFixed(1)}B+ years`;
}

export function analyzePassword(password: string): PasswordAnalysis {
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasDigit = /[0-9]/.test(password);
  const hasSymbol = /[^a-zA-Z0-9]/.test(password);
  const length12 = password.length >= 12;

  let charsetSize = 0;
  if (hasLower) charsetSize += 26;
  if (hasUpper) charsetSize += 26;
  if (hasDigit) charsetSize += 10;
  if (hasSymbol) charsetSize += 33;

  const lower = password.toLowerCase();
  const warnings: string[] = [];

  let matchedCommon = false;
  for (const word of COMMON_WORDS) {
    if (lower.includes(word)) {
      matchedCommon = true;
      warnings.push(`Common dictionary pattern "${word}" mila — Hydra/John wordlist mein turant mil jayega.`);
      break;
    }
  }

  if (/(.)\1{2,}/.test(password)) {
    warnings.push('Repeated characters (jaise "aaa" ya "111") entropy kam kar dete hain.');
  }
  if (/(012|123|234|345|456|567|678|789|abc|bcd|cde|qwe|asd|zxc)/i.test(password)) {
    warnings.push('Sequential keyboard ya number pattern detect hua.');
  }
  if (password.length > 0 && password.length < 8) {
    warnings.push('Length 8 characters se kam hai — offline cracking mein seconds lagenge.');
  }

  let effectiveEntropy = password.length > 0 && charsetSize > 0 ? password.length * Math.log2(charsetSize) : 0;
  if (matchedCommon) effectiveEntropy = Math.max(12, effectiveEntropy * 0.45);
  if (/(.)\1{2,}/.test(password)) effectiveEntropy = Math.max(8, effectiveEntropy - 10);

  let score = 0;
  let label: PasswordAnalysis['label'] = 'Critical';
  if (effectiveEntropy >= 80) {
    score = 4;
    label = 'Very Strong';
  } else if (effectiveEntropy >= 60) {
    score = 3;
    label = 'Strong';
  } else if (effectiveEntropy >= 42) {
    score = 2;
    label = 'Fair';
  } else if (effectiveEntropy >= 26) {
    score = 1;
    label = 'Weak';
  }

  // Average crack time = 0.5 * 2^entropy / guessesPerSecond
  const keyspaceHalf = Math.pow(2, effectiveEntropy) / 2;

  return {
    entropyBits: Math.round(effectiveEntropy * 10) / 10,
    score,
    label,
    charsetSize,
    checks: {
      length12,
      hasLower,
      hasUpper,
      hasDigit,
      hasSymbol,
      noCommonPattern: !matchedCommon && password.length > 0,
    },
    warnings,
    crackTimes: [
      {
        label: 'Online Rate-Limited Login',
        speed: '100 guesses / hour',
        time: password ? formatDuration(keyspaceHalf / (100 / 3600)) : '—',
      },
      {
        label: 'Slow KDF (bcrypt / Argon2)',
        speed: '10,000 hashes / sec',
        time: password ? formatDuration(keyspaceHalf / 10000) : '—',
      },
      {
        label: 'Single RTX GPU (MD5 / SHA-1)',
        speed: '10 Billion hashes / sec',
        time: password ? formatDuration(keyspaceHalf / 1e10) : '—',
      },
      {
        label: 'Multi-GPU Cracking Rig',
        speed: '100 Billion hashes / sec',
        time: password ? formatDuration(keyspaceHalf / 1e11) : '—',
      },
    ],
  };
}
