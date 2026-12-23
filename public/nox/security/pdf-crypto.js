import {
  PDFDocument,
  PDFName,
  PDFNumber,
  PDFHexString,
  PDFString,
  PDFDict,
  PDFArray,
  PDFRawStream,
  PDFBool,
} from '../split-pdf/vendor/pdf-lib-1.17.1.js';
import { unzlibSync } from '../split-pdf/vendor/fflate-0.8.3.js';

const encoder = new TextEncoder();
const latin1Decoder = new TextDecoder('latin1');
const subtle = globalThis.crypto.subtle;

// ISO 32000-1 Table 23 standard 32-byte password padding string.
const PDF_PADDING = new Uint8Array([
  0x28, 0xbf, 0x4e, 0x5e, 0x4e, 0x75, 0x8a, 0x41,
  0x64, 0x00, 0x4e, 0x56, 0xff, 0xfa, 0x01, 0x08,
  0x2e, 0x2e, 0x00, 0xb6, 0xd0, 0x68, 0x3e, 0x80,
  0x2f, 0x0c, 0xa9, 0xfe, 0x64, 0x53, 0x69, 0x7a,
]);

// ---------- Byte & Hex Helpers ----------

function concatBytes(...arrays) {
  let len = 0;
  for (const a of arrays) len += a.length;
  const out = new Uint8Array(len);
  let pos = 0;
  for (const a of arrays) {
    out.set(a, pos);
    pos += a.length;
  }
  return out;
}

function bytesEqual(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

function bytesToHex(bytes) {
  let out = '';
  for (let i = 0; i < bytes.length; i++) out += bytes[i].toString(16).padStart(2, '0');
  return out.toUpperCase();
}

function hexToBytes(hex) {
  let clean = hex.replace(/\s+/g, '');
  if (clean.length % 2 === 1) clean += '0';
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  return out;
}

function randomBytes(length) {
  const out = new Uint8Array(length);
  globalThis.crypto.getRandomValues(out);
  return out;
}

function latin1Bytes(str) {
  const out = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) out[i] = str.charCodeAt(i) & 0xff;
  return out;
}

function padPasswordLatin1(password) {
  const raw = latin1Bytes(password || '');
  const out = new Uint8Array(32);
  const copyLen = Math.min(32, raw.length);
  out.set(raw.subarray(0, copyLen), 0);
  if (copyLen < 32) out.set(PDF_PADDING.subarray(0, 32 - copyLen), copyLen);
  return out;
}

function utf8Password(password) {
  return encoder.encode(password || '').subarray(0, 127);
}

// ---------- MD5 & RC4 (for decrypting legacy R=2/3/4 PDFs) ----------

const MD5_S = [
  7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,
  5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,
  4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,
  6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21,
];
const MD5_K = new Uint32Array(64);
for (let i = 0; i < 64; i++) MD5_K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000) >>> 0;

function md5(input) {
  const origLen = input.length;
  const padLen = ((56 - ((origLen + 1) % 64)) + 64) % 64;
  const buf = new Uint8Array(origLen + 1 + padLen + 8);
  buf.set(input, 0);
  buf[origLen] = 0x80;
  const view = new DataView(buf.buffer);
  const bitLen = origLen * 8;
  view.setUint32(buf.length - 8, bitLen >>> 0, true);
  view.setUint32(buf.length - 4, Math.floor(bitLen / 0x100000000) >>> 0, true);

  let a0 = 0x67452301;
  let b0 = 0xefcdab89;
  let c0 = 0x98badcfe;
  let d0 = 0x10325476;
  const M = new Uint32Array(16);

  for (let off = 0; off < buf.length; off += 64) {
    for (let i = 0; i < 16; i++) M[i] = view.getUint32(off + i * 4, true);
    let A = a0, B = b0, C = c0, D = d0;
    for (let i = 0; i < 64; i++) {
      let F, g;
      if (i < 16) { F = (B & C) | (~B & D); g = i; }
      else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) & 15; }
      else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) & 15; }
      else { F = C ^ (B | ~D); g = (7 * i) & 15; }
      F = (F + A + MD5_K[i] + M[g]) >>> 0;
      A = D; D = C; C = B;
      const s = MD5_S[i];
      B = (B + ((F << s) | (F >>> (32 - s)))) >>> 0;
    }
    a0 = (a0 + A) >>> 0;
    b0 = (b0 + B) >>> 0;
    c0 = (c0 + C) >>> 0;
    d0 = (d0 + D) >>> 0;
  }
  const out = new Uint8Array(16);
  const ov = new DataView(out.buffer);
  ov.setUint32(0, a0, true);
  ov.setUint32(4, b0, true);
  ov.setUint32(8, c0, true);
  ov.setUint32(12, d0, true);
  return out;
}

function rc4(key, data) {
  const S = new Uint8Array(256);
  for (let i = 0; i < 256; i++) S[i] = i;
  let j = 0;
  for (let i = 0; i < 256; i++) {
    j = (j + S[i] + key[i % key.length]) & 255;
    const t = S[i]; S[i] = S[j]; S[j] = t;
  }
  const out = new Uint8Array(data.length);
  let i = 0;
  j = 0;
  for (let k = 0; k < data.length; k++) {
    i = (i + 1) & 255;
    j = (j + S[i]) & 255;
    const t = S[i]; S[i] = S[j]; S[j] = t;
    out[k] = data[k] ^ S[(S[i] + S[j]) & 255];
  }
  return out;
}

// ---------- Web Crypto SHA & AES Helpers ----------

async function digest(algo, data) {
  return new Uint8Array(await subtle.digest(algo, data));
}

async function aesCbcEncryptNoPad(keyBytes, iv, plaintext) {
  // Web Crypto always adds a 16-byte PKCS#7 padding block; slice to input length.
  const key = await subtle.importKey('raw', keyBytes, 'AES-CBC', false, ['encrypt']);
  const full = new Uint8Array(await subtle.encrypt({ name: 'AES-CBC', iv }, key, plaintext));
  return full.subarray(0, plaintext.length);
}

