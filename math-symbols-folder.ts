/* ============================================================================
 * செந்தில் கணித கூடம் — கணித குறியீடுகளும் மற்றும் அவற்றின் விளக்கங்கள் / பயன்களும்
 * (Mathematical Symbols & Uses — Daily Math Symbols Interactive Folder)
 *
 * Features:
 * - Preserves the exact 3D-style glowing math symbols folder design & header layout
 * - Publicly visible symbols & real user-uploaded math posters (no auto-generated posters)
 * - Direct on-page viewing of uploaded math posters + tap/click any math symbol to
 *   cleanly view its linked uploaded poster(s), usage, and explanation
 * - Protected by simple Username & Password Admin Login / Lock (with Logout / Lock)
 *   backed by server-side auth & persistence (/api/math-symbols/*)
 * ============================================================================ */

import mathSymbolsEmblemUrl from './assets/images/math_symbols_3d_emblem_1797327316719.jpg';
import mathSymbolsBannerUrl from './assets/images/math_symbols_banner_hd_1797327317921.jpg';
import {
  closeMathSymbolsLoginModal,
  getMathSymbolsAdminUsername,
  getMathSymbolsAuthHeaders,
  handleAuthUnauthorized,
  isMathSymbolsAdminLoggedIn,
  isMathSymbolsAuthModalOpen,
  logoutMathSymbolsAdmin,
  onMathSymbolsAuthChange,
  openMathSymbolsLoginModal,
  refreshMathSymbolsAuthStatus,
} from './math-symbols-auth';
import {
  closePosterLightbox,
  copyPosterText,
  deletePosterById,
  formatPosterHeading,
  getAllUploadedPosters,
  getCopiedPosterId,
  getPinnedPostersCount,
  getPostersCount,
  getPostersForSymbol,
  getSafePosterImageSrc,
  isModalPosterFormOpen,
  isPosterLightboxOpen,
  isPosterPdf,
  openModalPosterEditById,
  openModalPosterFormForSymbol,
  openPosterLightbox,
  registerPosterSyncCallback,
  registerSymbolListProvider,
  reloadPostersFromStorage,
  renderAdminPostersManagerHtml,
  renderPostersTabContentHtml,
  resetModalPosterTransientState,
  setPostersFromServer,
  toggleModalPosterForm,
  togglePinPosterById,
  wireAdminPostersManagerEvents,
  wirePostersTabEvents,
} from './math-symbol-posters';

export interface MathSymbolEntry {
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

interface MathSymbolsStoreState {
  version: number;
  items: MathSymbolEntry[];
}

declare global {
  interface Window {
    isSkkAdminUnlocked?: () => boolean;
    openSkkAdminPinModal?: (shouldScroll?: boolean) => void;
    openAdminModal?: (focusSection?: string) => void;
    skkMathSymbols?: {
      openFolder: (tab?: 'symbols' | 'posters') => void;
      openPosters: () => void;
      closeFolder: () => void;
      render: () => void;
      renderAdmin: () => void;
      focusAdmin: (tab?: 'symbols' | 'posters') => void;
    };
  }
}

const STORAGE_KEY = 'skk_math_symbols_folder_v1';

const QUICK_MATH_SYMBOLS: Array<{ glyph: string; label: string }> = [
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

const DEFAULT_SYMBOLS: MathSymbolEntry[] = [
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
      "வட்டத்தின் சுற்றளவிற்கும் விட்டத்திற்கும் உள்ள விகிதம். தோராய மதிப்பு 22/7 அல்லது 3.14 (Ratio of a circle's circumference to its diameter).",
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

// --- UI State ---
let storeState: MathSymbolsStoreState = loadState();
let folderModalOpen = false;
let activeModalTab: 'symbols' | 'posters' = 'symbols';
let viewMode: 'cards' | 'table' = 'cards';
let searchQuery = '';
let filterPinnedOnly = false;
let copiedSymbolId: string | null = null;
let activeDetailSymbolId: string | null = null;
let frontConfirmDeleteSymbolId: string | null = null;
let frontConfirmDeletePosterId: string | null = null;

// Inline Folder Admin Quick-Editor State
let modalFormOpen = false;
let modalEditingId: string | null = null;
let modalConfirmDeleteId: string | null = null;
let modalPickerTarget: 'symbol' | 'explanation' | 'example' = 'symbol';
let modalStatusMessage: string | null = null;
let modalSaving = false;

// Admin Panel Mount State
let activeAdminTab: 'symbols' | 'posters' = 'symbols';
let adminEditingId: string | null = null;
let adminConfirmDeleteId: string | null = null;
let adminPickerTarget: 'symbol' | 'explanation' | 'example' = 'symbol';
let adminSearchQuery = '';
let adminStatusMessage: string | null = null;
let adminSaving = false;

// --- Helpers ---
function escapeHtml(raw: string): string {
  return String(raw)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isAdminLoggedIn(): boolean {
  return isMathSymbolsAdminLoggedIn();
}

function cloneDefaultSymbols(): MathSymbolEntry[] {
  return DEFAULT_SYMBOLS.map((item) => ({ ...item }));
}

function sanitizeSymbols(rawItems: unknown): MathSymbolEntry[] {
  if (!Array.isArray(rawItems)) return cloneDefaultSymbols();
  return rawItems
    .filter(
      (it): it is MathSymbolEntry =>
        Boolean(it) &&
        typeof it === 'object' &&
        typeof (it as MathSymbolEntry).id === 'string' &&
        typeof (it as MathSymbolEntry).symbol === 'string' &&
        typeof (it as MathSymbolEntry).title === 'string' &&
        typeof (it as MathSymbolEntry).explanation === 'string',
    )
    .map((it) => ({
      id: it.id,
      symbol: it.symbol.trim(),
      title: it.title.trim(),
      explanation: it.explanation.trim(),
      example: typeof it.example === 'string' ? it.example.trim() : '',
      pinned: Boolean(it.pinned),
      pinnedAt: typeof it.pinnedAt === 'number' ? it.pinnedAt : undefined,
      createdAt: typeof it.createdAt === 'number' ? it.createdAt : Date.now(),
      updatedAt: typeof it.updatedAt === 'number' ? it.updatedAt : Date.now(),
    }));
}

function loadState(): MathSymbolsStoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { version: 1, items: cloneDefaultSymbols() };
    }
    const parsed = JSON.parse(raw) as Partial<MathSymbolsStoreState>;
    if (!parsed || !Array.isArray(parsed.items)) {
      return { version: 1, items: cloneDefaultSymbols() };
    }
    return { version: 1, items: sanitizeSymbols(parsed.items) };
  } catch {
    return { version: 1, items: cloneDefaultSymbols() };
  }
}

function saveState(): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(storeState));
  } catch {
    // Ignore storage quota issues safely
  }
}

async function hydrateFromServer(): Promise<void> {
  try {
    const res = await fetch('/api/math-symbols/data');
    if (!res.ok) return;
    const data = (await res.json()) as { symbols?: unknown; posters?: unknown };
    if (Array.isArray(data.symbols)) {
      const serverSymbols = sanitizeSymbols(data.symbols);
      // Preserve any previously saved custom local symbols that are not yet on server
      const serverIds = new Set(serverSymbols.map((s) => s.id));
      const localOnly = storeState.items.filter(
        (s) => !serverIds.has(s.id) && !s.id.endsWith('-default'),
      );
      storeState = { version: 1, items: [...serverSymbols, ...localOnly] };
      saveState();
    }
    if (Array.isArray(data.posters)) {
      setPostersFromServer(data.posters);
    }
    syncAllViews();
  } catch {
    // Keep cached local symbols safely
  }
}

function getSortedSymbols(items: MathSymbolEntry[]): MathSymbolEntry[] {
  return [...items].sort((a, b) => {
    if (a.pinned !== b.pinned) {
      return a.pinned ? -1 : 1;
    }
    if (a.pinned && b.pinned) {
      return (b.pinnedAt || b.updatedAt) - (a.pinnedAt || a.updatedAt);
    }
    return a.createdAt - b.createdAt;
  });
}

function filterSymbols(items: MathSymbolEntry[], query: string, pinnedOnly = false): MathSymbolEntry[] {
  const sorted = getSortedSymbols(items);
  const q = query.trim().toLowerCase();
  return sorted.filter((item) => {
    if (pinnedOnly && !item.pinned) return false;
    if (!q) return true;
    const haystack = `${item.symbol} ${item.title} ${item.explanation} ${item.example || ''}`.toLowerCase();
    return haystack.includes(q);
  });
}

function insertAtCursor(el: HTMLInputElement | HTMLTextAreaElement, text: string): void {
  const start = el.selectionStart ?? el.value.length;
  const end = el.selectionEnd ?? el.value.length;
  const nextVal = el.value.slice(0, start) + text + el.value.slice(end);
  el.value = nextVal;
  el.focus();
  const nextPos = start + text.length;
  try {
    el.setSelectionRange(nextPos, nextPos);
  } catch {
    // Some input types may not support selectionRange
  }
}

async function copySymbolToClipboard(entry: MathSymbolEntry): Promise<void> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(entry.symbol);
    } else {
      const ta = document.createElement('textarea');
      ta.value = entry.symbol;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    copiedSymbolId = entry.id;
    renderSidebarFolderCard();
    if (folderModalOpen) renderFolderModal();
    if (activeDetailSymbolId === entry.id) renderSymbolDetailModal();
    window.setTimeout(() => {
      if (copiedSymbolId === entry.id) {
        copiedSymbolId = null;
        renderSidebarFolderCard();
        if (folderModalOpen) renderFolderModal();
        if (activeDetailSymbolId === entry.id) renderSymbolDetailModal();
      }
    }, 1600);
  } catch {
    // Silent fallback
  }
}

// --- Server-Backed Protected CRUD Mutations (Username/Password Bearer Auth) ---
async function upsertSymbol(payload: {
  id?: string | null;
  symbol: string;
  title: string;
  explanation: string;
  example: string;
  pinned: boolean;
}): Promise<{ ok: boolean; error?: string; isEdit: boolean }> {
  if (!isAdminLoggedIn()) {
    openMathSymbolsLoginModal();
    return { ok: false, error: 'ஆசிரியர் உள்நுழைவு (Admin Login) தேவை.', isEdit: false };
  }
  const symbol = payload.symbol.trim();
  const title = payload.title.trim();
  const explanation = payload.explanation.trim();
  const example = payload.example.trim();
  if (!symbol || !title || !explanation) {
    return {
      ok: false,
      error: 'குறியீடு, தலைப்பு மற்றும் விளக்கம் ஆகிய மூன்றையும் உள்ளிடவும்.',
      isEdit: Boolean(payload.id),
    };
  }

  try {
    const res = await fetch('/api/math-symbols/symbols', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getMathSymbolsAuthHeaders(),
      },
      body: JSON.stringify({
        id: payload.id || undefined,
        symbol,
        title,
        explanation,
        example,
        pinned: payload.pinned,
      }),
    });

    if (res.status === 401) {
      handleAuthUnauthorized(true);
      return { ok: false, error: 'உள்நுழைவு காலாவதியானது. மீண்டும் உள்நுழையவும்.', isEdit: Boolean(payload.id) };
    }

    const data = (await res.json().catch(() => ({}))) as {
      success?: boolean;
      isEdit?: boolean;
      symbols?: MathSymbolEntry[];
      error?: string;
    };

    if (!res.ok || !data.success) {
      return { ok: false, error: data.error || 'குறியீட்டைச் சேமிக்க முடியவில்லை.', isEdit: Boolean(payload.id) };
    }

    if (Array.isArray(data.symbols)) {
      storeState = { version: 1, items: sanitizeSymbols(data.symbols) };
      saveState();
    }
    syncAllViews();
    return { ok: true, isEdit: Boolean(data.isEdit) };
  } catch {
    return { ok: false, error: 'சர்வருடன் இணைக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.', isEdit: Boolean(payload.id) };
  }
}

async function togglePinSymbol(id: string): Promise<void> {
  if (!isAdminLoggedIn()) {
    openMathSymbolsLoginModal();
    return;
  }
  try {
    const res = await fetch(`/api/math-symbols/symbols/${encodeURIComponent(id)}/pin`, {
      method: 'POST',
      headers: getMathSymbolsAuthHeaders(),
    });
    if (res.status === 401) {
      handleAuthUnauthorized(true);
      return;
    }
    const data = (await res.json().catch(() => ({}))) as { symbols?: MathSymbolEntry[] };
    if (res.ok && Array.isArray(data.symbols)) {
      storeState = { version: 1, items: sanitizeSymbols(data.symbols) };
      saveState();
      syncAllViews();
    }
  } catch {
    // Keep current state
  }
}

