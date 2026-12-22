/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import { createServer as createViteServer } from 'vite';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface StoredAdminAuth {
  username: string;
  salt: string;
  passwordHash: string;
  createdAt: number;
}

interface MathSymbolRecord {
  id: string;
  symbol: string;
  title: string;
  explanation: string;
  example?: string;
  pinned: boolean;
  pinnedAt?: number;
  createdAt: number;
  updatedAt: number;
}

interface MathPosterRecord {
  id: string;
  symbol: string;
  title: string;
  explanation: string;
  tamilName?: string;
  englishName?: string;
  usage?: string;
  example?: string;
  source?: 'upload' | 'creator';
  posterTheme?: 'navy' | 'emerald' | 'crimson';
  fileType?: 'image' | 'pdf';
  imageDataUrl?: string;
  imageUrl?: string;
  pdfDataUrl?: string;
  pdfUrl?: string;
  fileName?: string;
  pinned: boolean;
  pinnedAt?: number;
  createdAt: number;
  updatedAt: number;
}

interface MathSymbolsDb {
  symbols: MathSymbolRecord[];
  posters: MathPosterRecord[];
}

const DEFAULT_SERVER_SYMBOLS: MathSymbolRecord[] = [
  {
    id: 'sym-sigma-default',
    symbol: '∑',
    title: 'சிக்மா / கூட்டுத்தொகை (Summation)',
    explanation:
      'பல எண்களின் கூட்டுத்தொகையைச் சுருக்கமாகக் குறிக்கப் பயன்படுகிறது (Used to represent the sum of a sequence of numbers).',
    example: '∑ (i = 1 முதல் 5 வரை) i = 1 + 2 + 3 + 4 + 5 = 15',
    pinned: true,
    pinnedAt: 1734200003000,
    createdAt: 1734200001000,
    updatedAt: 1734200001000,
  },
  {
    id: 'sym-pi-default',
    symbol: 'π',
    title: 'பை (Pi)',
    explanation:
      'வட்டத்தின் சுற்றளவிற்கும் விட்டத்திற்கும் உள்ள விகிதம். தோராய மதிப்பு 22/7 அல்லது 3.14 (Ratio of a circle\'s circumference to its diameter).',
    example: 'வட்டத்தின் சுற்றளவு C = 2πr, பரப்பளவு A = πr² (π ≈ 22/7 அல்லது 3.14)',
    pinned: false,
    createdAt: 1734200002000,
    updatedAt: 1734200002000,
  },
  {
    id: 'sym-infinity-default',
    symbol: '∞',
    title: 'முடிவிலி (Infinity)',
    explanation:
      'எல்லையற்ற அல்லது எண்ணிலடங்கா மதிப்பைக் குறிக்கப் பயன்படுகிறது (Represents a value without any bound or limit).',
    example: 'இயல் எண்களின் கணம் N = {1, 2, 3, 4, ..., ∞}',
    pinned: false,
    createdAt: 1734200003000,
    updatedAt: 1734200003000,
  },
];

function safeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf-8');
  const bufB = Buffer.from(b, 'utf-8');
  if (bufA.length !== bufB.length) {
    // Compare against dummy buffer of equal length to keep timing constant
    crypto.timingSafeEqual(bufA, Buffer.alloc(bufA.length));
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

function hashPasswordScrypt(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function isValidImageUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isValidImageDataUrl(dataUrl: string): boolean {
  return (
    dataUrl.length <= 24 * 1024 * 1024 &&
    /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=\s]+$/i.test(dataUrl)
  );
}

function isValidPdfDataUrl(dataUrl: string): boolean {
  return (
    dataUrl.length <= 24 * 1024 * 1024 &&
    /^data:application\/pdf;base64,[A-Za-z0-9+/=\s]+$/i.test(dataUrl)
  );
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '50mb' }));

  const DATA_DIR = path.resolve(__dirname, 'data');
  const POSTERS_FILE = path.resolve(DATA_DIR, 'posters.json');
  const RESOURCES_FILE = path.resolve(DATA_DIR, 'resources.json');
  const MATH_SYMBOLS_FILE = path.resolve(DATA_DIR, 'math-symbols-store.json');
  const MATH_AUTH_FILE = path.resolve(DATA_DIR, 'math-symbols-admin-auth.json');

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(POSTERS_FILE)) {
    fs.writeFileSync(POSTERS_FILE, JSON.stringify([]));
  }
  if (!fs.existsSync(RESOURCES_FILE)) {
    fs.writeFileSync(RESOURCES_FILE, JSON.stringify([]));
  }
  if (!fs.existsSync(MATH_SYMBOLS_FILE)) {
    fs.writeFileSync(
      MATH_SYMBOLS_FILE,
      JSON.stringify({ symbols: DEFAULT_SERVER_SYMBOLS, posters: [] } satisfies MathSymbolsDb, null, 2),
    );
  }

  // Ephemeral HMAC signing key (uses env secret if set, else cryptographic random key in memory)
  const SESSION_SECRET = process.env.MATH_SYMBOLS_SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
  const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
  const revokedTokenIds = new Set<string>();

  function getEnvAdminCreds(): { username: string; password: string } | null {
    const u = (process.env.MATH_SYMBOLS_ADMIN_USER || '').trim();
    const p = (process.env.MATH_SYMBOLS_ADMIN_PASS || '').trim();
    if (u && p) return { username: u, password: p };
    return null;
  }

  function readStoredAdminAuth(): StoredAdminAuth | null {
    try {
      if (!fs.existsSync(MATH_AUTH_FILE)) return null;
      const parsed = JSON.parse(fs.readFileSync(MATH_AUTH_FILE, 'utf-8')) as Partial<StoredAdminAuth>;
      if (
        parsed &&
        typeof parsed.username === 'string' &&
        typeof parsed.salt === 'string' &&
        typeof parsed.passwordHash === 'string'
      ) {
        return {
          username: parsed.username,
          salt: parsed.salt,
          passwordHash: parsed.passwordHash,
          createdAt: typeof parsed.createdAt === 'number' ? parsed.createdAt : Date.now(),
        };
      }
      return null;
    } catch {
      return null;
    }
  }

  function createSignedToken(username: string): string {
    const payloadObj = {
      sub: username,
      jti: crypto.randomBytes(16).toString('hex'),
      exp: Date.now() + SESSION_TTL_MS,
    };
    const payloadB64 = Buffer.from(JSON.stringify(payloadObj), 'utf-8').toString('base64url');
    const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payloadB64).digest('base64url');
    return `${payloadB64}.${sig}`;
  }

  function verifyBearerToken(authHeader: string | undefined): { valid: boolean; username?: string; jti?: string } {
    if (!authHeader || !authHeader.startsWith('Bearer ')) return { valid: false };
    const token = authHeader.slice(7).trim();
    const dotIdx = token.indexOf('.');
    if (dotIdx <= 0) return { valid: false };
    const payloadB64 = token.slice(0, dotIdx);
    const sig = token.slice(dotIdx + 1);
    const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payloadB64).digest('base64url');
    if (!safeStringEqual(sig, expectedSig)) return { valid: false };
    try {
      const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf-8')) as {
        sub?: string;
        jti?: string;
        exp?: number;
      };
      if (!parsed.sub || !parsed.jti || typeof parsed.exp !== 'number') return { valid: false };
      if (Date.now() > parsed.exp || revokedTokenIds.has(parsed.jti)) return { valid: false };
      return { valid: true, username: parsed.sub, jti: parsed.jti };
    } catch {
      return { valid: false };
    }
  }

  function requireMathAdmin(req: express.Request, res: express.Response, next: express.NextFunction): void {
    const verified = verifyBearerToken(req.headers.authorization);
    if (!verified.valid) {
      res.status(401).json({ error: 'ஆசிரியர் உள்நுழைவு (Admin Login) தேவை.' });
      return;
    }
    next();
  }

  function readMathSymbolsDb(): MathSymbolsDb {
    try {
      if (!fs.existsSync(MATH_SYMBOLS_FILE)) {
        return { symbols: [...DEFAULT_SERVER_SYMBOLS], posters: [] };
      }
      const parsed = JSON.parse(fs.readFileSync(MATH_SYMBOLS_FILE, 'utf-8')) as Partial<MathSymbolsDb>;
      return {
        symbols: Array.isArray(parsed.symbols) ? parsed.symbols : [...DEFAULT_SERVER_SYMBOLS],
        posters: Array.isArray(parsed.posters) ? parsed.posters : [],
      };
    } catch {
      return { symbols: [...DEFAULT_SERVER_SYMBOLS], posters: [] };
    }
  }

  function writeMathSymbolsDb(db: MathSymbolsDb): void {
    fs.writeFileSync(MATH_SYMBOLS_FILE, JSON.stringify(db, null, 2));
  }

  // --- Math Symbols & Posters Admin Auth Routes ---
  app.get('/api/math-symbols/auth/status', (req, res) => {
    const envCreds = getEnvAdminCreds();
    const stored = readStoredAdminAuth();
    const verified = verifyBearerToken(req.headers.authorization);
    res.json({
      configured: Boolean(envCreds || stored),
      envOverride: Boolean(envCreds),
      authenticated: verified.valid,
      username: verified.valid ? verified.username : undefined,
    });
  });

  app.post('/api/math-symbols/auth/setup', (req, res) => {
    try {
      if (getEnvAdminCreds() || readStoredAdminAuth()) {
        return res.status(409).json({ error: 'Admin கணக்கு ஏற்கனவே அமைக்கப்பட்டுள்ளது. உள்நுழையவும்.' });
      }
      const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
      const password = typeof req.body?.password === 'string' ? req.body.password : '';
      if (username.length < 3 || username.length > 64) {
        return res.status(400).json({ error: 'பயனர்பெயர் (Username) குறைந்தது 3 எழுத்துகள் இருக்க வேண்டும்.' });
      }
      if (password.length < 6 || password.length > 128) {
        return res.status(400).json({ error: 'கடவுச்சொல் (Password) குறைந்தது 6 எழுத்துகள் இருக்க வேண்டும்.' });
      }
      const salt = crypto.randomBytes(16).toString('hex');
      const passwordHash = hashPasswordScrypt(password, salt);
      const record: StoredAdminAuth = { username, salt, passwordHash, createdAt: Date.now() };
      // Atomic exclusive create prevents race conditions on first-run claim
      fs.writeFileSync(MATH_AUTH_FILE, JSON.stringify(record, null, 2), { flag: 'wx' });
      const token = createSignedToken(username);
      res.json({ success: true, token, username });
    } catch (err: any) {
      if (err && err.code === 'EEXIST') {
        return res.status(409).json({ error: 'Admin கணக்கு ஏற்கனவே அமைக்கப்பட்டுள்ளது.' });
      }
      res.status(500).json({ error: 'Admin கணக்கை அமைக்க முடியவில்லை.' });
    }
  });

  app.post('/api/math-symbols/auth/login', (req, res) => {
    const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!username || !password) {
      return res.status(400).json({ error: 'பயனர்பெயர் மற்றும் கடவுச்சொல்லை உள்ளிடவும்.' });
    }

    const envCreds = getEnvAdminCreds();
    if (envCreds) {
      const userOk = safeStringEqual(username.toLowerCase(), envCreds.username.toLowerCase());
      const passOk = safeStringEqual(password, envCreds.password);
      if (!userOk || !passOk) {
        return res.status(401).json({ error: 'தவறான பயனர்பெயர் அல்லது கடவுச்சொல்.' });
      }
      const token = createSignedToken(envCreds.username);
      return res.json({ success: true, token, username: envCreds.username });
    }

    const stored = readStoredAdminAuth();
    if (!stored) {
      return res.status(404).json({ error: 'முதலில் Admin பயனர்பெயர் மற்றும் கடவுச்சொல்லை அமைக்கவும்.' });
    }
    const candidateHash = hashPasswordScrypt(password, stored.salt);
    const userOk = safeStringEqual(username.toLowerCase(), stored.username.toLowerCase());
    const passOk = safeStringEqual(candidateHash, stored.passwordHash);
    if (!userOk || !passOk) {
      return res.status(401).json({ error: 'தவறான பயனர்பெயர் அல்லது கடவுச்சொல்.' });
    }
    const token = createSignedToken(stored.username);
    res.json({ success: true, token, username: stored.username });
  });

  app.post('/api/math-symbols/auth/logout', (req, res) => {
    const verified = verifyBearerToken(req.headers.authorization);
    if (verified.valid && verified.jti) {
      revokedTokenIds.add(verified.jti);
    }
    res.json({ success: true });
  });

  // --- Public Read-Only Data Route (Visible to All Students) ---
  app.get('/api/math-symbols/data', (_req, res) => {
    res.json(readMathSymbolsDb());
  });

  // --- Protected Math Symbols CRUD ---
  app.post('/api/math-symbols/symbols', requireMathAdmin, (req, res) => {
    try {
      const symbol = typeof req.body?.symbol === 'string' ? req.body.symbol.trim() : '';
      const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
      const explanation = typeof req.body?.explanation === 'string' ? req.body.explanation.trim() : '';
      const example = typeof req.body?.example === 'string' ? req.body.example.trim() : '';
      const pinned = Boolean(req.body?.pinned);
      const id = typeof req.body?.id === 'string' && req.body.id.trim() ? req.body.id.trim() : '';

      if (!symbol || !title || !explanation) {
        return res.status(400).json({ error: 'குறியீடு, தலைப்பு மற்றும் விளக்கம் ஆகியவற்றை உள்ளிடவும்.' });
      }

      const db = readMathSymbolsDb();
      const now = Date.now();
      let isEdit = false;

      if (id) {
        const idx = db.symbols.findIndex((s) => s.id === id);
        if (idx !== -1) {
          const prev = db.symbols[idx];
          db.symbols[idx] = {
            ...prev,
            symbol: symbol.slice(0, 24),
            title: title.slice(0, 200),
            explanation: explanation.slice(0, 2000),
            example: example.slice(0, 500),
            pinned,
            pinnedAt: pinned ? prev.pinnedAt || now : undefined,
            updatedAt: now,
          };
          isEdit = true;
        }
      }

      if (!isEdit) {
        db.symbols.push({
          id: `sym-${now}-${crypto.randomBytes(3).toString('hex')}`,
          symbol: symbol.slice(0, 24),
          title: title.slice(0, 200),
          explanation: explanation.slice(0, 2000),
          example: example.slice(0, 500),
          pinned,
          pinnedAt: pinned ? now : undefined,
          createdAt: now,
          updatedAt: now,
        });
      }

      writeMathSymbolsDb(db);
      res.json({ success: true, isEdit, symbols: db.symbols });
    } catch {
      res.status(500).json({ error: 'குறியீட்டைச் சேமிக்க முடியவில்லை.' });
    }
  });

  app.post('/api/math-symbols/symbols/:id/pin', requireMathAdmin, (req, res) => {
    const db = readMathSymbolsDb();
    const target = db.symbols.find((s) => s.id === req.params.id);
    if (!target) return res.status(404).json({ error: 'குறியீடு கிடைக்கவில்லை.' });
    const now = Date.now();
    target.pinned = !target.pinned;
    target.pinnedAt = target.pinned ? now : undefined;
    target.updatedAt = now;
    writeMathSymbolsDb(db);
    res.json({ success: true, symbols: db.symbols });
  });

  app.delete('/api/math-symbols/symbols/:id', requireMathAdmin, (req, res) => {
    const db = readMathSymbolsDb();
    db.symbols = db.symbols.filter((s) => s.id !== req.params.id);
    writeMathSymbolsDb(db);
    res.json({ success: true, symbols: db.symbols });
  });

  // --- Protected Uploaded Math Posters CRUD (Real User Uploads / Valid URLs Only) ---
  app.post('/api/math-symbols/posters', requireMathAdmin, (req, res) => {
    try {
      const symbol = typeof req.body?.symbol === 'string' ? req.body.symbol.trim() : '';
      const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
      const explanation = typeof req.body?.explanation === 'string' ? req.body.explanation.trim() : '';
      const tamilName = typeof req.body?.tamilName === 'string' ? req.body.tamilName.trim().slice(0, 140) : '';
      const englishName = typeof req.body?.englishName === 'string' ? req.body.englishName.trim().slice(0, 140) : '';
      const usage = typeof req.body?.usage === 'string' ? req.body.usage.trim().slice(0, 1000) : '';
      const example = typeof req.body?.example === 'string' ? req.body.example.trim().slice(0, 600) : '';
      const rawSource = req.body?.source;
      const source: 'upload' | 'creator' = rawSource === 'creator' ? 'creator' : 'upload';
      const rawTheme = req.body?.posterTheme;
      const posterTheme: 'navy' | 'emerald' | 'crimson' | undefined =
        rawTheme === 'navy' || rawTheme === 'emerald' || rawTheme === 'crimson' ? rawTheme : undefined;
      const imageDataUrl = typeof req.body?.imageDataUrl === 'string' ? req.body.imageDataUrl.trim() : '';
      const imageUrl = typeof req.body?.imageUrl === 'string' ? req.body.imageUrl.trim() : '';
      const pdfDataUrl = typeof req.body?.pdfDataUrl === 'string' ? req.body.pdfDataUrl.trim() : '';
      const pdfUrl = typeof req.body?.pdfUrl === 'string' ? req.body.pdfUrl.trim() : '';
      const fileName =
        typeof req.body?.fileName === 'string'
          ? req.body.fileName.trim().replace(/[^\w\u0B80-\u0BFF.\-\s()]/g, '').slice(0, 140)
          : '';
      const pinned = Boolean(req.body?.pinned);
      const id = typeof req.body?.id === 'string' && req.body.id.trim() ? req.body.id.trim() : '';

      if (!symbol || !title || !explanation) {
        return res.status(400).json({ error: 'குறியீடு, தலைப்பு மற்றும் விளக்கம் ஆகியவற்றை உள்ளிடவும்.' });
      }
      if (imageDataUrl && !isValidImageDataUrl(imageDataUrl)) {
        return res.status(400).json({ error: 'செல்லுபடியாகும் PNG, JPG அல்லது WebP படத்தை மட்டும் பதிவேற்றவும்.' });
      }
      if (imageUrl && !isValidImageUrl(imageUrl)) {
        return res.status(400).json({ error: 'செல்லுபடியாகும் https:// அல்லது http:// பட இணைப்பை உள்ளிடவும்.' });
      }
      if (pdfDataUrl && !isValidPdfDataUrl(pdfDataUrl)) {
        return res.status(400).json({ error: 'செல்லுபடியாகும் PDF கோப்பை (18MB-க்குள்) மட்டும் பதிவேற்றவும்.' });
      }
      if (pdfUrl && !isValidImageUrl(pdfUrl)) {
        return res.status(400).json({ error: 'செல்லுபடியாகும் https:// அல்லது http:// PDF இணைப்பை உள்ளிடவும்.' });
      }

      const db = readMathSymbolsDb();
      const now = Date.now();
      const existingIdx = id ? db.posters.findIndex((p) => p.id === id) : -1;
      const existing = existingIdx !== -1 ? db.posters[existingIdx] : null;

      const hasNewMedia = Boolean(imageDataUrl || imageUrl || pdfDataUrl || pdfUrl);
      const finalPdfDataUrl = pdfDataUrl || (hasNewMedia ? undefined : existing?.pdfDataUrl);
      const finalPdfUrl = pdfUrl || (hasNewMedia ? undefined : existing?.pdfUrl);
      const finalImageDataUrl = imageDataUrl || (hasNewMedia ? undefined : existing?.imageDataUrl);
      const finalImageUrl = imageUrl || (hasNewMedia ? undefined : existing?.imageUrl);
      const finalFileType: 'image' | 'pdf' = finalPdfDataUrl || finalPdfUrl ? 'pdf' : 'image';
      const finalFileName = fileName || (hasNewMedia ? undefined : existing?.fileName);

      if (!finalImageDataUrl && !finalImageUrl && !finalPdfDataUrl && !finalPdfUrl) {
        return res.status(400).json({ error: 'உங்கள் கணித போஸ்டர் படம் (JPG/PNG) அல்லது PDF கோப்பைப் பதிவேற்றவும்.' });
      }

      let isEdit = false;
      if (existing && existingIdx !== -1) {
        db.posters[existingIdx] = {
          ...existing,
          symbol: symbol.slice(0, 24),
          title: title.slice(0, 200),
          explanation: explanation.slice(0, 2500),
          tamilName: tamilName || existing.tamilName,
          englishName: englishName || existing.englishName,
          usage: usage || existing.usage,
          example: example || existing.example,
          source: rawSource ? source : existing.source || 'upload',
          posterTheme: posterTheme || existing.posterTheme,
          fileType: finalFileType,
          imageDataUrl: finalImageDataUrl,
          imageUrl: finalImageUrl,
          pdfDataUrl: finalPdfDataUrl,
          pdfUrl: finalPdfUrl,
          fileName: finalFileName,
          pinned,
          pinnedAt: pinned ? existing.pinnedAt || now : undefined,
          updatedAt: now,
        };
        isEdit = true;
      } else {
        db.posters.push({
          id: `poster-${now}-${crypto.randomBytes(3).toString('hex')}`,
          symbol: symbol.slice(0, 24),
          title: title.slice(0, 200),
          explanation: explanation.slice(0, 2500),
          tamilName: tamilName || undefined,
          englishName: englishName || undefined,
          usage: usage || undefined,
          example: example || undefined,
          source,
          posterTheme,
          fileType: finalFileType,
          imageDataUrl: finalImageDataUrl,
          imageUrl: finalImageUrl,
          pdfDataUrl: finalPdfDataUrl,
          pdfUrl: finalPdfUrl,
          fileName: finalFileName,
          pinned,
          pinnedAt: pinned ? now : undefined,
          createdAt: now,
          updatedAt: now,
        });
      }

      writeMathSymbolsDb(db);
      res.json({ success: true, isEdit, posters: db.posters });
    } catch {
      res.status(500).json({ error: 'போஸ்டரைச் சேமிக்க முடியவில்லை.' });
    }
  });

  app.post('/api/math-symbols/posters/:id/pin', requireMathAdmin, (req, res) => {
    const db = readMathSymbolsDb();
    const target = db.posters.find((p) => p.id === req.params.id);
    if (!target) return res.status(404).json({ error: 'போஸ்டர் கிடைக்கவில்லை.' });
    const now = Date.now();
    target.pinned = !target.pinned;
    target.pinnedAt = target.pinned ? now : undefined;
    target.updatedAt = now;
    writeMathSymbolsDb(db);
    res.json({ success: true, posters: db.posters });
  });

  app.delete('/api/math-symbols/posters/:id', requireMathAdmin, (req, res) => {
    const db = readMathSymbolsDb();
    db.posters = db.posters.filter((p) => p.id !== req.params.id);
    writeMathSymbolsDb(db);
    res.json({ success: true, posters: db.posters });
  });

  // API Routes for Daily Maths Posters
  app.get('/api/posters', (req, res) => {
    try {
      if (!fs.existsSync(POSTERS_FILE)) {
        return res.json([]);
      }
      const data = fs.readFileSync(POSTERS_FILE, 'utf-8');
      res.json(JSON.parse(data));
    } catch (err) {
      res.json([]);
    }
  });

  app.post('/api/posters', (req, res) => {
    try {
      const newPoster = req.body;
      if (!newPoster || !newPoster.id) {
        return res.status(400).json({ error: 'Invalid poster data' });
      }
      let posters: any[] = [];
      try {
        if (fs.existsSync(POSTERS_FILE)) {
          posters = JSON.parse(fs.readFileSync(POSTERS_FILE, 'utf-8'));
        }
      } catch {
        posters = [];
      }
      posters = posters.filter((p: any) => p.id !== newPoster.id);
      posters.unshift(newPoster);
      fs.writeFileSync(POSTERS_FILE, JSON.stringify(posters, null, 2));
      res.json({ success: true, posters });
    } catch (err) {
      res.status(500).json({ error: String(err) });
    }
  });

  app.delete('/api/posters/:id', (req, res) => {
    try {
      const id = req.params.id;
      let posters: any[] = [];
      try {
        if (fs.existsSync(POSTERS_FILE)) {
          posters = JSON.parse(fs.readFileSync(POSTERS_FILE, 'utf-8'));
        }
      } catch {
        posters = [];
      }
      posters = posters.filter((p: any) => p.id !== id);
      fs.writeFileSync(POSTERS_FILE, JSON.stringify(posters, null, 2));
      res.json({ success: true, posters });
    } catch (err) {
      res.status(500).json({ error: String(err) });
    }
  });

  // API Routes for Study Materials / Folders / Resources (Cloud Persistence across all devices)
  app.get('/api/resources', (req, res) => {
    try {
      if (!fs.existsSync(RESOURCES_FILE)) {
        return res.json([]);
      }
      const data = fs.readFileSync(RESOURCES_FILE, 'utf-8');
      res.json(JSON.parse(data));
    } catch (err) {
      res.json([]);
    }
  });

  app.post('/api/resources', (req, res) => {
    try {
      const newRes = req.body;
      if (!newRes || !newRes.id) {
        return res.status(400).json({ error: 'Invalid resource data' });
      }
      let items: any[] = [];
      try {
        if (fs.existsSync(RESOURCES_FILE)) {
          items = JSON.parse(fs.readFileSync(RESOURCES_FILE, 'utf-8'));
        }
      } catch {
        items = [];
      }
      items = items.filter((r: any) => String(r.id) !== String(newRes.id));
      items.unshift(newRes);
      fs.writeFileSync(RESOURCES_FILE, JSON.stringify(items, null, 2));
      res.json({ success: true, items });
    } catch (err) {
      res.status(500).json({ error: String(err) });
    }
  });

  app.delete('/api/resources/:id', (req, res) => {
    try {
      const id = req.params.id;
      let items: any[] = [];
      try {
        if (fs.existsSync(RESOURCES_FILE)) {
          items = JSON.parse(fs.readFileSync(RESOURCES_FILE, 'utf-8'));
        }
      } catch {
        items = [];
      }
      items = items.filter((r: any) => String(r.id) !== String(id));
      fs.writeFileSync(RESOURCES_FILE, JSON.stringify(items, null, 2));
      res.json({ success: true, items });
    } catch (err) {
      res.status(500).json({ error: String(err) });
    }
  });

  // --- Secure Allowlisted Download Proxy for Universal SKK Transparent Header/Footer Stamping ---
  const MAX_PROXY_DOWNLOAD_BYTES = 25 * 1024 * 1024;
  const ALLOWED_DOWNLOAD_EXACT_HOSTS = new Set([
    'drive.google.com',
    'drive.usercontent.google.com',
    'docs.google.com',
    'lh3.googleusercontent.com',
  ]);

  function isAllowedProxyDownloadUrl(rawUrl: string): URL | null {
    try {
      const parsed = new URL(rawUrl);
      if (parsed.protocol !== 'https:') return null;
      if (parsed.username || parsed.password) return null;
      const host = parsed.hostname.toLowerCase();
      if (!host || host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')) {
        return null;
      }
      // Block IPv4 / IPv6 literals and private/loopback/link-local ranges
      if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(':') || host.startsWith('[')) {
        return null;
      }
      const isAllowedHost =
        ALLOWED_DOWNLOAD_EXACT_HOSTS.has(host) ||
        /^[a-z0-9-]+\.googleusercontent\.com$/i.test(host);
      if (!isAllowedHost) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  function normalizeProxyTargetUrl(parsed: URL): URL | null {
    const host = parsed.hostname.toLowerCase();
    const pathname = parsed.pathname;

    // Never proxy Google Drive folder listings
    if (host === 'drive.google.com' && /\/folders\//i.test(pathname)) {
      return null;
    }

    // Convert Google Drive file links to direct usercontent download endpoint
    if (host === 'drive.google.com') {
      const fileMatch = pathname.match(/\/file\/d\/([a-zA-Z0-9_-]{10,})/);
      const queryId = parsed.searchParams.get('id');
      const fileId = (fileMatch && fileMatch[1]) || (queryId && /^[a-zA-Z0-9_-]{10,}$/.test(queryId) ? queryId : '');
      if (fileId) {
        return new URL(
          `https://drive.usercontent.google.com/download?id=${encodeURIComponent(fileId)}&export=download&confirm=t`,
        );
      }
    }

    // Convert Google Docs / Sheets / Slides view links to PDF export
    if (host === 'docs.google.com') {
      const docMatch = pathname.match(/\/(document|spreadsheets|presentation)\/d\/([a-zA-Z0-9_-]{10,})/);
      if (docMatch) {
        return new URL(
          `https://docs.google.com/${docMatch[1]}/d/${encodeURIComponent(docMatch[2])}/export?format=pdf`,
        );
      }
    }

    return parsed;
  }

  async function fetchAllowlistedBytes(initialUrl: URL): Promise<{
    bytes: Buffer;
    contentType: string;
    contentDisposition: string;
  } | null> {
    let currentUrl: URL = initialUrl;
    const maxRedirects = 6;

    for (let hop = 0; hop <= maxRedirects; hop++) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 20000);
      let resp: Response;
      try {
        resp = await fetch(currentUrl.toString(), {
          method: 'GET',
          redirect: 'manual',
          signal: controller.signal,
          headers: {
            'User-Agent': 'SenthilKanithaKoodam-DownloadProxy/1.0',
            Accept: 'application/pdf,image/*,application/octet-stream,*/*;q=0.8',
          },
        });
      } finally {
        clearTimeout(timeout);
      }

      if (resp.status >= 300 && resp.status < 400) {
        const loc = resp.headers.get('location');
        if (!loc) return null;
        let nextResolved: URL;
        try {
          nextResolved = new URL(loc, currentUrl);
        } catch {
          return null;
        }
        const validatedNext = isAllowedProxyDownloadUrl(nextResolved.toString());
        if (!validatedNext) return null;
        currentUrl = validatedNext;
        continue;
      }

      if (!resp.ok) return null;

      const contentType = (resp.headers.get('content-type') || 'application/octet-stream').split(';')[0].trim().toLowerCase();
      // If Google Drive returned an HTML login/warning page instead of the actual file, abort so client falls back safely
      if (contentType === 'text/html') {
        return null;
      }

      const contentLengthHeader = Number(resp.headers.get('content-length') || '0');
      if (Number.isFinite(contentLengthHeader) && contentLengthHeader > MAX_PROXY_DOWNLOAD_BYTES) {
        return null;
      }

      const reader = resp.body?.getReader();
      if (!reader) {
        const arr = Buffer.from(await resp.arrayBuffer());
        if (arr.length === 0 || arr.length > MAX_PROXY_DOWNLOAD_BYTES) return null;
        return {
          bytes: arr,
          contentType,
          contentDisposition: resp.headers.get('content-disposition') || '',
        };
      }

      const chunks: Buffer[] = [];
      let totalBytes = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          totalBytes += value.byteLength;
          if (totalBytes > MAX_PROXY_DOWNLOAD_BYTES) {
            await reader.cancel().catch(() => {});
            return null;
          }
          chunks.push(Buffer.from(value));
        }
      }

      if (totalBytes === 0) return null;
      return {
        bytes: Buffer.concat(chunks, totalBytes),
        contentType,
        contentDisposition: resp.headers.get('content-disposition') || '',
      };
    }

    return null;
  }

  app.get('/api/branded-download', async (req, res) => {
    try {
      const rawUrl = typeof req.query?.url === 'string' ? req.query.url.trim() : '';
      if (!rawUrl || rawUrl.length > 2048) {
        return res.status(400).json({ error: 'invalid_url' });
      }
      const validated = isAllowedProxyDownloadUrl(rawUrl);
      if (!validated) {
        return res.status(403).json({ error: 'host_not_allowed' });
      }
      const targetUrl = normalizeProxyTargetUrl(validated);
      if (!targetUrl) {
        return res.status(422).json({ error: 'folder_or_unsupported_link' });
      }

      const result = await fetchAllowlistedBytes(targetUrl);
      if (!result) {
        return res.status(422).json({ error: 'direct_file_unavailable' });
      }

      const safeContentTypes = new Set([
        'application/pdf',
        'image/png',
        'image/jpeg',
        'image/jpg',
        'image/webp',
        'image/gif',
        'text/plain',
        'application/octet-stream',
      ]);
      const finalMime = safeContentTypes.has(result.contentType)
        ? result.contentType
        : 'application/octet-stream';

      res.setHeader('Content-Type', finalMime);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'private, max-age=300');
      if (result.contentDisposition) {
        const nameMatch = result.contentDisposition.match(/filename\*?=(?:UTF-8''|"?)([^";\r\n]+)/i);
        if (nameMatch && nameMatch[1]) {
          const rawHeaderName = nameMatch[1].replace(/"/g, '');
          let decodedName = rawHeaderName;
          try {
            decodedName = decodeURIComponent(rawHeaderName);
          } catch {
            decodedName = rawHeaderName;
          }
          const cleanName = decodedName.replace(/[^\w\u0B80-\u0BFF.\-\s()]/g, '_').slice(0, 140);
          res.setHeader('X-SKK-Filename', encodeURIComponent(cleanName));
        }
      }
      res.send(result.bytes);
    } catch {
      res.status(502).json({ error: 'proxy_fetch_failed' });
    }
  });

  const isProduction = process.env.NODE_ENV === 'production';
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${port}`);
  });
}

startServer();