async function aesCbcEncryptPadded(key, plaintext) {
  const iv = randomBytes(16);
  const ct = new Uint8Array(await subtle.encrypt({ name: 'AES-CBC', iv }, key, plaintext));
  return concatBytes(iv, ct);
}

async function aesCbcDecryptNoPad(keyBytes, iv, ciphertext) {
  // Append an encrypted PKCS#7 block of 16x0x10 so Web Crypto accepts unpadded ciphertext.
  const key = await subtle.importKey('raw', keyBytes, 'AES-CBC', false, ['encrypt', 'decrypt']);
  const lastBlock = ciphertext.subarray(ciphertext.length - 16);
  const padPlain = new Uint8Array(16).fill(16);
  const padEnc = new Uint8Array(await subtle.encrypt({ name: 'AES-CBC', iv: lastBlock }, key, padPlain));
  const combined = concatBytes(ciphertext, padEnc.subarray(0, 16));
  const plain = new Uint8Array(await subtle.decrypt({ name: 'AES-CBC', iv }, key, combined));
  return plain.subarray(0, ciphertext.length);
}

async function aesCbcDecryptPadded(keyBytes, data) {
  if (data.length < 16) return new Uint8Array(0);
  if (data.length === 16) return new Uint8Array(0);
  const iv = data.subarray(0, 16);
  const ct = data.subarray(16);
  if (ct.length % 16 !== 0) {
    // Truncated/unaligned stream fallback: decrypt full blocks only.
    const aligned = ct.subarray(0, ct.length - (ct.length % 16));
    if (!aligned.length) return new Uint8Array(0);
    return aesCbcDecryptNoPad(keyBytes, iv, aligned);
  }
  const key = await subtle.importKey('raw', keyBytes, 'AES-CBC', false, ['decrypt']);
  try {
    return new Uint8Array(await subtle.decrypt({ name: 'AES-CBC', iv }, key, ct));
  } catch {
    return aesCbcDecryptNoPad(keyBytes, iv, ct);
  }
}

// ISO 32000-2 Algorithm 2.B (PDF 2.0, R=6 password hash).
async function alg2B(passwordBytes, saltBytes, userKeyBytes) {
  let K = await digest('SHA-256', concatBytes(passwordBytes, saltBytes, userKeyBytes));
  let round = 0;
  while (true) {
    const unit = concatBytes(passwordBytes, K, userKeyBytes);
    const K1 = new Uint8Array(unit.length * 64);
    for (let i = 0; i < 64; i++) K1.set(unit, i * unit.length);
    const E = await aesCbcEncryptNoPad(K.subarray(0, 16), K.subarray(16, 32), K1);
    let mod = 0;
    for (let i = 0; i < 16; i++) mod = (mod * 256 + E[i]) % 3;
    if (mod === 0) K = await digest('SHA-256', E);
    else if (mod === 1) K = await digest('SHA-384', E);
    else K = await digest('SHA-512', E);
    round++;
    if (round >= 64 && E[E.length - 1] <= round - 32) break;
  }
  return K.subarray(0, 32);
}

// ---------- Permissions ----------

export function computePermissionBits({
  print = true,
  copy = true,
  modify = false,
} = {}) {
  let p = 0xfffff0c0;
  p |= 1 << 9; // Accessibility extraction (recommended enabled)
  if (print) {
    p |= (1 << 2) | (1 << 11); // Low + high quality print
  }
  if (copy) {
    p |= 1 << 4;
  }
  if (modify) {
    p |= (1 << 3) | (1 << 5) | (1 << 8) | (1 << 10);
  }
  return p | 0;
}

// ---------- Public: Detect Encryption ----------

export function hasEncryptionMarker(bytes) {
  try {
    const { trailer } = parseXrefAndTrailer(bytes);
    if (trailer.size > 0) return trailer.has('/Encrypt');
  } catch {
    // Fall back to pattern check if xref table cannot be parsed.
  }
  const sample = latin1Decoder.decode(bytes);
  return /\/Encrypt\s+(\d+\s+\d+\s+R|<<)/.test(sample);
}

// ---------- Public: Protect PDF (ISO 32000-2 AES-256, V=5, R=6) ----------

