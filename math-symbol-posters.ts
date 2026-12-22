/* ============================================================================
 * செந்தில் கணித கூடம் — கணித குறியீடு போஸ்டர்கள் (Math Symbol Posters)
 * Companion module for Mathematical Symbols & Uses Folder
 *
 * Strictly user-uploaded posters only (NO auto-generated or pre-designed posters):
 * - Admin uploads real PNG/JPG/WebP poster images (or valid http/https image URL)
 *   tagged with a Math Symbol, Title, and Explanation.
 * - Protected by Username & Password login/admin lock (/api/math-symbols/posters).
 * - Publicly visible to all students directly on the page, inside the Posters tab,
 *   and when tapping any matching Math Symbol.
 * - Click-to-zoom Full-View Lightbox with direct download of the uploaded image
 *   and Share option.
 * ============================================================================ */

import { downloadBrandedFile } from './download-branding';
import {
  getMathSymbolsAuthHeaders,
  handleAuthUnauthorized,
  isMathSymbolsAdminLoggedIn,
  openMathSymbolsLoginModal,
} from './math-symbols-auth';

export type PosterUploadMode = 'upload' | 'url';

export type PosterThemeId = 'navy' | 'emerald' | 'crimson';

export interface MathSymbolPoster {
  id: string;
  symbol: string;
  title: string;
  explanation: string;
  tamilName?: string;
  englishName?: string;
  usage?: string;
  example?: string;
  source?: 'upload' | 'creator';
  posterTheme?: PosterThemeId;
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

export const POSTER_QUICK_SYMBOLS: Array<{ glyph: string; label: string }> = [
  { glyph: '∑', label: 'Sigma / Summation' },
  { glyph: 'π', label: 'Pi' },
  { glyph: '√', label: 'Square Root' },
  { glyph: '∞', label: 'Infinity' },
  { glyph: '∫', label: 'Integral' },
  { glyph: 'Δ', label: 'Delta / Change' },
  { glyph: 'θ', label: 'Theta / Angle' },
  { glyph: 'α', label: 'Alpha' },
  { glyph: 'β', label: 'Beta' },
  { glyph: '°', label: 'Degree' },
  { glyph: '∠', label: 'Angle' },
  { glyph: '⊥', label: 'Perpendicular' },
  { glyph: '∥', label: 'Parallel' },
  { glyph: '∈', label: 'Element of' },
  { glyph: '∪', label: 'Union' },
  { glyph: '∩', label: 'Intersection' },
  { glyph: '⇒', label: 'Implies' },
  { glyph: '⇔', label: 'If and only if' },
  { glyph: '≈', label: 'Approximately equal' },
  { glyph: '≠', label: 'Not equal' },
  { glyph: '≤', label: 'Less than or equal' },
  { glyph: '≥', label: 'Greater than or equal' },
  { glyph: '±', label: 'Plus or minus' },
  { glyph: '÷', label: 'Division' },
  { glyph: '×', label: 'Multiplication' },
];

const POSTERS_STORAGE_KEY = 'skk_math_symbol_posters_v2';

// --- Store State (Starts empty unless user has uploaded real posters/PDFs) ---
let postersList: MathSymbolPoster[] = loadPostersCache();
let lightboxPosterId: string | null = null;
let lightboxZoomed = false;
let lightboxFeedback: string | null = null;
let lightboxPdfBlobUrl: string | null = null;
let copiedPosterId: string | null = null;

// Modal Inline Poster Form State
let modalPosterFormOpen = false;
let modalPosterEditId: string | null = null;
let modalPosterPrefillSymbol: string | null = null;
let modalPosterConfirmDelId: string | null = null;
let modalPosterMode: PosterUploadMode = 'upload';
let modalPosterPendingDataUrl: string | null = null;
let modalPosterPendingFileType: 'image' | 'pdf' = 'image';
let modalPosterPendingFileName: string | null = null;
let modalPosterPickerTarget: 'symbol' | 'title' | 'explanation' = 'symbol';
let modalPosterStatus: string | null = null;
let modalPosterError: string | null = null;
let modalPosterSaving = false;

// Admin Panel Poster Form State
let adminPosterEditId: string | null = null;
let adminPosterConfirmDelId: string | null = null;
let adminPosterMode: PosterUploadMode = 'upload';
let adminPosterPendingDataUrl: string | null = null;
let adminPosterPendingFileType: 'image' | 'pdf' = 'image';
let adminPosterPendingFileName: string | null = null;
let adminPosterPickerTarget: 'symbol' | 'title' | 'explanation' = 'symbol';
let adminPosterSearch = '';
let adminPosterStatus: string | null = null;
let adminPosterError: string | null = null;
let adminPosterSaving = false;

let externalSyncCallback: (() => void) | null = null;
const posterChangeListeners = new Set<() => void>();
let symbolListProvider: (() => Array<{ symbol: string; title: string }>) | null = null;

export function registerPosterSyncCallback(cb: () => void): void {
  externalSyncCallback = cb;
}

export function subscribePosterChanges(cb: () => void): () => void {
  posterChangeListeners.add(cb);
  return () => {
    posterChangeListeners.delete(cb);
  };
}

export function registerSymbolListProvider(fn: () => Array<{ symbol: string; title: string }>): void {
  symbolListProvider = fn;
}

function triggerSync(): void {
  externalSyncCallback?.();
  posterChangeListeners.forEach((cb) => {
    try {
      cb();
    } catch {
      // Keep other subscribers running
    }
  });
}

function escapeHtml(raw: string): string {
  return String(raw)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isSafeImageDataUrl(dataUrl: string): boolean {
  return /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=\s]+$/i.test(dataUrl);
}

function isSafePdfDataUrl(dataUrl: string): boolean {
  return /^data:application\/pdf;base64,[A-Za-z0-9+/=\s]+$/i.test(dataUrl);
}

export function isPosterPdf(poster: MathSymbolPoster): boolean {
  return (
    poster.fileType === 'pdf' ||
    Boolean(poster.pdfDataUrl && isSafePdfDataUrl(poster.pdfDataUrl)) ||
    Boolean(poster.pdfUrl && isSafeHttpUrl(poster.pdfUrl))
  );
}

export function getSafePosterImageSrc(poster: MathSymbolPoster): string | null {
  if (poster.imageDataUrl && isSafeImageDataUrl(poster.imageDataUrl)) {
    return poster.imageDataUrl;
  }
  if (poster.imageUrl && isSafeHttpUrl(poster.imageUrl)) {
    return poster.imageUrl;
  }
  return null;
}

export function getSafePosterPdfSrc(poster: MathSymbolPoster): string | null {
  if (poster.pdfDataUrl && isSafePdfDataUrl(poster.pdfDataUrl)) {
    return poster.pdfDataUrl;
  }
  if (poster.pdfUrl && isSafeHttpUrl(poster.pdfUrl)) {
    return poster.pdfUrl;
  }
  return null;
}

function createSafePdfBlobUrl(pdfDataUrl: string): string | null {
  try {
    const commaIdx = pdfDataUrl.indexOf(',');
    if (commaIdx === -1) return null;
    const base64 = pdfDataUrl.slice(commaIdx + 1).replace(/\s+/g, '');
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: 'application/pdf' });
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}

export function formatPosterHeading(symbol: string, title: string): string {
  const s = symbol.trim();
  const t = title.trim();
  if (!s) return t;
  if (!t) return s;
  if (t.startsWith(`${s} `) || t.startsWith(`${s}—`) || t.startsWith(`${s} -`)) {
    return t;
  }
  return `${s} — ${t}`;
}

function normalizeSymbolTag(s: string): string {
  return s.trim().replace(/\s+/g, '').toLowerCase();
}

function sanitizePosterList(rawList: unknown): MathSymbolPoster[] {
  if (!Array.isArray(rawList)) return [];
  const out: MathSymbolPoster[] = [];
  for (const item of rawList) {
    if (!item || typeof item !== 'object') continue;
    const p = item as Partial<MathSymbolPoster> & { bundledAsset?: string; visualMode?: string };
    // Never keep legacy auto-generated or bundled placeholder posters
    if (p.id === 'poster-pi-default' || p.bundledAsset === 'pi-default' || p.visualMode === 'auto') {
      continue;
    }
    if (
      typeof p.id !== 'string' ||
      typeof p.symbol !== 'string' ||
      typeof p.title !== 'string' ||
      typeof p.explanation !== 'string'
    ) {
      continue;
    }
    const imageDataUrl =
      typeof p.imageDataUrl === 'string' && isSafeImageDataUrl(p.imageDataUrl.trim())
        ? p.imageDataUrl.trim()
        : undefined;
    const imageUrl =
      typeof p.imageUrl === 'string' && isSafeHttpUrl(p.imageUrl.trim()) ? p.imageUrl.trim() : undefined;
    const pdfDataUrl =
      typeof p.pdfDataUrl === 'string' && isSafePdfDataUrl(p.pdfDataUrl.trim())
        ? p.pdfDataUrl.trim()
        : undefined;
    const pdfUrl =
      typeof p.pdfUrl === 'string' && isSafeHttpUrl(p.pdfUrl.trim()) ? p.pdfUrl.trim() : undefined;

    if (!imageDataUrl && !imageUrl && !pdfDataUrl && !pdfUrl) continue;

    const rawTheme = p.posterTheme;
    const posterTheme: PosterThemeId | undefined =
      rawTheme === 'navy' || rawTheme === 'emerald' || rawTheme === 'crimson' ? rawTheme : undefined;
    const fileType: 'image' | 'pdf' = pdfDataUrl || pdfUrl || p.fileType === 'pdf' ? 'pdf' : 'image';

    out.push({
      id: p.id,
      symbol: p.symbol.trim(),
      title: p.title.trim(),
      explanation: p.explanation.trim(),
      tamilName: typeof p.tamilName === 'string' && p.tamilName.trim() ? p.tamilName.trim() : undefined,
      englishName: typeof p.englishName === 'string' && p.englishName.trim() ? p.englishName.trim() : undefined,
      usage: typeof p.usage === 'string' && p.usage.trim() ? p.usage.trim() : undefined,
      example: typeof p.example === 'string' && p.example.trim() ? p.example.trim() : undefined,
      source: p.source === 'creator' ? 'creator' : 'upload',
      posterTheme,
      fileType,
      imageDataUrl,
      imageUrl,
      pdfDataUrl,
      pdfUrl,
      fileName: typeof p.fileName === 'string' && p.fileName.trim() ? p.fileName.trim() : undefined,
      pinned: Boolean(p.pinned),
      pinnedAt: typeof p.pinnedAt === 'number' ? p.pinnedAt : undefined,
      createdAt: typeof p.createdAt === 'number' ? p.createdAt : Date.now(),
      updatedAt: typeof p.updatedAt === 'number' ? p.updatedAt : Date.now(),
    });
  }
  return out;
}

function loadPostersCache(): MathSymbolPoster[] {
  try {
    const raw = localStorage.getItem(POSTERS_STORAGE_KEY);
    if (!raw) return [];
    return sanitizePosterList(JSON.parse(raw));
  } catch {
    return [];
  }
}