async function deleteSymbol(id: string): Promise<boolean> {
  if (!isAdminLoggedIn()) {
    openMathSymbolsLoginModal();
    return false;
  }
  try {
    const res = await fetch(`/api/math-symbols/symbols/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: getMathSymbolsAuthHeaders(),
    });
    if (res.status === 401) {
      handleAuthUnauthorized(true);
      return false;
    }
    const data = (await res.json().catch(() => ({}))) as { symbols?: MathSymbolEntry[] };
    if (!res.ok) return false;

    if (Array.isArray(data.symbols)) {
      storeState = { version: 1, items: sanitizeSymbols(data.symbols) };
    } else {
      storeState.items = storeState.items.filter((it) => it.id !== id);
    }
    if (modalEditingId === id) {
      modalEditingId = null;
      modalFormOpen = false;
    }
    if (adminEditingId === id) {
      adminEditingId = null;
    }
    if (activeDetailSymbolId === id) {
      closeSymbolDetailModal();
    }
    modalConfirmDeleteId = null;
    adminConfirmDeleteId = null;
    frontConfirmDeleteSymbolId = null;
    saveState();
    syncAllViews();
    return true;
  } catch {
    return false;
  }
}

function syncAllViews(): void {
  renderSidebarFolderCard();
  if (folderModalOpen) {
    renderFolderModal();
  }
  if (activeDetailSymbolId) {
    renderSymbolDetailModal();
  }
  renderAdminManager();
}

// --- 1. Clean Symbol Detail & Linked Uploaded Poster Viewer (Tap Any Symbol) ---
function ensureSymbolDetailHost(): HTMLElement {
  let host = document.getElementById('skk-math-symbol-detail-modal');
  if (!host) {
    host = document.createElement('div');
    host.id = 'skk-math-symbol-detail-modal';
    host.className =
      'hidden fixed inset-0 z-[130] bg-[#040E27]/82 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto';
    host.setAttribute('role', 'dialog');
    host.setAttribute('aria-modal', 'true');
    host.setAttribute('aria-labelledby', 'msf-detail-title');
    document.body.appendChild(host);

    host.addEventListener('click', (e) => {
      if (e.target === host) {
        closeSymbolDetailModal();
      }
    });
  }
  return host;
}

export function isSymbolDetailOpen(): boolean {
  return Boolean(activeDetailSymbolId);
}

export function openSymbolDetailModal(symbolId: string): void {
  const entry = storeState.items.find((s) => s.id === symbolId);
  if (!entry) return;
  activeDetailSymbolId = symbolId;
  const host = ensureSymbolDetailHost();
  host.classList.remove('hidden');
  host.classList.add('flex');
  document.body.classList.add('overflow-hidden');
  renderSymbolDetailModal();
}

export function closeSymbolDetailModal(): void {
  activeDetailSymbolId = null;
  const host = document.getElementById('skk-math-symbol-detail-modal');
  if (host) {
    host.classList.add('hidden');
    host.classList.remove('flex');
    host.innerHTML = '';
  }
  if (!folderModalOpen) {
    document.body.classList.remove('overflow-hidden');
  }
}

function renderSymbolDetailModal(): void {
  if (!activeDetailSymbolId) return;
  const entry = storeState.items.find((s) => s.id === activeDetailSymbolId);
  if (!entry) {
    closeSymbolDetailModal();
    return;
  }
  const host = ensureSymbolDetailHost();
  const linkedPosters = getPostersForSymbol(entry.symbol);
  const loggedIn = isAdminLoggedIn();
  const isCopied = copiedSymbolId === entry.id;

  host.innerHTML = `
    <div class="relative w-full max-w-3xl max-h-[90vh] bg-white rounded-3xl shadow-2xl border-2 border-gold-500 overflow-hidden flex flex-col my-auto">
      <!-- Top Symbol Header -->
      <div class="bg-gradient-to-r from-[#061539] via-[#0c2459] to-[#13295e] px-5 sm:px-7 py-4 border-b-2 border-gold-500 flex items-center justify-between gap-3 shrink-0">
        <div class="flex items-center gap-3.5 min-w-0">
          <div class="min-w-[60px] h-[60px] px-2.5 rounded-2xl bg-white/10 border-2 border-gold-400/80 text-gold-300 font-serif font-extrabold text-3xl flex items-center justify-center shadow-sm shrink-0 select-all">
            ${escapeHtml(entry.symbol)}
          </div>
          <div class="min-w-0">
            <p class="text-[11px] font-extrabold text-gold-300 tracking-wide">
              கணிதக் குறியீடு விவரம் &amp; போஸ்டர் (Symbol Details &amp; Poster)
            </p>
            <h3 id="msf-detail-title" class="text-lg sm:text-xl font-extrabold text-white leading-snug mt-0.5">
              ${escapeHtml(entry.title)}
            </h3>
          </div>
        </div>
        <button
          type="button"
          id="msf-detail-close"
          aria-label="மூடு (Close)"
          class="min-w-[40px] min-h-[40px] rounded-xl bg-white/12 hover:bg-gold-500 text-white hover:text-royal-950 border border-white/25 flex items-center justify-center text-lg transition-colors shrink-0 cursor-pointer"
        >
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
      </div>

      <!-- Body -->
      <div class="flex-1 overflow-y-auto bg-slate-50 p-5 sm:p-6 space-y-5">
        <!-- Linked Uploaded Math Poster(s) -->
        ${
          linkedPosters.length > 0
            ? `
          <div class="space-y-3">
            <div class="flex items-center justify-between gap-2">
              <h4 class="text-xs sm:text-sm font-extrabold text-royal-950 inline-flex items-center gap-2">
                <i class="fa-solid fa-image text-amber-600" aria-hidden="true"></i>
                <span>இணைக்கப்பட்ட கணித போஸ்டர்${linkedPosters.length > 1 ? `கள் (${linkedPosters.length})` : ''} (Uploaded Math Poster)</span>
              </h4>
              <span class="text-[11px] font-bold text-slate-500">பெரிதாக்கப் படத்தைத் தட்டவும்</span>
            </div>
            <div class="grid grid-cols-1 ${linkedPosters.length > 1 ? 'sm:grid-cols-2' : ''} gap-4">
              ${linkedPosters
                .map((poster) => {
                  const isPdf = isPosterPdf(poster);
                  const imgSrc = getSafePosterImageSrc(poster);
                  const heading = formatPosterHeading(poster.symbol, poster.title);
                  return `
                  <div class="rounded-2xl bg-white border-2 border-gold-500/80 overflow-hidden shadow-md flex flex-col">
                    <button
                      type="button"
                      data-detail-open-poster="${escapeHtml(poster.id)}"
                      class="group relative block w-full bg-[#061539] p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-900 cursor-pointer"
                    >
                      ${
                        isPdf
                          ? `
                        <div class="w-full py-9 px-4 rounded-xl bg-gradient-to-br from-[#071842] via-[#0e2a66] to-[#061539] border border-gold-400/35 flex flex-col items-center justify-center gap-2 text-center">
                          <div class="w-14 h-14 rounded-2xl bg-rose-600/20 border border-rose-400/55 text-rose-300 flex items-center justify-center text-2xl shadow">
                            <i class="fa-solid fa-file-pdf" aria-hidden="true"></i>
                          </div>
                          <span class="px-2.5 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-extrabold tracking-wide">PDF ஆவணம்</span>
                          <p class="text-xs font-bold text-slate-200 truncate max-w-full px-2">${escapeHtml(poster.fileName || `${poster.title}.pdf`)}</p>
                        </div>
                      `
                          : imgSrc
                            ? `<img
                                src="${escapeHtml(imgSrc)}"
                                alt="${escapeHtml(heading)}"
                                referrerpolicy="no-referrer"
                                class="w-full max-h-80 object-contain mx-auto rounded-xl transition-transform duration-200 group-hover:scale-[1.02]"
                              />`
                            : ''
                      }
                      <span class="absolute bottom-3 right-3 px-3 py-1.5 rounded-xl bg-[#040E27]/85 group-hover:bg-gold-500 text-gold-300 group-hover:text-royal-950 border border-gold-400/60 text-[11px] font-extrabold inline-flex items-center gap-1.5 shadow">
                        <i class="fa-solid ${isPdf ? 'fa-file-pdf' : 'fa-magnifying-glass-plus'}" aria-hidden="true"></i>
                        <span>${isPdf ? 'PDF திற' : 'முழுப் பார்வை'}</span>
                      </span>
                    </button>
                    <div class="p-3.5 space-y-1">
                      <p class="text-xs sm:text-sm font-extrabold text-royal-950">${escapeHtml(heading)}</p>
                      <p class="text-xs text-slate-600 leading-relaxed whitespace-pre-line">${escapeHtml(poster.explanation)}</p>
                    </div>
                  </div>
                `;
                })
                .join('')}
            </div>
          </div>
        `
            : `
          <div class="rounded-2xl bg-white border border-dashed border-slate-300 px-4 py-3.5 flex flex-wrap items-center justify-between gap-2.5 text-xs text-slate-600">
            <span class="font-semibold inline-flex items-center gap-2">
              <i class="fa-solid fa-image text-slate-400" aria-hidden="true"></i>
              <span>இந்தக் குறியீட்டிற்கு (<strong class="font-serif text-royal-950">${escapeHtml(entry.symbol)}</strong>) இதுவரை போஸ்டர் பதிவேற்றப்படவில்லை.</span>
            </span>
            ${
              loggedIn
                ? `
              <button
                type="button"
                id="msf-detail-upload-for-symbol"
                class="min-h-[34px] px-3 py-1 rounded-lg bg-royal-900 hover:bg-royal-800 text-gold-300 font-extrabold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <i class="fa-solid fa-cloud-arrow-up" aria-hidden="true"></i>
                <span>போஸ்டர் பதிவேற்று</span>
              </button>
            `
                : ''
            }
          </div>
        `
        }

        <!-- Usage & Explanation -->
        <div class="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 space-y-2.5 shadow-2xs">
          <h4 class="text-xs sm:text-sm font-extrabold text-royal-950 inline-flex items-center gap-2">
            <i class="fa-solid fa-book-open text-amber-600" aria-hidden="true"></i>
            <span>விளக்கம் மற்றும் பயன்பாடு (Explanation &amp; Uses)</span>
          </h4>
          <p class="text-sm sm:text-base text-slate-800 font-medium leading-relaxed whitespace-pre-line">
            ${escapeHtml(entry.explanation)}
          </p>

          ${
            entry.example
              ? `
            <div class="mt-3 rounded-xl bg-amber-50/75 border border-amber-200 px-4 py-3 text-xs sm:text-sm text-royal-950 font-semibold leading-relaxed">
              <span class="font-extrabold text-amber-900">எடுத்துக்காட்டு (Example): </span>
              <span>${escapeHtml(entry.example)}</span>
            </div>
          `
              : ''
          }
        </div>
      </div>

      <!-- Footer -->
      <div class="bg-white px-5 sm:px-7 py-3.5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          id="msf-detail-copy-btn"
          class="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-royal-950 font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer"
        >
          <i class="fa-solid ${isCopied ? 'fa-check text-emerald-600' : 'fa-copy text-slate-600'}" aria-hidden="true"></i>
          <span>${isCopied ? 'குறியீடு நகலெடுக்கப்பட்டது' : 'குறியீட்டை நகலெடு (Copy)'}</span>
        </button>

        <div class="flex items-center gap-2">
          ${
            !folderModalOpen
              ? `
            <button
              type="button"
              id="msf-detail-open-all"
              class="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-amber-50 hover:bg-gold-400 text-royal-950 border border-gold-500/80 font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer"
            >
              <i class="fa-solid fa-folder-open" aria-hidden="true"></i>
              <span>அனைத்துக் குறியீடுகள்</span>
            </button>
          `
              : ''
          }
          <button
            type="button"
            id="msf-detail-done"
            class="min-h-[38px] px-4 py-1.5 rounded-xl bg-royal-900 hover:bg-royal-800 text-gold-300 font-extrabold text-xs sm:text-sm cursor-pointer"
          >
            மூடு (Close)
          </button>
        </div>
      </div>
    </div>
  `;

  host.querySelector('#msf-detail-close')?.addEventListener('click', closeSymbolDetailModal);
  host.querySelector('#msf-detail-done')?.addEventListener('click', closeSymbolDetailModal);
  host.querySelector('#msf-detail-copy-btn')?.addEventListener('click', () => {
    void copySymbolToClipboard(entry);
  });
  host.querySelector('#msf-detail-open-all')?.addEventListener('click', () => {
    closeSymbolDetailModal();
    openFolderModal('symbols');
  });
  host.querySelector('#msf-detail-upload-for-symbol')?.addEventListener('click', () => {
    const sym = entry.symbol;
    closeSymbolDetailModal();
    openFolderModal('posters');
    openModalPosterFormForSymbol(sym);
  });
  host.querySelectorAll<HTMLElement>('[data-detail-open-poster]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pid = btn.getAttribute('data-detail-open-poster');
      if (pid) openPosterLightbox(pid);
    });
  });
}

// --- 2. Prominent Sidebar Folder Card (EXACT Existing Cover Header Preserved) ---
function renderSidebarFolderCard(): void {
  const root = document.getElementById('math-symbols-folder-root');
  if (!root) return;

  const sorted = getSortedSymbols(storeState.items);
  const pinnedList = sorted.filter((it) => it.pinned);
  const spotlight = pinnedList[0] || sorted[0] || null;
  const adminUnlocked = isAdminLoggedIn();
  const adminUser = getMathSymbolsAdminUsername();
  const totalCount = sorted.length;
  const pinnedCount = pinnedList.length;
  const uploadedPosters = getAllUploadedPosters();
  const postersCount = uploadedPosters.length;

  const previewGlyphs = ['∑', 'π', '√', '∞', '∫', 'θ', '≠', '≤', '≥'];

  root.innerHTML = `
    <article
      class="group relative bg-white rounded-3xl shadow-xl border-2 border-gold-500/90 overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_24px_48px_-14px_rgba(6,22,61,0.42)]"
      aria-labelledby="math-symbols-folder-heading"
    >
      <!-- Visual 3D Mathematical Symbols Cover Header (PRESERVED EXACTLY AS IS) -->
      <div
        id="math-symbols-card-trigger"
        role="button"
        tabindex="0"
        aria-label="கணித குறியீடுகளும் மற்றும் அவற்றின் விளக்கங்கள் / பயன்களும் பெட்டகத்தைத் திற"
        class="relative bg-gradient-to-br from-[#061539] via-[#0c2459] to-[#131d47] px-5 pt-5 pb-5 border-b-2 border-gold-500 overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold-400"
      >
        <!-- Subtle HD Banner Backdrop with Measured Contrast Scrim -->
        <img
          src="${escapeHtml(mathSymbolsBannerUrl)}"
          alt=""
          aria-hidden="true"
          referrerpolicy="no-referrer"
          class="pointer-events-none absolute inset-0 w-full h-full object-cover object-right opacity-25 transition-transform duration-300 group-hover:scale-105"
          onerror="this.style.display='none';"
        />
        <div class="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#061539]/95 via-[#091c47]/88 to-[#0b2152]/75" aria-hidden="true"></div>

        <!-- Subtle Ambient Gold Glow -->
        <div class="pointer-events-none absolute -right-12 -top-12 w-40 h-40 rounded-full bg-gold-400/18 blur-2xl transition-opacity duration-200 group-hover:opacity-100 opacity-75" aria-hidden="true"></div>

        <div class="relative z-10 space-y-3.5">
          <!-- Subtitle Accent + Admin Lock/Logout Row -->
          <div class="flex items-center justify-between gap-2">
            <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gradient-to-r from-gold-400 via-gold-500 to-amber-500 text-royal-950 font-extrabold text-[11px] shadow-md tracking-tight">
              <i class="fa-solid fa-square-root-variable text-xs shrink-0" aria-hidden="true"></i>
              <span class="truncate">தினசரி கணிதக் குறியீடுகள் (Daily Math Symbols)</span>
            </div>
            <button
              type="button"
              id="math-symbols-card-admin-btn"
              class="min-h-[34px] px-2.5 py-1 rounded-lg bg-white/10 hover:bg-gold-500 text-gold-300 hover:text-royal-950 border border-gold-400/45 font-bold text-[11px] transition-colors inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              title="${adminUnlocked ? `உள்நுழைந்துள்ளது: ${escapeHtml(adminUser || 'Admin')} — பூட்ட / வெளியேற கிளிக் செய்` : 'ஆசிரியர் உள்நுழைவு (Admin Login)'}"
            >
              <i class="fa-solid ${adminUnlocked ? 'fa-right-from-bracket' : 'fa-lock'} text-[10px]" aria-hidden="true"></i>
              <span>${adminUnlocked ? 'பூட்டு' : 'Admin'}</span>
            </button>
          </div>

          <!-- 3D Glowing Mathematical Symbols Collage Emblem + Folder Title -->
          <div class="flex items-start gap-3.5">
            <div class="relative w-20 h-20 rounded-2xl p-[3px] bg-gradient-to-br from-amber-200 via-gold-500 to-amber-700 shadow-[0_10px_28px_-6px_rgba(234,179,8,0.55)] shrink-0 transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-1">
              <div class="w-full h-full rounded-[13px] bg-[#061539] overflow-hidden relative flex items-center justify-center">
                <img
                  src="${escapeHtml(mathSymbolsEmblemUrl)}"
                  alt="3D கணித குறியீடுகள் சின்னம்: ∑ π √ ∞ ∫ θ"
                  referrerpolicy="no-referrer"
                  class="w-full h-full object-cover"
                  onerror="this.style.display='none';this.nextElementSibling?.classList.remove('hidden');"
                />
                <!-- Crisp Fallback 3D Collage Graphic -->
                <div class="hidden w-full h-full bg-gradient-to-br from-[#0b2358] to-[#040e27] flex flex-col items-center justify-center font-serif font-extrabold text-gold-300 leading-none select-none p-1">
                  <span class="text-lg tracking-wider">∑ π √</span>
                  <span class="text-sm text-amber-200 mt-1 tracking-wider">∞ ∫ θ</span>
                </div>
              </div>
            </div>

            <div class="min-w-0 flex-1">
              <h3 id="math-symbols-folder-heading" class="text-white font-extrabold text-base sm:text-[17px] leading-snug tracking-tight">
                கணித குறியீடுகளும் மற்றும் அவற்றின் விளக்கங்கள் / பயன்களும்
              </h3>
              <p class="mt-1 text-xs font-english font-bold text-gold-300 tracking-wide">
                Mathematical Symbols &amp; Uses
              </p>
              <p class="mt-1.5 text-[11px] font-semibold text-slate-200/90 tabular-nums">
                <span>${totalCount} குறியீடுகள்</span>
                <span aria-hidden="true" class="mx-1.5 text-gold-400">·</span>
                <span class="text-gold-300">${postersCount} போஸ்டர்${postersCount === 1 ? '' : 'கள்'}</span>
                ${pinnedCount > 0 ? `<span aria-hidden="true" class="mx-1.5 text-gold-400">·</span><span>${pinnedCount} பின்</span>` : ''}
              </p>
            </div>
          </div>

          <!-- Compact Floating Math Symbols Strip -->
          <div class="flex items-center justify-between gap-1 pt-2 border-t border-white/12 text-gold-300/90 font-serif font-bold text-sm select-none" aria-hidden="true">
            ${previewGlyphs
              .map(
                (g) =>
                  `<span class="w-7 h-7 rounded-lg bg-white/[0.07] border border-gold-400/20 flex items-center justify-center transition-transform duration-200 group-hover:text-amber-200">${g}</span>`,
              )
              .join('')}
          </div>
        </div>
      </div>

      <!-- Body: Immediate Front Display — Symbols List + Posters/PDFs + Dual Admin Entry -->
      <div class="p-4 sm:p-5 bg-gradient-to-b from-amber-50/45 via-white to-slate-50/60 space-y-4">
        ${
          adminUnlocked
            ? `
          <!-- Admin Quick Dual-Mode Action Bar (Direct Type OR PDF/Image Upload) -->
          <div class="rounded-2xl bg-[#071842]/[0.05] border border-gold-500/60 p-2.5 space-y-2">
            <div class="flex items-center justify-between gap-2 text-[11px] font-extrabold text-royal-950 px-0.5">
              <span class="inline-flex items-center gap-1.5">
                <i class="fa-solid fa-user-shield text-amber-600" aria-hidden="true"></i>
                <span>ஆசிரியர் விரைவுச் சேர்க்கை (Quick Add)</span>
              </span>
              <span class="text-[10px] font-bold text-emerald-700">${escapeHtml(adminUser || 'Admin')}</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                id="math-symbols-front-add-symbol-btn"
                class="min-h-[38px] px-3 py-1.5 rounded-xl bg-royal-900 hover:bg-royal-800 text-gold-300 border border-gold-500/60 font-extrabold text-[11px] inline-flex items-center justify-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
              >
                <i class="fa-solid fa-keyboard text-gold-400" aria-hidden="true"></i>
                <span>+ புதிய குறியீடு (டைப்)</span>
              </button>
              <button
                type="button"
                id="math-symbols-front-upload-poster-btn"
                class="min-h-[38px] px-3 py-1.5 rounded-xl bg-gradient-to-r from-gold-400 via-gold-500 to-amber-500 hover:from-gold-300 hover:to-amber-400 text-royal-950 font-extrabold text-[11px] inline-flex items-center justify-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
              >
                <i class="fa-solid fa-file-arrow-up text-royal-950" aria-hidden="true"></i>
                <span>PDF / போஸ்டர் அப்லோட்</span>
              </button>
            </div>
          </div>
        `
            : ''
        }

        <!-- Section 1: Direct Front Display — Math Symbols List Cards -->
        <section class="space-y-2.5" aria-label="கணிதக் குறியீடுகள் பட்டியல்">
          <div class="flex items-center justify-between gap-2">
            <h4 class="text-xs font-extrabold text-royal-950 inline-flex items-center gap-1.5">
              <i class="fa-solid fa-list-ul text-amber-600" aria-hidden="true"></i>
              <span>கணிதக் குறியீடுகள் பட்டியல்</span>
              <span class="px-1.5 py-0.5 rounded-md bg-royal-900 text-gold-300 text-[10px] font-extrabold tabular-nums">${totalCount}</span>
            </h4>
            ${
              totalCount > 0
                ? `
              <button
                type="button"
                id="math-symbols-front-all-symbols-link"
                class="text-[11px] font-extrabold text-royal-800 hover:text-amber-700 cursor-pointer"
              >
                முழுப் பட்டியல் →
              </button>
            `
                : ''
            }
          </div>

          ${
            sorted.length > 0
              ? `
            <div class="max-h-[420px] overflow-y-auto pr-1 space-y-2.5">
              ${sorted
                .map((item) => {
                  const isCopied = copiedSymbolId === item.id;
                  const confirmingDel = frontConfirmDeleteSymbolId === item.id;
                  const linkedCount = getPostersForSymbol(item.symbol).length;
                  return `
                  <div class="rounded-2xl bg-white ${
                    item.pinned ? 'border-2 border-gold-500/90 shadow-sm' : 'border border-slate-200/95 hover:border-gold-400 shadow-2xs'
                  } p-3 space-y-2.5 transition-colors">
                    <div class="flex items-start gap-2.5">
                      <button
                        type="button"
                        data-open-symbol-detail="${escapeHtml(item.id)}"
                        class="min-w-[48px] h-[48px] px-1.5 rounded-xl bg-gradient-to-br from-[#071842] to-[#122e6b] border border-gold-500/75 text-gold-300 font-serif font-extrabold text-2xl flex items-center justify-center shrink-0 shadow-xs hover:scale-105 transition-transform cursor-pointer"
                        title="${escapeHtml(item.title)}"
                      >
                        ${escapeHtml(item.symbol)}
                      </button>
                      <div class="min-w-0 flex-1 space-y-1">
                        <div class="flex flex-wrap items-center gap-1">
                          ${
                            item.pinned
                              ? `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-extrabold"><i class="fa-solid fa-thumbtack text-[8px]" aria-hidden="true"></i>பின்</span>`
                              : ''
                          }
                          ${
                            linkedCount > 0
                              ? `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-royal-900 text-gold-300 text-[10px] font-extrabold"><i class="fa-solid fa-file-image text-[8px]" aria-hidden="true"></i>${linkedCount}</span>`
                              : ''
                          }
                        </div>
                        <p class="text-xs sm:text-[13px] font-extrabold text-royal-950 leading-snug">
                          ${escapeHtml(item.title)}
                        </p>
                        <p class="text-[11px] sm:text-xs text-slate-600 leading-relaxed line-clamp-3">
                          ${escapeHtml(item.explanation)}
                        </p>
                        ${
                          item.example
                            ? `<p class="text-[11px] font-semibold text-amber-950 bg-amber-50/85 border border-amber-200/80 rounded-lg px-2 py-1 line-clamp-2"><strong class="text-amber-900">எ.கா:</strong> ${escapeHtml(item.example)}</p>`
                            : ''
                        }
                      </div>
                    </div>

                    <div class="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-1.5">
                      <div class="flex items-center gap-1.5">
                        <button
                          type="button"
                          data-open-symbol-detail="${escapeHtml(item.id)}"
                          class="min-h-[30px] px-2.5 py-1 rounded-lg bg-royal-900 hover:bg-royal-800 text-gold-300 font-extrabold text-[11px] inline-flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <i class="fa-solid fa-eye text-[9px]" aria-hidden="true"></i>
                          <span>விவரம்</span>
                        </button>
                        <button
                          type="button"
                          data-front-copy-symbol="${escapeHtml(item.id)}"
                          class="min-h-[30px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-royal-950 font-bold text-[11px] inline-flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <i class="fa-solid ${isCopied ? 'fa-check text-emerald-600' : 'fa-copy text-slate-500'} text-[10px]" aria-hidden="true"></i>
                          <span>${isCopied ? 'நகலெடுக்கப்பட்டது' : 'நகலெடு'}</span>
                        </button>
                      </div>

                      ${
                        adminUnlocked
                          ? `
                        <div class="flex items-center gap-1">
                          <button
                            type="button"
                            data-front-pin-symbol="${escapeHtml(item.id)}"
                            title="${item.pinned ? 'அன்பின் (Unpin)' : 'பின் செய் (Pin)'}"
                            class="min-h-[28px] px-2 py-0.5 rounded-lg text-[10px] font-extrabold transition-colors cursor-pointer ${
                              item.pinned
                                ? 'bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300'
                                : 'bg-slate-100 hover:bg-royal-900 text-royal-900 hover:text-gold-300 border border-slate-200'
                            }"
                          >
                            <i class="fa-solid fa-thumbtack text-[9px]" aria-hidden="true"></i>
                          </button>
                          ${
                            confirmingDel
                              ? `
                            <button type="button" data-front-confirm-del-symbol="${escapeHtml(item.id)}" class="min-h-[28px] px-2 py-0.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-[10px] cursor-pointer">ஆம்</button>
                            <button type="button" data-front-cancel-del-symbol class="min-h-[28px] px-2 py-0.5 rounded-lg bg-slate-200 text-slate-700 font-bold text-[10px] cursor-pointer">ரத்து</button>
                          `
                              : `
                            <button type="button" data-front-edit-symbol="${escapeHtml(item.id)}" class="min-h-[28px] px-2 py-0.5 rounded-lg bg-blue-50 hover:bg-royal-900 text-royal-900 hover:text-gold-300 border border-blue-200 font-bold text-[10px] transition-colors cursor-pointer">திருத்து</button>
                            <button type="button" data-front-ask-del-symbol="${escapeHtml(item.id)}" class="min-h-[28px] px-2 py-0.5 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 font-bold text-[10px] transition-colors cursor-pointer">நீக்கு</button>
                          `
                          }
                        </div>
                      `
                          : ''
                      }
                    </div>
                  </div>
                `;
                })
                .join('')}
            </div>
          `
              : `
            <div class="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-center text-xs text-slate-600 font-semibold">
              தற்போது குறியீடுகள் இல்லை. Admin உள்நுழைவு மூலம் புதிய குறியீடுகளைச் சேர்க்கவும்.
            </div>
          `
          }
        </section>

        <!-- Section 2: Direct Front Display — Uploaded Math Posters & PDFs -->
        <section class="rounded-2xl bg-white border border-gold-400/75 p-3 space-y-2.5 shadow-xs" aria-label="கணிதக் குறியீடு போஸ்டர்கள் மற்றும் PDF">
          <div class="flex items-center justify-between gap-2">
            <h4 class="text-xs font-extrabold text-royal-950 inline-flex items-center gap-1.5">
              <i class="fa-solid fa-file-pdf text-amber-600" aria-hidden="true"></i>
              <span>போஸ்டர்கள் &amp; PDF ஆவணங்கள்</span>
              <span class="px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-950 border border-amber-300 text-[10px] font-extrabold tabular-nums">${postersCount}</span>
            </h4>
            ${
              postersCount > 0
                ? `
              <button
                type="button"
                id="math-symbols-card-all-posters-link"
                class="text-[11px] font-extrabold text-royal-800 hover:text-amber-700 cursor-pointer"
              >
                அனைத்தும் பார் →
              </button>
            `
                : ''
            }
          </div>

          ${
            uploadedPosters.length > 0
              ? `
            <div class="max-h-[420px] overflow-y-auto pr-1 space-y-2.5">
              ${uploadedPosters
                .map((poster) => {
                  const isPdf = isPosterPdf(poster);
                  const src = getSafePosterImageSrc(poster);
                  const isCopied = getCopiedPosterId() === poster.id;
                  const confirmingDel = frontConfirmDeletePosterId === poster.id;
                  return `
                  <div class="rounded-xl bg-slate-50/70 ${
                    poster.pinned ? 'border-2 border-gold-500/90' : 'border border-slate-200 hover:border-gold-500/80'
                  } overflow-hidden transition-colors">
                    <button
                      type="button"
                      data-card-open-poster="${escapeHtml(poster.id)}"
                      class="group/p relative block w-full bg-[#061539] overflow-hidden text-left cursor-pointer"
                      title="${escapeHtml(formatPosterHeading(poster.symbol, poster.title))}"
                    >
                      ${
                        isPdf
                          ? `
                        <div class="px-3.5 py-4 bg-gradient-to-r from-[#071842] via-[#0e2a66] to-[#061539] flex items-center gap-3">
                          <div class="w-11 h-11 rounded-xl bg-rose-600/20 border border-rose-400/60 text-rose-300 flex items-center justify-center text-xl shrink-0">
                            <i class="fa-solid fa-file-pdf" aria-hidden="true"></i>
                          </div>
                          <div class="min-w-0 flex-1">
                            <span class="inline-block px-2 py-0.5 rounded bg-rose-600 text-white text-[9px] font-extrabold tracking-wide">PDF ஆவணம்</span>
                            <p class="mt-1 text-xs font-bold text-white truncate">${escapeHtml(poster.fileName || `${poster.title}.pdf`)}</p>
                          </div>
                          <span class="px-2 py-1 rounded-lg bg-white/12 group-hover/p:bg-gold-500 text-gold-300 group-hover/p:text-royal-950 text-[10px] font-extrabold shrink-0 transition-colors">திற</span>
                        </div>
                      `
                          : `
                        <div class="aspect-[16/10] w-full overflow-hidden flex items-center justify-center bg-[#061539]">
                          ${
                            src
                              ? `<img src="${escapeHtml(src)}" alt="${escapeHtml(poster.title)}" referrerpolicy="no-referrer" class="w-full h-full object-cover group-hover/p:scale-105 transition-transform duration-200" />`
                              : `<span class="font-serif text-3xl font-extrabold text-gold-300">${escapeHtml(poster.symbol)}</span>`
                          }
                        </div>
                      `
                      }
                    </button>

                    <div class="p-2.5 bg-white space-y-2">
                      <div class="flex items-start gap-2">
                        <span class="px-1.5 py-0.5 rounded-md bg-royal-900 text-gold-300 font-serif font-extrabold text-xs shrink-0">${escapeHtml(poster.symbol)}</span>
                        <div class="min-w-0 flex-1">
                          <div class="flex items-center gap-1.5">
                            ${poster.pinned ? `<i class="fa-solid fa-thumbtack text-[10px] text-amber-600 shrink-0" title="Pinned" aria-hidden="true"></i>` : ''}
                            <p class="text-xs font-extrabold text-royal-950 leading-snug truncate">${escapeHtml(poster.title)}</p>
                          </div>
                          <p class="mt-0.5 text-[11px] text-slate-600 leading-relaxed line-clamp-2">${escapeHtml(poster.explanation)}</p>
                        </div>
                      </div>

                      <div class="pt-1.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-1.5">
                        <div class="flex items-center gap-1.5">
                          <button
                            type="button"
                            data-card-open-poster="${escapeHtml(poster.id)}"
                            class="min-h-[28px] px-2.5 py-0.5 rounded-lg bg-royal-900 hover:bg-royal-800 text-gold-300 font-extrabold text-[11px] inline-flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <i class="fa-solid ${isPdf ? 'fa-file-pdf' : 'fa-eye'} text-[9px]" aria-hidden="true"></i>
                            <span>${isPdf ? 'PDF திற' : 'விவரம்'}</span>
                          </button>
                          <button
                            type="button"
                            data-front-copy-poster="${escapeHtml(poster.id)}"
                            class="min-h-[28px] px-2.5 py-0.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-royal-950 font-bold text-[11px] inline-flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <i class="fa-solid ${isCopied ? 'fa-check text-emerald-600' : 'fa-copy text-slate-500'} text-[10px]" aria-hidden="true"></i>
                            <span>${isCopied ? 'நகலெடுக்கப்பட்டது' : 'நகலெடு'}</span>
                          </button>
                        </div>

                        ${
                          adminUnlocked
                            ? `
                          <div class="flex items-center gap-1">
                            <button
                              type="button"
                              data-front-pin-poster="${escapeHtml(poster.id)}"
                              title="${poster.pinned ? 'அன்பின்' : 'பின்'}"
                              class="min-h-[26px] px-2 py-0.5 rounded-lg text-[10px] font-extrabold transition-colors cursor-pointer ${
                                poster.pinned
                                  ? 'bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300'
                                  : 'bg-slate-100 hover:bg-royal-900 text-royal-900 hover:text-gold-300 border border-slate-200'
                              }"
                            >
                              <i class="fa-solid fa-thumbtack text-[9px]" aria-hidden="true"></i>
                            </button>
                            ${
                              confirmingDel
                                ? `
                              <button type="button" data-front-confirm-del-poster="${escapeHtml(poster.id)}" class="min-h-[26px] px-2 py-0.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-[10px] cursor-pointer">ஆம்</button>
                              <button type="button" data-front-cancel-del-poster class="min-h-[26px] px-2 py-0.5 rounded-lg bg-slate-200 text-slate-700 font-bold text-[10px] cursor-pointer">ரத்து</button>
                            `
                                : `
                              <button type="button" data-front-edit-poster="${escapeHtml(poster.id)}" class="min-h-[26px] px-2 py-0.5 rounded-lg bg-blue-50 hover:bg-royal-900 text-royal-900 hover:text-gold-300 border border-blue-200 font-bold text-[10px] transition-colors cursor-pointer">திருத்து</button>
                              <button type="button" data-front-ask-del-poster="${escapeHtml(poster.id)}" class="min-h-[26px] px-2 py-0.5 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 font-bold text-[10px] transition-colors cursor-pointer">நீக்கு</button>
                            `
                            }
                          </div>
                        `
                            : ''
                        }
                      </div>
                    </div>
                  </div>
                `;
                })
                .join('')}
            </div>
          `
              : `
            <div class="rounded-xl bg-slate-50 border border-dashed border-slate-300 px-3 py-3 text-center space-y-2">
              <p class="text-[11px] font-semibold text-slate-600">
                இதுவரை போஸ்டர் அல்லது PDF பதிவேற்றப்படவில்லை. Admin பதிவேற்றியவுடன் அவை உடனடியாக இங்கே தோன்றும்.
              </p>
              ${
                adminUnlocked
                  ? `
                <button
                  type="button"
                  id="math-symbols-front-empty-upload-btn"
                  class="min-h-[32px] px-3 py-1 rounded-lg bg-royal-900 hover:bg-royal-800 text-gold-300 font-extrabold text-[11px] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <i class="fa-solid fa-cloud-arrow-up" aria-hidden="true"></i>
                  <span>PDF / போஸ்டர் பதிவேற்று</span>
                </button>
              `
                  : ''
              }
            </div>
          `
          }
        </section>

        <!-- Primary Explorer Launchers -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            id="math-symbols-open-btn"
            class="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-[#071842] via-royal-900 to-[#0e2d6d] hover:from-royal-900 hover:to-[#133a8a] text-gold-300 hover:text-amber-200 border border-gold-500/75 font-extrabold text-xs shadow-md transition-all inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <i class="fa-solid fa-folder-open text-gold-400" aria-hidden="true"></i>
            <span>குறியீடுகள் திற (${totalCount})</span>
          </button>
          <button
            type="button"
            id="math-symbols-open-posters-btn"
            class="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-amber-50 via-gold-100 to-amber-100 hover:from-gold-400 hover:to-amber-400 text-royal-950 border border-gold-500/80 font-extrabold text-xs shadow-xs transition-all inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <i class="fa-solid fa-image text-royal-900" aria-hidden="true"></i>
            <span>போஸ்டர்கள் (${postersCount})</span>
          </button>
        </div>
      </div>
    </article>
  `;

  const openFromCard = () => {
    openFolderModal('symbols');
  };

  root.querySelector('#math-symbols-card-trigger')?.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    if (target.closest('#math-symbols-card-admin-btn')) return;
    openFromCard();
  });

  root.querySelector('#math-symbols-card-trigger')?.addEventListener('keydown', (e) => {
    const ke = e as KeyboardEvent;
    if (ke.key === 'Enter' || ke.key === ' ') {
      ke.preventDefault();
      openFromCard();
    }
  });

  root.querySelector('#math-symbols-open-btn')?.addEventListener('click', openFromCard);
  root.querySelector('#math-symbols-front-all-symbols-link')?.addEventListener('click', openFromCard);
  root.querySelector('#math-symbols-open-posters-btn')?.addEventListener('click', () => {
    openFolderModal('posters');
  });
  root.querySelector('#math-symbols-card-all-posters-link')?.addEventListener('click', () => {
    openFolderModal('posters');
  });

  // Front Display Admin Dual-Mode Quick Add Buttons
  root.querySelector('#math-symbols-front-add-symbol-btn')?.addEventListener('click', () => {
    modalEditingId = null;
    modalFormOpen = true;
    openFolderModal('symbols');
  });

  const openFrontPosterUpload = () => {
    openFolderModal('posters');
    openModalPosterFormForSymbol('');
  };
  root.querySelector('#math-symbols-front-upload-poster-btn')?.addEventListener('click', openFrontPosterUpload);
  root.querySelector('#math-symbols-front-empty-upload-btn')?.addEventListener('click', openFrontPosterUpload);

  root.querySelector('#math-symbols-card-admin-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (isAdminLoggedIn()) {
      frontConfirmDeleteSymbolId = null;
      frontConfirmDeletePosterId = null;
      void logoutMathSymbolsAdmin();
    } else {
      openMathSymbolsLoginModal(() => {
        renderSidebarFolderCard();
      });
    }
  });

  // Symbol Front Cards: View, Copy, Pin, Edit, Delete
  root.querySelectorAll<HTMLElement>('[data-open-symbol-detail]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-open-symbol-detail');
      if (id) openSymbolDetailModal(id);
    });
  });

  root.querySelectorAll<HTMLElement>('[data-front-copy-symbol]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-front-copy-symbol');
      const entry = storeState.items.find((s) => s.id === id);
      if (entry) void copySymbolToClipboard(entry);
    });
  });

  root.querySelectorAll<HTMLElement>('[data-front-pin-symbol]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-front-pin-symbol');
      if (id) void togglePinSymbol(id);
    });
  });

  root.querySelectorAll<HTMLElement>('[data-front-edit-symbol]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-front-edit-symbol');
      if (!id) return;
      modalEditingId = id;
      modalFormOpen = true;
      frontConfirmDeleteSymbolId = null;
      openFolderModal('symbols');
    });
  });

  root.querySelectorAll<HTMLElement>('[data-front-ask-del-symbol]').forEach((btn) => {
    btn.addEventListener('click', () => {
      frontConfirmDeleteSymbolId = btn.getAttribute('data-front-ask-del-symbol');
      renderSidebarFolderCard();
    });
  });

  root.querySelectorAll<HTMLElement>('[data-front-cancel-del-symbol]').forEach((btn) => {
    btn.addEventListener('click', () => {
      frontConfirmDeleteSymbolId = null;
      renderSidebarFolderCard();
    });
  });

  root.querySelectorAll<HTMLElement>('[data-front-confirm-del-symbol]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-front-confirm-del-symbol');
      if (id) {
        await deleteSymbol(id);
      }
    });
  });

  // Poster & PDF Front Cards: View/Open PDF, Copy, Pin, Edit, Delete
  root.querySelectorAll<HTMLElement>('[data-card-open-poster]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pid = btn.getAttribute('data-card-open-poster');
      if (pid) openPosterLightbox(pid);
    });
  });

  root.querySelectorAll<HTMLElement>('[data-front-copy-poster]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pid = btn.getAttribute('data-front-copy-poster');
      const poster = uploadedPosters.find((p) => p.id === pid);
      if (poster) void copyPosterText(poster);
    });
  });

  root.querySelectorAll<HTMLElement>('[data-front-pin-poster]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pid = btn.getAttribute('data-front-pin-poster');
      if (pid) void togglePinPosterById(pid);
    });
  });

  root.querySelectorAll<HTMLElement>('[data-front-edit-poster]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pid = btn.getAttribute('data-front-edit-poster');
      if (!pid) return;
      frontConfirmDeletePosterId = null;
      openFolderModal('posters');
      openModalPosterEditById(pid);
    });
  });

  root.querySelectorAll<HTMLElement>('[data-front-ask-del-poster]').forEach((btn) => {
    btn.addEventListener('click', () => {
      frontConfirmDeletePosterId = btn.getAttribute('data-front-ask-del-poster');
      renderSidebarFolderCard();
    });
  });

  root.querySelectorAll<HTMLElement>('[data-front-cancel-del-poster]').forEach((btn) => {
    btn.addEventListener('click', () => {
      frontConfirmDeletePosterId = null;
      renderSidebarFolderCard();
    });
  });

  root.querySelectorAll<HTMLElement>('[data-front-confirm-del-poster]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const pid = btn.getAttribute('data-front-confirm-del-poster');
      if (pid) {
        frontConfirmDeletePosterId = null;
        await deletePosterById(pid);
      }
    });
  });
}

// --- 3. Inside the Folder: Spacious Searchable Grid & Table Explorer Modal ---
function ensureModalHost(): HTMLElement {
  let host = document.getElementById('skk-math-symbols-modal');
  if (!host) {
    host = document.createElement('div');
    host.id = 'skk-math-symbols-modal';
    host.className =
      'hidden fixed inset-0 z-[115] bg-[#040E27]/80 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-5 overflow-y-auto';
    host.setAttribute('role', 'dialog');
    host.setAttribute('aria-modal', 'true');
    host.setAttribute('aria-labelledby', 'msf-modal-title');
    document.body.appendChild(host);

    host.addEventListener('click', (e) => {
      if (e.target === host) {
        closeFolderModal();
      }
    });
  }
  return host;
}

export function openFolderModal(tab?: 'symbols' | 'posters'): void {
  if (tab) {
    activeModalTab = tab;
  }
  folderModalOpen = true;
  modalStatusMessage = null;
  const host = ensureModalHost();
  host.classList.remove('hidden');
  host.classList.add('flex');
  document.body.classList.add('overflow-hidden');
  renderFolderModal();
}

export function closeFolderModal(): void {
  folderModalOpen = false;
  modalFormOpen = false;
  modalEditingId = null;
  modalConfirmDeleteId = null;
  resetModalPosterTransientState();
  closeSymbolDetailModal();
  closePosterLightbox();
  const host = document.getElementById('skk-math-symbols-modal');
  if (host) {
    host.classList.add('hidden');
    host.classList.remove('flex');
  }
  document.body.classList.remove('overflow-hidden');
}

function renderPickerToolbarHtml(prefix: 'modal' | 'admin', activeTarget: 'symbol' | 'explanation' | 'example'): string {
  return `
    <div class="rounded-xl bg-[#071842]/[0.04] border border-slate-200 p-3 space-y-2.5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-xs font-extrabold text-royal-950 inline-flex items-center gap-1.5">
          <i class="fa-solid fa-keyboard text-gold-600" aria-hidden="true"></i>
          <span>விரைவு கணிதக் குறியீட்டுப் பலகை (Quick Math-Symbol Picker)</span>
        </span>
        <div class="inline-flex items-center gap-1 p-0.5 bg-slate-200/80 rounded-lg text-[11px] font-bold">
          <button type="button" data-${prefix}-picker-target="symbol" class="px-2.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
            activeTarget === 'symbol' ? 'bg-royal-900 text-gold-300 shadow-xs' : 'text-slate-700 hover:text-royal-950'
          }">குறியீடு</button>
          <button type="button" data-${prefix}-picker-target="explanation" class="px-2.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
            activeTarget === 'explanation'
              ? 'bg-royal-900 text-gold-300 shadow-xs'
              : 'text-slate-700 hover:text-royal-950'
          }">விளக்கம்</button>
          <button type="button" data-${prefix}-picker-target="example" class="px-2.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
            activeTarget === 'example' ? 'bg-royal-900 text-gold-300 shadow-xs' : 'text-slate-700 hover:text-royal-950'
          }">எடுத்துக்காட்டு</button>
        </div>
      </div>
      <div class="flex flex-wrap gap-1.5">
        ${QUICK_MATH_SYMBOLS.map(
          (sym) => `
          <button
            type="button"
            data-${prefix}-pick-sym="${escapeHtml(sym.glyph)}"
            title="${escapeHtml(sym.label)}"
            class="min-w-[38px] min-h-[38px] px-2 rounded-lg bg-white hover:bg-royal-900 text-royal-950 hover:text-gold-300 border border-slate-300 hover:border-gold-500 font-serif font-extrabold text-base shadow-2xs transition-colors inline-flex items-center justify-center cursor-pointer"
          >
            ${escapeHtml(sym.glyph)}
          </button>
        `,
        ).join('')}
      </div>
    </div>
  `;
}

function renderFolderModal(): void {
  const host = ensureModalHost();
  const adminUnlocked = isAdminLoggedIn();
  const adminUser = getMathSymbolsAdminUsername();
  const filtered = filterSymbols(storeState.items, searchQuery, filterPinnedOnly);
  const totalCount = storeState.items.length;
  const pinnedCount = storeState.items.filter((i) => i.pinned).length;
  const postersCount = getPostersCount();
  const pinnedPostersCount = getPinnedPostersCount();
  const editingEntry = modalEditingId ? storeState.items.find((i) => i.id === modalEditingId) || null : null;
  const isPostersTab = activeModalTab === 'posters';
  const activeAllCount = isPostersTab ? postersCount : totalCount;
  const activePinnedCount = isPostersTab ? pinnedPostersCount : pinnedCount;
  const posterFormOpen = isModalPosterFormOpen();

  host.innerHTML = `
    <div class="relative w-full max-w-6xl max-h-[92vh] bg-white rounded-3xl shadow-2xl border-2 border-gold-500 overflow-hidden flex flex-col my-auto">
      <!-- Modal HD Hero Header (PRESERVED EXACTLY AS IS) -->
      <div class="relative bg-gradient-to-br from-[#061539] via-[#0c2459] to-[#15204d] px-5 sm:px-7 py-5 border-b-2 border-gold-500 shrink-0 overflow-hidden">
        <img
          src="${escapeHtml(mathSymbolsBannerUrl)}"
          alt=""
          aria-hidden="true"
          referrerpolicy="no-referrer"
          class="pointer-events-none absolute inset-0 w-full h-full object-cover object-right opacity-30"
          onerror="this.style.display='none';"
        />
        <div class="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#061539]/96 via-[#0a1f4d]/88 to-[#0a1f4d]/68" aria-hidden="true"></div>

        <div class="relative z-10 flex items-start justify-between gap-4">
          <div class="flex items-start sm:items-center gap-3.5 sm:gap-4 min-w-0">
            <div class="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl p-[3px] bg-gradient-to-br from-amber-200 via-gold-500 to-amber-700 shadow-lg shrink-0">
              <div class="w-full h-full rounded-[13px] bg-[#061539] overflow-hidden flex items-center justify-center">
                <img
                  src="${escapeHtml(mathSymbolsEmblemUrl)}"
                  alt="கணித குறியீடுகள்"
                  referrerpolicy="no-referrer"
                  class="w-full h-full object-cover"
                  onerror="this.style.display='none';this.nextElementSibling?.classList.remove('hidden');"
                />
                <span class="hidden font-serif font-extrabold text-gold-300 text-xl">∑ π</span>
              </div>
            </div>
            <div class="min-w-0">
              <p class="text-xs font-extrabold text-gold-300 tracking-wide">
                தினசரி கணிதக் குறியீடுகள் (Daily Math Symbols)
              </p>
              <h2 id="msf-modal-title" class="text-lg sm:text-2xl font-extrabold text-white leading-snug tracking-tight mt-0.5">
                கணித குறியீடுகளும் மற்றும் அவற்றின் விளக்கங்கள் / பயன்களும்
              </h2>
              <p class="text-xs sm:text-sm font-english font-semibold text-slate-200/90 mt-0.5 tabular-nums">
                Mathematical Symbols &amp; Uses · ${totalCount} குறியீடுகள் · ${postersCount} போஸ்டர்கள்
              </p>
            </div>
          </div>

          <button
            type="button"
            id="msf-close-btn"
            aria-label="மூடு (Close)"
            class="min-w-[42px] min-h-[42px] rounded-xl bg-white/12 hover:bg-gold-500 text-white hover:text-royal-950 border border-white/20 font-bold text-lg flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <i class="fa-solid fa-xmark" aria-hidden="true"></i>
          </button>
        </div>
      </div>

      <!-- Primary Folder Tabs: Symbols List vs Math Symbol Posters -->
      <div class="bg-[#071842]/95 px-5 sm:px-7 py-2.5 border-b border-gold-500/40 shrink-0">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-2" role="tablist" aria-label="கணித குறியீடுகள் பிரிவுகள்">
            <button
              type="button"
              role="tab"
              id="msf-tab-symbols"
              aria-selected="${!isPostersTab}"
              class="min-h-[40px] px-4 py-2 rounded-xl font-extrabold text-xs sm:text-sm transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                !isPostersTab
                  ? 'bg-gradient-to-r from-gold-400 via-gold-500 to-amber-500 text-royal-950 shadow-sm'
                  : 'bg-white/10 hover:bg-white/18 text-slate-100 border border-white/15'
              }"
            >
              <i class="fa-solid fa-list-ul" aria-hidden="true"></i>
              <span>கணிதக் குறியீடுகள் பட்டியல் (Symbols List · ${totalCount})</span>
            </button>
            <button
              type="button"
              role="tab"
              id="msf-tab-posters"
              aria-selected="${isPostersTab}"
              class="min-h-[40px] px-4 py-2 rounded-xl font-extrabold text-xs sm:text-sm transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                isPostersTab
                  ? 'bg-gradient-to-r from-gold-400 via-gold-500 to-amber-500 text-royal-950 shadow-sm'
                  : 'bg-white/10 hover:bg-white/18 text-slate-100 border border-white/15'
              }"
            >
              <i class="fa-solid fa-image" aria-hidden="true"></i>
              <span>கணித குறியீடு போஸ்டர்கள் (Math Symbol Posters · ${postersCount})</span>
            </button>
          </div>

          ${
            adminUnlocked
              ? `
            <div class="inline-flex items-center gap-2">
              <span class="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-300">
                <i class="fa-solid fa-user-check" aria-hidden="true"></i>
                <span>${escapeHtml(adminUser || 'Admin')}</span>
              </span>
              <button
                type="button"
                id="msf-logout-admin-btn"
                class="min-h-[36px] px-3 py-1.5 rounded-xl bg-rose-600/90 hover:bg-rose-500 text-white font-extrabold text-xs transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <i class="fa-solid fa-lock" aria-hidden="true"></i>
                <span>வெளியேறு / பூட்டு (Logout)</span>
              </button>
            </div>
          `
              : ''
          }
        </div>
      </div>

      <!-- Search, Filter, View Switcher & Admin Action Bar -->
      <div class="bg-slate-50 px-5 sm:px-7 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <!-- Search Input -->
        <div class="relative flex-1 min-w-[220px] max-w-md">
          <i class="fa-solid fa-magnifying-glass text-slate-400 text-xs absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true"></i>
          <input
            type="search"
            id="msf-search-input"
            value="${escapeHtml(searchQuery)}"
            placeholder="${
              isPostersTab
                ? 'போஸ்டர் தேடுக: π, பை, வட்டம், Pi...'
                : 'தேடுக: ∑, π, ∞, சிக்மா, வட்டம், Infinity...'
            }"
            class="w-full min-h-[40px] pl-9 pr-3.5 py-2 rounded-xl bg-white border border-slate-300 focus:border-royal-900 focus:ring-2 focus:ring-royal-900/15 outline-none text-xs sm:text-sm font-semibold text-royal-950 placeholder-slate-400"
          />
        </div>

        <!-- Filter & View Switcher Controls -->
        <div class="flex flex-wrap items-center gap-2">
          <!-- Pinned Filter Toggle -->
          <div class="inline-flex items-center gap-1 p-1 bg-slate-200/75 rounded-xl">
            <button
              type="button"
              id="msf-filter-all-btn"
              class="min-h-[34px] px-3 py-1 rounded-lg text-xs font-extrabold transition-colors whitespace-nowrap cursor-pointer ${
                !filterPinnedOnly ? 'bg-white text-royal-950 shadow-xs' : 'text-slate-600 hover:text-royal-950'
              }"
            >
              அனைத்தும் (${activeAllCount})
            </button>
            <button
              type="button"
              id="msf-filter-pinned-btn"
              class="min-h-[34px] px-3 py-1 rounded-lg text-xs font-extrabold transition-colors whitespace-nowrap inline-flex items-center gap-1 cursor-pointer ${
                filterPinnedOnly ? 'bg-white text-royal-950 shadow-xs' : 'text-slate-600 hover:text-royal-950'
              }"
            >
              <i class="fa-solid fa-thumbtack text-[10px] text-amber-600" aria-hidden="true"></i>
              <span>பின் (${activePinnedCount})</span>
            </button>
          </div>

          ${
            !isPostersTab
              ? `
            <!-- Grid / Table View Switcher (Symbols List Tab) -->
            <div class="inline-flex items-center gap-1 p-1 bg-slate-200/75 rounded-xl" role="group" aria-label="View Mode">
              <button
                type="button"
                id="msf-view-cards-btn"
                class="min-h-[34px] px-3 py-1 rounded-lg text-xs font-extrabold transition-colors whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer ${
                  viewMode === 'cards' ? 'bg-royal-900 text-gold-300 shadow-xs' : 'text-slate-700 hover:text-royal-950'
                }"
              >
                <i class="fa-solid fa-grip" aria-hidden="true"></i>
                <span>அட்டைகள்</span>
              </button>
              <button
                type="button"
                id="msf-view-table-btn"
                class="min-h-[34px] px-3 py-1 rounded-lg text-xs font-extrabold transition-colors whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer ${
                  viewMode === 'table' ? 'bg-royal-900 text-gold-300 shadow-xs' : 'text-slate-700 hover:text-royal-950'
                }"
              >
                <i class="fa-solid fa-table-list" aria-hidden="true"></i>
                <span>அட்டவணை</span>
              </button>
            </div>
          `
              : ''
          }

          <!-- Admin Dual-Mode Add/Upload Controls OR Username/Password Login Button -->
          ${
            adminUnlocked
              ? `
            <div class="inline-flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                id="msf-toggle-add-form-btn"
                class="min-h-[40px] px-3 py-2 rounded-xl ${
                  !isPostersTab && modalFormOpen
                    ? 'bg-royal-900 text-gold-300 border border-gold-500'
                    : 'bg-gradient-to-r from-gold-400 via-gold-500 to-amber-500 hover:from-gold-300 hover:to-amber-400 text-royal-950'
                } font-extrabold text-xs shadow-sm transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <i class="fa-solid ${!isPostersTab && modalFormOpen ? 'fa-chevron-up' : 'fa-keyboard'}" aria-hidden="true"></i>
                <span>${!isPostersTab && modalFormOpen ? 'படிவத்தை மூடு' : '+ குறியீடு (டைப்)'}</span>
              </button>
              <button
                type="button"
                id="msf-toggle-poster-form-btn"
                class="min-h-[40px] px-3 py-2 rounded-xl ${
                  isPostersTab && posterFormOpen
                    ? 'bg-royal-900 text-gold-300 border border-gold-500'
                    : 'bg-[#071842] hover:bg-royal-800 text-gold-300 border border-gold-500/75'
                } font-extrabold text-xs shadow-sm transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <i class="fa-solid ${isPostersTab && posterFormOpen ? 'fa-chevron-up' : 'fa-file-arrow-up'}" aria-hidden="true"></i>
                <span>${isPostersTab && posterFormOpen ? 'படிவத்தை மூடு' : 'PDF / போஸ்டர் அப்லோட்'}</span>
              </button>
            </div>
          `
              : `
            <button
              type="button"
              id="msf-unlock-admin-btn"
              class="min-h-[40px] px-3.5 py-2 rounded-xl bg-royal-900 hover:bg-royal-800 text-gold-300 font-bold text-xs shadow-xs transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <i class="fa-solid fa-lock text-gold-400" aria-hidden="true"></i>
              <span>Admin உள்நுழைவு (Login)</span>
            </button>
          `
          }
        </div>
      </div>

      <!-- Scrollable Main Body -->
      <div class="flex-1 overflow-y-auto p-5 sm:p-7 bg-gradient-to-b from-slate-50/70 to-white space-y-5">
        ${
          isPostersTab
            ? renderPostersTabContentHtml({ searchQuery, pinnedOnly: filterPinnedOnly, adminUnlocked })
            : `
        ${
          modalStatusMessage
            ? `
          <div class="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs sm:text-sm font-bold flex items-center justify-between gap-2">
            <span class="inline-flex items-center gap-2">
              <i class="fa-solid fa-circle-check text-emerald-600" aria-hidden="true"></i>
              <span>${escapeHtml(modalStatusMessage)}</span>
            </span>
            <button type="button" id="msf-dismiss-status" class="text-emerald-700 hover:text-emerald-950 font-extrabold text-xs px-2 py-0.5 cursor-pointer">✕</button>
          </div>
        `
            : ''
        }

        <!-- Admin Inline Add / Edit Symbol Form (Visible ONLY when Admin is logged in) -->
        ${
          adminUnlocked && modalFormOpen
            ? `
          <form id="msf-inline-form" class="rounded-2xl bg-white border-2 border-gold-500 shadow-md p-4 sm:p-5 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200">
              <h3 class="text-sm sm:text-base font-extrabold text-royal-950 inline-flex items-center gap-2">
                <i class="fa-solid ${editingEntry ? 'fa-pen-to-square text-amber-600' : 'fa-circle-plus text-royal-800'}" aria-hidden="true"></i>
                <span>${editingEntry ? 'குறியீட்டைத் திருத்து (Edit Math Symbol)' : 'புதிய கணிதக் குறியீடு சேர் (Add New Symbol)'}</span>
              </h3>
              <button type="button" id="msf-cancel-inline-form" class="text-xs font-bold text-slate-500 hover:text-royal-950 cursor-pointer">
                ரத்து செய் (Cancel)
              </button>
            </div>

            ${renderPickerToolbarHtml('modal', modalPickerTarget)}

            <div class="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
              <div class="sm:col-span-3">
                <label for="msf-input-symbol" class="block text-xs font-extrabold text-royal-950 mb-1">
                  குறியீடு (Symbol) *
                </label>
                <input
                  type="text"
                  id="msf-input-symbol"
                  required
                  value="${escapeHtml(editingEntry?.symbol || '')}"
                  placeholder="∑, π, √..."
                  class="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-slate-300 focus:border-royal-900 focus:ring-2 focus:ring-royal-900/15 outline-none text-2xl font-serif font-extrabold text-center text-royal-950 bg-amber-50/40"
                />
              </div>
              <div class="sm:col-span-9">
                <label for="msf-input-title" class="block text-xs font-extrabold text-royal-950 mb-1">
                  பெயர் / தலைப்பு (Title / Symbol Name) *
                </label>
                <input
                  type="text"
                  id="msf-input-title"
                  required
                  value="${escapeHtml(editingEntry?.title || '')}"
                  placeholder="எ.கா: சிக்மா / கூட்டுத்தொகை (Summation)"
                  class="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-slate-300 focus:border-royal-900 focus:ring-2 focus:ring-royal-900/15 outline-none text-sm font-bold text-royal-950 bg-white"
                />
              </div>
            </div>

            <div>
              <label for="msf-input-explanation" class="block text-xs font-extrabold text-royal-950 mb-1">
                விளக்கம் மற்றும் பயன்பாடு (Explanation &amp; Uses) *
              </label>
              <textarea
                id="msf-input-explanation"
                rows="3"
                required
                placeholder="இந்தக் குறியீட்டின் தெளிவான விளக்கம் மற்றும் பயன்பாட்டை தமிழ் / ஆங்கிலத்தில் உள்ளிடவும்..."
                class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 focus:ring-2 focus:ring-royal-900/15 outline-none text-sm font-medium text-slate-900 bg-white leading-relaxed"
              >${escapeHtml(editingEntry?.explanation || '')}</textarea>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-center">
              <div class="sm:col-span-8">
                <label for="msf-input-example" class="block text-xs font-extrabold text-royal-950 mb-1">
                  குறு எடுத்துக்காட்டு (Short Example — விருப்பம்)
                </label>
                <input
                  type="text"
                  id="msf-input-example"
                  value="${escapeHtml(editingEntry?.example || '')}"
                  placeholder="எ.கா: C = 2πr, A = πr²"
                  class="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-300 focus:border-royal-900 focus:ring-2 focus:ring-royal-900/15 outline-none text-sm font-medium text-slate-900 bg-white"
                />
              </div>
              <div class="sm:col-span-4 pt-1 sm:pt-5">
                <label class="inline-flex items-center gap-2 text-xs font-extrabold text-royal-950 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    id="msf-input-pinned"
                    ${editingEntry?.pinned ? 'checked' : ''}
                    class="w-4 h-4 rounded border-slate-300 text-royal-900 focus:ring-royal-900"
                  />
                  <span>இன்றைய முக்கிய குறியீடாக பின் செய்</span>
                </label>
              </div>
            </div>

            <div id="msf-inline-error" class="hidden px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 text-xs font-bold"></div>

            <div class="flex flex-wrap items-center justify-end gap-2 pt-1">
              <button
                type="submit"
                ${modalSaving ? 'disabled' : ''}
                class="min-h-[42px] px-5 py-2 rounded-xl bg-royal-900 hover:bg-royal-800 disabled:opacity-60 text-gold-300 font-extrabold text-xs sm:text-sm shadow inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <i class="fa-solid fa-floppy-disk" aria-hidden="true"></i>
                <span>${modalSaving ? 'சேமிக்கிறது...' : editingEntry ? 'மாற்றங்களைச் சேமி (Update)' : 'குறியீட்டைச் சேமி (Save Symbol)'}</span>
              </button>
            </div>
          </form>
        `
            : ''
        }

        <!-- Student Hint Bar -->
        <p class="text-xs font-semibold text-slate-600 inline-flex items-center gap-1.5">
          <i class="fa-solid fa-hand-pointer text-amber-600" aria-hidden="true"></i>
          <span>எந்தக் கணிதக் குறியீட்டையும் தட்டினால் அதன் போஸ்டர், விளக்கம் மற்றும் பயன்பாட்டைத் தெளிவாகப் பார்க்கலாம்.</span>
        </p>

        <!-- Symbols Listing (Grid Cards OR Structured Table) -->
        ${
          filtered.length === 0
            ? `
          <div class="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-10 text-center space-y-2.5">
            <div class="w-14 h-14 mx-auto rounded-2xl bg-royal-900/8 text-royal-900 font-serif font-extrabold text-3xl flex items-center justify-center">
              ∑
            </div>
            <h4 class="text-base font-extrabold text-royal-950">தேடிய கணிதக் குறியீடு கிடைக்கவில்லை</h4>
            <p class="text-xs sm:text-sm text-slate-600">
              வேறு வார்த்தை அல்லது குறியீட்டைத் தேடிப் பார்க்கவும்.
            </p>
          </div>
        `
            : viewMode === 'cards'
              ? `
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            ${filtered
              .map((item) => {
                const isCopied = copiedSymbolId === item.id;
                const confirmingDel = modalConfirmDeleteId === item.id;
                const linkedPosters = getPostersForSymbol(item.symbol);
                const firstPoster = linkedPosters[0] || null;
                const firstPosterSrc = firstPoster ? getSafePosterImageSrc(firstPoster) : null;
                return `
                <article
                  data-modal-open-detail="${escapeHtml(item.id)}"
                  role="button"
                  tabindex="0"
                  class="rounded-2xl bg-white ${
                    item.pinned
                      ? 'border-2 border-gold-500 shadow-[0_10px_28px_-10px_rgba(212,175,55,0.45)]'
                      : 'border border-slate-200/95 shadow-sm hover:border-gold-400'
                  } p-4 sm:p-5 flex flex-col justify-between gap-4 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-900"
                >
                  <div class="space-y-3.5">
                    <!-- Top Row: Symbol Glyph + Title -->
                    <div class="flex items-start gap-3.5">
                      <div class="min-w-[68px] h-[68px] px-2.5 rounded-2xl bg-gradient-to-br from-[#061539] via-[#0d2761] to-[#132f6d] border-2 border-gold-500/80 text-gold-300 font-serif font-extrabold text-4xl flex items-center justify-center shrink-0 shadow-md">
                        ${escapeHtml(item.symbol)}
                      </div>
                      <div class="min-w-0 flex-1 space-y-1">
                        <div class="flex flex-wrap items-center gap-1.5">
                          ${
                            item.pinned
                              ? `
                            <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300 font-extrabold text-[11px]">
                              <i class="fa-solid fa-thumbtack text-[9px]" aria-hidden="true"></i>
                              <span>முக்கிய குறியீடு</span>
                            </span>
                          `
                              : ''
                          }
                          ${
                            linkedPosters.length > 0
                              ? `
                            <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-royal-900 text-gold-300 font-extrabold text-[11px]">
                              <i class="fa-solid fa-image text-[9px]" aria-hidden="true"></i>
                              <span>${linkedPosters.length} போஸ்டர்</span>
                            </span>
                          `
                              : ''
                          }
                        </div>
                        <p class="text-[11px] font-bold text-slate-400">பெயர் / தலைப்பு</p>
                        <h3 class="text-sm sm:text-base font-extrabold text-royal-950 leading-snug">
                          ${escapeHtml(item.title)}
                        </h3>
                      </div>
                    </div>

                    ${
                      firstPoster && isPosterPdf(firstPoster)
                        ? `
                      <div class="rounded-xl border border-gold-400/75 bg-gradient-to-r from-[#071842] to-[#122e6b] px-3 py-2.5 flex items-center gap-2.5">
                        <div class="w-9 h-9 rounded-lg bg-rose-600/25 border border-rose-400/60 text-rose-300 flex items-center justify-center text-base shrink-0">
                          <i class="fa-solid fa-file-pdf" aria-hidden="true"></i>
                        </div>
                        <div class="min-w-0 flex-1">
                          <span class="text-[10px] font-extrabold text-gold-300 block">PDF ஆவணம் இணைக்கப்பட்டுள்ளது</span>
                          <p class="text-xs font-bold text-white truncate">${escapeHtml(firstPoster.fileName || firstPoster.title)}</p>
                        </div>
                      </div>
                    `
                        : firstPoster && firstPosterSrc
                          ? `
                      <div class="rounded-xl border border-gold-400/75 bg-[#061539] overflow-hidden aspect-[16/9] flex items-center justify-center">
                        <img
                          src="${escapeHtml(firstPosterSrc)}"
                          alt="${escapeHtml(firstPoster.title)}"
                          referrerpolicy="no-referrer"
                          class="w-full h-full object-cover"
                        />
                      </div>
                    `
                          : ''
                    }

                    <!-- Explanation & Uses -->
                    <div class="space-y-1.5 pt-2.5 border-t border-slate-100">
                      <p class="text-[11px] font-extrabold text-royal-900 uppercase tracking-wide">
                        விளக்கம் மற்றும் பயன்பாடு (Explanation &amp; Uses)
                      </p>
                      <p class="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed line-clamp-4">
                        ${escapeHtml(item.explanation)}
                      </p>
                    </div>

                    ${
                      item.example
                        ? `
                      <div class="rounded-xl bg-amber-50/75 border border-amber-200/85 px-3 py-2 text-xs text-royal-950 font-semibold leading-relaxed">
                        <span class="font-extrabold text-amber-900">எடுத்துக்காட்டு: </span>
                        <span>${escapeHtml(item.example)}</span>
                      </div>
                    `
                        : ''
                    }
                  </div>

                  <!-- Card Footer Actions -->
                  <div class="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <div class="flex items-center gap-1.5">
                      <button
                        type="button"
                        data-copy-symbol-id="${escapeHtml(item.id)}"
                        class="min-h-[34px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-royal-950 font-bold text-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <i class="fa-solid ${isCopied ? 'fa-check text-emerald-600' : 'fa-copy text-slate-500'}" aria-hidden="true"></i>
                        <span>${isCopied ? 'நகலெடுக்கப்பட்டது' : 'நகலெடு'}</span>
                      </button>
                      <button
                        type="button"
                        data-open-detail-btn="${escapeHtml(item.id)}"
                        class="min-h-[34px] px-2.5 py-1 rounded-lg bg-royal-900 hover:bg-royal-800 text-gold-300 font-extrabold text-xs transition-colors inline-flex items-center gap-1 cursor-pointer"
                      >
                        <i class="fa-solid fa-eye text-[10px]" aria-hidden="true"></i>
                        <span>${linkedPosters.length > 0 ? 'போஸ்டர் பார்' : 'விவரம்'}</span>
                      </button>
                    </div>

                    ${
                      adminUnlocked
                        ? `
                      <div class="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          data-modal-pin="${escapeHtml(item.id)}"
                          class="min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-extrabold transition-colors inline-flex items-center gap-1 whitespace-nowrap cursor-pointer ${
                            item.pinned
                              ? 'bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300'
                              : 'bg-slate-100 hover:bg-royal-900 text-royal-900 hover:text-gold-300 border border-slate-200'
                          }"
                        >
                          <i class="fa-solid fa-thumbtack text-[10px]" aria-hidden="true"></i>
                          <span>${item.pinned ? 'அன்பின்' : 'பின்'}</span>
                        </button>
                        ${
                          confirmingDel
                            ? `
                          <button type="button" data-modal-confirm-del="${escapeHtml(item.id)}" class="min-h-[34px] px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs cursor-pointer">
                            ஆம், நீக்கு
                          </button>
                          <button type="button" data-modal-cancel-del class="min-h-[34px] px-2.5 py-1 rounded-lg bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer">
                            ரத்து
                          </button>
                        `
                            : `
                          <button
                            type="button"
                            data-modal-edit="${escapeHtml(item.id)}"
                            class="min-h-[34px] px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-royal-900 text-royal-900 hover:text-gold-300 border border-blue-200 font-bold text-xs transition-colors cursor-pointer"
                          >
                            திருத்து
                          </button>
                          <button
                            type="button"
                            data-modal-ask-del="${escapeHtml(item.id)}"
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
                </article>
              `;
              })
              .join('')}
          </div>
        `
              : `
          <!-- Clean Structured Table View -->
          <div class="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse min-w-[660px]">
                <thead>
                  <tr class="bg-[#071842] text-gold-300 text-xs font-extrabold">
                    <th class="px-4 py-3.5 w-24 text-center">குறியீடு (Symbol)</th>
                    <th class="px-4 py-3.5 w-60">பெயர் / தலைப்பு (Title)</th>
                    <th class="px-4 py-3.5">விளக்கம் மற்றும் பயன்பாடு (Explanation &amp; Uses)</th>
                    <th class="px-4 py-3.5 text-right w-44">செயல்கள்</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-200 text-sm">
                  ${filtered
                    .map((item) => {
                      const confirmingDel = modalConfirmDeleteId === item.id;
                      const linkedCount = getPostersForSymbol(item.symbol).length;
                      return `
                      <tr data-modal-open-detail="${escapeHtml(item.id)}" class="${item.pinned ? 'bg-amber-50/60' : 'hover:bg-slate-50'} transition-colors cursor-pointer">
                        <td class="px-4 py-3.5 text-center align-top">
                          <div class="mx-auto w-14 h-14 rounded-xl bg-gradient-to-br from-[#061539] to-[#132f6d] border border-gold-500/75 text-gold-300 font-serif font-extrabold text-3xl flex items-center justify-center shadow-xs">
                            ${escapeHtml(item.symbol)}
                          </div>
                        </td>
                        <td class="px-4 py-3.5 align-top">
                          <div class="flex flex-wrap items-center gap-1.5">
                            ${
                              item.pinned
                                ? `<i class="fa-solid fa-thumbtack text-amber-600 text-xs" title="Pinned" aria-hidden="true"></i>`
                                : ''
                            }
                            <span class="font-extrabold text-royal-950">${escapeHtml(item.title)}</span>
                          </div>
                          ${
                            linkedCount > 0
                              ? `<span class="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-royal-900 text-gold-300 text-[10px] font-extrabold"><i class="fa-solid fa-image" aria-hidden="true"></i>${linkedCount} போஸ்டர்</span>`
                              : ''
                          }
                        </td>
                        <td class="px-4 py-3.5 align-top space-y-1.5">
                          <p class="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed">
                            ${escapeHtml(item.explanation)}
                          </p>
                          ${
                            item.example
                              ? `<p class="text-xs text-amber-950 bg-amber-50/80 border border-amber-200/80 rounded-lg px-2.5 py-1 inline-block font-semibold"><strong>எ.கா:</strong> ${escapeHtml(item.example)}</p>`
                              : ''
                          }
                        </td>
                        <td class="px-4 py-3.5 align-top text-right">
                          <div class="inline-flex flex-wrap items-center justify-end gap-1.5">
                            <button
                              type="button"
                              data-open-detail-btn="${escapeHtml(item.id)}"
                              class="min-h-[32px] px-2.5 py-1 rounded-lg bg-royal-900 hover:bg-royal-800 text-gold-300 font-extrabold text-xs cursor-pointer"
                            >
                              பார்
                            </button>
                            ${
                              adminUnlocked
                                ? `
                              <button
                                type="button"
                                data-modal-pin="${escapeHtml(item.id)}"
                                class="min-h-[32px] px-2 py-1 rounded-lg text-xs font-extrabold cursor-pointer ${
                                  item.pinned
                                    ? 'bg-amber-100 text-amber-900 border border-amber-300'
                                    : 'bg-slate-100 hover:bg-royal-900 text-royal-900 hover:text-gold-300'
                                }"
                                title="${item.pinned ? 'அன்பின்' : 'பின்'}"
                              >
                                <i class="fa-solid fa-thumbtack text-[10px]" aria-hidden="true"></i>
                              </button>
                              ${
                                confirmingDel
                                  ? `
                                <button type="button" data-modal-confirm-del="${escapeHtml(item.id)}" class="min-h-[32px] px-2 py-1 rounded-lg bg-rose-600 text-white font-extrabold text-xs cursor-pointer">ஆம்</button>
                                <button type="button" data-modal-cancel-del class="min-h-[32px] px-2 py-1 rounded-lg bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer">ரத்து</button>
                              `
                                  : `
                                <button type="button" data-modal-edit="${escapeHtml(item.id)}" class="min-h-[32px] px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-royal-900 text-royal-900 hover:text-gold-300 font-bold text-xs cursor-pointer">திருத்து</button>
                                <button type="button" data-modal-ask-del="${escapeHtml(item.id)}" class="min-h-[32px] px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white font-bold text-xs cursor-pointer">நீக்கு</button>
                              `
                              }
                            `
                                : ''
                            }
                          </div>
                        </td>
                      </tr>
                    `;
                    })
                    .join('')}
                </tbody>
              </table>
            </div>
          </div>
        `
        }
        `
        }
      </div>
    </div>
  `;

  wireFolderModalEvents(host);
}

function wireFolderModalEvents(host: HTMLElement): void {
  host.querySelector('#msf-close-btn')?.addEventListener('click', closeFolderModal);

  host.querySelector('#msf-tab-symbols')?.addEventListener('click', () => {
    if (activeModalTab === 'symbols') return;
    activeModalTab = 'symbols';
    searchQuery = '';
    filterPinnedOnly = false;
    renderFolderModal();
  });

  host.querySelector('#msf-tab-posters')?.addEventListener('click', () => {
    if (activeModalTab === 'posters') return;
    activeModalTab = 'posters';
    searchQuery = '';
    filterPinnedOnly = false;
    renderFolderModal();
  });

  const searchInput = host.querySelector<HTMLInputElement>('#msf-search-input');
  searchInput?.addEventListener('input', () => {
    const pos = searchInput.selectionStart ?? searchInput.value.length;
    searchQuery = searchInput.value;
    renderFolderModal();
    const nextInput = document.getElementById('msf-search-input') as HTMLInputElement | null;
    if (nextInput) {
      nextInput.focus();
      try {
        nextInput.setSelectionRange(pos, pos);
      } catch {
        // Ignore
      }
    }
  });

  host.querySelector('#msf-filter-all-btn')?.addEventListener('click', () => {
    filterPinnedOnly = false;
    renderFolderModal();
  });

  host.querySelector('#msf-filter-pinned-btn')?.addEventListener('click', () => {
    filterPinnedOnly = true;
    renderFolderModal();
  });

  host.querySelector('#msf-view-cards-btn')?.addEventListener('click', () => {
    viewMode = 'cards';
    renderFolderModal();
  });

  host.querySelector('#msf-view-table-btn')?.addEventListener('click', () => {
    viewMode = 'table';
    renderFolderModal();
  });

  host.querySelector('#msf-unlock-admin-btn')?.addEventListener('click', () => {
    openMathSymbolsLoginModal();
  });

  host.querySelector('#msf-logout-admin-btn')?.addEventListener('click', () => {
    modalFormOpen = false;
    modalEditingId = null;
    resetModalPosterTransientState();
    void logoutMathSymbolsAdmin();
  });

  host.querySelector('#msf-toggle-poster-form-btn')?.addEventListener('click', () => {
    if (activeModalTab !== 'posters') {
      activeModalTab = 'posters';
      searchQuery = '';
      filterPinnedOnly = false;
      openModalPosterFormForSymbol('');
      renderFolderModal();
      return;
    }
    toggleModalPosterForm();
  });

  host.querySelector('#msf-toggle-add-form-btn')?.addEventListener('click', () => {
    if (activeModalTab !== 'symbols') {
      activeModalTab = 'symbols';
      searchQuery = '';
      filterPinnedOnly = false;
      modalEditingId = null;
      modalFormOpen = true;
      renderFolderModal();
      return;
    }
    modalFormOpen = !modalFormOpen;
    if (!modalFormOpen) modalEditingId = null;
    renderFolderModal();
  });

  if (activeModalTab === 'posters') {
    wirePostersTabEvents(host);
    return;
  }

  host.querySelector('#msf-cancel-inline-form')?.addEventListener('click', () => {
    modalFormOpen = false;
    modalEditingId = null;
    renderFolderModal();
  });

  host.querySelector('#msf-dismiss-status')?.addEventListener('click', () => {
    modalStatusMessage = null;
    renderFolderModal();
  });

  // Picker Target Tabs (Modal)
  host.querySelectorAll<HTMLButtonElement>('[data-modal-picker-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-modal-picker-target') as 'symbol' | 'explanation' | 'example';
      if (target) {
        modalPickerTarget = target;
        host.querySelectorAll<HTMLButtonElement>('[data-modal-picker-target]').forEach((b) => {
          const isAct = b.getAttribute('data-modal-picker-target') === modalPickerTarget;
          b.className = `px-2.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
            isAct ? 'bg-royal-900 text-gold-300 shadow-xs' : 'text-slate-700 hover:text-royal-950'
          }`;
        });
      }
    });
  });

  // Quick Math Symbol Picker Buttons (Modal)
  host.querySelectorAll<HTMLButtonElement>('[data-modal-pick-sym]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sym = btn.getAttribute('data-modal-pick-sym') || '';
      const targetId =
        modalPickerTarget === 'explanation'
          ? '#msf-input-explanation'
          : modalPickerTarget === 'example'
            ? '#msf-input-example'
            : '#msf-input-symbol';
      const field = host.querySelector<HTMLInputElement | HTMLTextAreaElement>(targetId);
      if (field) {
        insertAtCursor(field, sym);
      }
    });
  });

  // Inline Add/Edit Form Submit
  host.querySelector<HTMLFormElement>('#msf-inline-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (modalSaving) return;
    const symEl = host.querySelector<HTMLInputElement>('#msf-input-symbol');
    const titleEl = host.querySelector<HTMLInputElement>('#msf-input-title');
    const expEl = host.querySelector<HTMLTextAreaElement>('#msf-input-explanation');
    const exEl = host.querySelector<HTMLInputElement>('#msf-input-example');
    const pinEl = host.querySelector<HTMLInputElement>('#msf-input-pinned');
    const errEl = host.querySelector<HTMLElement>('#msf-inline-error');

    modalSaving = true;
    const res = await upsertSymbol({
      id: modalEditingId,
      symbol: symEl?.value || '',
      title: titleEl?.value || '',
      explanation: expEl?.value || '',
      example: exEl?.value || '',
      pinned: Boolean(pinEl?.checked),
    });
    modalSaving = false;

    if (!res.ok) {
      if (errEl) {
        errEl.textContent = res.error || 'சேமிக்க முடியவில்லை.';
        errEl.classList.remove('hidden');
      }
      return;
    }

    modalFormOpen = false;
    modalEditingId = null;
    modalStatusMessage = res.isEdit
      ? 'கணிதக் குறியீடு வெற்றிகரமாக புதுப்பிக்கப்பட்டது!'
      : 'புதிய கணிதக் குறியீடு வெற்றிகரமாக சேர்க்கப்பட்டது!';
    renderFolderModal();
  });

  // Tap Symbol Card / Row to View Its Poster, Usage & Explanation
  host.querySelectorAll<HTMLElement>('[data-modal-open-detail]').forEach((card) => {
    card.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      if (target.closest('button')) return;
      const id = card.getAttribute('data-modal-open-detail');
      if (id) openSymbolDetailModal(id);
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const target = e.target as HTMLElement;
        if (target.closest('button')) return;
        e.preventDefault();
        const id = card.getAttribute('data-modal-open-detail');
        if (id) openSymbolDetailModal(id);
      }
    });
  });

  host.querySelectorAll<HTMLButtonElement>('[data-open-detail-btn]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-open-detail-btn');
      if (id) openSymbolDetailModal(id);
    });
  });

  // Copy Symbol Buttons
  host.querySelectorAll<HTMLButtonElement>('[data-copy-symbol-id]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-copy-symbol-id');
      const entry = storeState.items.find((i) => i.id === id);
      if (entry) void copySymbolToClipboard(entry);
    });
  });

  // Pin / Edit / Delete Controls inside Modal
  host.querySelectorAll<HTMLButtonElement>('[data-modal-pin]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-modal-pin');
      if (id) void togglePinSymbol(id);
    });
  });

  host.querySelectorAll<HTMLButtonElement>('[data-modal-edit]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-modal-edit');
      if (!id) return;
      modalEditingId = id;
      modalFormOpen = true;
      modalConfirmDeleteId = null;
      renderFolderModal();
      host.querySelector('#msf-inline-form')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  });

  host.querySelectorAll<HTMLButtonElement>('[data-modal-ask-del]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      modalConfirmDeleteId = btn.getAttribute('data-modal-ask-del');
      renderFolderModal();
    });
  });

  host.querySelectorAll<HTMLButtonElement>('[data-modal-cancel-del]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      modalConfirmDeleteId = null;
      renderFolderModal();
    });
  });

  host.querySelectorAll<HTMLButtonElement>('[data-modal-confirm-del]').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-modal-confirm-del');
      if (id) {
        const ok = await deleteSymbol(id);
        if (ok) {
          modalStatusMessage = 'கணிதக் குறியீடு நீக்கப்பட்டது.';
          renderFolderModal();
        }
      }
    });
  });
}

// --- 4. Admin Panel Dedicated Math Symbols & Posters Section (#admin-math-symbols-mount) ---
function renderAdminManager(): void {
  const mount = document.getElementById('admin-math-symbols-mount');
  if (!mount) return;

  const loggedIn = isAdminLoggedIn();
  const adminUser = getMathSymbolsAdminUsername();
  const filtered = filterSymbols(storeState.items, adminSearchQuery, false);
  const editingEntry = adminEditingId ? storeState.items.find((i) => i.id === adminEditingId) || null : null;
  const totalCount = storeState.items.length;
  const pinnedCount = storeState.items.filter((i) => i.pinned).length;
  const postersCount = getPostersCount();
  const isPostersAdminTab = activeAdminTab === 'posters';

  if (!loggedIn) {
    mount.innerHTML = `
      <div id="admin-math-symbols-card" class="rounded-2xl border-2 border-gold-500/80 bg-gradient-to-br from-amber-50/60 via-white to-slate-50 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="flex items-start gap-3 min-w-0">
          <span class="w-11 h-11 rounded-xl bg-gradient-to-br from-[#061539] to-[#132f6d] border border-gold-500 text-gold-300 font-serif font-extrabold text-xl flex items-center justify-center shadow-sm shrink-0">
            ∑π
          </span>
          <div class="min-w-0">
            <h4 class="text-sm sm:text-base font-extrabold text-royal-950 leading-snug">
              கணித குறியீடுகள் &amp; போஸ்டர்கள் நிர்வாகம் (Username / Password Lock)
            </h4>
            <p class="text-xs text-slate-600 font-medium mt-0.5">
              குறியீடுகளைச் சேர்க்க/திருத்த/நீக்க மற்றும் உங்கள் கணித போஸ்டர்களைப் பதிவேற்ற பயனர்பெயர் மற்றும் கடவுச்சொல் மூலம் உள்நுழையவும்.
            </p>
          </div>
        </div>
        <button
          type="button"
          id="admin-msf-login-btn"
          class="min-h-[42px] px-4 py-2 rounded-xl bg-royal-900 hover:bg-royal-800 text-gold-300 font-extrabold text-xs sm:text-sm shadow inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <i class="fa-solid fa-lock" aria-hidden="true"></i>
          <span>Admin உள்நுழைவு (Login)</span>
        </button>
      </div>
    `;
    mount.querySelector('#admin-msf-login-btn')?.addEventListener('click', () => {
      openMathSymbolsLoginModal();
    });
    return;
  }

  mount.innerHTML = `
    <div id="admin-math-symbols-card" class="rounded-2xl border-2 border-gold-500/80 bg-gradient-to-br from-amber-50/55 via-white to-slate-50 p-4 sm:p-5 space-y-4 shadow-sm">
      <!-- Header -->
      <div class="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-amber-200/80">
        <div class="flex items-center gap-3 min-w-0">
          <span class="w-10 h-10 rounded-xl bg-gradient-to-br from-[#061539] to-[#132f6d] border border-gold-500 text-gold-300 font-serif font-extrabold text-xl flex items-center justify-center shadow-sm shrink-0">
            ∑π
          </span>
          <div class="min-w-0">
            <h4 class="text-sm sm:text-base font-extrabold text-royal-950 leading-snug">
              கணித குறியீடுகளும் மற்றும் அவற்றின் விளக்கங்கள் / பயன்களும் (Admin)
            </h4>
            <p class="text-[11px] sm:text-xs text-slate-600 font-medium tabular-nums">
              ${totalCount} குறியீடுகள் · ${postersCount} போஸ்டர்கள் · ${pinnedCount} பின் · உள்நுழைவு: <strong class="text-royal-950">${escapeHtml(adminUser || 'Admin')}</strong>
            </p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            id="admin-msf-preview-folder-btn"
            class="min-h-[36px] px-3 py-1.5 rounded-xl bg-royal-900 hover:bg-royal-800 text-gold-300 font-bold text-xs transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <i class="fa-solid fa-eye" aria-hidden="true"></i>
            <span>பெட்டகத்தைப் பார்</span>
          </button>
          <button
            type="button"
            id="admin-msf-logout-btn"
            class="min-h-[36px] px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <i class="fa-solid fa-lock" aria-hidden="true"></i>
            <span>வெளியேறு / பூட்டு</span>
          </button>
        </div>
      </div>

      <!-- Admin 2-Tab Bar: Symbols List vs Upload Math Poster -->
      <div class="flex flex-wrap items-center gap-2" role="tablist" aria-label="Math Symbols Admin Tabs">
        <button
          type="button"
          role="tab"
          id="admin-msf-tab-symbols"
          aria-selected="${!isPostersAdminTab}"
          class="min-h-[38px] px-3.5 py-2 rounded-xl text-xs font-extrabold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
            !isPostersAdminTab
              ? 'bg-royal-900 text-gold-300 shadow-xs'
              : 'bg-white text-royal-950 border border-slate-300 hover:border-royal-900'
          }"
        >
          <i class="fa-solid fa-list-ul" aria-hidden="true"></i>
          <span>கணிதக் குறியீடுகள் (${totalCount})</span>
        </button>
        <button
          type="button"
          role="tab"
          id="admin-msf-tab-posters"
          aria-selected="${isPostersAdminTab}"
          class="min-h-[38px] px-3.5 py-2 rounded-xl text-xs font-extrabold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
            isPostersAdminTab
              ? 'bg-royal-900 text-gold-300 shadow-xs'
              : 'bg-white text-royal-950 border border-slate-300 hover:border-royal-900'
          }"
        >
          <i class="fa-solid fa-cloud-arrow-up" aria-hidden="true"></i>
          <span>கணித போஸ்டர் பதிவேற்று (${postersCount})</span>
        </button>
      </div>

      ${
        isPostersAdminTab
          ? renderAdminPostersManagerHtml()
          : `
      ${
        adminStatusMessage
          ? `
        <div class="px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center justify-between gap-2">
          <span class="inline-flex items-center gap-2">
            <i class="fa-solid fa-circle-check text-emerald-600 shrink-0" aria-hidden="true"></i>
            <span>${escapeHtml(adminStatusMessage)}</span>
          </span>
          <button type="button" id="admin-msf-dismiss-status" class="text-emerald-700 hover:text-emerald-950 font-extrabold px-1.5 cursor-pointer">✕</button>
        </div>
      `
          : ''
      }

      <!-- Add / Edit Math Symbol Form -->
      <form id="admin-msf-form" class="rounded-2xl bg-white border border-slate-200 p-4 space-y-3.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h5 class="text-xs sm:text-sm font-extrabold text-royal-950 inline-flex items-center gap-1.5">
            <i class="fa-solid ${editingEntry ? 'fa-pen-to-square text-amber-600' : 'fa-plus-circle text-royal-800'}" aria-hidden="true"></i>
            <span>${editingEntry ? 'குறியீட்டைத் திருத்து (Edit Entry)' : 'புதிய குறியீடு சேர் (Add New Math Symbol)'}</span>
          </h5>
          ${
            editingEntry
              ? `<button type="button" id="admin-msf-cancel-edit" class="text-xs font-bold text-rose-600 hover:underline cursor-pointer">திருத்தத்தை ரத்து செய்</button>`
              : ''
          }
        </div>

        ${renderPickerToolbarHtml('admin', adminPickerTarget)}

        <div class="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div class="sm:col-span-3">
            <label for="admin-msf-symbol" class="block text-xs font-extrabold text-royal-950 mb-1">
              குறியீடு (Symbol) *
            </label>
            <input
              type="text"
              id="admin-msf-symbol"
              required
              value="${escapeHtml(editingEntry?.symbol || '')}"
              placeholder="∑, π, √..."
              class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 focus:border-royal-900 focus:ring-2 focus:ring-royal-900/15 outline-none text-2xl font-serif font-extrabold text-center text-royal-950 bg-amber-50/45"
            />
          </div>
          <div class="sm:col-span-9">
            <label for="admin-msf-title" class="block text-xs font-extrabold text-royal-950 mb-1">
              பெயர் / தலைப்பு (Title) *
            </label>
            <input
              type="text"
              id="admin-msf-title"
              required
              value="${escapeHtml(editingEntry?.title || '')}"
              placeholder="எ.கா: வர்க்கமூலம் (Square Root)"
              class="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 focus:border-royal-900 focus:ring-2 focus:ring-royal-900/15 outline-none text-xs sm:text-sm font-bold text-royal-950 bg-white"
            />
          </div>
        </div>

        <div>
          <label for="admin-msf-explanation" class="block text-xs font-extrabold text-royal-950 mb-1">
            விளக்கம் மற்றும் பயன்பாடு (Explanation &amp; Uses) *
          </label>
          <textarea
            id="admin-msf-explanation"
            rows="2"
            required
            placeholder="தமிழ் &amp; ஆங்கில விளக்கம் மற்றும் பயன்பாட்டை எழுதவும்..."
            class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 focus:ring-2 focus:ring-royal-900/15 outline-none text-xs sm:text-sm font-medium text-slate-900 bg-white leading-relaxed"
          >${escapeHtml(editingEntry?.explanation || '')}</textarea>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          <div class="sm:col-span-8">
            <label for="admin-msf-example" class="block text-xs font-extrabold text-royal-950 mb-1">
              எடுத்துக்காட்டு (Short Example — விருப்பம்)
            </label>
            <input
              type="text"
              id="admin-msf-example"
              value="${escapeHtml(editingEntry?.example || '')}"
              placeholder="எ.கா: √25 = 5, √144 = 12"
              class="w-full min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-300 focus:border-royal-900 focus:ring-2 focus:ring-royal-900/15 outline-none text-xs sm:text-sm font-medium text-slate-900 bg-white"
            />
          </div>
          <div class="sm:col-span-4 pt-1 sm:pt-5">
            <label class="inline-flex items-center gap-2 text-xs font-extrabold text-royal-950 cursor-pointer select-none">
              <input
                type="checkbox"
                id="admin-msf-pinned"
                ${editingEntry?.pinned ? 'checked' : ''}
                class="w-4 h-4 rounded border-slate-300 text-royal-900 focus:ring-royal-900"
              />
              <span>மேலே பின் செய் (Pin to Top)</span>
            </label>
          </div>
        </div>

        <div id="admin-msf-error" class="hidden px-3 py-2 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 text-xs font-bold"></div>

        <div class="flex items-center justify-end pt-1">
          <button
            type="submit"
            ${adminSaving ? 'disabled' : ''}
            class="min-h-[40px] px-5 py-2 rounded-xl bg-royal-900 hover:bg-royal-800 disabled:opacity-60 text-gold-300 font-extrabold text-xs sm:text-sm shadow inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <i class="fa-solid fa-floppy-disk" aria-hidden="true"></i>
            <span>${adminSaving ? 'சேமிக்கிறது...' : editingEntry ? 'மாற்றங்களைச் சேமி (Update)' : 'சேமி (Add Symbol)'}</span>
          </button>
        </div>
      </form>

      <!-- Existing Symbols Management List -->
      <div class="space-y-2.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h5 class="text-xs font-extrabold text-royal-950 uppercase tracking-wide tabular-nums">
            சேமிக்கப்பட்ட கணிதக் குறியீடுகள் (${totalCount})
          </h5>
          <div class="relative w-full sm:w-56">
            <i class="fa-solid fa-magnifying-glass text-slate-400 text-[11px] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true"></i>
            <input
              type="search"
              id="admin-msf-search"
              value="${escapeHtml(adminSearchQuery)}"
              placeholder="பட்டியலில் தேடு..."
              class="w-full min-h-[34px] pl-8 pr-3 py-1 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-royal-950 focus:border-royal-900 outline-none"
            />
          </div>
        </div>

        ${
          filtered.length === 0
            ? `<p class="text-xs text-slate-500 font-semibold py-4 text-center bg-white rounded-xl border border-slate-200">குறியீடுகள் எதுவும் இல்லை.</p>`
            : `
          <div class="space-y-2 max-h-[340px] overflow-y-auto pr-1">
            ${filtered
              .map((item) => {
                const confirmingDel = adminConfirmDeleteId === item.id;
                return `
                <div class="rounded-xl ${
                  item.pinned ? 'bg-amber-50/80 border-2 border-gold-400' : 'bg-white border border-slate-200'
                } p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div class="flex items-start gap-3 min-w-0">
                    <span class="min-w-[46px] h-[46px] px-2 rounded-xl bg-[#071842] text-gold-300 border border-gold-500/70 font-serif font-extrabold text-2xl flex items-center justify-center shrink-0">
                      ${escapeHtml(item.symbol)}
                    </span>
                    <div class="min-w-0">
                      <div class="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span class="text-xs sm:text-sm font-extrabold text-royal-950">${escapeHtml(item.title)}</span>
                        ${
                          item.pinned
                            ? `<span class="text-[11px] font-extrabold text-amber-800 inline-flex items-center gap-1"><i class="fa-solid fa-thumbtack text-amber-600 text-[10px]" aria-hidden="true"></i>Pinned</span>`
                            : ''
                        }
                      </div>
                      <p class="text-xs text-slate-600 line-clamp-2 mt-0.5">${escapeHtml(item.explanation)}</p>
                    </div>
                  </div>

                  <div class="flex flex-wrap items-center justify-end gap-1.5 shrink-0">
                    <button
                      type="button"
                      data-admin-msf-pin="${escapeHtml(item.id)}"
                      class="min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-extrabold whitespace-nowrap cursor-pointer ${
                        item.pinned
                          ? 'bg-amber-200 hover:bg-amber-300 text-amber-950'
                          : 'bg-slate-100 hover:bg-royal-900 text-royal-900 hover:text-gold-300 border border-slate-200'
                      }"
                    >
                      <i class="fa-solid fa-thumbtack text-[10px] mr-1" aria-hidden="true"></i>${item.pinned ? 'அன்பின்' : 'பின்'}
                    </button>
                    ${
                      confirmingDel
                        ? `
                      <button type="button" data-admin-msf-confirm-del="${escapeHtml(item.id)}" class="min-h-[34px] px-2.5 py-1 rounded-lg bg-rose-600 text-white font-extrabold text-xs cursor-pointer">
                        ஆம், நீக்கு
                      </button>
                      <button type="button" data-admin-msf-cancel-del class="min-h-[34px] px-2.5 py-1 rounded-lg bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer">
                        ரத்து
                      </button>
                    `
                        : `
                      <button
                        type="button"
                        data-admin-msf-edit="${escapeHtml(item.id)}"
                        class="min-h-[34px] px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-royal-900 text-royal-900 hover:text-gold-300 border border-blue-200 font-bold text-xs cursor-pointer"
                      >
                        திருத்து
                      </button>
                      <button
                        type="button"
                        data-admin-msf-ask-del="${escapeHtml(item.id)}"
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
      `
      }
    </div>
  `;

  wireAdminEvents(mount);
}

function wireAdminEvents(mount: HTMLElement): void {
  mount.querySelector('#admin-msf-preview-folder-btn')?.addEventListener('click', () => {
    const adminModal = document.getElementById('admin-modal');
    if (adminModal) adminModal.classList.add('hidden');
    openFolderModal(activeAdminTab);
  });

  mount.querySelector('#admin-msf-logout-btn')?.addEventListener('click', () => {
    adminEditingId = null;
    void logoutMathSymbolsAdmin();
  });

  mount.querySelector('#admin-msf-tab-symbols')?.addEventListener('click', () => {
    activeAdminTab = 'symbols';
    renderAdminManager();
  });

  mount.querySelector('#admin-msf-tab-posters')?.addEventListener('click', () => {
    activeAdminTab = 'posters';
    renderAdminManager();
  });

  if (activeAdminTab === 'posters') {
    wireAdminPostersManagerEvents(mount);
    return;
  }

  mount.querySelector('#admin-msf-dismiss-status')?.addEventListener('click', () => {
    adminStatusMessage = null;
    renderAdminManager();
  });

  mount.querySelector('#admin-msf-cancel-edit')?.addEventListener('click', () => {
    adminEditingId = null;
    renderAdminManager();
  });

  mount.querySelectorAll<HTMLButtonElement>('[data-admin-picker-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-admin-picker-target') as 'symbol' | 'explanation' | 'example';
      if (target) {
        adminPickerTarget = target;
        mount.querySelectorAll<HTMLButtonElement>('[data-admin-picker-target]').forEach((b) => {
          const isAct = b.getAttribute('data-admin-picker-target') === adminPickerTarget;
          b.className = `px-2.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
            isAct ? 'bg-royal-900 text-gold-300 shadow-xs' : 'text-slate-700 hover:text-royal-950'
          }`;
        });
      }
    });
  });

  mount.querySelectorAll<HTMLButtonElement>('[data-admin-pick-sym]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sym = btn.getAttribute('data-admin-pick-sym') || '';
      const targetId =
        adminPickerTarget === 'explanation'
          ? '#admin-msf-explanation'
          : adminPickerTarget === 'example'
            ? '#admin-msf-example'
            : '#admin-msf-symbol';
      const field = mount.querySelector<HTMLInputElement | HTMLTextAreaElement>(targetId);
      if (field) {
        insertAtCursor(field, sym);
      }
    });
  });

  mount.querySelector<HTMLFormElement>('#admin-msf-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (adminSaving) return;
    const symEl = mount.querySelector<HTMLInputElement>('#admin-msf-symbol');
    const titleEl = mount.querySelector<HTMLInputElement>('#admin-msf-title');
    const expEl = mount.querySelector<HTMLTextAreaElement>('#admin-msf-explanation');
    const exEl = mount.querySelector<HTMLInputElement>('#admin-msf-example');
    const pinEl = mount.querySelector<HTMLInputElement>('#admin-msf-pinned');
    const errEl = mount.querySelector<HTMLElement>('#admin-msf-error');

    adminSaving = true;
    const res = await upsertSymbol({
      id: adminEditingId,
      symbol: symEl?.value || '',
      title: titleEl?.value || '',
      explanation: expEl?.value || '',
      example: exEl?.value || '',
      pinned: Boolean(pinEl?.checked),
    });
    adminSaving = false;

    if (!res.ok) {
      if (errEl) {
        errEl.textContent = res.error || 'சேமிக்க முடியவில்லை.';
        errEl.classList.remove('hidden');
      }
      return;
    }

    adminEditingId = null;
    adminStatusMessage = res.isEdit
      ? 'கணிதக் குறியீடு வெற்றிகரமாக புதுப்பிக்கப்பட்டது!'
      : 'புதிய கணிதக் குறியீடு வெற்றிகரமாக சேமிக்கப்பட்டது!';
    renderAdminManager();
  });

  const adminSearch = mount.querySelector<HTMLInputElement>('#admin-msf-search');
  adminSearch?.addEventListener('input', () => {
    const pos = adminSearch.selectionStart ?? adminSearch.value.length;
    adminSearchQuery = adminSearch.value;
    renderAdminManager();
    const nextSearch = mount.querySelector<HTMLInputElement>('#admin-msf-search');
    if (nextSearch) {
      nextSearch.focus();
      try {
        nextSearch.setSelectionRange(pos, pos);
      } catch {
        // Ignore
      }
    }
  });

  mount.querySelectorAll<HTMLButtonElement>('[data-admin-msf-pin]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-admin-msf-pin');
      if (id) void togglePinSymbol(id);
    });
  });

  mount.querySelectorAll<HTMLButtonElement>('[data-admin-msf-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-admin-msf-edit');
      if (!id) return;
      adminEditingId = id;
      adminConfirmDeleteId = null;
      renderAdminManager();
      document.getElementById('admin-msf-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });

  mount.querySelectorAll<HTMLButtonElement>('[data-admin-msf-ask-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      adminConfirmDeleteId = btn.getAttribute('data-admin-msf-ask-del');
      renderAdminManager();
    });
  });

  mount.querySelectorAll<HTMLButtonElement>('[data-admin-msf-cancel-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      adminConfirmDeleteId = null;
      renderAdminManager();
    });
  });

  mount.querySelectorAll<HTMLButtonElement>('[data-admin-msf-confirm-del]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-admin-msf-confirm-del');
      if (id) {
        const ok = await deleteSymbol(id);
        if (ok) {
          adminStatusMessage = 'கணிதக் குறியீடு நீக்கப்பட்டது.';
          renderAdminManager();
        }
      }
    });
  });
}