export async function protectPdf(bytes, {
  userPassword,
  ownerPassword = '',
  permissions = { print: true, copy: true, modify: false },
} = {}) {
  if (!userPassword) throw new Error('Enter a password to protect this PDF.');
  if (hasEncryptionMarker(bytes)) {
    throw new Error('This PDF is already password-protected. Use Unlock PDF first.');
  }

  let doc;
  try {
    doc = await PDFDocument.load(bytes, { updateMetadata: false });
  } catch (err) {
    if (/encrypt/i.test(err?.message || '')) {
      throw new Error('This PDF is already password-protected. Use Unlock PDF first.');
    }
    throw err;
  }

  const fek = randomBytes(32);
  const fekKey = await subtle.importKey('raw', fek, 'AES-CBC', false, ['encrypt']);
  const zeroIv = new Uint8Array(16);

  const uPwd = utf8Password(userPassword);
  const oPwd = utf8Password(ownerPassword || bytesToHex(randomBytes(16)));

  const uValSalt = randomBytes(8);
  const uKeySalt = randomBytes(8);
  const oValSalt = randomBytes(8);
  const oKeySalt = randomBytes(8);

  // Algorithm 8: U & UE
  const uHash = await alg2B(uPwd, uValSalt, new Uint8Array(0));
  const U = concatBytes(uHash, uValSalt, uKeySalt);
  const ueKey = await alg2B(uPwd, uKeySalt, new Uint8Array(0));
  const UE = await aesCbcEncryptNoPad(ueKey, zeroIv, fek);

  // Algorithm 9: O & OE
  const oHash = await alg2B(oPwd, oValSalt, U);
  const O = concatBytes(oHash, oValSalt, oKeySalt);
  const oeKey = await alg2B(oPwd, oKeySalt, U);
  const OE = await aesCbcEncryptNoPad(oeKey, zeroIv, fek);

  // Algorithm 10: Perms (AES-256-ECB on 16-byte block = CBC no-pad with zero IV)
  const permBits = computePermissionBits(permissions);
  const permsPlain = new Uint8Array(16);
  const pv = new DataView(permsPlain.buffer);
  pv.setInt32(0, permBits, true);
  permsPlain[4] = 0xff; permsPlain[5] = 0xff; permsPlain[6] = 0xff; permsPlain[7] = 0xff;
  permsPlain[8] = 0x54; // 'T' (EncryptMetadata = true)
  permsPlain[9] = 0x61; permsPlain[10] = 0x64; permsPlain[11] = 0x62; // 'adb'
  permsPlain.set(randomBytes(4), 12);
  const Perms = await aesCbcEncryptNoPad(fek, zeroIv, permsPlain);

  // Encrypt all indirect objects (strings + streams).
  async function encryptValue(value) {
    if (value instanceof PDFString || value instanceof PDFHexString) {
      const raw = value.asBytes();
      if (raw.length === 0) return PDFHexString.of('');
      const enc = await aesCbcEncryptPadded(fekKey, raw);
      return PDFHexString.of(bytesToHex(enc));
    }
    if (value instanceof PDFArray) {
      for (let i = 0; i < value.size(); i++) {
        const item = value.get(i);
        const updated = await encryptValue(item);
        if (updated !== item) value.set(i, updated);
      }
      return value;
    }
    if (value instanceof PDFDict) {
      for (const [k, v] of value.entries()) {
        const updated = await encryptValue(v);
        if (updated !== v) value.set(k, updated);
      }
      return value;
    }
    return value;
  }

  for (const [, obj] of doc.context.enumerateIndirectObjects()) {
    if (obj instanceof PDFRawStream) {
      const type = obj.dict.get(PDFName.of('Type'));
      if (type && (type.toString() === '/XRef' || type.toString() === '/ObjStm')) continue;
      await encryptValue(obj.dict);
      const raw = obj.contents;
      const enc = raw.length > 0 ? await aesCbcEncryptPadded(fekKey, raw) : new Uint8Array(0);
      obj.contents = enc;
      obj.dict.set(PDFName.of('Length'), PDFNumber.of(enc.length));
    } else if (obj instanceof PDFDict || obj instanceof PDFArray || obj instanceof PDFString || obj instanceof PDFHexString) {
      await encryptValue(obj);
    }
  }

  // Register /Encrypt dictionary (unencrypted!).
  const stdCf = doc.context.obj({
    AuthEvent: PDFName.of('DocOpen'),
    CFM: PDFName.of('AESV3'),
    Length: PDFNumber.of(32),
  });
  const cf = doc.context.obj({ StdCF: stdCf });
  const encryptDict = doc.context.obj({
    Filter: PDFName.of('Standard'),
    V: PDFNumber.of(5),
    R: PDFNumber.of(6),
    Length: PDFNumber.of(256),
    CF: cf,
    StmF: PDFName.of('StdCF'),
    StrF: PDFName.of('StdCF'),
    P: PDFNumber.of(permBits),
    EncryptMetadata: PDFBool.True,
    O: PDFHexString.of(bytesToHex(O)),
    U: PDFHexString.of(bytesToHex(U)),
    OE: PDFHexString.of(bytesToHex(OE)),
    UE: PDFHexString.of(bytesToHex(UE)),
    Perms: PDFHexString.of(bytesToHex(Perms)),
  });
  const encryptRef = doc.context.register(encryptDict);
  doc.context.trailerInfo.Encrypt = encryptRef;

  const fileId = bytesToHex(randomBytes(16));
  const idArray = doc.context.obj([PDFHexString.of(fileId), PDFHexString.of(fileId)]);
  doc.context.trailerInfo.ID = idArray;

  return new Uint8Array(await doc.save({ useObjectStreams: false }));
}

// ---------- PDF Low-Level Tokenizer & Parser (for Lossless Unlock) ----------

function isWhite(c) {
  return c === 0 || c === 9 || c === 10 || c === 12 || c === 13 || c === 32;
}
function isDelim(c) {
  return c === 40 || c === 41 || c === 60 || c === 62 || c === 91 || c === 93 || c === 123 || c === 125 || c === 47 || c === 37;
}

function skipWsAndComments(data, pos) {
  const n = data.length;
  while (pos < n) {
    const c = data[pos];
    if (isWhite(c)) { pos++; continue; }
    if (c === 37) { // %
      while (pos < n && data[pos] !== 10 && data[pos] !== 13) pos++;
      continue;
    }
    break;
  }
  return pos;
}

function readToken(data, pos) {
  pos = skipWsAndComments(data, pos);
  if (pos >= data.length) return null;
  const start = pos;
  const c = data[pos];
  if (c === 60 && data[pos + 1] === 60) return { type: '<<', start, end: pos + 2 };
  if (c === 62 && data[pos + 1] === 62) return { type: '>>', start, end: pos + 2 };
  if (c === 40) { // literal string (...)
    let depth = 1;
    pos++;
    while (pos < data.length && depth > 0) {
      const ch = data[pos++];
      if (ch === 92) { pos++; continue; } // backslash escape
      if (ch === 40) depth++;
      else if (ch === 41) depth--;
    }
    return { type: 'str', start, end: pos };
  }
  if (c === 60) { // hex string <...>
    pos++;
    while (pos < data.length && data[pos] !== 62) pos++;
    if (pos < data.length) pos++;
    return { type: 'hex', start, end: pos };
  }
  if (c === 91 || c === 93 || c === 123 || c === 125) {
    return { type: String.fromCharCode(c), start, end: pos + 1 };
  }
  if (c === 47) { // /Name
    pos++;
    while (pos < data.length && !isWhite(data[pos]) && !isDelim(data[pos])) pos++;
    return { type: 'name', value: latin1Decoder.decode(data.subarray(start, pos)), start, end: pos };
  }
  while (pos < data.length && !isWhite(data[pos]) && !isDelim(data[pos])) pos++;
  return { type: 'word', value: latin1Decoder.decode(data.subarray(start, pos)), start, end: pos };
}