function savePostersCache(): void {
  try {
    localStorage.setItem(POSTERS_STORAGE_KEY, JSON.stringify(postersList));
  } catch {
    // Ignore storage quota issues safely (server store is primary)
  }
}

export function setPostersFromServer(serverPosters: unknown): void {
  postersList = sanitizePosterList(serverPosters);
  savePostersCache();
  posterChangeListeners.forEach((cb) => {
    try {
      cb();
    } catch {
      // Ignore subscriber errors
    }
  });
}

export function reloadPostersFromStorage(): void {
  postersList = loadPostersCache();
}

export function getAllUploadedPosters(): MathSymbolPoster[] {
  return getSortedPosters(postersList);
}

export function getPostersForSymbol(symbol: string): MathSymbolPoster[] {
  const target = normalizeSymbolTag(symbol);
  if (!target) return [];
  return getSortedPosters(postersList).filter((p) => normalizeSymbolTag(p.symbol) === target);
}

export function getPostersCount(): number {
  return postersList.length;
}

export function getPinnedPostersCount(): number {
  return postersList.filter((p) => p.pinned).length;
}

function getSortedPosters(list: MathSymbolPoster[]): MathSymbolPoster[] {
  return [...list].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    if (a.pinned && b.pinned) {
      return (b.pinnedAt || b.updatedAt) - (a.pinnedAt || a.updatedAt);
    }
    return b.createdAt - a.createdAt;
  });
}

function filterPosters(list: MathSymbolPoster[], query: string, pinnedOnly = false): MathSymbolPoster[] {
  const sorted = getSortedPosters(list);
  const q = query.trim().toLowerCase();
  return sorted.filter((p) => {
    if (pinnedOnly && !p.pinned) return false;
    if (!q) return true;
    return `${p.symbol} ${p.title} ${p.explanation}`.toLowerCase().includes(q);
  });
}