function focusAdminSection(tab?: 'symbols' | 'posters'): void {
  if (tab) {
    activeAdminTab = tab;
  }
  renderAdminManager();
  window.setTimeout(() => {
    const card = document.getElementById('admin-math-symbols-card');
    card?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const symInput = document.getElementById(
      activeAdminTab === 'posters' ? 'admin-msp-symbol' : 'admin-msf-symbol',
    ) as HTMLInputElement | null;
    symInput?.focus();
  }, 160);
}

// --- Initialization & Global API ---
function initMathSymbolsFolder(): void {
  registerPosterSyncCallback(syncAllViews);
  registerSymbolListProvider(() =>
    getSortedSymbols(storeState.items).map((s) => ({ symbol: s.symbol, title: s.title })),
  );
  onMathSymbolsAuthChange(syncAllViews);

  renderSidebarFolderCard();
  renderAdminManager();
  void refreshMathSymbolsAuthStatus();
  void hydrateFromServer();

  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
      storeState = loadState();
      syncAllViews();
    } else if (e.key === 'skk_math_symbol_posters_v2') {
      reloadPostersFromStorage();
      syncAllViews();
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (isMathSymbolsAuthModalOpen()) {
        closeMathSymbolsLoginModal();
        return;
      }
      if (isPosterLightboxOpen()) {
        closePosterLightbox();
        return;
      }
      if (isSymbolDetailOpen()) {
        closeSymbolDetailModal();
        return;
      }
      if (folderModalOpen) {
        closeFolderModal();
      }
    }
  });

  window.skkMathSymbols = {
    openFolder: openFolderModal,
    openPosters: () => openFolderModal('posters'),
    closeFolder: closeFolderModal,
    render: syncAllViews,
    renderAdmin: renderAdminManager,
    focusAdmin: focusAdminSection,
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initMathSymbolsFolder);
} else {
  initMathSymbolsFolder();
}