function decodeLiteralStringBytes(rawWithParens) {
  const bytes = [];
  let i = 1;
  const end = rawWithParens.length - 1;
  while (i < end) {
    const c = rawWithParens[i++];
    if (c === 92 && i < end) {
      const next = rawWithParens[i++];
      if (next === 110) bytes.push(10);      // \n
      else if (next === 114) bytes.push(13); // \r
      else if (next === 116) bytes.push(9);  // \t
      else if (next === 98) bytes.push(8);   // \b
      else if (next === 102) bytes.push(12); // \f
      else if (next === 13) { if (i < end && rawWithParens[i] === 10) i++; } // line cont
      else if (next === 10) { /* line cont */ }
      else if (next >= 48 && next <= 55) { // octal \ddd
        let oct = next - 48;
        for (let k = 0; k < 2 && i < end && rawWithParens[i] >= 48 && rawWithParens[i] <= 55; k++) {
          oct = oct * 8 + (rawWithParens[i++] - 48);
        }
        bytes.push(oct & 0xff);
      } else {
        bytes.push(next);
      }
    } else if (c === 13) {
      if (i < end && rawWithParens[i] === 10) i++;
      bytes.push(10);
    } else {
      bytes.push(c);
    }
  }
  return new Uint8Array(bytes);
}

function decodeHexStringBytes(rawWithAngles) {
  const text = latin1Decoder.decode(rawWithAngles.subarray(1, rawWithAngles.length - 1));
  return hexToBytes(text);
}

function parseSimpleDict(data, startPos) {
  // Returns { map: Map<name, any>, end }
  let pos = skipWsAndComments(data, startPos);
  const open = readToken(data, pos);
  if (!open || open.type !== '<<') return null;
  pos = open.end;
  const map = new Map();
  while (pos < data.length) {
    const keyTok = readToken(data, pos);
    if (!keyTok || keyTok.type === '>>') return { map, end: keyTok ? keyTok.end : pos };
    if (keyTok.type !== 'name') { pos = keyTok.end; continue; }
    const val = parseSimpleValue(data, keyTok.end);
    if (!val) break;
    map.set(keyTok.value, val.value);
    pos = val.end;
  }
  return { map, end: pos };
}

function parseSimpleValue(data, startPos) {
  const tok = readToken(data, startPos);
  if (!tok) return null;
  if (tok.type === '<<') {
    const d = parseSimpleDict(data, tok.start);
    return { value: d.map, end: d.end };
  }
  if (tok.type === '[') {
    const arr = [];
    let pos = tok.end;
    while (pos < data.length) {
      const next = readToken(data, pos);
      if (!next || next.type === ']') return { value: arr, end: next ? next.end : pos };
      const v = parseSimpleValue(data, next.start);
      if (!v) break;
      arr.push(v.value);
      pos = v.end;
    }
    return { value: arr, end: pos };
  }
  if (tok.type === 'name') return { value: tok.value, end: tok.end };
  if (tok.type === 'str') return { value: decodeLiteralStringBytes(data.subarray(tok.start, tok.end)), end: tok.end };
  if (tok.type === 'hex') return { value: decodeHexStringBytes(data.subarray(tok.start, tok.end)), end: tok.end };
  if (tok.type === 'word') {
    if (/^-?\d+$/.test(tok.value)) {
      const t2 = readToken(data, tok.end);
      if (t2 && t2.type === 'word' && /^\d+$/.test(t2.value)) {
        const t3 = readToken(data, t2.end);
        if (t3 && t3.type === 'word' && t3.value === 'R') {
          return { value: { ref: Number(tok.value), gen: Number(t2.value) }, end: t3.end };
        }
      }
      return { value: Number(tok.value), end: tok.end };
    }
    if (tok.value === 'true') return { value: true, end: tok.end };
    if (tok.value === 'false') return { value: false, end: tok.end };
    if (tok.value === 'null') return { value: null, end: tok.end };
    return { value: tok.value, end: tok.end };
  }
  return { value: null, end: tok.end };
}

function pngUnpredict(data, columns, predictor) {
  if (predictor < 10) return data;
  const rowLen = columns + 1;
  const rows = Math.floor(data.length / rowLen);
  const out = new Uint8Array(rows * columns);
  for (let r = 0; r < rows; r++) {
    const filter = data[r * rowLen];
    const srcOff = r * rowLen + 1;
    const dstOff = r * columns;
    const prevOff = dstOff - columns;
    for (let i = 0; i < columns; i++) {
      const raw = data[srcOff + i];
      const left = i > 0 ? out[dstOff + i - 1] : 0;
      const up = r > 0 ? out[prevOff + i] : 0;
      const upLeft = r > 0 && i > 0 ? out[prevOff + i - 1] : 0;
      let val = raw;
      if (filter === 1) val = raw + left;
      else if (filter === 2) val = raw + up;
      else if (filter === 3) val = raw + ((left + up) >> 1);
      else if (filter === 4) {
        const p = left + up - upLeft;
        const pa = Math.abs(p - left);
        const pb = Math.abs(p - up);
        const pc = Math.abs(p - upLeft);
        const pr = pa <= pb && pa <= pc ? left : pb <= pc ? up : upLeft;
        val = raw + pr;
      }
      out[dstOff + i] = val & 0xff;
    }
  }
  return out;
}

function inflateStream(dict, raw) {
  const filter = dict.get('/Filter');
  const isFlate = filter === '/FlateDecode' || (Array.isArray(filter) && filter[0] === '/FlateDecode');
  if (!isFlate) return raw;
  const inflated = unzlibSync(raw);
  const parms = dict.get('/DecodeParms');
  const dp = parms instanceof Map ? parms : (Array.isArray(parms) && parms[0] instanceof Map ? parms[0] : null);
  const predictor = dp?.get('/Predictor') || 1;
  const columns = dp?.get('/Columns') || 1;
  if (predictor >= 10) return pngUnpredict(inflated, columns, predictor);
  return inflated;
}