async function readUploadedPosterOrPdf(file: File): Promise<{
  dataUrl: string;
  fileType: 'image' | 'pdf';
  fileName: string;
}> {
  const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
  if (isPdf) {
    if (file.size > 15 * 1024 * 1024) {
      throw new Error('PDF கோப்பு 15MB-க்குள் இருக்க வேண்டும்.');
    }
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('PDF கோப்பைப் படிக்க முடியவில்லை.'));
      reader.onload = () => {
        const raw = typeof reader.result === 'string' ? reader.result : '';
        if (!raw || !isSafePdfDataUrl(raw)) {
          reject(new Error('செல்லுபடியாகும் PDF கோப்பைத் தேர்ந்தெடுக்கவும்.'));
          return;
        }
        resolve({ dataUrl: raw, fileType: 'pdf', fileName: file.name || 'math_symbol.pdf' });
      };
      reader.readAsDataURL(file);
    });
  }

  return new Promise((resolve, reject) => {
    if (!/^image\/(png|jpeg|jpg|webp)$/i.test(file.type)) {
      reject(new Error('PNG, JPG, WebP படம் அல்லது PDF கோப்பை மட்டும் தேர்ந்தெடுக்கவும்.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('படத்தைப் படிக்க முடியவில்லை.'));
    reader.onload = () => {
      const rawDataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawDataUrl || !isSafeImageDataUrl(rawDataUrl)) {
        reject(new Error('செல்லுபடியாகும் படத்தைத் தேர்ந்தெடுக்கவும்.'));
        return;
      }
      const img = new Image();
      img.onload = () => {
        const maxDim = 1800;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ dataUrl: rawDataUrl, fileType: 'image', fileName: file.name || 'math_poster.jpg' });
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        resolve({
          dataUrl: canvas.toDataURL(mime, 0.9),
          fileType: 'image',
          fileName: file.name || 'math_poster.jpg',
        });
      };
      img.onerror = () =>
        resolve({ dataUrl: rawDataUrl, fileType: 'image', fileName: file.name || 'math_poster.jpg' });
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

function insertAtCursor(el: HTMLInputElement | HTMLTextAreaElement, text: string): void {
  const start = el.selectionStart ?? el.value.length;
  const end = el.selectionEnd ?? el.value.length;
  el.value = el.value.slice(0, start) + text + el.value.slice(end);
  el.focus();
  const next = start + text.length;
  try {
    el.setSelectionRange(next, next);
  } catch {
    // Ignore
  }
}

// --- Server-Persisted Protected CRUD Mutations ---
async function upsertPoster(payload: {
  id?: string | null;
  symbol: string;
  title: string;
  explanation: string;
  mode: PosterUploadMode;
  imageUrl?: string;
  pendingDataUrl?: string | null;
  pendingFileType?: 'image' | 'pdf';
  pendingFileName?: string | null;
  pinned: boolean;
}): Promise<{ ok: boolean; error?: string; isEdit: boolean }> {
  if (!isMathSymbolsAdminLoggedIn()) {
    openMathSymbolsLoginModal();
    return { ok: false, error: 'ஆசிரியர் உள்நுழைவு (Admin Login) தேவை.', isEdit: false };
  }

  const symbol = payload.symbol.trim();
  const title = payload.title.trim();
  const explanation = payload.explanation.trim();
  if (!symbol || !title || !explanation) {
    return {
      ok: false,
      error: 'கணிதக் குறியீடு, தலைப்பு மற்றும் சுருக்கமான குறிப்பு/விளக்கம் ஆகிய மூன்றையும் உள்ளிடவும்.',
      isEdit: Boolean(payload.id),
    };
  }

  const existing = payload.id ? postersList.find((p) => p.id === payload.id) || null : null;
  let imageDataUrl = '';
  let imageUrl = '';
  let pdfDataUrl = '';
  let pdfUrl = '';
  let fileName = payload.pendingFileName?.trim() || existing?.fileName || '';

  if (payload.mode === 'upload') {
    if (payload.pendingDataUrl) {
      if (payload.pendingFileType === 'pdf' || isSafePdfDataUrl(payload.pendingDataUrl)) {
        if (!isSafePdfDataUrl(payload.pendingDataUrl)) {
          return { ok: false, error: 'செல்லுபடியாகும் PDF கோப்பை மட்டும் பதிவேற்றவும்.', isEdit: Boolean(existing) };
        }
        pdfDataUrl = payload.pendingDataUrl;
      } else {
        if (!isSafeImageDataUrl(payload.pendingDataUrl)) {
          return { ok: false, error: 'செல்லுபடியாகும் PNG/JPG/WebP படத்தை மட்டும் பதிவேற்றவும்.', isEdit: Boolean(existing) };
        }
        imageDataUrl = payload.pendingDataUrl;
      }
    } else if (existing?.pdfDataUrl) {
      pdfDataUrl = existing.pdfDataUrl;
    } else if (existing?.pdfUrl) {
      pdfUrl = existing.pdfUrl;
    } else if (existing?.imageDataUrl) {
      imageDataUrl = existing.imageDataUrl;
    } else if (existing?.imageUrl) {
      imageUrl = existing.imageUrl;
    } else {
      return {
        ok: false,
        error: 'உங்கள் கணித போஸ்டர் படம் (PNG/JPG/WebP) அல்லது PDF கோப்பைப் பதிவேற்றவும்.',
        isEdit: Boolean(existing),
      };
    }
  } else {
    const cleanUrl = (payload.imageUrl || '').trim();
    if (!cleanUrl || !isSafeHttpUrl(cleanUrl)) {
      return {
        ok: false,
        error: 'செல்லுபடியாகும் https:// அல்லது http:// படம் / PDF இணைப்பை உள்ளிடவும்.',
        isEdit: Boolean(existing),
      };
    }
    if (/\.pdf(\?.*)?$/i.test(cleanUrl)) {
      pdfUrl = cleanUrl;
      if (!fileName) fileName = 'math_symbol_document.pdf';
    } else {
      imageUrl = cleanUrl;
    }
  }

  try {
    const res = await fetch('/api/math-symbols/posters', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getMathSymbolsAuthHeaders(),
      },
      body: JSON.stringify({
        id: existing?.id || undefined,
        symbol,
        title,
        explanation,
        imageDataUrl: imageDataUrl || undefined,
        imageUrl: imageUrl || undefined,
        pdfDataUrl: pdfDataUrl || undefined,
        pdfUrl: pdfUrl || undefined,
        fileName: fileName || undefined,
        pinned: payload.pinned,
      }),
    });

    if (res.status === 401) {
      handleAuthUnauthorized(true);
      return { ok: false, error: 'உள்நுழைவு காலாவதியானது. மீண்டும் உள்நுழையவும்.', isEdit: Boolean(existing) };
    }

    const data = (await res.json().catch(() => ({}))) as {
      success?: boolean;
      isEdit?: boolean;
      posters?: MathSymbolPoster[];
      error?: string;
    };

    if (!res.ok || !data.success) {
      return { ok: false, error: data.error || 'போஸ்டர் / PDF-ஐ சேமிக்க முடியவில்லை.', isEdit: Boolean(existing) };
    }

    if (Array.isArray(data.posters)) {
      setPostersFromServer(data.posters);
    }
    triggerSync();
    return { ok: true, isEdit: Boolean(data.isEdit) };
  } catch {
    return { ok: false, error: 'சர்வருடன் இணைக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.', isEdit: Boolean(existing) };
  }
}

async function togglePinPoster(id: string): Promise<void> {
  if (!isMathSymbolsAdminLoggedIn()) {
    openMathSymbolsLoginModal();
    return;
  }
  try {
    const res = await fetch(`/api/math-symbols/posters/${encodeURIComponent(id)}/pin`, {
      method: 'POST',
      headers: getMathSymbolsAuthHeaders(),
    });
    if (res.status === 401) {
      handleAuthUnauthorized(true);
      return;
    }
    const data = (await res.json().catch(() => ({}))) as { posters?: MathSymbolPoster[] };
    if (res.ok && Array.isArray(data.posters)) {
      setPostersFromServer(data.posters);
      triggerSync();
    }
  } catch {
    // Keep current state
  }
}

async function deletePoster(id: string): Promise<boolean> {
  if (!isMathSymbolsAdminLoggedIn()) {
    openMathSymbolsLoginModal();
    return false;
  }
  try {
    const res = await fetch(`/api/math-symbols/posters/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: getMathSymbolsAuthHeaders(),
    });
    if (res.status === 401) {
      handleAuthUnauthorized(true);
      return false;
    }
    const data = (await res.json().catch(() => ({}))) as { posters?: MathSymbolPoster[] };
    if (!res.ok) return false;
    if (Array.isArray(data.posters)) {
      setPostersFromServer(data.posters);
    } else {
      postersList = postersList.filter((p) => p.id !== id);
      savePostersCache();
    }
    if (modalPosterEditId === id) {
      modalPosterEditId = null;
      modalPosterFormOpen = false;
    }
    if (adminPosterEditId === id) {
      adminPosterEditId = null;
    }
    modalPosterConfirmDelId = null;
    adminPosterConfirmDelId = null;
    if (lightboxPosterId === id) {
      closePosterLightbox();
    }
    triggerSync();
    return true;
  } catch {
    return false;
  }
}

export async function uploadCreatedPoster(payload: {
  symbol: string;
  tamilName: string;
  englishName: string;
  explanation: string;
  usage: string;
  example: string;
  posterTheme: PosterThemeId;
  imageDataUrl: string;
  pinned: boolean;
}): Promise<{ ok: boolean; error?: string }> {
  if (!isMathSymbolsAdminLoggedIn()) {
    openMathSymbolsLoginModal();
    return { ok: false, error: 'ஆசிரியர் உள்நுழைவு (Admin Login) தேவை.' };
  }

  const symbol = payload.symbol.trim();
  const tamilName = payload.tamilName.trim();
  const englishName = payload.englishName.trim();
  const explanation = payload.explanation.trim();
  const usage = payload.usage.trim();
  const example = payload.example.trim();

  if (!symbol) {
    return { ok: false, error: 'ஒரு கணிதக் குறியீட்டைத் தேர்ந்தெடுக்கவும் அல்லது டைப் செய்யவும்.' };
  }
  if (!tamilName && !englishName) {
    return { ok: false, error: 'குறியீட்டின் பெயரை (தமிழ் அல்லது ஆங்கிலத்தில்) உள்ளிடவும்.' };
  }
  if (!explanation) {
    return { ok: false, error: 'குறியீட்டின் விளக்கத்தை உள்ளிடவும்.' };
  }
  if (!isSafeImageDataUrl(payload.imageDataUrl)) {
    return { ok: false, error: 'போஸ்டர் படத்தை உருவாக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.' };
  }

  const title =
    tamilName && englishName ? `${tamilName} (${englishName})` : tamilName || englishName;
  const fullExplanationParts = [explanation];
  if (usage) fullExplanationParts.push(`பயன்பாடு (Usage): ${usage}`);
  if (example) fullExplanationParts.push(`எடுத்துக்காட்டு (Example): ${example}`);
  const fullExplanation = fullExplanationParts.join('\n\n');

  try {
    const res = await fetch('/api/math-symbols/posters', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getMathSymbolsAuthHeaders(),
      },
      body: JSON.stringify({
        symbol,
        title,
        explanation: fullExplanation,
        tamilName,
        englishName,
        usage,
        example,
        source: 'creator',
        posterTheme: payload.posterTheme,
        imageDataUrl: payload.imageDataUrl,
        pinned: payload.pinned,
      }),
    });

    if (res.status === 401) {
      handleAuthUnauthorized(true);
      return { ok: false, error: 'உள்நுழைவு காலாவதியானது. மீண்டும் உள்நுழையவும்.' };
    }

    const data = (await res.json().catch(() => ({}))) as {
      success?: boolean;
      posters?: MathSymbolPoster[];
      error?: string;
    };

    if (!res.ok || !data.success) {
      return { ok: false, error: data.error || 'போஸ்டரைப் பதிவேற்ற முடியவில்லை.' };
    }

    if (Array.isArray(data.posters)) {
      setPostersFromServer(data.posters);
    }
    triggerSync();
    return { ok: true };
  } catch {
    return { ok: false, error: 'சர்வருடன் இணைக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.' };
  }
}

export async function togglePinPosterById(id: string): Promise<void> {
  await togglePinPoster(id);
}

export async function deletePosterById(id: string): Promise<boolean> {
  return deletePoster(id);
}

export function getCopiedPosterId(): string | null {
  return copiedPosterId;
}

export async function copyPosterText(poster: MathSymbolPoster): Promise<void> {
  const heading = formatPosterHeading(poster.symbol, poster.title);
  const textToCopy = `${heading}\n${poster.explanation}`;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(textToCopy);
    } else {
      const ta = document.createElement('textarea');
      ta.value = textToCopy;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    copiedPosterId = poster.id;
    triggerSync();
    window.setTimeout(() => {
      if (copiedPosterId === poster.id) {
        copiedPosterId = null;
        triggerSync();
      }
    }, 1600);
  } catch {
    // Silent fallback
  }
}

export function openModalPosterEditById(posterId: string): boolean {
  if (!isMathSymbolsAdminLoggedIn()) {
    openMathSymbolsLoginModal(() => openModalPosterEditById(posterId));
    return false;
  }
  const target = postersList.find((p) => p.id === posterId);
  if (!target) return false;
  modalPosterEditId = target.id;
  modalPosterFormOpen = true;
  modalPosterPrefillSymbol = null;
  modalPosterMode = target.imageDataUrl || target.pdfDataUrl ? 'upload' : 'url';
  modalPosterPendingDataUrl = null;
  modalPosterPendingFileType = isPosterPdf(target) ? 'pdf' : 'image';
  modalPosterPendingFileName = target.fileName || null;
  modalPosterConfirmDelId = null;
  modalPosterError = null;
  triggerSync();
  return true;
}

// --- Direct Download of the User's Actual Uploaded Poster Image or PDF ---
export async function downloadPosterOrPdf(poster: MathSymbolPoster): Promise<boolean> {
  return downloadUploadedPosterImage(poster);
}

async function downloadUploadedPosterImage(poster: MathSymbolPoster): Promise<boolean> {
  const isPdf = isPosterPdf(poster);
  const src = isPdf ? getSafePosterPdfSrc(poster) : getSafePosterImageSrc(poster);
  if (!src) return false;
  const safeBase = poster.title.replace(/[^a-zA-Z0-9\u0B80-\u0BFF]+/g, '_').slice(0, 40) || 'math_poster';
  const ext = isPdf
    ? 'pdf'
    : src.startsWith('data:image/png')
      ? 'png'
      : src.startsWith('data:image/webp')
        ? 'webp'
        : 'jpg';
  const fileName = isPdf && poster.fileName ? poster.fileName : `${safeBase}.${ext}`;

  return downloadBrandedFile(src, fileName, { fallbackHref: src });
}

async function sharePoster(poster: MathSymbolPoster): Promise<string> {
  const heading = formatPosterHeading(poster.symbol, poster.title);
  const shareText = `📐 ${heading}\n\n${poster.explanation}\n\n— செந்தில் கணித கூடம் (Senthil Kanitha Koodam)`;
  try {
    if (typeof navigator.share === 'function') {
      await navigator.share({
        title: heading,
        text: shareText,
        url: window.location.href,
      });
      return 'போஸ்டர் விவரம் வெற்றிகரமாகப் பகிரப்பட்டது!';
    }
  } catch {
    // Fall back to clipboard
  }
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(`${shareText}\n${window.location.href}`);
    } else {
      const ta = document.createElement('textarea');
      ta.value = `${shareText}\n${window.location.href}`;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    return 'போஸ்டர் விவரம் நகலெடுக்கப்பட்டது! வாட்ஸ்அப் / பிற செயலிகளில் ஒட்டிப் பகிரலாம்.';
  } catch {
    return 'பகிர்வதற்கான இணைப்பு தயாராக உள்ளது.';
  }
}

// --- Full-View Zoom / Download / Share Poster Lightbox ---
function ensureLightboxHost(): HTMLElement {
  let host = document.getElementById('skk-math-poster-lightbox');
  if (!host) {
    host = document.createElement('div');
    host.id = 'skk-math-poster-lightbox';
    host.className =
      'hidden fixed inset-0 z-[138] bg-[#040E27]/88 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto';
    host.setAttribute('role', 'dialog');
    host.setAttribute('aria-modal', 'true');
    host.setAttribute('aria-labelledby', 'msp-lightbox-heading');
    document.body.appendChild(host);

    host.addEventListener('click', (e) => {
      if (e.target === host) {
        closePosterLightbox();
      }
    });
  }
  return host;
}

export function isPosterLightboxOpen(): boolean {
  return Boolean(lightboxPosterId);
}

function revokeLightboxPdfBlob(): void {
  if (lightboxPdfBlobUrl) {
    URL.revokeObjectURL(lightboxPdfBlobUrl);
    lightboxPdfBlobUrl = null;
  }
}

export function closePosterLightbox(): void {
  lightboxPosterId = null;
  lightboxZoomed = false;
  lightboxFeedback = null;
  revokeLightboxPdfBlob();
  const host = document.getElementById('skk-math-poster-lightbox');
  if (host) {
    host.classList.add('hidden');
    host.classList.remove('flex');
    host.innerHTML = '';
  }
}

export function openPosterLightbox(posterId: string): void {
  const target = postersList.find((p) => p.id === posterId);
  if (!target) return;
  revokeLightboxPdfBlob();
  lightboxPosterId = posterId;
  lightboxZoomed = false;
  lightboxFeedback = null;
  if (isPosterPdf(target) && target.pdfDataUrl) {
    lightboxPdfBlobUrl = createSafePdfBlobUrl(target.pdfDataUrl);
  }
  const host = ensureLightboxHost();
  host.classList.remove('hidden');
  host.classList.add('flex');
  renderPosterLightbox();
}

function renderPosterLightbox(): void {
  if (!lightboxPosterId) return;
  const poster = postersList.find((p) => p.id === lightboxPosterId);
  if (!poster) {
    closePosterLightbox();
    return;
  }
  const host = ensureLightboxHost();
  const isPdf = isPosterPdf(poster);
  const imgSrc = getSafePosterImageSrc(poster);
  const pdfSrc = isPdf ? lightboxPdfBlobUrl || getSafePosterPdfSrc(poster) : null;
  const heading = formatPosterHeading(poster.symbol, poster.title);

  host.innerHTML = `
    <div class="relative w-full max-w-4xl max-h-[92vh] bg-white rounded-3xl shadow-2xl border-2 border-gold-500 overflow-hidden flex flex-col my-auto">
      <!-- Top Section: Bold Symbol & Title Header -->
      <div class="bg-gradient-to-r from-[#061539] via-[#0c2459] to-[#13295e] px-5 sm:px-7 py-4 border-b-2 border-gold-500 flex items-center justify-between gap-3 shrink-0">
        <div class="min-w-0">
          <p class="text-[11px] font-bold text-gold-300">
            குறியீடு குறிச்சொல்: <span class="font-serif text-sm text-white">${escapeHtml(poster.symbol)}</span> · ${
              isPdf ? 'PDF ஆவணம் (PDF Document Viewer)' : 'முழுப் பார்வை (Full-View Poster)'
            }
          </p>
          <h3 id="msp-lightbox-heading" class="text-lg sm:text-2xl font-extrabold text-white leading-snug mt-0.5">
            ${escapeHtml(heading)}
          </h3>
        </div>
        <button
          type="button"
          id="msp-lightbox-close"
          aria-label="மூடு (Close)"
          class="min-w-[42px] min-h-[42px] rounded-xl bg-white/12 hover:bg-gold-500 text-white hover:text-royal-950 border border-white/25 flex items-center justify-center text-lg transition-colors shrink-0 cursor-pointer"
        >
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
      </div>

      <!-- Middle & Bottom Scrollable Poster / PDF Showcase -->
      <div class="flex-1 overflow-y-auto bg-slate-50 p-4 sm:p-6 space-y-5">
        <div class="rounded-2xl border-2 border-gold-500/80 bg-[#061539] overflow-hidden shadow-lg">
          ${
            isPdf && pdfSrc
              ? `
            <div class="w-full bg-slate-900">
              <div class="px-4 py-2.5 bg-[#061539] border-b border-gold-500/40 flex flex-wrap items-center justify-between gap-2 text-xs text-gold-300 font-bold">
                <span class="inline-flex items-center gap-2 truncate">
                  <i class="fa-solid fa-file-pdf text-rose-400 text-sm" aria-hidden="true"></i>
                  <span class="truncate">${escapeHtml(poster.fileName || `${poster.title}.pdf`)}</span>
                </span>
                <a
                  href="${escapeHtml(pdfSrc)}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-gold-500 text-gold-200 hover:text-royal-950 text-[11px] font-extrabold inline-flex items-center gap-1 whitespace-nowrap transition-colors"
                >
                  <i class="fa-solid fa-arrow-up-right-from-square text-[10px]" aria-hidden="true"></i>
                  <span>புதிய தாவலில் திற</span>
                </a>
              </div>
              <iframe
                src="${escapeHtml(pdfSrc)}"
                title="${escapeHtml(heading)}"
                class="w-full h-[58vh] min-h-[380px] bg-white"
              ></iframe>
            </div>
          `
              : `
            <div class="${lightboxZoomed ? 'overflow-auto max-h-[65vh]' : 'max-h-[62vh] w-full flex items-center justify-center p-2'}">
              ${
                imgSrc
                  ? `<img
                      src="${escapeHtml(imgSrc)}"
                      alt="${escapeHtml(heading)}"
                      referrerpolicy="no-referrer"
                      class="${lightboxZoomed ? 'w-[155%] max-w-none h-auto' : 'max-h-[58vh] w-auto max-w-full object-contain'} transition-transform duration-200 rounded-lg"
                    />`
                  : `<div class="p-8 text-center text-slate-200 text-sm font-bold">போஸ்டர் படம் / PDF கிடைக்கவில்லை.</div>`
              }
            </div>
          `
          }
        </div>

        <div class="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 space-y-2 shadow-2xs">
          <h4 class="text-xs sm:text-sm font-extrabold text-royal-950 inline-flex items-center gap-2">
            <i class="fa-solid fa-book-open text-amber-600" aria-hidden="true"></i>
            <span>விளக்கம் மற்றும் பயன்கள் (Explanation &amp; Practical Uses)</span>
          </h4>
          <p class="text-sm sm:text-base text-slate-800 font-medium leading-relaxed whitespace-pre-line">
            ${escapeHtml(poster.explanation)}
          </p>
        </div>

        ${
          lightboxFeedback
            ? `
          <div class="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs sm:text-sm font-bold flex items-center gap-2">
            <i class="fa-solid fa-circle-check text-emerald-600 shrink-0" aria-hidden="true"></i>
            <span>${escapeHtml(lightboxFeedback)}</span>
          </div>
        `
            : ''
        }
      </div>

      <!-- Lightbox Action Footer -->
      <div class="bg-white px-5 sm:px-7 py-3.5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
        <div class="flex flex-wrap items-center gap-2">
          ${
            !isPdf
              ? `
            <button
              type="button"
              id="msp-lightbox-zoom-btn"
              class="min-h-[40px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-royal-950 font-bold text-xs sm:text-sm inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <i class="fa-solid ${lightboxZoomed ? 'fa-magnifying-glass-minus' : 'fa-magnifying-glass-plus'}" aria-hidden="true"></i>
              <span>${lightboxZoomed ? 'சாதாரண அளவு (Fit)' : 'பெரிதாக்கு (Zoom)'}</span>
            </button>
          `
              : ''
          }
          <button
            type="button"
            id="msp-lightbox-copy-btn"
            class="min-h-[40px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-royal-950 font-bold text-xs sm:text-sm inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <i class="fa-solid fa-copy" aria-hidden="true"></i>
            <span>நகலெடு (Copy)</span>
          </button>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            id="msp-lightbox-share-btn"
            class="min-h-[40px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm shadow-xs inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <i class="fa-solid fa-share-nodes" aria-hidden="true"></i>
            <span>பகிர் (Share)</span>
          </button>
          <button
            type="button"
            id="msp-lightbox-download-btn"
            class="min-h-[40px] px-4 py-2 rounded-xl bg-royal-900 hover:bg-royal-800 text-gold-300 font-extrabold text-xs sm:text-sm shadow-xs inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <i class="fa-solid fa-download" aria-hidden="true"></i>
            <span>${isPdf ? 'PDF பதிவிறக்கம்' : 'பதிவிறக்கம் (Download)'}</span>
          </button>
        </div>
      </div>
    </div>
  `;

  host.querySelector('#msp-lightbox-close')?.addEventListener('click', closePosterLightbox);
  host.querySelector('#msp-lightbox-zoom-btn')?.addEventListener('click', () => {
    lightboxZoomed = !lightboxZoomed;
    renderPosterLightbox();
  });
  host.querySelector('#msp-lightbox-copy-btn')?.addEventListener('click', async () => {
    await copyPosterText(poster);
    lightboxFeedback = 'குறியீடு மற்றும் விளக்கம் நகலெடுக்கப்பட்டது!';
    renderPosterLightbox();
  });
  host.querySelector('#msp-lightbox-download-btn')?.addEventListener('click', async () => {
    const ok = await downloadUploadedPosterImage(poster);
    lightboxFeedback = ok
      ? isPdf
        ? 'PDF கோப்பு பதிவிறக்கப்பட்டது!'
        : 'போஸ்டர் படம் பதிவிறக்கப்பட்டது!'
      : 'கோப்பைப் பதிவிறக்க முடியவில்லை.';
    renderPosterLightbox();
  });
  host.querySelector('#msp-lightbox-share-btn')?.addEventListener('click', async () => {
    lightboxFeedback = await sharePoster(poster);
    renderPosterLightbox();
  });
}

// --- Shared Upload/Edit Poster or PDF Form HTML Builder ---
function renderPosterFormHtml(opts: {
  prefix: 'modal' | 'admin';
  editing: MathSymbolPoster | null;
  prefillSymbol?: string | null;
  mode: PosterUploadMode;
  pendingDataUrl: string | null;
  pendingFileType: 'image' | 'pdf';
  pendingFileName: string | null;
  pickerTarget: 'symbol' | 'title' | 'explanation';
  saving: boolean;
  error: string | null;
}): string {
  const {
    prefix,
    editing,
    prefillSymbol,
    mode,
    pendingDataUrl,
    pendingFileType,
    pendingFileName,
    pickerTarget,
    saving,
    error,
  } = opts;
  const isPendingPdf = Boolean(pendingDataUrl && pendingFileType === 'pdf');
  const isExistingPdf = Boolean(!pendingDataUrl && editing && isPosterPdf(editing));
  const previewImgSrc =
    pendingDataUrl && !isPendingPdf
      ? pendingDataUrl
      : !isExistingPdf && editing
        ? getSafePosterImageSrc(editing)
        : null;
  const pdfDisplayName = pendingFileName || editing?.fileName || 'math_symbol_document.pdf';
  const existingSymbols = symbolListProvider ? symbolListProvider() : [];
  const initialSymbol = editing?.symbol || prefillSymbol || '';

  return `
    <form id="${prefix}-msp-form" class="rounded-2xl bg-white border-2 border-gold-500/90 shadow-sm p-4 sm:p-5 space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200">
        <h4 class="text-sm sm:text-base font-extrabold text-royal-950 inline-flex items-center gap-2">
          <i class="fa-solid ${editing ? 'fa-pen-to-square text-amber-600' : 'fa-cloud-arrow-up text-royal-800'}" aria-hidden="true"></i>
          <span>${editing ? 'போஸ்டர் / PDF-ஐப் புதுப்பி (Update Poster / PDF)' : 'போஸ்டர் படம் (JPG/PNG) அல்லது PDF அப்லோட் செய் (Upload Poster / PDF)'}</span>
        </h4>
        ${
          editing || prefix === 'modal'
            ? `<button type="button" id="${prefix}-msp-cancel-form" class="text-xs font-bold text-rose-600 hover:underline cursor-pointer">ரத்து செய் (Cancel)</button>`
            : ''
        }
      </div>

      ${
        existingSymbols.length > 0
          ? `
        <div class="rounded-xl bg-amber-50/70 border border-amber-200/90 p-3 space-y-2">
          <p class="text-[11px] font-extrabold text-royal-950 inline-flex items-center gap-1.5">
            <i class="fa-solid fa-tag text-amber-600" aria-hidden="true"></i>
            <span>சேமித்த குறியீட்டைத் தேர்ந்தெடு (Tag with Existing Math Symbol):</span>
          </p>
          <div class="flex flex-wrap gap-1.5">
            ${existingSymbols
              .map(
                (item) => `
              <button
                type="button"
                data-${prefix}-msp-tag-symbol="${escapeHtml(item.symbol)}"
                data-${prefix}-msp-tag-title="${escapeHtml(item.title)}"
                class="min-h-[34px] px-2.5 py-1 rounded-lg bg-white hover:bg-royal-900 text-royal-950 hover:text-gold-300 border border-amber-300 text-xs font-bold transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span class="font-serif font-extrabold text-sm">${escapeHtml(item.symbol)}</span>
                <span class="max-w-[140px] truncate">${escapeHtml(item.title)}</span>
              </button>
            `,
              )
              .join('')}
          </div>
        </div>
      `
          : ''
      }

      <!-- 25-Button Quick Math Symbol Picker Toolbar -->
      <div class="rounded-xl bg-[#071842]/[0.04] border border-slate-200 p-3 space-y-2.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-xs font-extrabold text-royal-950 inline-flex items-center gap-1.5">
            <i class="fa-solid fa-keyboard text-gold-600" aria-hidden="true"></i>
            <span>விரைவு கணிதக் குறியீடுகள் (Quick Math Symbol Picker)</span>
          </span>
          <div class="inline-flex items-center gap-1 p-0.5 bg-slate-200/80 rounded-lg text-[11px] font-bold">
            <button type="button" data-${prefix}-msp-target="symbol" class="px-2.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              pickerTarget === 'symbol' ? 'bg-royal-900 text-gold-300 shadow-xs' : 'text-slate-700 hover:text-royal-950'
            }">குறியீடு</button>
            <button type="button" data-${prefix}-msp-target="title" class="px-2.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              pickerTarget === 'title' ? 'bg-royal-900 text-gold-300 shadow-xs' : 'text-slate-700 hover:text-royal-950'
            }">தலைப்பு</button>
            <button type="button" data-${prefix}-msp-target="explanation" class="px-2.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              pickerTarget === 'explanation' ? 'bg-royal-900 text-gold-300 shadow-xs' : 'text-slate-700 hover:text-royal-950'
            }">விளக்கம்</button>
          </div>
        </div>
        <div class="flex flex-wrap gap-1.5">
          ${POSTER_QUICK_SYMBOLS.map(
            (s) => `
            <button
              type="button"
              data-${prefix}-msp-pick="${escapeHtml(s.glyph)}"
              title="${escapeHtml(s.label)}"
              class="min-w-[38px] min-h-[38px] px-2 rounded-lg bg-white hover:bg-royal-900 text-royal-950 hover:text-gold-300 border border-slate-300 hover:border-gold-500 font-serif font-extrabold text-base shadow-2xs transition-colors inline-flex items-center justify-center cursor-pointer"
            >
              ${escapeHtml(s.glyph)}
            </button>
          `,
          ).join('')}
        </div>
      </div>

      <!-- 1. Math Symbol Tag & Title -->
      <div class="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div class="sm:col-span-3">
          <label for="${prefix}-msp-symbol" class="block text-xs font-extrabold text-royal-950 mb-1">
            1. கணிதக் குறியீடு (Symbol) *
          </label>
          <input
            type="text"
            id="${prefix}-msp-symbol"
            required
            value="${escapeHtml(initialSymbol)}"
            placeholder="π, ∑, √..."
            class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 focus:border-royal-900 focus:ring-2 focus:ring-royal-900/15 outline-none text-2xl font-serif font-extrabold text-center text-royal-950 bg-amber-50/45"
          />
        </div>
        <div class="sm:col-span-9">
          <label for="${prefix}-msp-title" class="block text-xs font-extrabold text-royal-950 mb-1">
            தலைப்பு / குறியீட்டின் பெயர் (Title / Symbol Name) *
          </label>
          <input
            type="text"
            id="${prefix}-msp-title"
            required
            value="${escapeHtml(editing?.title || '')}"
            placeholder="எ.கா: பை (Pi) — வட்டத்தின் சூத்திரங்கள் / கணிதக் குறியீடுகள் PDF"
            class="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 focus:border-royal-900 focus:ring-2 focus:ring-royal-900/15 outline-none text-xs sm:text-sm font-bold text-royal-950 bg-white"
          />
        </div>
      </div>

      <!-- 2. Real User Poster Image (JPG/PNG/WebP) OR PDF File Upload / Direct URL -->
      <div class="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-xs font-extrabold text-royal-950">
            2. போஸ்டர் படம் (JPG / PNG) அல்லது PDF கோப்பு பதிவேற்று *
          </span>
          <div class="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/80 rounded-xl text-[11px] font-extrabold">
            <button type="button" data-${prefix}-msp-mode="upload" class="min-h-[32px] px-2.5 py-1 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'upload' ? 'bg-royal-900 text-gold-300 shadow-xs' : 'text-slate-700 hover:text-royal-950'
            }">
              <i class="fa-solid fa-upload mr-1" aria-hidden="true"></i>படம் / PDF அப்லோட்
            </button>
            <button type="button" data-${prefix}-msp-mode="url" class="min-h-[32px] px-2.5 py-1 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'url' ? 'bg-royal-900 text-gold-300 shadow-xs' : 'text-slate-700 hover:text-royal-950'
            }">
              <i class="fa-solid fa-link mr-1" aria-hidden="true"></i>இணைப்பு (URL)
            </button>
          </div>
        </div>

        ${
          mode === 'upload'
            ? `
          <div class="space-y-2.5">
            <div class="flex flex-wrap items-center gap-2.5">
              <label class="min-h-[42px] px-4 py-2 rounded-xl bg-royal-900 hover:bg-royal-800 text-gold-300 font-extrabold text-xs inline-flex items-center gap-2 cursor-pointer shadow-xs">
                <i class="fa-solid fa-cloud-arrow-up" aria-hidden="true"></i>
                <span>${previewImgSrc || isPendingPdf || isExistingPdf ? 'புதிய படம் / PDF மாற்று' : 'படம் (JPG/PNG) அல்லது PDF தேர்வு செய்'}</span>
                <input type="file" id="${prefix}-msp-file" accept="image/png,image/jpeg,image/webp,application/pdf,.pdf" class="hidden" />
              </label>
              ${
                pendingDataUrl
                  ? `<span class="text-xs font-bold text-emerald-700 inline-flex items-center gap-1"><i class="fa-solid fa-circle-check" aria-hidden="true"></i>${
                      isPendingPdf ? `PDF கோப்பு தேர்ந்தெடுக்கப்பட்டது: ${escapeHtml(pdfDisplayName)}` : 'புதிய போஸ்டர் படம் தேர்ந்தெடுக்கப்பட்டது'
                    }</span>`
                  : editing
                    ? `<span class="text-xs font-semibold text-slate-600">தற்போது உள்ள ${
                        isExistingPdf ? 'PDF கோப்பு' : 'போஸ்டர் படம்'
                      } பாதுகாப்பாக உள்ளது (மாற்ற விரும்பினால் மட்டும் புதிய கோப்பைத் தேர்ந்தெடுக்கவும்).</span>`
                    : `<span class="text-xs text-slate-500 font-medium">உங்கள் கணினி / மொபைலிலிருந்து JPG, PNG, WebP அல்லது PDF கோப்பை நேரடியாக அப்லோட் செய்யலாம்.</span>`
              }
            </div>
            ${
              isPendingPdf || isExistingPdf
                ? `
              <div class="rounded-xl border-2 border-rose-200 bg-rose-50/70 px-4 py-3 flex items-center gap-3">
                <span class="w-11 h-11 rounded-xl bg-rose-600 text-white flex items-center justify-center text-xl shrink-0 shadow-xs">
                  <i class="fa-solid fa-file-pdf" aria-hidden="true"></i>
                </span>
                <div class="min-w-0">
                  <p class="text-xs font-extrabold text-rose-950 truncate">${escapeHtml(pdfDisplayName)}</p>
                  <p class="text-[11px] font-semibold text-rose-800">PDF ஆவணம் தயார் — சேமித்தவுடன் முன்னால் டிஸ்ப்ளேயில் உடனடியாகத் தெரியும்.</p>
                </div>
              </div>
            `
                : previewImgSrc
                  ? `
              <div class="rounded-xl border border-gold-400/70 bg-[#061539] p-2 flex items-center justify-center max-h-56 overflow-hidden">
                <img src="${escapeHtml(previewImgSrc)}" alt="போஸ்டர் முன்னோட்டம்" class="max-h-52 w-auto object-contain rounded-lg" />
              </div>
            `
                  : ''
            }
          </div>
        `
            : `
          <div class="space-y-2">
            <label for="${prefix}-msp-url" class="block text-[11px] font-bold text-slate-600">
              போஸ்டர் படம் அல்லது PDF கோப்பின் நேரடி https:// இணைப்பு (Direct Image / PDF URL) *
            </label>
            <input
              type="url"
              id="${prefix}-msp-url"
              value="${escapeHtml(editing?.pdfUrl || editing?.imageUrl || '')}"
              placeholder="https://example.com/math-poster.jpg அல்லது .pdf"
              class="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-300 focus:border-royal-900 focus:ring-2 focus:ring-royal-900/15 outline-none text-xs sm:text-sm font-medium text-royal-950 bg-white"
            />
          </div>
        `
        }
      </div>

      <!-- 3. Explanation & Practical Uses -->
      <div>
        <label for="${prefix}-msp-explanation" class="block text-xs font-extrabold text-royal-950 mb-1">
          3. விளக்கம் மற்றும் பயன்கள் (Explanation &amp; Uses) *
        </label>
        <textarea
          id="${prefix}-msp-explanation"
          rows="3"
          required
          placeholder="இந்தக் கணிதக் குறியீட்டின் தெளிவான விளக்கம் மற்றும் நடைமுறைப் பயன்களைத் தமிழ் / ஆங்கிலத்தில் எழுதவும்..."
          class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 focus:ring-2 focus:ring-royal-900/15 outline-none text-xs sm:text-sm font-medium text-slate-900 bg-white leading-relaxed"
        >${escapeHtml(editing?.explanation || '')}</textarea>
      </div>

      <!-- Pin Toggle & Save CTA -->
      <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
        <label class="inline-flex items-center gap-2 text-xs font-extrabold text-royal-950 cursor-pointer select-none">
          <input
            type="checkbox"
            id="${prefix}-msp-pinned"
            ${editing?.pinned ? 'checked' : ''}
            class="w-4 h-4 rounded border-slate-300 text-royal-900 focus:ring-royal-900"
          />
          <span>மேலே பின் செய் (Pin Poster to Top)</span>
        </label>

        <button
          type="submit"
          ${saving ? 'disabled' : ''}
          class="min-h-[42px] px-5 py-2 rounded-xl bg-royal-900 hover:bg-royal-800 disabled:opacity-60 text-gold-300 font-extrabold text-xs sm:text-sm shadow inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
        >
          <i class="fa-solid fa-floppy-disk" aria-hidden="true"></i>
          <span>${
            saving
              ? 'சேமிக்கிறது...'
              : editing
                ? 'போஸ்டரைப் புதுப்பி (Update Poster)'
                : 'போஸ்டரைப் பதிவேற்றி சேமி (Save Poster)'
          }</span>
        </button>
      </div>

      ${
        error
          ? `<div class="px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 text-xs font-bold">${escapeHtml(error)}</div>`
          : ''
      }
    </form>
  `;
}

// --- 1. Public Educational Posters Tab Inside the Folder Modal ---
export function isModalPosterFormOpen(): boolean {
  return modalPosterFormOpen;
}

export function openModalPosterFormForSymbol(symbol?: string): void {
  if (!isMathSymbolsAdminLoggedIn()) {
    openMathSymbolsLoginModal(() => openModalPosterFormForSymbol(symbol));
    return;
  }
  modalPosterFormOpen = true;
  modalPosterEditId = null;
  modalPosterPrefillSymbol = symbol?.trim() || null;
  modalPosterPendingDataUrl = null;
  modalPosterMode = 'upload';
  modalPosterError = null;
  triggerSync();
}

export function toggleModalPosterForm(): void {
  if (!isMathSymbolsAdminLoggedIn()) {
    openMathSymbolsLoginModal(() => toggleModalPosterForm());
    return;
  }
  modalPosterFormOpen = !modalPosterFormOpen;
  if (!modalPosterFormOpen) {
    modalPosterEditId = null;
    modalPosterPrefillSymbol = null;
    modalPosterPendingDataUrl = null;
    modalPosterError = null;
  } else {
    modalPosterMode = 'upload';
    modalPosterError = null;
  }
  triggerSync();
}

export function resetModalPosterTransientState(): void {
  modalPosterFormOpen = false;
  modalPosterEditId = null;
  modalPosterPrefillSymbol = null;
  modalPosterConfirmDelId = null;
  modalPosterPendingDataUrl = null;
  modalPosterError = null;
}

export function renderPostersTabContentHtml(opts: {
  searchQuery: string;
  pinnedOnly: boolean;
  adminUnlocked: boolean;
}): string {
  const { searchQuery, pinnedOnly, adminUnlocked } = opts;
  const filtered = filterPosters(postersList, searchQuery, pinnedOnly);
  const editing = modalPosterEditId ? postersList.find((p) => p.id === modalPosterEditId) || null : null;

  return `
    <div class="space-y-5">
      ${
        modalPosterStatus
          ? `
        <div class="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs sm:text-sm font-bold flex items-center justify-between gap-2">
          <span class="inline-flex items-center gap-2">
            <i class="fa-solid fa-circle-check text-emerald-600" aria-hidden="true"></i>
            <span>${escapeHtml(modalPosterStatus)}</span>
          </span>
          <button type="button" id="modal-msp-dismiss-status" class="text-emerald-700 hover:text-emerald-950 font-extrabold text-xs px-2 py-0.5 cursor-pointer">✕</button>
        </div>
      `
          : ''
      }

      <!-- Admin Upload / Update Poster or PDF Form (Visible ONLY when Admin is logged in) -->
      ${
        adminUnlocked && modalPosterFormOpen
          ? renderPosterFormHtml({
              prefix: 'modal',
              editing,
              prefillSymbol: modalPosterPrefillSymbol,
              mode: modalPosterMode,
              pendingDataUrl: modalPosterPendingDataUrl,
              pendingFileType: modalPosterPendingFileType,
              pendingFileName: modalPosterPendingFileName,
              pickerTarget: modalPosterPickerTarget,
              saving: modalPosterSaving,
              error: modalPosterError,
            })
          : ''
      }

      ${
        filtered.length === 0
          ? `
        <div class="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-8 sm:p-10 text-center space-y-3">
          <div class="w-14 h-14 mx-auto rounded-2xl bg-royal-900/8 text-royal-900 flex items-center justify-center text-2xl">
            <i class="fa-solid fa-images" aria-hidden="true"></i>
          </div>
          <h4 class="text-base font-extrabold text-royal-950">
            ${
              postersList.length === 0
                ? 'தற்போது பதிவேற்றிய கணித போஸ்டர்கள் இல்லை'
                : 'தேடிய கணித குறியீடு போஸ்டர் கிடைக்கவில்லை'
            }
          </h4>
          <p class="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
            ${
              postersList.length === 0
                ? adminUnlocked
                  ? 'மேலே உள்ள "போஸ்டர் பதிவேற்று" பொத்தானை அழுத்தி உங்கள் கணித போஸ்டர் படத்தைப் பதிவேற்றவும்.'
                  : 'ஆசிரியர் போஸ்டர்களைப் பதிவேற்றியவுடன் அவை இங்கே மாணவர்களுக்குத் தெளிவாகக் காண்பிக்கப்படும்.'
                : 'வேறு குறியீடு அல்லது வார்த்தையைத் தேடிப் பார்க்கவும்.'
            }
          </p>
          ${
            adminUnlocked && postersList.length === 0 && !modalPosterFormOpen
              ? `
            <button
              type="button"
              id="modal-msp-empty-upload-btn"
              class="min-h-[42px] px-4 py-2 rounded-xl bg-royal-900 hover:bg-royal-800 text-gold-300 font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <i class="fa-solid fa-cloud-arrow-up" aria-hidden="true"></i>
              <span>முதல் போஸ்டரைப் பதிவேற்று (Upload Poster)</span>
            </button>
          `
              : ''
          }
        </div>
      `
          : `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
          ${filtered
            .map((poster) => {
              const isPdf = isPosterPdf(poster);
              const imgSrc = getSafePosterImageSrc(poster);
              const heading = formatPosterHeading(poster.symbol, poster.title);
              const confirmingDel = modalPosterConfirmDelId === poster.id;
              const isCopied = copiedPosterId === poster.id;
              return `
              <article
                class="rounded-3xl bg-white ${
                  poster.pinned
                    ? 'border-2 border-gold-500 shadow-[0_14px_32px_-12px_rgba(212,175,55,0.38)]'
                    : 'border-2 border-slate-200/95 shadow-md hover:border-gold-400'
                } overflow-hidden flex flex-col transition-all"
              >
                <!-- 1. TOP SECTION: Bold Symbol Tag & Title -->
                <header class="bg-gradient-to-r from-[#061539] via-[#0c2459] to-[#13295e] px-5 py-4 border-b-2 border-gold-500">
                  <div class="flex items-start justify-between gap-2.5">
                    <div class="min-w-0">
                      <span class="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-gold-300 mb-1">
                        <span class="px-2 py-0.5 rounded-md bg-white/12 border border-gold-400/40 font-serif text-xs text-white">${escapeHtml(poster.symbol)}</span>
                        <span>${isPdf ? 'கணிதக் குறியீடு PDF ஆவணம்' : 'கணிதக் குறியீடு போஸ்டர்'}</span>
                      </span>
                      <h3 class="text-base sm:text-lg font-extrabold text-white leading-snug tracking-tight">
                        ${escapeHtml(heading)}
                      </h3>
                    </div>
                    ${
                      poster.pinned
                        ? `
                      <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gradient-to-r from-gold-400 to-amber-500 text-royal-950 font-extrabold text-[11px] shadow-xs shrink-0 whitespace-nowrap">
                        <i class="fa-solid fa-thumbtack text-[10px]" aria-hidden="true"></i>
                        <span>பின்</span>
                      </span>
                    `
                        : ''
                    }
                  </div>
                </header>

                <!-- 2. MIDDLE SECTION: Real Uploaded Poster Image OR PDF Preview Card -->
                <div class="p-4 pb-0 bg-gradient-to-b from-amber-50/40 to-white">
                  <button
                    type="button"
                    data-msp-open-lightbox="${escapeHtml(poster.id)}"
                    aria-label="${escapeHtml(heading)} ${isPdf ? 'PDF-ஐத் திற' : 'போஸ்டரை முழு அளவில் பார்'}"
                    class="group relative block w-full min-h-[380px] sm:min-h-[460px] rounded-2xl border-2 border-gold-500/85 bg-[#040E27] overflow-hidden shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-900 cursor-pointer p-2 flex items-center justify-center"
                  >
                    ${
                      isPdf
                        ? `
                      <div class="w-full h-full min-h-[380px] bg-gradient-to-br from-[#071842] via-[#102b66] to-[#1a1033] flex flex-col items-center justify-center p-5 text-center gap-3">
                        <div class="w-16 h-16 rounded-2xl bg-rose-600/90 border-2 border-amber-300 text-white flex items-center justify-center text-3xl shadow-lg transition-transform duration-200 group-hover:scale-105">
                          <i class="fa-solid fa-file-pdf" aria-hidden="true"></i>
                        </div>
                        <div class="space-y-1 max-w-full">
                          <p class="text-gold-300 font-serif font-extrabold text-2xl leading-none">${escapeHtml(poster.symbol)}</p>
                          <p class="text-xs font-extrabold text-white truncate max-w-[240px] mx-auto">${escapeHtml(poster.fileName || `${poster.title}.pdf`)}</p>
                          <p class="text-[11px] font-bold text-slate-300">PDF ஆவணத்தைத் திறக்க கிளிக் செய்யவும்</p>
                        </div>
                      </div>
                    `
                        : imgSrc
                          ? `
                      <img
                        src="${escapeHtml(imgSrc)}"
                        alt="${escapeHtml(heading)}"
                        referrerpolicy="no-referrer"
                        class="w-full h-full max-h-[620px] object-contain rounded-xl transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                    `
                          : ''
                    }
                    <span class="absolute bottom-3 right-3 px-3.5 py-2 rounded-xl bg-[#040E27]/90 group-hover:bg-gold-500 text-gold-300 group-hover:text-royal-950 border border-gold-400/70 text-xs font-extrabold inline-flex items-center gap-2 shadow-lg transition-colors">
                      <i class="fa-solid ${isPdf ? 'fa-file-pdf' : 'fa-magnifying-glass-plus'}" aria-hidden="true"></i>
                      <span>${isPdf ? 'PDF திற' : 'பெரிய அளவில் பார் (Zoom)'}</span>
                    </span>
                  </button>
                </div>

                <!-- 3. BOTTOM SECTION: Clear Explanation & Uses -->
                <div class="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                  <div class="space-y-1.5">
                    <p class="text-[11px] font-extrabold text-royal-900 uppercase tracking-wide inline-flex items-center gap-1.5">
                      <i class="fa-solid fa-book-open text-amber-600" aria-hidden="true"></i>
                      <span>விளக்கம் மற்றும் பயன்கள் (Explanation &amp; Uses)</span>
                    </p>
                    <p class="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed whitespace-pre-line">
                      ${escapeHtml(poster.explanation)}
                    </p>
                  </div>

                  <!-- Public View/Copy/Download + Admin Actions -->
                  <div class="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        data-msp-open-lightbox="${escapeHtml(poster.id)}"
                        class="min-h-[34px] px-3 py-1 rounded-lg bg-royal-900 hover:bg-royal-800 text-gold-300 font-extrabold text-xs transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        <i class="fa-solid ${isPdf ? 'fa-file-pdf' : 'fa-expand'} text-[11px]" aria-hidden="true"></i>
                        <span>${isPdf ? 'PDF திற' : 'விவரம்'}</span>
                      </button>
                      <button
                        type="button"
                        data-msp-copy="${escapeHtml(poster.id)}"
                        class="min-h-[34px] px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-royal-950 border border-slate-200 font-bold text-xs transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        <i class="fa-solid ${isCopied ? 'fa-check text-emerald-600' : 'fa-copy text-slate-500'} text-[11px]" aria-hidden="true"></i>
                        <span>${isCopied ? 'நகலெடுக்கப்பட்டது' : 'நகலெடு'}</span>
                      </button>
                      <button
                        type="button"
                        data-msp-download="${escapeHtml(poster.id)}"
                        class="min-h-[34px] px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-royal-950 border border-slate-200 font-bold text-xs transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        <i class="fa-solid fa-download text-[11px]" aria-hidden="true"></i>
                        <span>பதிவிறக்கம்</span>
                      </button>
                    </div>

                    ${
                      adminUnlocked
                        ? `
                      <div class="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          data-modal-msp-pin="${escapeHtml(poster.id)}"
                          class="min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-extrabold transition-colors inline-flex items-center gap-1 whitespace-nowrap cursor-pointer ${
                            poster.pinned
                              ? 'bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300'
                              : 'bg-slate-100 hover:bg-royal-900 text-royal-900 hover:text-gold-300 border border-slate-200'
                          }"
                        >
                          <i class="fa-solid fa-thumbtack text-[10px]" aria-hidden="true"></i>
                          <span>${poster.pinned ? 'அன்பின்' : 'பின்'}</span>
                        </button>
                        ${
                          confirmingDel
                            ? `
                          <button type="button" data-modal-msp-confirm-del="${escapeHtml(poster.id)}" class="min-h-[34px] px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs cursor-pointer">
                            ஆம், நீக்கு
                          </button>
                          <button type="button" data-modal-msp-cancel-del class="min-h-[34px] px-2.5 py-1 rounded-lg bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer">
                            ரத்து
                          </button>
                        `
                            : `
                          <button
                            type="button"
                            data-modal-msp-edit="${escapeHtml(poster.id)}"
                            class="min-h-[34px] px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-royal-900 text-royal-900 hover:text-gold-300 border border-blue-200 font-bold text-xs transition-colors cursor-pointer"
                          >
                            திருத்து
                          </button>
                          <button
                            type="button"
                            data-modal-msp-ask-del="${escapeHtml(poster.id)}"
                            class="min-h-[34px] px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 font-bold text-xs transition-colors cursor-pointer"
                          >
                            நீக்கு
                          </button>
                        `
                        }
                      </div>
                    `
                        : ''
                    }
                  </div>
                </div>
              </article>
            `;
            })
            .join('')}
        </div>
      `
      }
    </div>
  `;
}

export function wirePostersTabEvents(host: HTMLElement): void {
  host.querySelector('#modal-msp-dismiss-status')?.addEventListener('click', () => {
    modalPosterStatus = null;
    triggerSync();
  });

  host.querySelector('#modal-msp-empty-upload-btn')?.addEventListener('click', () => {
    openModalPosterFormForSymbol();
  });

  host.querySelector('#modal-msp-cancel-form')?.addEventListener('click', () => {
    modalPosterFormOpen = false;
    modalPosterEditId = null;
    modalPosterPrefillSymbol = null;
    modalPosterPendingDataUrl = null;
    modalPosterError = null;
    triggerSync();
  });

  wireSharedPosterFormEvents(host, 'modal');

  host.querySelectorAll<HTMLElement>('[data-msp-open-lightbox]').forEach((el) => {
    el.addEventListener('click', () => {
      const id = el.getAttribute('data-msp-open-lightbox');
      if (id) openPosterLightbox(id);
    });
  });

  host.querySelectorAll<HTMLButtonElement>('[data-msp-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-msp-copy');
      const target = postersList.find((p) => p.id === id);
      if (target) {
        void copyPosterText(target);
      }
    });
  });

  host.querySelectorAll<HTMLButtonElement>('[data-msp-download]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-msp-download');
      const target = postersList.find((p) => p.id === id);
      if (target) {
        await downloadUploadedPosterImage(target);
      }
    });
  });

  host.querySelectorAll<HTMLButtonElement>('[data-modal-msp-pin]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-modal-msp-pin');
      if (id) void togglePinPoster(id);
    });
  });

  host.querySelectorAll<HTMLButtonElement>('[data-modal-msp-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-modal-msp-edit');
      const target = postersList.find((p) => p.id === id);
      if (!target) return;
      modalPosterEditId = target.id;
      modalPosterFormOpen = true;
      modalPosterPrefillSymbol = null;
      modalPosterMode = target.imageDataUrl || target.pdfDataUrl ? 'upload' : 'url';
      modalPosterPendingDataUrl = null;
      modalPosterPendingFileType = isPosterPdf(target) ? 'pdf' : 'image';
      modalPosterPendingFileName = target.fileName || null;
      modalPosterConfirmDelId = null;
      modalPosterError = null;
      triggerSync();
      host.querySelector('#modal-msp-form')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  });

  host.querySelectorAll<HTMLButtonElement>('[data-modal-msp-ask-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      modalPosterConfirmDelId = btn.getAttribute('data-modal-msp-ask-del');
      triggerSync();
    });
  });

  host.querySelectorAll<HTMLButtonElement>('[data-modal-msp-cancel-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      modalPosterConfirmDelId = null;
      triggerSync();
    });
  });

  host.querySelectorAll<HTMLButtonElement>('[data-modal-msp-confirm-del]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-modal-msp-confirm-del');
      if (id) {
        const ok = await deletePoster(id);
        if (ok) {
          modalPosterStatus = 'கணித போஸ்டர் நீக்கப்பட்டது.';
          triggerSync();
        }
      }
    });
  });
}

// --- 2. Admin Panel Dedicated Poster Upload & Management Section ---
export function renderAdminPostersManagerHtml(): string {
  const editing = adminPosterEditId ? postersList.find((p) => p.id === adminPosterEditId) || null : null;
  const filtered = filterPosters(postersList, adminPosterSearch, false);

  return `
    <div class="space-y-4">
      ${
        adminPosterStatus
          ? `
        <div class="px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center justify-between gap-2">
          <span class="inline-flex items-center gap-2">
            <i class="fa-solid fa-circle-check text-emerald-600 shrink-0" aria-hidden="true"></i>
            <span>${escapeHtml(adminPosterStatus)}</span>
          </span>
          <button type="button" id="admin-msp-dismiss-status" class="text-emerald-700 hover:text-emerald-950 font-extrabold px-1.5 cursor-pointer">✕</button>
        </div>
      `
          : ''
      }

      ${renderPosterFormHtml({
        prefix: 'admin',
        editing,
        mode: adminPosterMode,
        pendingDataUrl: adminPosterPendingDataUrl,
        pendingFileType: adminPosterPendingFileType,
        pendingFileName: adminPosterPendingFileName,
        pickerTarget: adminPosterPickerTarget,
        saving: adminPosterSaving,
        error: adminPosterError,
      })}

      <!-- Saved Uploaded Posters & PDFs List -->
      <div class="space-y-2.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h5 class="text-xs font-extrabold text-royal-950 uppercase tracking-wide tabular-nums">
            பதிவேற்றிய கணித போஸ்டர்கள் &amp; PDF (${postersList.length})
          </h5>
          <div class="relative w-full sm:w-56">
            <i class="fa-solid fa-magnifying-glass text-slate-400 text-[11px] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true"></i>
            <input
              type="search"
              id="admin-msp-search"
              value="${escapeHtml(adminPosterSearch)}"
              placeholder="போஸ்டர் / PDF தேடு..."
              class="w-full min-h-[34px] pl-8 pr-3 py-1 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-royal-950 focus:border-royal-900 outline-none"
            />
          </div>
        </div>

        ${
          filtered.length === 0
            ? `<p class="text-xs text-slate-500 font-semibold py-5 text-center bg-white rounded-xl border border-slate-200">தற்போது பதிவேற்றிய போஸ்டர்கள் / PDF எதுவும் இல்லை. மேலே உங்கள் முதல் கணித போஸ்டர் அல்லது PDF கோப்பைப் பதிவேற்றவும்.</p>`
            : `
          <div class="space-y-2 max-h-[360px] overflow-y-auto pr-1">
            ${filtered
              .map((p) => {
                const confirmingDel = adminPosterConfirmDelId === p.id;
                const thumbSrc = getSafePosterImageSrc(p);
                const isPdf = isPosterPdf(p);
                return `
                <div class="rounded-xl ${
                  p.pinned ? 'bg-amber-50/80 border-2 border-gold-400' : 'bg-white border border-slate-200'
                } p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div class="flex items-start gap-3 min-w-0">
                    <button
                      type="button"
                      data-admin-msp-preview="${escapeHtml(p.id)}"
                      class="w-16 h-12 rounded-xl bg-[#071842] border border-gold-500/75 overflow-hidden flex items-center justify-center shrink-0 cursor-pointer"
                      title="${isPdf ? 'PDF திற' : 'முழுப் பார்வை'}"
                    >
                      ${
                        isPdf
                          ? `<span class="text-rose-400 text-xl"><i class="fa-solid fa-file-pdf" aria-hidden="true"></i></span>`
                          : thumbSrc
                            ? `<img src="${escapeHtml(thumbSrc)}" alt="${escapeHtml(p.title)}" class="w-full h-full object-cover" />`
                            : `<span class="font-serif font-extrabold text-gold-300 text-lg">${escapeHtml(p.symbol)}</span>`
                      }
                    </button>
                    <div class="min-w-0">
                      <div class="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span class="px-1.5 py-0.5 rounded bg-royal-900 text-gold-300 font-serif font-extrabold text-xs">${escapeHtml(p.symbol)}</span>
                        <span class="text-xs sm:text-sm font-extrabold text-royal-950">${escapeHtml(p.title)}</span>
                        ${
                          p.pinned
                            ? `<span class="text-[11px] font-extrabold text-amber-800 inline-flex items-center gap-1"><i class="fa-solid fa-thumbtack text-amber-600 text-[10px]" aria-hidden="true"></i>Pinned</span>`
                            : ''
                        }
                      </div>
                      <p class="text-xs text-slate-600 line-clamp-2 mt-0.5">${escapeHtml(p.explanation)}</p>
                    </div>
                  </div>

                  <div class="flex flex-wrap items-center justify-end gap-1.5 shrink-0">
                    <button
                      type="button"
                      data-admin-msp-pin="${escapeHtml(p.id)}"
                      class="min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-extrabold whitespace-nowrap cursor-pointer ${
                        p.pinned
                          ? 'bg-amber-200 hover:bg-amber-300 text-amber-950'
                          : 'bg-slate-100 hover:bg-royal-900 text-royal-900 hover:text-gold-300 border border-slate-200'
                      }"
                    >
                      <i class="fa-solid fa-thumbtack text-[10px] mr-1" aria-hidden="true"></i>${p.pinned ? 'அன்பின்' : 'பின்'}
                    </button>
                    ${
                      confirmingDel
                        ? `
                      <button type="button" data-admin-msp-confirm-del="${escapeHtml(p.id)}" class="min-h-[34px] px-2.5 py-1 rounded-lg bg-rose-600 text-white font-extrabold text-xs cursor-pointer">
                        ஆம், நீக்கு
                      </button>
                      <button type="button" data-admin-msp-cancel-del class="min-h-[34px] px-2.5 py-1 rounded-lg bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer">
                        ரத்து
                      </button>
                    `
                        : `
                      <button
                        type="button"
                        data-admin-msp-edit="${escapeHtml(p.id)}"
                        class="min-h-[34px] px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-royal-900 text-royal-900 hover:text-gold-300 border border-blue-200 font-bold text-xs cursor-pointer"
                      >
                        திருத்து
                      </button>
                      <button
                        type="button"
                        data-admin-msp-ask-del="${escapeHtml(p.id)}"
                        class="min-h-[34px] px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 font-bold text-xs cursor-pointer"
                      >
                        நீக்கு
                      </button>
                    `
                    }
                  </div>
                </div>
              `;
              })
              .join('')}
          </div>
        `
        }
      </div>
    </div>
  `;
}

export function wireAdminPostersManagerEvents(mount: HTMLElement): void {
  mount.querySelector('#admin-msp-dismiss-status')?.addEventListener('click', () => {
    adminPosterStatus = null;
    triggerSync();
  });

  mount.querySelector('#admin-msp-cancel-form')?.addEventListener('click', () => {
    adminPosterEditId = null;
    adminPosterPendingDataUrl = null;
    adminPosterMode = 'upload';
    adminPosterError = null;
    triggerSync();
  });

  wireSharedPosterFormEvents(mount, 'admin');

  const searchInput = mount.querySelector<HTMLInputElement>('#admin-msp-search');
  searchInput?.addEventListener('input', () => {
    const pos = searchInput.selectionStart ?? searchInput.value.length;
    adminPosterSearch = searchInput.value;
    triggerSync();
    const next = document.getElementById('admin-msp-search') as HTMLInputElement | null;
    if (next) {
      next.focus();
      try {
        next.setSelectionRange(pos, pos);
      } catch {
        // Ignore
      }
    }
  });

  mount.querySelectorAll<HTMLButtonElement>('[data-admin-msp-preview]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-admin-msp-preview');
      if (id) openPosterLightbox(id);
    });
  });

  mount.querySelectorAll<HTMLButtonElement>('[data-admin-msp-pin]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-admin-msp-pin');
      if (id) void togglePinPoster(id);
    });
  });

  mount.querySelectorAll<HTMLButtonElement>('[data-admin-msp-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-admin-msp-edit');
      const target = postersList.find((p) => p.id === id);
      if (!target) return;
      adminPosterEditId = target.id;
      adminPosterMode = target.imageDataUrl ? 'upload' : 'url';
      adminPosterPendingDataUrl = null;
      adminPosterConfirmDelId = null;
      adminPosterError = null;
      triggerSync();
      document.getElementById('admin-msp-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });

  mount.querySelectorAll<HTMLButtonElement>('[data-admin-msp-ask-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      adminPosterConfirmDelId = btn.getAttribute('data-admin-msp-ask-del');
      triggerSync();
    });
  });

  mount.querySelectorAll<HTMLButtonElement>('[data-admin-msp-cancel-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      adminPosterConfirmDelId = null;
      triggerSync();
    });
  });

  mount.querySelectorAll<HTMLButtonElement>('[data-admin-msp-confirm-del]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-admin-msp-confirm-del');
      if (id) {
        const ok = await deletePoster(id);
        if (ok) {
          adminPosterStatus = 'கணித போஸ்டர் நீக்கப்பட்டது.';
          triggerSync();
        }
      }
    });
  });
}

function wireSharedPosterFormEvents(container: HTMLElement, prefix: 'modal' | 'admin'): void {
  const isModal = prefix === 'modal';

  // Snapshot unsaved field drafts across mode switches
  const preserveFormValues = (afterRender: () => void) => {
    const symVal = container.querySelector<HTMLInputElement>(`#${prefix}-msp-symbol`)?.value ?? '';
    const titleVal = container.querySelector<HTMLInputElement>(`#${prefix}-msp-title`)?.value ?? '';
    const expVal = container.querySelector<HTMLTextAreaElement>(`#${prefix}-msp-explanation`)?.value ?? '';
    const urlVal = container.querySelector<HTMLInputElement>(`#${prefix}-msp-url`)?.value ?? '';
    const pinVal = Boolean(container.querySelector<HTMLInputElement>(`#${prefix}-msp-pinned`)?.checked);
    afterRender();
    const symNext = document.getElementById(`${prefix}-msp-symbol`) as HTMLInputElement | null;
    const titleNext = document.getElementById(`${prefix}-msp-title`) as HTMLInputElement | null;
    const expNext = document.getElementById(`${prefix}-msp-explanation`) as HTMLTextAreaElement | null;
    const urlNext = document.getElementById(`${prefix}-msp-url`) as HTMLInputElement | null;
    const pinNext = document.getElementById(`${prefix}-msp-pinned`) as HTMLInputElement | null;
    if (symNext) symNext.value = symVal;
    if (titleNext) titleNext.value = titleVal;
    if (expNext) expNext.value = expVal;
    if (urlNext && urlVal) urlNext.value = urlVal;
    if (pinNext) pinNext.checked = pinVal;
  };

  // Existing symbol quick tag buttons
  container.querySelectorAll<HTMLButtonElement>(`[data-${prefix}-msp-tag-symbol]`).forEach((btn) => {
    btn.addEventListener('click', () => {
      const sym = btn.getAttribute(`data-${prefix}-msp-tag-symbol`) || '';
      const title = btn.getAttribute(`data-${prefix}-msp-tag-title`) || '';
      const symEl = container.querySelector<HTMLInputElement>(`#${prefix}-msp-symbol`);
      const titleEl = container.querySelector<HTMLInputElement>(`#${prefix}-msp-title`);
      if (symEl) symEl.value = sym;
      if (titleEl && !titleEl.value.trim()) titleEl.value = title;
      symEl?.focus();
    });
  });

  // Picker Target Switch
  container.querySelectorAll<HTMLButtonElement>(`[data-${prefix}-msp-target]`).forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute(`data-${prefix}-msp-target`) as 'symbol' | 'title' | 'explanation';
      if (!target) return;
      if (isModal) modalPosterPickerTarget = target;
      else adminPosterPickerTarget = target;
      container.querySelectorAll<HTMLButtonElement>(`[data-${prefix}-msp-target]`).forEach((b) => {
        const isAct = b.getAttribute(`data-${prefix}-msp-target`) === target;
        b.className = `px-2.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
          isAct ? 'bg-royal-900 text-gold-300 shadow-xs' : 'text-slate-700 hover:text-royal-950'
        }`;
      });
    });
  });

  // Quick Math Symbol Picker Buttons
  container.querySelectorAll<HTMLButtonElement>(`[data-${prefix}-msp-pick]`).forEach((btn) => {
    btn.addEventListener('click', () => {
      const glyph = btn.getAttribute(`data-${prefix}-msp-pick`) || '';
      const activeTarget = isModal ? modalPosterPickerTarget : adminPosterPickerTarget;
      const fieldId =
        activeTarget === 'title'
          ? `#${prefix}-msp-title`
          : activeTarget === 'explanation'
            ? `#${prefix}-msp-explanation`
            : `#${prefix}-msp-symbol`;
      const field = container.querySelector<HTMLInputElement | HTMLTextAreaElement>(fieldId);
      if (field) insertAtCursor(field, glyph);
    });
  });

  // Upload Mode Switch (Device Upload vs Image URL)
  container.querySelectorAll<HTMLButtonElement>(`[data-${prefix}-msp-mode]`).forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute(`data-${prefix}-msp-mode`) as PosterUploadMode;
      if (mode !== 'upload' && mode !== 'url') return;
      preserveFormValues(() => {
        if (isModal) {
          modalPosterMode = mode;
          modalPosterError = null;
        } else {
          adminPosterMode = mode;
          adminPosterError = null;
        }
        triggerSync();
      });
    });
  });

  // File Upload Input (Image OR PDF)
  container.querySelector<HTMLInputElement>(`#${prefix}-msp-file`)?.addEventListener('change', async (e) => {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    try {
      const uploaded = await readUploadedPosterOrPdf(file);
      preserveFormValues(() => {
        if (isModal) {
          modalPosterPendingDataUrl = uploaded.dataUrl;
          modalPosterPendingFileType = uploaded.fileType;
          modalPosterPendingFileName = uploaded.fileName;
          modalPosterError = null;
        } else {
          adminPosterPendingDataUrl = uploaded.dataUrl;
          adminPosterPendingFileType = uploaded.fileType;
          adminPosterPendingFileName = uploaded.fileName;
          adminPosterError = null;
        }
        triggerSync();
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'கோப்பைப் பதிவேற்ற முடியவில்லை.';
      if (isModal) modalPosterError = message;
      else adminPosterError = message;
      triggerSync();
    }
  });

  // Form Submit
  container.querySelector<HTMLFormElement>(`#${prefix}-msp-form`)?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (isModal ? modalPosterSaving : adminPosterSaving) return;

    const symEl = container.querySelector<HTMLInputElement>(`#${prefix}-msp-symbol`);
    const titleEl = container.querySelector<HTMLInputElement>(`#${prefix}-msp-title`);
    const expEl = container.querySelector<HTMLTextAreaElement>(`#${prefix}-msp-explanation`);
    const urlEl = container.querySelector<HTMLInputElement>(`#${prefix}-msp-url`);
    const pinEl = container.querySelector<HTMLInputElement>(`#${prefix}-msp-pinned`);

    const draftSym = symEl?.value || '';
    const draftTitle = titleEl?.value || '';
    const draftExp = expEl?.value || '';
    const draftUrl = urlEl?.value || '';
    const draftPin = Boolean(pinEl?.checked);

    if (isModal) {
      modalPosterSaving = true;
      modalPosterError = null;
    } else {
      adminPosterSaving = true;
      adminPosterError = null;
    }
    triggerSync();

    const res = await upsertPoster({
      id: isModal ? modalPosterEditId : adminPosterEditId,
      symbol: draftSym,
      title: draftTitle,
      explanation: draftExp,
      mode: isModal ? modalPosterMode : adminPosterMode,
      imageUrl: draftUrl,
      pendingDataUrl: isModal ? modalPosterPendingDataUrl : adminPosterPendingDataUrl,
      pendingFileType: isModal ? modalPosterPendingFileType : adminPosterPendingFileType,
      pendingFileName: isModal ? modalPosterPendingFileName : adminPosterPendingFileName,
      pinned: draftPin,
    });

    if (isModal) modalPosterSaving = false;
    else adminPosterSaving = false;

    if (!res.ok) {
      if (isModal) modalPosterError = res.error || 'போஸ்டர் / PDF-ஐச் சேமிக்க முடியவில்லை.';
      else adminPosterError = res.error || 'போஸ்டர் / PDF-ஐச் சேமிக்க முடியவில்லை.';
      triggerSync();
      // Restore field drafts so teacher doesn't lose typing on validation error
      const symNext = document.getElementById(`${prefix}-msp-symbol`) as HTMLInputElement | null;
      const titleNext = document.getElementById(`${prefix}-msp-title`) as HTMLInputElement | null;
      const expNext = document.getElementById(`${prefix}-msp-explanation`) as HTMLTextAreaElement | null;
      const urlNext = document.getElementById(`${prefix}-msp-url`) as HTMLInputElement | null;
      const pinNext = document.getElementById(`${prefix}-msp-pinned`) as HTMLInputElement | null;
      if (symNext) symNext.value = draftSym;
      if (titleNext) titleNext.value = draftTitle;
      if (expNext) expNext.value = draftExp;
      if (urlNext) urlNext.value = draftUrl;
      if (pinNext) pinNext.checked = draftPin;
      return;
    }

    if (isModal) {
      modalPosterFormOpen = false;
      modalPosterEditId = null;
      modalPosterPrefillSymbol = null;
      modalPosterPendingDataUrl = null;
      modalPosterPendingFileName = null;
      modalPosterError = null;
      modalPosterStatus = res.isEdit
        ? 'கணித போஸ்டர் / PDF வெற்றிகரமாகப் புதுப்பிக்கப்பட்டது!'
        : 'உங்கள் கணித போஸ்டர் / PDF வெற்றிகரமாகப் பதிவேற்றப்பட்டு முன்னால் டிஸ்ப்ளேயில் சேர்க்கப்பட்டது!';
    } else {
      adminPosterEditId = null;
      adminPosterPendingDataUrl = null;
      adminPosterPendingFileName = null;
      adminPosterError = null;
      adminPosterStatus = res.isEdit
        ? 'கணித போஸ்டர் / PDF வெற்றிகரமாகப் புதுப்பிக்கப்பட்டது!'
        : 'உங்கள் கணித போஸ்டர் / PDF வெற்றிகரமாகப் பதிவேற்றப்பட்டு முன்னால் டிஸ்ப்ளேயில் சேர்க்கப்பட்டது!';
    }
    triggerSync();
  });
}