function readStreamFromObject(data, dictEnd, resolveLength) {
  let pos = skipWsAndComments(data, dictEnd);
  const kw = readToken(data, pos);
  if (!kw || kw.type !== 'word' || kw.value !== 'stream') return null;
  pos = kw.end;
  if (data[pos] === 13 && data[pos + 1] === 10) pos += 2;
  else if (data[pos] === 10 || data[pos] === 13) pos += 1;
  const dataStart = pos;
  const declaredLen = resolveLength();
  let dataEnd = -1;
  if (typeof declaredLen === 'number' && declaredLen >= 0 && dataStart + declaredLen <= data.length) {
    dataEnd = dataStart + declaredLen;
  } else {
    const endMarker = encoder.encode('endstream');
    for (let i = dataStart; i <= data.length - endMarker.length; i++) {
      let ok = true;
      for (let j = 0; j < endMarker.length; j++) {
        if (data[i + j] !== endMarker[j]) { ok = false; break; }
      }
      if (ok) {
        let e = i;
        if (e >= 2 && data[e - 2] === 13 && data[e - 1] === 10) e -= 2;
        else if (e >= 1 && (data[e - 1] === 10 || data[e - 1] === 13)) e -= 1;
        dataEnd = e;
        break;
      }
    }
  }
  if (dataEnd < dataStart) return null;
  return { start: dataStart, end: dataEnd, bytes: data.subarray(dataStart, dataEnd) };
}

function readIntBE(bytes, off, len) {
  let v = 0;
  for (let i = 0; i < len; i++) v = v * 256 + bytes[off + i];
  return v;
}

function findLastStartXref(bytes) {
  const tailStart = Math.max(0, bytes.length - 4096);
  const tail = latin1Decoder.decode(bytes.subarray(tailStart));
  const m = [...tail.matchAll(/startxref\s+(\d+)/g)];
  if (!m.length) return -1;
  return Number(m[m.length - 1][1]);
}

function parseXrefAndTrailer(bytes) {
  const entries = new Map(); // objNum -> { type: 1|2, offset|objStm, gen|index }
  const trailer = new Map();
  const visited = new Set();

  function parseAt(offset) {
    if (offset < 0 || offset >= bytes.length || visited.has(offset)) return;
    visited.add(offset);
    let pos = skipWsAndComments(bytes, offset);
    const first = readToken(bytes, pos);
    if (!first) return;

    if (first.type === 'word' && first.value === 'xref') {
      pos = first.end;
      while (pos < bytes.length) {
        const t = readToken(bytes, pos);
        if (!t || (t.type === 'word' && t.value === 'trailer')) {
          if (t) {
            const d = parseSimpleDict(bytes, t.end);
            if (d) {
              for (const [k, v] of d.map) {
                if (!trailer.has(k)) trailer.set(k, v);
              }
              const prev = d.map.get('/Prev');
              if (typeof prev === 'number') parseAt(prev);
            }
          }
          break;
        }
        const startObj = Number(t.value);
        const cntTok = readToken(bytes, t.end);
        const count = Number(cntTok.value);
        pos = cntTok.end;
        for (let i = 0; i < count; i++) {
          const offTok = readToken(bytes, pos);
          const genTok = readToken(bytes, offTok.end);
          const flagTok = readToken(bytes, genTok.end);
          pos = flagTok.end;
          const objNum = startObj + i;
          if (!entries.has(objNum)) {
            if (flagTok.value === 'n') {
              entries.set(objNum, { type: 1, offset: Number(offTok.value), gen: Number(genTok.value) });
            } else {
              entries.set(objNum, { type: 0, offset: Number(offTok.value), gen: Number(genTok.value) });
            }
          }
        }
      }
      return;
    }

    // XRef stream: `N G obj << ... >> stream ... endstream`
    const genTok = readToken(bytes, first.end);
    const objKw = genTok ? readToken(bytes, genTok.end) : null;
    if (objKw && objKw.type === 'word' && objKw.value === 'obj') {
      const d = parseSimpleDict(bytes, objKw.end);
      if (d && d.map.get('/Type') === '/XRef') {
        for (const [k, v] of d.map) {
          if (!trailer.has(k)) trailer.set(k, v);
        }
        const st = readStreamFromObject(bytes, d.end, () => {
          const len = d.map.get('/Length');
          return typeof len === 'number' ? len : null;
        });
        if (st) {
          const raw = inflateStream(d.map, st.bytes);
          const W = d.map.get('/W') || [1, 2, 1];
          const size = d.map.get('/Size') || 0;
          const indexArr = d.map.get('/Index') || [0, size];
          const stride = W[0] + W[1] + W[2];
          let p = 0;
          for (let k = 0; k < indexArr.length; k += 2) {
            const startObj = indexArr[k];
            const count = indexArr[k + 1];
            for (let i = 0; i < count && p + stride <= raw.length; i++, p += stride) {
              const f0 = W[0] ? readIntBE(raw, p, W[0]) : 1;
              const f1 = W[1] ? readIntBE(raw, p + W[0], W[1]) : 0;
              const f2 = W[2] ? readIntBE(raw, p + W[0] + W[1], W[2]) : 0;
              const objNum = startObj + i;
              if (!entries.has(objNum)) {
                if (f0 === 0) entries.set(objNum, { type: 0, offset: f1, gen: f2 });
                else if (f0 === 1) entries.set(objNum, { type: 1, offset: f1, gen: f2 });
                else if (f0 === 2) entries.set(objNum, { type: 2, objStm: f1, index: f2 });
              }
            }
          }
        }
        const prev = d.map.get('/Prev');
        if (typeof prev === 'number') parseAt(prev);
      }
    }
  }

  const startOffset = findLastStartXref(bytes);
  if (startOffset >= 0) parseAt(startOffset);
  return { entries, trailer };
}

function getObjectAt(bytes, offset) {
  let pos = skipWsAndComments(bytes, offset);
  const numTok = readToken(bytes, pos);
  const genTok = numTok ? readToken(bytes, numTok.end) : null;
  const kwTok = genTok ? readToken(bytes, genTok.end) : null;
  if (!kwTok || kwTok.value !== 'obj') return null;
  return {
    objNum: Number(numTok.value),
    genNum: Number(genTok.value),
    bodyStart: skipWsAndComments(bytes, kwTok.end),
  };
}

function resolveSimpleValue(bytes, entries, val) {
  if (!val || typeof val !== 'object' || !('ref' in val)) return val;
  const entry = entries.get(val.ref);
  if (!entry || entry.type !== 1) return null;
  const obj = getObjectAt(bytes, entry.offset);
  if (!obj) return null;
  const parsed = parseSimpleValue(bytes, obj.bodyStart);
  return parsed ? parsed.value : null;
}

function findObjectEnd(bytes, bodyStart, dictEnd, hasStream, resolveLength) {
  if (hasStream) {
    const st = readStreamFromObject(bytes, dictEnd, resolveLength);
    if (!st) return null;
    const kw = readToken(bytes, skipWsAndComments(bytes, st.end));
    let pos = kw && kw.value === 'endstream' ? kw.end : st.end;
    const endObj = readToken(bytes, pos);
    return {
      dictEnd,
      stream: st,
      bodyEnd: pos,
      end: endObj && endObj.value === 'endobj' ? endObj.end : pos,
    };
  }
  const target = encoder.encode('endobj');
  let pos = bodyStart;
  while (pos < bytes.length) {
    const tok = readToken(bytes, pos);
    if (!tok) break;
    if (tok.type === 'word' && tok.value === 'endobj') {
      return { dictEnd: null, stream: null, bodyEnd: tok.start, end: tok.end };
    }
    pos = tok.end;
  }
  // Fallback byte scan
  for (let i = bodyStart; i <= bytes.length - target.length; i++) {
    let ok = true;
    for (let j = 0; j < target.length; j++) if (bytes[i + j] !== target[j]) { ok = false; break; }
    if (ok) return { dictEnd: null, stream: null, bodyEnd: i, end: i + target.length };
  }
  return null;
}

// ---------- Key Derivation for Unlock (R=2, 3, 4, 5, 6) ----------

function deriveLegacyKey(passwordBytes, O, P, id0, R, keyLenBytes, encryptMetadata) {
  const pBytes = new Uint8Array(4);
  new DataView(pBytes.buffer).setInt32(0, P | 0, true);
  const parts = [passwordBytes, O.subarray(0, 32), pBytes, id0];
  if (R >= 4 && !encryptMetadata) parts.push(new Uint8Array([0xff, 0xff, 0xff, 0xff]));
  let hash = md5(concatBytes(...parts));
  if (R >= 3) {
    for (let i = 0; i < 50; i++) hash = md5(hash.subarray(0, keyLenBytes));
  }
  return hash.subarray(0, keyLenBytes);
}

function verifyLegacyUser(key, U, id0, R) {
  if (R === 2) {
    const enc = rc4(key, PDF_PADDING);
    return bytesEqual(enc, U.subarray(0, 32));
  }
  let val = md5(concatBytes(PDF_PADDING, id0));
  for (let i = 0; i <= 19; i++) {
    const k = new Uint8Array(key.length);
    for (let j = 0; j < key.length; j++) k[j] = key[j] ^ i;
    val = rc4(k, val);
  }
  return bytesEqual(val.subarray(0, 16), U.subarray(0, 16));
}

function deriveLegacyUserFromOwner(ownerPwdBytes, O, R, keyLenBytes) {
  let hash = md5(ownerPwdBytes);
  if (R >= 3) {
    for (let i = 0; i < 50; i++) hash = md5(hash);
  }
  const baseKey = hash.subarray(0, keyLenBytes);
  let val = O.subarray(0, 32);
  if (R === 2) {
    return rc4(baseKey, val);
  }
  for (let i = 19; i >= 0; i--) {
    const k = new Uint8Array(baseKey.length);
    for (let j = 0; j < baseKey.length; j++) k[j] = baseKey[j] ^ i;
    val = rc4(k, val);
  }
  return val;
}

function legacyObjectKey(fileKey, objNum, genNum, isAes) {
  const extra = new Uint8Array(5);
  extra[0] = objNum & 0xff;
  extra[1] = (objNum >>> 8) & 0xff;
  extra[2] = (objNum >>> 16) & 0xff;
  extra[3] = genNum & 0xff;
  extra[4] = (genNum >>> 8) & 0xff;
  const input = isAes
    ? concatBytes(fileKey, extra, new Uint8Array([0x73, 0x41, 0x6c, 0x54])) // 'sAlT'
    : concatBytes(fileKey, extra);
  const hash = md5(input);
  return hash.subarray(0, Math.min(16, fileKey.length + 5));
}

async function resolveFileEncryptionKey(enc, id0, password) {
  const V = enc.get('/V') || 0;
  const R = enc.get('/R') || 0;
  const P = enc.get('/P') || 0;
  const O = enc.get('/O');
  const U = enc.get('/U');
  const encryptMetadata = enc.has('/EncryptMetadata') ? Boolean(enc.get('/EncryptMetadata')) : true;

  if (!O || !U) throw new Error('This PDF has an invalid encryption dictionary.');

  let strMethod = R >= 4 ? 'RC4' : 'RC4';
  let stmMethod = 'RC4';
  if (V === 4 || V === 5) {
    const cf = enc.get('/CF');
    const getMethod = (name) => {
      if (!name || name === '/Identity') return 'NONE';
      const dict = cf instanceof Map ? cf.get(name) : null;
      const cfm = dict instanceof Map ? dict.get('/CFM') : null;
      if (cfm === '/AESV3') return 'AES256';
      if (cfm === '/AESV2') return 'AES128';
      if (cfm === '/V2') return 'RC4';
      return V === 5 ? 'AES256' : 'RC4';
    };
    strMethod = getMethod(enc.get('/StrF'));
    stmMethod = getMethod(enc.get('/StmF'));
  }

  // R=5 & R=6 (AES-256)
  if (R === 5 || R === 6) {
    const OE = enc.get('/OE');
    const UE = enc.get('/UE');
    if (!OE || !UE) throw new Error('This PDF is missing AES-256 encryption keys.');
    const candidates = [password, ''];
    for (const pwd of candidates) {
      const pBytes = utf8Password(pwd);
      const uValSalt = U.subarray(32, 40);
      const uKeySalt = U.subarray(40, 48);
      const oValSalt = O.subarray(32, 40);
      const oKeySalt = O.subarray(40, 48);
      const zeroIv = new Uint8Array(16);

      // Check user password
      const uHash = R === 6
        ? await alg2B(pBytes, uValSalt, new Uint8Array(0))
        : await digest('SHA-256', concatBytes(pBytes, uValSalt));
      if (bytesEqual(uHash, U.subarray(0, 32))) {
        const key = R === 6
          ? await alg2B(pBytes, uKeySalt, new Uint8Array(0))
          : await digest('SHA-256', concatBytes(pBytes, uKeySalt));
        const fek = await aesCbcDecryptNoPad(key, zeroIv, UE.subarray(0, 32));
        return { fek, R, V, strMethod: 'AES256', stmMethod: 'AES256', encryptMetadata };
      }

      // Check owner password
      const oHash = R === 6
        ? await alg2B(pBytes, oValSalt, U.subarray(0, 48))
        : await digest('SHA-256', concatBytes(pBytes, oValSalt, U.subarray(0, 48)));
      if (bytesEqual(oHash, O.subarray(0, 32))) {
        const key = R === 6
          ? await alg2B(pBytes, oKeySalt, U.subarray(0, 48))
          : await digest('SHA-256', concatBytes(pBytes, oKeySalt, U.subarray(0, 48)));
        const fek = await aesCbcDecryptNoPad(key, zeroIv, OE.subarray(0, 32));
        return { fek, R, V, strMethod: 'AES256', stmMethod: 'AES256', encryptMetadata };
      }
    }
    throw new Error('Incorrect password. Please try again.');
  }

  // R=2, R=3, R=4 (RC4 / AES-128)
  if (R >= 2 && R <= 4) {
    const bitLen = V === 1 ? 40 : (enc.get('/Length') || 128);
    const keyLenBytes = Math.max(5, Math.min(16, Math.floor(bitLen / 8)));
    const id = id0 || new Uint8Array(0);
    const candidates = [password, ''];
    for (const pwd of candidates) {
      const pBytes = padPasswordLatin1(pwd);
      const uKey = deriveLegacyKey(pBytes, O, P, id, R, keyLenBytes, encryptMetadata);
      if (verifyLegacyUser(uKey, U, id, R)) {
        return { fek: uKey, R, V, strMethod, stmMethod, encryptMetadata };
      }
      const recoveredUser = deriveLegacyUserFromOwner(pBytes, O, R, keyLenBytes);
      const oKey = deriveLegacyKey(recoveredUser, O, P, id, R, keyLenBytes, encryptMetadata);
      if (verifyLegacyUser(oKey, U, id, R)) {
        return { fek: oKey, R, V, strMethod, stmMethod, encryptMetadata };
      }
    }
    throw new Error('Incorrect password. Please try again.');
  }

  throw new Error('This PDF uses an unsupported encryption version (R=' + R + ').');
}

async function decryptBuffer(data, method, fek, objNum, genNum) {
  if (!data.length || method === 'NONE') return data;
  if (method === 'AES256') return aesCbcDecryptPadded(fek, data);
  const key = legacyObjectKey(fek, objNum, genNum, method === 'AES128');
  if (method === 'AES128') return aesCbcDecryptPadded(key, data);
  return rc4(key, data);
}

async function decryptPdfSliceStrings(slice, method, fek, objNum, genNum) {
  if (method === 'NONE') return slice;
  const chunks = [];
  let cursor = 0;
  let pos = 0;
  while (pos < slice.length) {
    const tok = readToken(slice, pos);
    if (!tok) break;
    if (tok.type === 'str' || tok.type === 'hex') {
      const raw = tok.type === 'str'
        ? decodeLiteralStringBytes(slice.subarray(tok.start, tok.end))
        : decodeHexStringBytes(slice.subarray(tok.start, tok.end));
      const dec = await decryptBuffer(raw, method, fek, objNum, genNum);
      chunks.push(slice.subarray(cursor, tok.start));
      chunks.push(encoder.encode('<' + bytesToHex(dec) + '>'));
      cursor = tok.end;
    }
    pos = tok.end;
  }
  if (!chunks.length) return slice;
  chunks.push(slice.subarray(cursor));
  return concatBytes(...chunks);
}

// ---------- Public: Unlock PDF (Lossless Decryption) ----------

export async function unlockPdf(bytes, password) {
  if (!hasEncryptionMarker(bytes)) {
    throw new Error('This PDF is not password-protected.');
  }
  const { entries, trailer } = parseXrefAndTrailer(bytes);
  const encRef = trailer.get('/Encrypt');
  if (!encRef) throw new Error('This PDF is not password-protected.');

  const encObjNum = typeof encRef === 'object' && 'ref' in encRef ? encRef.ref : -1;
  const encDict = resolveSimpleValue(bytes, entries, encRef);
  if (!(encDict instanceof Map)) throw new Error('Could not read the PDF encryption settings.');
  if (encDict.get('/Filter') && encDict.get('/Filter') !== '/Standard') {
    throw new Error('Only standard password-protected PDFs can be unlocked locally.');
  }

  const idArr = trailer.get('/ID');
  const id0 = Array.isArray(idArr) && idArr[0] instanceof Uint8Array ? idArr[0] : new Uint8Array(0);
  const cryptoInfo = await resolveFileEncryptionKey(encDict, id0, password);

  // Collect all decrypted indirect objects: Map<objNum, { gen, bytes }>
  const outObjects = new Map();

  for (const [objNum, entry] of entries) {
    if (entry.type !== 1 || objNum === encObjNum) continue;
    const obj = getObjectAt(bytes, entry.offset);
    if (!obj) continue;

    // Peek if object starts with a dict (possibly followed by stream).
    const firstTok = readToken(bytes, obj.bodyStart);
    if (firstTok && firstTok.type === '<<') {
      const dictParsed = parseSimpleDict(bytes, firstTok.start);
      if (!dictParsed) continue;
      const objType = dictParsed.map.get('/Type');
      if (objType === '/XRef') continue;

      const afterDict = readToken(bytes, skipWsAndComments(bytes, dictParsed.end));
      const isStream = afterDict && afterDict.type === 'word' && afterDict.value === 'stream';

      if (isStream) {
        const st = readStreamFromObject(bytes, dictParsed.end, () => {
          const l = resolveSimpleValue(bytes, entries, dictParsed.map.get('/Length'));
          return typeof l === 'number' ? l : null;
        });
        if (!st) continue;

        const skipMeta = objType === '/Metadata' && !cryptoInfo.encryptMetadata;
        const decStream = skipMeta
          ? st.bytes
          : await decryptBuffer(st.bytes, cryptoInfo.stmMethod, cryptoInfo.fek, obj.objNum, obj.genNum);

        // Unpack encrypted Object Streams (/Type /ObjStm) into plain indirect objects.
        if (objType === '/ObjStm') {
          try {
            const inflated = inflateStream(dictParsed.map, decStream);
            const count = dictParsed.map.get('/N') || 0;
            const firstOffset = dictParsed.map.get('/First') || 0;
            const headerText = latin1Decoder.decode(inflated.subarray(0, firstOffset)).trim();
            const nums = headerText.split(/\s+/).map(Number);
            for (let i = 0; i < count && i * 2 + 1 < nums.length; i++) {
              const innerNum = nums[i * 2];
              const relOff = nums[i * 2 + 1];
              const nextRelOff = i + 1 < count ? nums[(i + 1) * 2 + 1] : inflated.length - firstOffset;
              const innerBody = inflated.subarray(firstOffset + relOff, firstOffset + nextRelOff);
              if (innerNum !== encObjNum) {
                outObjects.set(innerNum, { gen: 0, bytes: innerBody });
              }
            }
          } catch {
            // Skip malformed object stream
          }
          continue;
        }

        const rawDict = bytes.subarray(obj.bodyStart, dictParsed.end);
        const decDict = await decryptPdfSliceStrings(rawDict, cryptoInfo.strMethod, cryptoInfo.fek, obj.objNum, obj.genNum);
        const updatedDict = updateDictLength(decDict, decStream.length);
        outObjects.set(obj.objNum, {
          gen: obj.genNum,
          bytes: concatBytes(
            updatedDict,
            encoder.encode('\nstream\n'),
            decStream,
            encoder.encode('\nendstream'),
          ),
        });
        continue;
      }
    }

    // Non-stream object (dict, array, string, number, etc.)
    const endInfo = findObjectEnd(bytes, obj.bodyStart, null, false, null);
    if (!endInfo) continue;
    const rawBody = bytes.subarray(obj.bodyStart, endInfo.bodyEnd);
    const decBody = await decryptPdfSliceStrings(rawBody, cryptoInfo.strMethod, cryptoInfo.fek, obj.objNum, obj.genNum);
    outObjects.set(obj.objNum, { gen: obj.genNum, bytes: decBody });
  }

  // Build clean classic PDF 1.7 with rebuilt xref and NO /Encrypt.
  const sortedNums = [...outObjects.keys()].sort((a, b) => a - b);
  const maxObj = sortedNums.length ? sortedNums[sortedNums.length - 1] : 0;
  const parts = [encoder.encode('%PDF-1.7\n%\xe2\xe3\xcf\xd3\n')];
  let offset = parts[0].length;
  const offsets = new Map();

  for (const num of sortedNums) {
    const { gen, bytes: body } = outObjects.get(num);
    offsets.set(num, { offset, gen });
    const head = encoder.encode(`${num} ${gen} obj\n`);
    const foot = encoder.encode('\nendobj\n');
    parts.push(head, body, foot);
    offset += head.length + body.length + foot.length;
  }

  const xrefOffset = offset;
  let xrefStr = `xref\n0 ${maxObj + 1}\n0000000000 65535 f \n`;
  for (let n = 1; n <= maxObj; n++) {
    const entry = offsets.get(n);
    if (entry) {
      xrefStr += `${String(entry.offset).padStart(10, '0')} ${String(entry.gen).padStart(5, '0')} n \n`;
    } else {
      xrefStr += '0000000000 65535 f \n';
    }
  }

  const rootRef = trailer.get('/Root');
  const infoRef = trailer.get('/Info');
  let trailerStr = `trailer\n<< /Size ${maxObj + 1}`;
  if (rootRef && typeof rootRef === 'object' && 'ref' in rootRef) {
    trailerStr += ` /Root ${rootRef.ref} ${rootRef.gen} R`;
  }
  if (infoRef && typeof infoRef === 'object' && 'ref' in infoRef) {
    trailerStr += ` /Info ${infoRef.ref} ${infoRef.gen} R`;
  }
  trailerStr += ` >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  parts.push(encoder.encode(xrefStr + trailerStr));

  const cleanBytes = concatBytes(...parts);

  // Normalize through pdf-lib when possible for cleanest output structure.
  try {
    const normalized = await PDFDocument.load(cleanBytes, { updateMetadata: false });
    return new Uint8Array(await normalized.save());
  } catch {
    return cleanBytes;
  }
}

function updateDictLength(dictBytes, newLength) {
  const text = latin1Decoder.decode(dictBytes);
  const replaced = text.replace(/\/Length\s+(\d+\s+\d+\s+R|\d+)/, `/Length ${newLength}`);
  if (replaced !== text) return latin1Bytes(replaced);
  const idx = text.lastIndexOf('>>');
  if (idx >= 0) return latin1Bytes(text.slice(0, idx) + `/Length ${newLength} >>` + text.slice(idx + 2));
  return dictBytes;
}
