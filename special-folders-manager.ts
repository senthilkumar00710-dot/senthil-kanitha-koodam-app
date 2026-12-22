/* ============================================================================
 * செந்தில் கணித கூடம் — Special Folders Posters & PDFs Manager
 * Manages "ஆசிரியர்கள் மட்டும்", "மாணவர்களுக்கு மட்டும்",
 * "அரசு அலுவலர்களுக்கு மட்டும்", and "போஸ்டர்கள் & அறிவிப்புகள்"
 * with Poster Image (JPG/PNG/WebP in IndexedDB) + PDF / Drive / External Link,
 * Zoomable Poster Lightbox, and Admin Add / Edit / Delete without losing
 * any existing items.
 * ============================================================================ */

import { downloadBrandedFile } from './download-branding';

export type SpecialSectionKey =
    | 'TEACHERS-ONLY'
    | 'STUDENTS-ONLY'
    | 'GOVT-EMPLOYEES-ONLY'
    | 'ANNOUNCEMENTS';

export interface SpecialFolderItem {
    id: string;
    section: SpecialSectionKey;
    title: string;
    posterMediaId?: string;
    posterDataUrl?: string;
    posterName?: string;
    linkUrl?: string;
    createdAt: number;
    updatedAt: number;
}

export interface SpecialSectionMeta {
    key: SpecialSectionKey;
    titleTa: string;
    titleEn: string;
    shortTa: string;
    iconClass: string;
    accentBtnClass: string;
    iconBgClass: string;
    goMainFolderId?: string;
}

export const SPECIAL_SECTIONS: SpecialSectionMeta[] = [
    {
        key: 'TEACHERS-ONLY',
        titleTa: 'ஆசிரியர்கள் மட்டும்',
        titleEn: 'For Teachers Only',
        shortTa: 'ஆசிரியர்கள்',
        iconClass: 'fa-solid fa-chalkboard-user',
        accentBtnClass: 'bg-amber-700 hover:bg-amber-800 text-white',
        iconBgClass: 'bg-amber-100 text-amber-800',
        goMainFolderId: 'teachers'
    },
    {
        key: 'STUDENTS-ONLY',
        titleTa: 'மாணவர்களுக்கு மட்டும்',
        titleEn: 'For Students Only',
        shortTa: 'மாணவர்கள்',
        iconClass: 'fa-solid fa-graduation-cap',
        accentBtnClass: 'bg-teal-800 hover:bg-teal-700 text-white',
        iconBgClass: 'bg-teal-100 text-teal-800',
        goMainFolderId: 'students'
    },
    {
        key: 'GOVT-EMPLOYEES-ONLY',
        titleTa: 'அரசு அலுவலர்களுக்கு மட்டும்',
        titleEn: 'Govt Officials Only',
        shortTa: 'அரசு அலுவலர்கள்',
        iconClass: 'fa-solid fa-user-tie',
        accentBtnClass: 'bg-indigo-900 hover:bg-indigo-800 text-gold-300',
        iconBgClass: 'bg-indigo-100 text-indigo-800',
        goMainFolderId: 'govt-employees'
    },
    {
        key: 'ANNOUNCEMENTS',
        titleTa: 'போஸ்டர்கள் & அறிவிப்புகள்',
        titleEn: 'Posters & Announcements',
        shortTa: 'போஸ்டர்கள்',
        iconClass: 'fa-solid fa-bullhorn',
        accentBtnClass: 'bg-rose-700 hover:bg-rose-800 text-white',
        iconBgClass: 'bg-rose-100 text-rose-800'
    }
];

const STORAGE_KEY = 'skk_special_folder_items_v1';
const DB_NAME = 'skk_special_folder_media_db';
const DB_STORE = 'posters';

// In-memory blob URL cache so poster cards render immediately without flicker
const posterBlobUrlCache = new Map<string, string>();
let activeAdminFilter: 'ALL' | SpecialSectionKey = 'ALL';
let adminEditingId: string | null = null;
let adminPendingPosterCleared = false;
let quickModalEditingId: string | null = null;
let quickModalPendingPosterCleared = false;
let pendingDeleteId: string | null = null;
let lightboxZoom = 1;

interface SkkSpecialWindow extends Window {
    isSkkAdminUnlocked?: () => boolean;
    openSkkAdminPinModal?: (silent?: boolean) => void;
    openPdfPreviewModal?: (data: Record<string, unknown>) => void;
    getGoogleDriveDownloadUrl?: (url: string) => string;
    openSpecialFolderModal?: (categoryKey: string) => void;
    closeSpecialFolderModal?: () => void;
    openAdminModal?: (focusSection?: string) => void;
    closeAdminModal?: () => void;
    renderSpecialFolderFiles?: (query?: string) => void;
    renderGoPortal?: () => void;
    renderTopNoticeCards?: () => void;
    skkSpecialFolders?: SkkSpecialFoldersApi;
}

export interface SkkSpecialFoldersApi {
    normalizeSectionKey: (raw: string) => SpecialSectionKey | null;
    getItems: (section?: SpecialSectionKey | 'ALL') => SpecialFolderItem[];
    countBySection: (section: SpecialSectionKey) => number;
    buildSectionCardsHtml: (
        sectionRaw: string,
        searchQuery?: string,
        options?: { compact?: boolean; hideAddBar?: boolean }
    ) => string;
    hydratePosterImages: (root?: ParentNode) => void;
    openQuickAddModal: (sectionRaw?: string, editItemId?: string) => void;
    openLightbox: (imageSrc: string, title: string, linkUrl?: string) => void;
    focusAdminSectionForm: (sectionRaw?: string, editItemId?: string) => void;
    renderAdminPanel: () => void;
    getSectionMeta: (key: SpecialSectionKey) => SpecialSectionMeta;
}

const win = window as unknown as SkkSpecialWindow;

/* --------------------------------------------------------------------------
 * Utilities & Safe Storage
 * -------------------------------------------------------------------------- */

function escHtml(value: unknown): string {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function isAdminUnlocked(): boolean {
    return typeof win.isSkkAdminUnlocked === 'function' ? Boolean(win.isSkkAdminUnlocked()) : false;
}

function normalizeSectionKey(raw: string): SpecialSectionKey | null {
    const up = String(raw || '').trim().toUpperCase();
    if (up === 'TEACHERS-ONLY' || up === 'TEACHERS-GO' || up === 'TEACHERS') return 'TEACHERS-ONLY';
    if (up === 'STUDENTS-ONLY' || up === 'STUDENTS-GO' || up === 'STUDENTS') return 'STUDENTS-ONLY';
    if (up === 'GOVT-EMPLOYEES-ONLY' || up === 'EMPLOYEES-GO' || up === 'GOVT-EMPLOYEES') {
        return 'GOVT-EMPLOYEES-ONLY';
    }
    if (up === 'ANNOUNCEMENTS' || up === 'POSTERS' || up === 'NOTICES') return 'ANNOUNCEMENTS';
    return null;
}

function getSectionMeta(key: SpecialSectionKey): SpecialSectionMeta {
    return SPECIAL_SECTIONS.find((s) => s.key === key) || SPECIAL_SECTIONS[0];
}

function formatDateTa(ts: number): string {
    try {
        return new Date(ts).toLocaleDateString('ta-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    } catch {
        return new Date(ts).toLocaleDateString();
    }
}

function normalizeUrl(raw: string): string {
    const trimmed = String(raw || '').trim();
    if (!trimmed) return '';
    if (/^(https?:|mailto:|tel:|data:|blob:|\/)/i.test(trimmed)) return trimmed;
    return `https://${trimmed}`;
}

function extractDriveFileId(url: string): string {
    if (!url || !/drive\.google\.com|docs\.google\.com/i.test(url)) return '';
    const patterns = [
        /\/file\/d\/([a-zA-Z0-9_-]+)/,
        /\/d\/([a-zA-Z0-9_-]+)/,
        /[?&]id=([a-zA-Z0-9_-]+)/
    ];
    for (const p of patterns) {
        const m = url.match(p);
        if (m && m[1]) return m[1];
    }
    return '';
}

function getDownloadHref(url: string): string {
    const normalized = normalizeUrl(url);
    if (!normalized) return '#';
    if (typeof win.getGoogleDriveDownloadUrl === 'function') {
        return win.getGoogleDriveDownloadUrl(normalized);
    }
    const id = extractDriveFileId(normalized);
    if (id) return `https://drive.google.com/uc?export=download&id=${encodeURIComponent(id)}`;
    return normalized;
}

function isLikelyImageLink(url: string): boolean {
    if (!url) return false;
    return /^data:image\//i.test(url) || /\.(png|jpe?g|webp|gif|avif|bmp)(\?.*)?$/i.test(url);
}

function readAllItems(): SpecialFolderItem[] {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        return parsed
            .filter((x) => x && typeof x.id === 'string' && typeof x.title === 'string')
            .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    } catch {
        return [];
    }
}

function saveAllItems(items: SpecialFolderItem[]): boolean {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
        return true;
    } catch {
        // Retry stripping inline dataUrls for items that already have an IndexedDB posterMediaId
        try {
            const slim = items.map((item) =>
                item.posterMediaId ? { ...item, posterDataUrl: undefined } : item
            );
            localStorage.setItem(STORAGE_KEY, JSON.stringify(slim));
            return true;
        } catch {
            return false;
        }
    }
}

/* --------------------------------------------------------------------------
 * IndexedDB Storage for High-Resolution Poster Images
 * -------------------------------------------------------------------------- */

function openMediaDb(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
        if (!('indexedDB' in window)) {
            reject(new Error('IndexedDB unavailable'));
            return;
        }
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains(DB_STORE)) {
                db.createObjectStore(DB_STORE, { keyPath: 'id' });
            }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error || new Error('Failed to open media DB'));
    });
}

async function savePosterBlob(id: string, blob: Blob, name: string): Promise<boolean> {
    try {
        const db = await openMediaDb();
        await new Promise<void>((resolve, reject) => {
            const tx = db.transaction(DB_STORE, 'readwrite');
            tx.objectStore(DB_STORE).put({ id, blob, name, type: blob.type, savedAt: Date.now() });
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error || new Error('Failed to save poster'));
        });
        const oldUrl = posterBlobUrlCache.get(id);
        if (oldUrl) URL.revokeObjectURL(oldUrl);
        posterBlobUrlCache.set(id, URL.createObjectURL(blob));
        return true;
    } catch {
        return false;
    }
}

async function loadPosterObjectUrl(id: string): Promise<string | null> {
    if (!id) return null;
    const cached = posterBlobUrlCache.get(id);
    if (cached) return cached;
    try {
        const db = await openMediaDb();
        const record = await new Promise<{ blob?: Blob } | null>((resolve, reject) => {
            const tx = db.transaction(DB_STORE, 'readonly');
            const req = tx.objectStore(DB_STORE).get(id);
            req.onsuccess = () => resolve(req.result || null);
            req.onerror = () => reject(req.error);
        });
        if (record && record.blob) {
            const url = URL.createObjectURL(record.blob);
            posterBlobUrlCache.set(id, url);
            return url;
        }
        return null;
    } catch {
        return null;
    }
}

async function deletePosterBlob(id?: string): Promise<void> {
    if (!id) return;
    const cached = posterBlobUrlCache.get(id);
    if (cached) {
        URL.revokeObjectURL(cached);
        posterBlobUrlCache.delete(id);
    }
    try {
        const db = await openMediaDb();
        await new Promise<void>((resolve) => {
            const tx = db.transaction(DB_STORE, 'readwrite');
            tx.objectStore(DB_STORE).delete(id);
            tx.oncomplete = () => resolve();
            tx.onerror = () => resolve();
        });
    } catch {
        // ignore
    }
}

function fileToDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('File read failed'));
        reader.readAsDataURL(file);
    });
}

async function createCompactPreviewDataUrl(file: File, maxDim = 960): Promise<string> {
    try {
        const rawUrl = await fileToDataUrl(file);
        if (file.size <= 220 * 1024) return rawUrl;
        return await new Promise<string>((resolve) => {
            const img = new Image();
            img.onload = () => {
                const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
                const w = Math.max(1, Math.round((img.width || 1) * scale));
                const h = Math.max(1, Math.round((img.height || 1) * scale));
                const canvas = document.createElement('canvas');
                canvas.width = w;
                canvas.height = h;
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    resolve(rawUrl);
                    return;
                }
                ctx.drawImage(img, 0, 0, w, h);
                resolve(canvas.toDataURL('image/jpeg', 0.82));
            };
            img.onerror = () => resolve(rawUrl);
            img.src = rawUrl;
        });
    } catch {
        return '';
    }
}

/* --------------------------------------------------------------------------
 * Notifications, Lightbox & In-App Modals
 * -------------------------------------------------------------------------- */

function showToast(message: string, variant: 'success' | 'error' | 'info' = 'success'): void {
    let el = document.getElementById('skk-sf-toast');
    if (!el) {
        el = document.createElement('div');
        el.id = 'skk-sf-toast';
        el.setAttribute('role', 'status');
        el.setAttribute('aria-live', 'polite');
        document.body.appendChild(el);
    }
    const tone =
        variant === 'error'
            ? 'bg-rose-700 text-white border-rose-500'
            : variant === 'info'
            ? 'bg-royal-900 text-gold-300 border-gold-500/60'
            : 'bg-emerald-800 text-white border-emerald-500';

    el.className = `fixed bottom-5 right-5 z-[110] max-w-sm px-4 py-3 rounded-xl border shadow-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${tone}`;
    el.innerHTML = `<i class="fa-solid ${
        variant === 'error' ? 'fa-circle-exclamation' : 'fa-circle-check'
    }"></i><span>${escHtml(message)}</span>`;
    el.classList.remove('hidden');

    const prevTimer = Number(el.dataset.timerId || '0');
    if (prevTimer) window.clearTimeout(prevTimer);
    const tid = window.setTimeout(() => {
        el?.classList.add('hidden');
    }, 3400);
    el.dataset.timerId = String(tid);
}

function ensureOverlayModals(): void {
    // 1. Zoomable Poster Lightbox
    if (!document.getElementById('skk-sf-lightbox')) {
        const box = document.createElement('div');
        box.id = 'skk-sf-lightbox';
        box.className =
            'hidden fixed inset-0 z-[105] bg-slate-950/92 backdrop-blur-sm flex flex-col';
        box.innerHTML = `
            <div class="px-4 sm:px-6 py-3 bg-royal-950/95 border-b border-gold-500/40 flex flex-wrap items-center justify-between gap-3">
                <div class="min-w-0 flex-1">
                    <h4 id="skk-sf-lightbox-title" class="text-white font-extrabold text-sm sm:text-base truncate">போஸ்டர் முன்னோட்டம்</h4>
                    <p class="text-[11px] text-gold-300 font-medium">பெரிதாக்க / சிறிதாக்க கீழுள்ள பொத்தான்களைப் பயன்படுத்தவும்</p>
                </div>
                <div class="flex items-center gap-1.5 sm:gap-2 shrink-0">
                    <button type="button" id="skk-sf-zoom-out" class="h-10 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold whitespace-nowrap shrink-0 transition-colors" title="Zoom Out">
                        <i class="fa-solid fa-magnifying-glass-minus"></i>
                    </button>
                    <button type="button" id="skk-sf-zoom-reset" class="h-10 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-gold-300 text-xs font-bold tabular-nums whitespace-nowrap shrink-0 transition-colors">
                        100%
                    </button>
                    <button type="button" id="skk-sf-zoom-in" class="h-10 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold whitespace-nowrap shrink-0 transition-colors" title="Zoom In">
                        <i class="fa-solid fa-magnifying-glass-plus"></i>
                    </button>
                    <a id="skk-sf-lightbox-download" href="#" download="SKK-Poster.jpg" class="h-10 px-3.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-royal-950 text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors">
                        <i class="fa-solid fa-download"></i>
                        <span>பதிவிறக்கு</span>
                    </a>
                    <a id="skk-sf-lightbox-link" href="#" target="_blank" rel="noopener noreferrer" class="hidden h-10 px-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors">
                        <i class="fa-solid fa-file-pdf"></i>
                        <span>PDF / லிங்க்</span>
                    </a>
                    <button type="button" id="skk-sf-lightbox-close" class="h-10 w-10 rounded-xl bg-white/10 hover:bg-rose-600 text-white text-base inline-flex items-center justify-center shrink-0 transition-colors" aria-label="Close">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>
            </div>
            <div id="skk-sf-lightbox-stage" class="flex-1 overflow-auto p-4 sm:p-6 flex items-center justify-center">
                <img id="skk-sf-lightbox-img" src="" alt="" referrerpolicy="no-referrer"
                    class="max-w-full max-h-[80vh] rounded-xl shadow-2xl bg-white object-contain transition-transform duration-150 origin-center cursor-zoom-in" />
            </div>
        `;
        document.body.appendChild(box);

        const applyZoom = () => {
            const img = document.getElementById('skk-sf-lightbox-img') as HTMLImageElement | null;
            const resetBtn = document.getElementById('skk-sf-zoom-reset');
            if (img) {
                img.style.transform = `scale(${lightboxZoom})`;
                img.style.cursor = lightboxZoom > 1 ? 'zoom-out' : 'zoom-in';
            }
            if (resetBtn) resetBtn.textContent = `${Math.round(lightboxZoom * 100)}%`;
        };

        document.getElementById('skk-sf-zoom-in')?.addEventListener('click', () => {
            lightboxZoom = Math.min(3, +(lightboxZoom + 0.25).toFixed(2));
            applyZoom();
        });
        document.getElementById('skk-sf-zoom-out')?.addEventListener('click', () => {
            lightboxZoom = Math.max(0.5, +(lightboxZoom - 0.25).toFixed(2));
            applyZoom();
        });
        document.getElementById('skk-sf-zoom-reset')?.addEventListener('click', () => {
            lightboxZoom = 1;
            applyZoom();
        });
        document.getElementById('skk-sf-lightbox-img')?.addEventListener('click', () => {
            lightboxZoom = lightboxZoom === 1 ? 1.75 : 1;
            applyZoom();
        });
        document.getElementById('skk-sf-lightbox-close')?.addEventListener('click', closeLightbox);
        box.addEventListener('click', (e) => {
            if (e.target === box || e.target === document.getElementById('skk-sf-lightbox-stage')) {
                closeLightbox();
            }
        });
    }

    // 2. Quick Add / Edit Modal (accessible directly from inside any Special Folder view)
    if (!document.getElementById('skk-sf-quick-modal')) {
        const modal = document.createElement('div');
        modal.id = 'skk-sf-quick-modal';
        modal.className =
            'hidden fixed inset-0 z-[102] bg-royal-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto';
        modal.innerHTML = `
            <div class="bg-white rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl border-2 border-gold-500 my-auto">
                <div class="bg-royal-900 px-5 py-4 flex items-center justify-between border-b-2 border-gold-500">
                    <div class="min-w-0">
                        <h3 id="skk-sf-qm-heading" class="text-white font-extrabold text-base flex items-center gap-2">
                            <i class="fa-solid fa-cloud-arrow-up text-gold-400"></i>
                            <span>புதிய போஸ்டர் / PDF சேர்க்க</span>
                        </h3>
                        <p class="text-[11px] text-gold-300 mt-0.5">படம் (JPG/PNG) மற்றும்/அல்லது PDF / Drive இணைப்பைப் பதிவேற்றலாம்</p>
                    </div>
                    <button type="button" id="skk-sf-qm-close" class="w-10 h-10 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 inline-flex items-center justify-center text-lg shrink-0" aria-label="Close">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>
                <form id="skk-sf-quick-form" class="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
                    <div>
                        <label for="skk-sf-qm-title" class="block text-xs font-extrabold text-slate-800 mb-1.5">
                            தலைப்பு (Title / Poster or Notice Title) <span class="text-rose-600">*</span>
                        </label>
                        <input type="text" id="skk-sf-qm-title" required placeholder="எ.கா: ஆசிரியர்களுக்கான முக்கிய அறிவிப்பு / தேர்வு வழிகாட்டி போஸ்டர்"
                            class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 outline-none text-sm font-medium bg-white" />
                    </div>

                    <div>
                        <label for="skk-sf-qm-section" class="block text-xs font-extrabold text-slate-800 mb-1.5">
                            பிரிவு (Category / Section) <span class="text-rose-600">*</span>
                        </label>
                        <select id="skk-sf-qm-section" required class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 outline-none text-sm font-bold bg-white text-royal-950">
                            ${SPECIAL_SECTIONS.map(
                                (s) => `<option value="${s.key}">${escHtml(s.titleTa)} (${escHtml(s.titleEn)})</option>`
                            ).join('')}
                        </select>
                    </div>

                    <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                        <div>
                            <label for="skk-sf-qm-poster" class="block text-xs font-extrabold text-slate-800 mb-1.5">
                                போஸ்டர் படம் பதிவேற்று (Poster Image — JPG / PNG / WebP)
                            </label>
                            <input type="file" id="skk-sf-qm-poster" accept="image/png,image/jpeg,image/webp,image/*"
                                class="w-full text-xs text-slate-700 file:mr-3 file:py-2 file:px-3.5 file:rounded-xl file:border-0 file:text-xs file:font-extrabold file:bg-royal-900 file:text-gold-400 hover:file:bg-royal-800 cursor-pointer" />
                            <div id="skk-sf-qm-poster-preview-wrap" class="hidden mt-2.5 p-2.5 rounded-xl bg-white border border-slate-200 flex items-center gap-3">
                                <img id="skk-sf-qm-poster-preview" src="" alt="Poster Preview" class="w-16 h-16 rounded-lg object-cover border border-slate-200 shrink-0" />
                                <div class="min-w-0 flex-1">
                                    <p id="skk-sf-qm-poster-name" class="text-xs font-bold text-slate-800 truncate"></p>
                                    <p class="text-[11px] text-emerald-700 font-semibold">போஸ்டர் படம் தயாராக உள்ளது</p>
                                </div>
                                <button type="button" id="skk-sf-qm-poster-clear" class="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold whitespace-nowrap shrink-0">
                                    அகற்று
                                </button>
                            </div>
                        </div>

                        <div class="border-t border-slate-200 pt-3">
                            <label for="skk-sf-qm-url" class="block text-xs font-extrabold text-slate-800 mb-1.5">
                                PDF / Google Drive / வெளிப்புற இணைப்பு (PDF Link / Drive Link / External URL)
                            </label>
                            <input type="url" id="skk-sf-qm-url" placeholder="https://drive.google.com/file/d/... அல்லது https://..."
                                class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 outline-none text-xs sm:text-sm font-english bg-white" />
                            <p class="text-[11px] text-slate-500 mt-1">போஸ்டர் படம் மட்டும், PDF லிங்க் மட்டும், அல்லது இரண்டையும் சேர்த்துப் பதிவேற்றலாம்.</p>
                        </div>
                    </div>

                    <div id="skk-sf-qm-error" class="hidden p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold"></div>

                    <div class="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-100">
                        <button type="button" id="skk-sf-qm-cancel" class="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 transition-colors">
                            ரத்து செய்
                        </button>
                        <button type="submit" id="skk-sf-qm-submit" class="px-5 py-2.5 rounded-xl bg-royal-900 hover:bg-royal-800 text-gold-400 font-extrabold text-xs sm:text-sm shadow inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors">
                            <i class="fa-solid fa-floppy-disk"></i>
                            <span>சேமி & வெளியிடு</span>
                        </button>
                    </div>
                </form>
            </div>
        `;
        document.body.appendChild(modal);

        document.getElementById('skk-sf-qm-close')?.addEventListener('click', closeQuickAddModal);
        document.getElementById('skk-sf-qm-cancel')?.addEventListener('click', closeQuickAddModal);
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeQuickAddModal();
        });

        const fileInput = document.getElementById('skk-sf-qm-poster') as HTMLInputElement | null;
        fileInput?.addEventListener('change', async () => {
            const file = fileInput.files?.[0];
            if (!file) return;
            quickModalPendingPosterCleared = false;
            const previewUrl = await fileToDataUrl(file);
            updatePreviewWidget('skk-sf-qm', previewUrl, file.name);
        });

        document.getElementById('skk-sf-qm-poster-clear')?.addEventListener('click', () => {
            if (fileInput) fileInput.value = '';
            quickModalPendingPosterCleared = true;
            updatePreviewWidget('skk-sf-qm', '', '');
        });

        document.getElementById('skk-sf-quick-form')?.addEventListener('submit', handleQuickFormSubmit);
    }

    // 3. In-app Delete Confirmation Modal
    if (!document.getElementById('skk-sf-confirm-modal')) {
        const confirmEl = document.createElement('div');
        confirmEl.id = 'skk-sf-confirm-modal';
        confirmEl.className =
            'hidden fixed inset-0 z-[108] bg-royal-950/75 backdrop-blur-sm flex items-center justify-center p-4';
        confirmEl.innerHTML = `
            <div class="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200 space-y-4">
                <div class="flex items-start gap-3">
                    <div class="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                        <i class="fa-solid fa-trash-can"></i>
                    </div>
                    <div class="min-w-0">
                        <h4 class="text-sm sm:text-base font-extrabold text-slate-900">பதிவை நீக்கவா? (Delete Entry)</h4>
                        <p id="skk-sf-confirm-text" class="text-xs text-slate-600 mt-1 leading-relaxed"></p>
                    </div>
                </div>
                <div class="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                    <button type="button" id="skk-sf-confirm-cancel" class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold whitespace-nowrap shrink-0">
                        ரத்து செய்
                    </button>
                    <button type="button" id="skk-sf-confirm-yes" class="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold whitespace-nowrap shrink-0">
                        ஆம், நீக்கு (Delete)
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(confirmEl);

        document.getElementById('skk-sf-confirm-cancel')?.addEventListener('click', closeDeleteConfirm);
        confirmEl.addEventListener('click', (e) => {
            if (e.target === confirmEl) closeDeleteConfirm();
        });
        document.getElementById('skk-sf-confirm-yes')?.addEventListener('click', async () => {
            if (!pendingDeleteId) return;
            const id = pendingDeleteId;
            closeDeleteConfirm();
            await performDeleteItem(id);
        });
    }
}

function updatePreviewWidget(prefix: 'skk-sf-qm' | 'skk-sf-admin', src: string, name: string): void {
    const wrap = document.getElementById(`${prefix}-poster-preview-wrap`);
    const img = document.getElementById(`${prefix}-poster-preview`) as HTMLImageElement | null;
    const nameEl = document.getElementById(`${prefix}-poster-name`);
    if (!wrap || !img) return;
    if (src) {
        img.src = src;
        if (nameEl) nameEl.textContent = name || 'Poster Image';
        wrap.classList.remove('hidden');
    } else {
        img.src = '';
        if (nameEl) nameEl.textContent = '';
        wrap.classList.add('hidden');
    }
}

function openLightbox(imageSrc: string, title: string, linkUrl?: string): void {
    ensureOverlayModals();
    const box = document.getElementById('skk-sf-lightbox');
    const img = document.getElementById('skk-sf-lightbox-img') as HTMLImageElement | null;
    const titleEl = document.getElementById('skk-sf-lightbox-title');
    const dlEl = document.getElementById('skk-sf-lightbox-download') as HTMLAnchorElement | null;
    const linkEl = document.getElementById('skk-sf-lightbox-link') as HTMLAnchorElement | null;
    const resetBtn = document.getElementById('skk-sf-zoom-reset');
    if (!box || !img) return;

    lightboxZoom = 1;
    img.style.transform = 'scale(1)';
    img.src = imageSrc;
    img.alt = title || 'Poster';
    if (resetBtn) resetBtn.textContent = '100%';
    if (titleEl) titleEl.textContent = title || 'போஸ்டர் முன்னோட்டம்';

    if (dlEl) {
        dlEl.href = imageSrc;
        const safeName =
            String(title || 'SKK-Poster')
                .replace(/[\\/:*?"<>|]+/g, '')
                .trim()
                .slice(0, 60) || 'SKK-Poster';
        dlEl.setAttribute('download', `${safeName}.jpg`);
    }
    if (linkEl) {
        if (linkUrl) {
            linkEl.href = normalizeUrl(linkUrl);
            linkEl.classList.remove('hidden');
        } else {
            linkEl.classList.add('hidden');
        }
    }
    box.classList.remove('hidden');
}

function closeLightbox(): void {
    document.getElementById('skk-sf-lightbox')?.classList.add('hidden');
}

function openDeleteConfirm(id: string): void {
    if (!isAdminUnlocked()) {
        if (win.openSkkAdminPinModal) win.openSkkAdminPinModal(false);
        return;
    }
    ensureOverlayModals();
    const item = readAllItems().find((i) => i.id === id);
    if (!item) return;
    pendingDeleteId = id;
    const textEl = document.getElementById('skk-sf-confirm-text');
    if (textEl) {
        textEl.textContent = `"${item.title}" என்ற பதிவை நிரந்தரமாக நீக்க விரும்புகிறீர்களா? மற்ற கோப்புகள் எதுவும் பாதிக்கப்படாது.`;
    }
    document.getElementById('skk-sf-confirm-modal')?.classList.remove('hidden');
}

function closeDeleteConfirm(): void {
    pendingDeleteId = null;
    document.getElementById('skk-sf-confirm-modal')?.classList.add('hidden');
}

/* --------------------------------------------------------------------------
 * Save / Edit / Delete Core Logic
 * -------------------------------------------------------------------------- */

async function saveSpecialEntry(params: {
    editingId: string | null;
    section: SpecialSectionKey;
    title: string;
    linkUrl: string;
    posterFile: File | null;
    clearExistingPoster: boolean;
}): Promise<{ ok: boolean; error?: string; item?: SpecialFolderItem }> {
    const cleanTitle = params.title.trim();
    const cleanUrl = normalizeUrl(params.linkUrl);

    if (!cleanTitle) {
        return { ok: false, error: 'தயவுசெய்து தலைப்பை (Title) உள்ளிடவும்.' };
    }

    const items = readAllItems();
    const existing = params.editingId ? items.find((i) => i.id === params.editingId) : undefined;

    const willHavePoster =
        Boolean(params.posterFile) ||
        (Boolean(existing) &&
            !params.clearExistingPoster &&
            Boolean(existing?.posterMediaId || existing?.posterDataUrl));

    if (!willHavePoster && !cleanUrl) {
        return {
            ok: false,
            error: 'தயவுசெய்து போஸ்டர் படம் (JPG/PNG) பதிவேற்றவும் அல்லது PDF / Drive லிங்கை உள்ளிடவும்.'
        };
    }

    const now = Date.now();
    const id = existing ? existing.id : `sf-${now}-${Math.random().toString(36).slice(2, 7)}`;

    let posterMediaId = existing?.posterMediaId;
    let posterDataUrl = existing?.posterDataUrl;
    let posterName = existing?.posterName;

    if (params.clearExistingPoster && !params.posterFile) {
        await deletePosterBlob(existing?.posterMediaId);
        posterMediaId = undefined;
        posterDataUrl = undefined;
        posterName = undefined;
    }

    if (params.posterFile) {
        if (existing?.posterMediaId) {
            await deletePosterBlob(existing.posterMediaId);
        }
        const mediaId = `poster-${id}-${now}`;
        const savedInDb = await savePosterBlob(mediaId, params.posterFile, params.posterFile.name);
        posterName = params.posterFile.name;
        if (savedInDb) {
            posterMediaId = mediaId;
            // Store compact fallback dataUrl only if small enough
            const compact = await createCompactPreviewDataUrl(params.posterFile, 720);
            posterDataUrl = compact.length < 180_000 ? compact : undefined;
        } else {
            posterMediaId = undefined;
            posterDataUrl = await createCompactPreviewDataUrl(params.posterFile, 1100);
        }
    }

    const updatedItem: SpecialFolderItem = {
        id,
        section: params.section,
        title: cleanTitle,
        posterMediaId,
        posterDataUrl,
        posterName,
        linkUrl: cleanUrl || undefined,
        createdAt: existing ? existing.createdAt : now,
        updatedAt: now
    };

    const nextItems = existing
        ? items.map((i) => (i.id === existing.id ? updatedItem : i))
        : [updatedItem, ...items];

    if (!saveAllItems(nextItems)) {
        return {
            ok: false,
            error: 'சேமிப்பக இடப்பற்றாக்குறை (Storage limit). சிறிய படத்தைத் தேர்ந்தெடுக்கவும் அல்லது PDF லிங்கைப் பயன்படுத்தவும்.'
        };
    }

    notifyAllViews();
    return { ok: true, item: updatedItem };
}

async function performDeleteItem(id: string): Promise<void> {
    const items = readAllItems();
    const target = items.find((i) => i.id === id);
    if (!target) return;
    if (target.posterMediaId) {
        await deletePosterBlob(target.posterMediaId);
    }
    const next = items.filter((i) => i.id !== id);
    saveAllItems(next);
    if (adminEditingId === id) {
        resetAdminForm();
    }
    notifyAllViews();
    showToast('பதிவு வெற்றிகரமாக நீக்கப்பட்டது.');
}

function notifyAllViews(): void {
    renderAdminPanel();
    try {
        const spModal = document.getElementById('special-folder-modal');
        if (spModal && !spModal.classList.contains('hidden') && typeof win.renderSpecialFolderFiles === 'function') {
            const q = (document.getElementById('special-folder-search') as HTMLInputElement | null)?.value || '';
            win.renderSpecialFolderFiles(q);
        }
    } catch {
        // ignore
    }
    try {
        if (typeof win.renderGoPortal === 'function') win.renderGoPortal();
    } catch {
        // ignore
    }
    try {
        if (typeof win.renderTopNoticeCards === 'function') win.renderTopNoticeCards();
    } catch {
        // ignore
    }
    window.dispatchEvent(new CustomEvent('skk-special-folders-updated'));
}

/* --------------------------------------------------------------------------
 * Quick Add / Edit Modal Controller
 * -------------------------------------------------------------------------- */

async function openQuickAddModal(sectionRaw?: string, editItemId?: string): Promise<void> {
    if (!isAdminUnlocked()) {
        if (win.openSkkAdminPinModal) {
            win.openSkkAdminPinModal(false);
        } else {
            showToast('முதலில் Admin PIN உள்ளிடவும்.', 'error');
        }
        return;
    }

    ensureOverlayModals();
    const modal = document.getElementById('skk-sf-quick-modal');
    const heading = document.getElementById('skk-sf-qm-heading');
    const titleInput = document.getElementById('skk-sf-qm-title') as HTMLInputElement | null;
    const sectionSelect = document.getElementById('skk-sf-qm-section') as HTMLSelectElement | null;
    const urlInput = document.getElementById('skk-sf-qm-url') as HTMLInputElement | null;
    const fileInput = document.getElementById('skk-sf-qm-poster') as HTMLInputElement | null;
    const errEl = document.getElementById('skk-sf-qm-error');
    const submitBtn = document.getElementById('skk-sf-qm-submit');
    if (!modal || !titleInput || !sectionSelect || !urlInput) return;

    if (errEl) errEl.classList.add('hidden');
    if (fileInput) fileInput.value = '';
    quickModalPendingPosterCleared = false;

    const editItem = editItemId ? readAllItems().find((i) => i.id === editItemId) : undefined;
    if (editItem) {
        quickModalEditingId = editItem.id;
        titleInput.value = editItem.title;
        sectionSelect.value = editItem.section;
        urlInput.value = editItem.linkUrl || '';
        if (heading) {
            heading.innerHTML =
                '<i class="fa-solid fa-pen-to-square text-gold-400"></i><span>பதிவைத் திருத்துக (Edit Entry)</span>';
        }
        if (submitBtn) {
            submitBtn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i><span>மாற்றங்களைச் சேமி</span>';
        }
        const resolvedImg = await resolveItemPosterSrc(editItem);
        updatePreviewWidget('skk-sf-qm', resolvedImg || '', editItem.posterName || 'Poster Image');
    } else {
        quickModalEditingId = null;
        titleInput.value = '';
        urlInput.value = '';
        const normalized = normalizeSectionKey(sectionRaw || '') || 'TEACHERS-ONLY';
        sectionSelect.value = normalized;
        if (heading) {
            heading.innerHTML =
                '<i class="fa-solid fa-cloud-arrow-up text-gold-400"></i><span>புதிய போஸ்டர் / PDF சேர்க்க</span>';
        }
        if (submitBtn) {
            submitBtn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i><span>சேமி & வெளியிடு</span>';
        }
        updatePreviewWidget('skk-sf-qm', '', '');
    }

    modal.classList.remove('hidden');
    setTimeout(() => titleInput.focus(), 120);
}

function closeQuickAddModal(): void {
    document.getElementById('skk-sf-quick-modal')?.classList.add('hidden');
    quickModalEditingId = null;
    quickModalPendingPosterCleared = false;
}

async function handleQuickFormSubmit(e: Event): Promise<void> {
    e.preventDefault();
    const titleInput = document.getElementById('skk-sf-qm-title') as HTMLInputElement | null;
    const sectionSelect = document.getElementById('skk-sf-qm-section') as HTMLSelectElement | null;
    const urlInput = document.getElementById('skk-sf-qm-url') as HTMLInputElement | null;
    const fileInput = document.getElementById('skk-sf-qm-poster') as HTMLInputElement | null;
    const errEl = document.getElementById('skk-sf-qm-error');
    if (!titleInput || !sectionSelect || !urlInput) return;

    const section = normalizeSectionKey(sectionSelect.value) || 'TEACHERS-ONLY';
    const res = await saveSpecialEntry({
        editingId: quickModalEditingId,
        section,
        title: titleInput.value,
        linkUrl: urlInput.value,
        posterFile: fileInput?.files?.[0] || null,
        clearExistingPoster: quickModalPendingPosterCleared
    });

    if (!res.ok) {
        if (errEl) {
            errEl.textContent = res.error || 'சேமிப்பதில் பிழை ஏற்பட்டது.';
            errEl.classList.remove('hidden');
        }
        return;
    }

    const wasEdit = Boolean(quickModalEditingId);
    closeQuickAddModal();
    showToast(wasEdit ? 'பதிவு வெற்றிகரமாகப் புதுப்பிக்கப்பட்டது!' : 'புதிய பதிவு வெற்றிகரமாகச் சேர்க்கப்பட்டது!');
}

/* --------------------------------------------------------------------------
 * Poster Resolution & Rendering Inside Sections (Special Folders + G.O. Tabs)
 * -------------------------------------------------------------------------- */

async function resolveItemPosterSrc(item: SpecialFolderItem): Promise<string> {
    if (item.posterMediaId) {
        const blobUrl = await loadPosterObjectUrl(item.posterMediaId);
        if (blobUrl) return blobUrl;
    }
    if (item.posterDataUrl) return item.posterDataUrl;
    if (item.linkUrl && isLikelyImageLink(item.linkUrl)) return normalizeUrl(item.linkUrl);
    return '';
}

function getInitialSyncPosterSrc(item: SpecialFolderItem): string {
    if (item.posterMediaId && posterBlobUrlCache.has(item.posterMediaId)) {
        return posterBlobUrlCache.get(item.posterMediaId) || '';
    }
    if (item.posterDataUrl) return item.posterDataUrl;
    if (item.linkUrl && isLikelyImageLink(item.linkUrl)) return normalizeUrl(item.linkUrl);
    return '';
}

function hydratePosterImages(root: ParentNode = document): void {
    const imgs = root.querySelectorAll<HTMLImageElement>('img[data-sf-media-id]');
    imgs.forEach((img) => {
        const mediaId = img.getAttribute('data-sf-media-id') || '';
        if (!mediaId) return;
        const cached = posterBlobUrlCache.get(mediaId);
        if (cached) {
            if (img.src !== cached) img.src = cached;
            img.classList.remove('opacity-0');
            return;
        }
        loadPosterObjectUrl(mediaId).then((url) => {
            if (url && document.contains(img)) {
                img.src = url;
                img.classList.remove('opacity-0');
            }
        });
    });
}

function buildSectionCardsHtml(
    sectionRaw: string,
    searchQuery = '',
    options?: { compact?: boolean; hideAddBar?: boolean }
): string {
    const section = normalizeSectionKey(sectionRaw);
    if (!section) return '';
    const meta = getSectionMeta(section);
    const q = String(searchQuery || '').trim().toLowerCase();
    const items = readAllItems().filter((item) => {
        if (item.section !== section) return false;
        if (!q) return true;
        return (
            item.title.toLowerCase().includes(q) ||
            (item.linkUrl || '').toLowerCase().includes(q)
        );
    });

    const isAdmin = isAdminUnlocked();
    const posterItems = items.filter((i) => Boolean(i.posterMediaId || i.posterDataUrl || isLikelyImageLink(i.linkUrl || '')));
    const linkOnlyItems = items.filter((i) => !posterItems.includes(i));

    const headerBar = options?.hideAddBar
        ? ''
        : `
            <div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200/80">
                <div class="min-w-0">
                    <h4 class="text-sm sm:text-base font-extrabold text-royal-950 leading-snug">
                        ${escHtml(meta.titleTa)} — போஸ்டர்கள் &amp; PDF கோப்புகள்
                    </h4>
                    <p class="text-xs text-slate-500 font-medium mt-0.5 tabular-nums">
                        ${escHtml(meta.titleEn)} · ${items.length} பதிவுகள்
                    </p>
                </div>
                <button type="button" data-sf-quick-add="${section}"
                    class="h-10 px-4 rounded-xl bg-royal-900 hover:bg-royal-800 text-gold-400 font-extrabold text-xs shadow-sm inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors">
                    <i class="fa-solid fa-plus"></i>
                    <span>புதிய போஸ்டர் / PDF சேர்</span>
                </button>
            </div>
        `;

    if (items.length === 0) {
        if (options?.compact) return '';
        return `
            <div class="mb-4 p-4 rounded-2xl bg-slate-50/90 border border-slate-200 space-y-3">
                ${headerBar}
                <p class="text-xs text-slate-600 font-medium">
                    இந்தப் பிரிவில் புதிய போஸ்டர் படம் (JPG/PNG) அல்லது PDF / Google Drive லிங்கை மேலுள்ள <strong>+ புதிய போஸ்டர் / PDF சேர்</strong> பொத்தானின் மூலம் உடனடியாகப் பதிவேற்றலாம்.
                </p>
            </div>
        `;
    }

    const posterCardsHtml = posterItems.length
        ? `
            <div class="grid grid-cols-1 ${options?.compact ? 'sm:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-2'} gap-4">
                ${posterItems
                    .map((item) => {
                        const syncSrc = getInitialSyncPosterSrc(item);
                        const hasLink = Boolean(item.linkUrl);
                        const safeTitle = escHtml(item.title);
                        const dateText = escHtml(formatDateTa(item.createdAt));
                        return `
                            <article class="group bg-white rounded-2xl border border-slate-200 hover:border-gold-500 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col">
                                <button type="button" data-sf-zoom-id="${escHtml(item.id)}"
                                    class="relative w-full aspect-[4/3] bg-slate-100 overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-900">
                                    <img
                                        src="${escHtml(syncSrc)}"
                                        ${item.posterMediaId ? `data-sf-media-id="${escHtml(item.posterMediaId)}"` : ''}
                                        alt="${safeTitle}"
                                        loading="lazy"
                                        referrerpolicy="no-referrer"
                                        class="w-full h-full object-contain bg-slate-50 transition-transform duration-200 group-hover:scale-[1.02] ${syncSrc ? '' : 'opacity-0'}"
                                    />
                                    <span class="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-royal-950/85 text-gold-300 text-[11px] font-bold inline-flex items-center gap-1.5 shadow">
                                        <i class="fa-solid fa-magnifying-glass-plus"></i>
                                        <span>பெரிதாக்கு (Zoom)</span>
                                    </span>
                                </button>
                                <div class="p-4 flex-1 flex flex-col justify-between gap-3">
                                    <div class="space-y-1">
                                        <p class="text-[11px] text-slate-500 font-semibold">
                                            ${escHtml(meta.titleTa)} <span aria-hidden="true">·</span> ${dateText}
                                        </p>
                                        <h5 class="text-sm font-extrabold text-royal-950 leading-snug break-words">${safeTitle}</h5>
                                    </div>
                                    <div class="pt-2.5 border-t border-slate-100 flex flex-wrap items-center gap-2">
                                        <button type="button" data-sf-zoom-id="${escHtml(item.id)}"
                                            class="flex-1 min-h-[38px] px-3 py-2 rounded-xl bg-royal-900 hover:bg-royal-800 text-gold-400 font-bold text-xs inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors">
                                            <i class="fa-solid fa-expand"></i>
                                            <span>பார்வை / Zoom</span>
                                        </button>
                                        ${
                                            hasLink
                                                ? `
                                                    <button type="button" data-sf-view-pdf="${escHtml(item.id)}"
                                                        class="min-h-[38px] px-3 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors">
                                                        <i class="fa-solid fa-file-pdf"></i>
                                                        <span>PDF பார்வை</span>
                                                    </button>
                                                    <a href="${escHtml(getDownloadHref(item.linkUrl || ''))}" target="_blank" rel="noopener noreferrer"
                                                        class="min-h-[38px] px-3 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors">
                                                        <i class="fa-solid fa-download"></i>
                                                        <span>Download</span>
                                                    </a>
                                                `
                                                : `
                                                    <button type="button" data-sf-download-poster="${escHtml(item.id)}"
                                                        class="min-h-[38px] px-3 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors">
                                                        <i class="fa-solid fa-download"></i>
                                                        <span>Download</span>
                                                    </button>
                                                `
                                        }
                                        ${
                                            isAdmin
                                                ? `
                                                    <button type="button" data-sf-edit-id="${escHtml(item.id)}" title="திருத்து (Edit)"
                                                        class="min-h-[38px] px-2.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold whitespace-nowrap shrink-0 transition-colors">
                                                        <i class="fa-solid fa-pen"></i>
                                                    </button>
                                                    <button type="button" data-sf-delete-id="${escHtml(item.id)}" title="நீக்கு (Delete)"
                                                        class="min-h-[38px] px-2.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white text-xs font-bold whitespace-nowrap shrink-0 transition-colors">
                                                        <i class="fa-solid fa-trash-can"></i>
                                                    </button>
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
        : '';

    const linkCardsHtml = linkOnlyItems.length
        ? `
            <div class="space-y-2.5">
                ${linkOnlyItems
                    .map((item) => {
                        const safeTitle = escHtml(item.title);
                        const dateText = escHtml(formatDateTa(item.createdAt));
                        const dlHref = escHtml(getDownloadHref(item.linkUrl || ''));
                        return `
                            <div class="bg-white rounded-2xl p-4 border border-slate-200 hover:border-royal-900/40 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all">
                                <div class="space-y-1 min-w-0 flex-1">
                                    <p class="text-[11px] text-slate-500 font-semibold">
                                        ${escHtml(meta.titleTa)} <span aria-hidden="true">·</span> PDF / Link <span aria-hidden="true">·</span> ${dateText}
                                    </p>
                                    <h5 class="text-sm font-extrabold text-royal-950 leading-snug break-words">${safeTitle}</h5>
                                </div>
                                <div class="flex flex-wrap items-center gap-2 shrink-0">
                                    <button type="button" data-sf-view-pdf="${escHtml(item.id)}"
                                        class="min-h-[38px] px-3.5 py-2 rounded-xl bg-royal-900 hover:bg-royal-800 text-gold-400 font-bold text-xs shadow-sm inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors">
                                        <i class="fa-solid fa-eye"></i>
                                        <span>View</span>
                                    </button>
                                    <a href="${dlHref}" target="_blank" rel="noopener noreferrer"
                                        class="min-h-[38px] px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-sm inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors">
                                        <i class="fa-solid fa-download"></i>
                                        <span>Download</span>
                                    </a>
                                    ${
                                        isAdmin
                                            ? `
                                                <button type="button" data-sf-edit-id="${escHtml(item.id)}" title="திருத்து (Edit)"
                                                    class="min-h-[38px] px-2.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold whitespace-nowrap shrink-0 transition-colors">
                                                    <i class="fa-solid fa-pen"></i>
                                                </button>
                                                <button type="button" data-sf-delete-id="${escHtml(item.id)}" title="நீக்கு (Delete)"
                                                    class="min-h-[38px] px-2.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white text-xs font-bold whitespace-nowrap shrink-0 transition-colors">
                                                    <i class="fa-solid fa-trash-can"></i>
                                                </button>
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
        : '';

    window.setTimeout(() => hydratePosterImages(), 30);

    return `
        <div class="mb-5 p-4 rounded-2xl bg-slate-50/90 border border-slate-200 space-y-4" data-sf-rendered-section="${section}">
            ${headerBar}
            ${posterCardsHtml}
            ${linkCardsHtml}
        </div>
    `;
}

/* --------------------------------------------------------------------------
 * Admin Panel: Special Folders & Resource Manager UI
 * -------------------------------------------------------------------------- */

function renderAdminPanel(): void {
    const cardsRoot = document.getElementById('skk-sf-admin-cards');
    const manageListRoot = document.getElementById('skk-sf-admin-manage-list');
    const filterTabsRoot = document.getElementById('skk-sf-admin-filter-tabs');
    const allItems = readAllItems();

    if (cardsRoot) {
        cardsRoot.innerHTML = SPECIAL_SECTIONS.map((sec) => {
            const count = allItems.filter((i) => i.section === sec.key).length;
            return `
                <div class="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-200 flex flex-col justify-between gap-3">
                    <div class="flex items-start gap-2.5">
                        <span class="w-9 h-9 rounded-xl ${sec.iconBgClass} flex items-center justify-center text-base shrink-0">
                            <i class="${sec.iconClass}"></i>
                        </span>
                        <div class="min-w-0">
                            <h4 class="font-extrabold text-royal-950 text-xs leading-snug">${escHtml(sec.titleTa)}</h4>
                            <p class="text-[11px] text-slate-500 mt-0.5 tabular-nums">${escHtml(sec.titleEn)} · ${count} புதியவை</p>
                        </div>
                    </div>
                    <div class="flex items-center gap-1.5 pt-2 border-t border-slate-100">
                        <button type="button" data-sf-admin-open="${sec.key}"
                            class="flex-1 min-h-[36px] py-1.5 px-2.5 rounded-xl ${sec.accentBtnClass} font-extrabold text-[11px] shadow-sm inline-flex items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors">
                            <i class="fa-solid fa-folder-open"></i>
                            <span>திற (Open)</span>
                        </button>
                        <button type="button" data-sf-admin-select="${sec.key}"
                            class="min-h-[36px] py-1.5 px-2.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-royal-950 font-extrabold text-[11px] shadow-sm inline-flex items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors"
                            title="இந்தப் பிரிவில் புதிய போஸ்டர் / PDF சேர்">
                            <i class="fa-solid fa-plus"></i>
                            <span>சேர்</span>
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    if (filterTabsRoot) {
        const tabs: Array<{ key: 'ALL' | SpecialSectionKey; label: string; count: number }> = [
            { key: 'ALL', label: 'அனைத்தும்', count: allItems.length },
            ...SPECIAL_SECTIONS.map((s) => ({
                key: s.key,
                label: s.shortTa,
                count: allItems.filter((i) => i.section === s.key).length
            }))
        ];
        filterTabsRoot.innerHTML = tabs
            .map((t) => {
                const active = activeAdminFilter === t.key;
                return `
                    <button type="button" data-sf-admin-filter="${t.key}"
                        class="px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors tabular-nums ${
                            active
                                ? 'bg-royal-900 text-gold-400 shadow-xs'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }">
                        ${escHtml(t.label)} (${t.count})
                    </button>
                `;
            })
            .join('');
    }

    if (manageListRoot) {
        const visible =
            activeAdminFilter === 'ALL'
                ? allItems
                : allItems.filter((i) => i.section === activeAdminFilter);

        if (visible.length === 0) {
            manageListRoot.innerHTML = `
                <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-500 font-semibold">
                    தற்போது இந்தப் பிரிவில் சேர்க்கப்பட்ட போஸ்டர் / PDF பதிவுகள் இல்லை. மேலுள்ள படிவத்தில் புதிய பதிவைச் சேர்க்கவும்.
                </div>
            `;
        } else {
            manageListRoot.innerHTML = visible
                .map((item) => {
                    const meta = getSectionMeta(item.section);
                    const syncSrc = getInitialSyncPosterSrc(item);
                    const hasPoster = Boolean(item.posterMediaId || item.posterDataUrl || isLikelyImageLink(item.linkUrl || ''));
                    const mediaTypes = [
                        hasPoster ? 'போஸ்டர் படம்' : '',
                        item.linkUrl ? 'PDF / லிங்க்' : ''
                    ]
                        .filter(Boolean)
                        .join(' + ');

                    return `
                        <div class="p-3 rounded-xl bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div class="flex items-center gap-3 min-w-0 flex-1">
                                ${
                                    hasPoster
                                        ? `<button type="button" data-sf-zoom-id="${escHtml(item.id)}" class="w-12 h-12 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
                                              <img src="${escHtml(syncSrc)}" ${
                                                  item.posterMediaId ? `data-sf-media-id="${escHtml(item.posterMediaId)}"` : ''
                                              } alt="${escHtml(item.title)}" referrerpolicy="no-referrer" class="w-full h-full object-cover" />
                                           </button>`
                                        : `<div class="w-12 h-12 rounded-lg ${meta.iconBgClass} flex items-center justify-center text-base shrink-0">
                                              <i class="fa-solid fa-file-pdf"></i>
                                           </div>`
                                }
                                <div class="min-w-0 flex-1">
                                    <h5 class="text-xs sm:text-sm font-extrabold text-royal-950 truncate">${escHtml(item.title)}</h5>
                                    <p class="text-[11px] text-slate-500 font-semibold mt-0.5">
                                        ${escHtml(meta.titleTa)} <span aria-hidden="true">·</span> ${escHtml(mediaTypes || 'கோப்பு')} <span aria-hidden="true">·</span> ${escHtml(formatDateTa(item.createdAt))}
                                    </p>
                                </div>
                            </div>
                            <div class="flex items-center gap-1.5 shrink-0">
                                ${
                                    hasPoster
                                        ? `<button type="button" data-sf-zoom-id="${escHtml(item.id)}" class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold whitespace-nowrap shrink-0" title="போஸ்டர் பார்வை">
                                              <i class="fa-solid fa-eye"></i>
                                           </button>`
                                        : `<button type="button" data-sf-view-pdf="${escHtml(item.id)}" class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold whitespace-nowrap shrink-0" title="PDF பார்வை">
                                              <i class="fa-solid fa-eye"></i>
                                           </button>`
                                }
                                <button type="button" data-sf-admin-edit="${escHtml(item.id)}"
                                    class="px-3 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-extrabold inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                                    <i class="fa-solid fa-pen"></i>
                                    <span>திருத்து</span>
                                </button>
                                <button type="button" data-sf-delete-id="${escHtml(item.id)}"
                                    class="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white text-xs font-extrabold inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors">
                                    <i class="fa-solid fa-trash-can"></i>
                                    <span>நீக்கு</span>
                                </button>
                            </div>
                        </div>
                    `;
                })
                .join('');
            window.setTimeout(() => hydratePosterImages(manageListRoot), 25);
        }
    }
}

function resetAdminForm(): void {
    adminEditingId = null;
    adminPendingPosterCleared = false;
    const form = document.getElementById('skk-sf-admin-form') as HTMLFormElement | null;
    const heading = document.getElementById('skk-sf-admin-form-title');
    const submitBtn = document.getElementById('skk-sf-admin-submit');
    const cancelBtn = document.getElementById('skk-sf-admin-cancel-edit');
    const statusEl = document.getElementById('skk-sf-admin-status');
    form?.reset();
    updatePreviewWidget('skk-sf-admin', '', '');
    if (heading) heading.textContent = 'புதிய போஸ்டர் / PDF / அறிவிப்பு சேர்க்க (Add New Entry)';
    if (submitBtn) {
        submitBtn.innerHTML =
            '<i class="fa-solid fa-cloud-arrow-up"></i><span>சேமி & வெளியிடு (Save & Publish)</span>';
    }
    cancelBtn?.classList.add('hidden');
    statusEl?.classList.add('hidden');
}

async function startAdminEdit(itemId: string): Promise<void> {
    const item = readAllItems().find((i) => i.id === itemId);
    if (!item) return;
    adminEditingId = item.id;
    adminPendingPosterCleared = false;

    const titleInput = document.getElementById('skk-sf-admin-title') as HTMLInputElement | null;
    const sectionSelect = document.getElementById('skk-sf-admin-section') as HTMLSelectElement | null;
    const urlInput = document.getElementById('skk-sf-admin-url') as HTMLInputElement | null;
    const fileInput = document.getElementById('skk-sf-admin-poster') as HTMLInputElement | null;
    const heading = document.getElementById('skk-sf-admin-form-title');
    const submitBtn = document.getElementById('skk-sf-admin-submit');
    const cancelBtn = document.getElementById('skk-sf-admin-cancel-edit');
    const statusEl = document.getElementById('skk-sf-admin-status');

    if (titleInput) titleInput.value = item.title;
    if (sectionSelect) sectionSelect.value = item.section;
    if (urlInput) urlInput.value = item.linkUrl || '';
    if (fileInput) fileInput.value = '';
    if (heading) heading.textContent = `பதிவைத் திருத்துக (Editing: ${item.title.slice(0, 36)})`;
    if (submitBtn) {
        submitBtn.innerHTML =
            '<i class="fa-solid fa-floppy-disk"></i><span>மாற்றங்களைச் சேமி (Save Changes)</span>';
    }
    cancelBtn?.classList.remove('hidden');
    statusEl?.classList.add('hidden');

    const imgSrc = await resolveItemPosterSrc(item);
    updatePreviewWidget('skk-sf-admin', imgSrc, item.posterName || 'Poster Image');

    const form = document.getElementById('skk-sf-admin-form');
    form?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => titleInput?.focus(), 180);
}

function focusAdminSectionForm(sectionRaw?: string, editItemId?: string): void {
    const section = normalizeSectionKey(sectionRaw || '');
    const sectionSelect = document.getElementById('skk-sf-admin-section') as HTMLSelectElement | null;
    const titleInput = document.getElementById('skk-sf-admin-title') as HTMLInputElement | null;
    const box = document.getElementById('skk-special-folders-admin-section');

    if (editItemId) {
        startAdminEdit(editItemId);
        return;
    }

    resetAdminForm();
    if (section && sectionSelect) {
        sectionSelect.value = section;
    }
    if (box) {
        box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    setTimeout(() => titleInput?.focus(), 220);
}

function wireAdminFormListeners(): void {
    const form = document.getElementById('skk-sf-admin-form') as HTMLFormElement | null;
    if (!form || form.dataset.wired === '1') return;
    form.dataset.wired = '1';

    const fileInput = document.getElementById('skk-sf-admin-poster') as HTMLInputElement | null;
    fileInput?.addEventListener('change', async () => {
        const file = fileInput.files?.[0];
        if (!file) return;
        adminPendingPosterCleared = false;
        const preview = await fileToDataUrl(file);
        updatePreviewWidget('skk-sf-admin', preview, file.name);
    });

    document.getElementById('skk-sf-admin-poster-clear')?.addEventListener('click', () => {
        if (fileInput) fileInput.value = '';
        adminPendingPosterCleared = true;
        updatePreviewWidget('skk-sf-admin', '', '');
    });

    document.getElementById('skk-sf-admin-cancel-edit')?.addEventListener('click', () => {
        resetAdminForm();
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!isAdminUnlocked()) {
            if (win.openSkkAdminPinModal) win.openSkkAdminPinModal(false);
            return;
        }
        const titleInput = document.getElementById('skk-sf-admin-title') as HTMLInputElement | null;
        const sectionSelect = document.getElementById('skk-sf-admin-section') as HTMLSelectElement | null;
        const urlInput = document.getElementById('skk-sf-admin-url') as HTMLInputElement | null;
        const statusEl = document.getElementById('skk-sf-admin-status');
        if (!titleInput || !sectionSelect || !urlInput) return;

        const section = normalizeSectionKey(sectionSelect.value) || 'TEACHERS-ONLY';
        const res = await saveSpecialEntry({
            editingId: adminEditingId,
            section,
            title: titleInput.value,
            linkUrl: urlInput.value,
            posterFile: fileInput?.files?.[0] || null,
            clearExistingPoster: adminPendingPosterCleared
        });

        if (!res.ok) {
            if (statusEl) {
                statusEl.className =
                    'p-3 rounded-xl border border-rose-300 bg-rose-50 text-rose-800 text-xs font-bold';
                statusEl.textContent = res.error || 'சேமிப்பதில் பிழை ஏற்பட்டது.';
                statusEl.classList.remove('hidden');
            }
            return;
        }

        const wasEdit = Boolean(adminEditingId);
        const savedSection = section;
        resetAdminForm();
        if (sectionSelect) sectionSelect.value = savedSection;
        if (statusEl) {
            const meta = getSectionMeta(savedSection);
            statusEl.className =
                'p-3 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-900 text-xs font-bold';
            statusEl.textContent = wasEdit
                ? `"${meta.titleTa}" பிரிவில் மாற்றங்கள் வெற்றிகரமாகச் சேமிக்கப்பட்டன!`
                : `"${meta.titleTa}" பிரிவில் புதிய பதிவு வெற்றிகரமாகச் சேர்க்கப்பட்டது!`;
            statusEl.classList.remove('hidden');
        }
        showToast(wasEdit ? 'பதிவு புதுப்பிக்கப்பட்டது!' : 'புதிய பதிவு வெளியிடப்பட்டது!');
    });
}

/* --------------------------------------------------------------------------
 * Global Delegated Click Handlers
 * -------------------------------------------------------------------------- */

function wireGlobalDelegation(): void {
    document.addEventListener('click', async (event) => {
        const target = event.target as HTMLElement | null;
        if (!target) return;

        // Open Quick Add Modal inside any Special Folder view
        const quickAddBtn = target.closest<HTMLElement>('[data-sf-quick-add]');
        if (quickAddBtn) {
            event.preventDefault();
            const sec = quickAddBtn.getAttribute('data-sf-quick-add') || 'TEACHERS-ONLY';
            openQuickAddModal(sec);
            return;
        }

        // Zoom Poster in Lightbox
        const zoomBtn = target.closest<HTMLElement>('[data-sf-zoom-id]');
        if (zoomBtn) {
            event.preventDefault();
            const id = zoomBtn.getAttribute('data-sf-zoom-id') || '';
            const item = readAllItems().find((i) => i.id === id);
            if (!item) return;
            const imgSrc = await resolveItemPosterSrc(item);
            if (imgSrc) {
                openLightbox(imgSrc, item.title, item.linkUrl);
            } else if (item.linkUrl) {
                window.open(normalizeUrl(item.linkUrl), '_blank', 'noopener,noreferrer');
            }
            return;
        }

        // Download Poster directly
        const dlPosterBtn = target.closest<HTMLElement>('[data-sf-download-poster]');
        if (dlPosterBtn) {
            event.preventDefault();
            const id = dlPosterBtn.getAttribute('data-sf-download-poster') || '';
            const item = readAllItems().find((i) => i.id === id);
            if (!item) return;
            const imgSrc = await resolveItemPosterSrc(item);
            if (!imgSrc) return;
            const safeName =
                item.title.replace(/[\\/:*?"<>|]+/g, '').trim().slice(0, 60) || 'SKK-Poster';
            await downloadBrandedFile(imgSrc, `${safeName}.jpg`, { fallbackHref: imgSrc, silent: true });
            return;
        }

        // View PDF / External Link
        const viewPdfBtn = target.closest<HTMLElement>('[data-sf-view-pdf]');
        if (viewPdfBtn) {
            event.preventDefault();
            const id = viewPdfBtn.getAttribute('data-sf-view-pdf') || '';
            const item = readAllItems().find((i) => i.id === id);
            if (!item || !item.linkUrl) return;
            const meta = getSectionMeta(item.section);
            if (typeof win.openPdfPreviewModal === 'function') {
                win.openPdfPreviewModal({
                    title: item.title,
                    url: normalizeUrl(item.linkUrl),
                    downloadUrl: getDownloadHref(item.linkUrl),
                    classBadge: `${meta.titleTa} (${meta.titleEn})`,
                    medium: 'TAMIL',
                    description: `${meta.titleTa} — ${meta.titleEn}`
                });
            } else {
                window.open(normalizeUrl(item.linkUrl), '_blank', 'noopener,noreferrer');
            }
            return;
        }

        // Edit inside Special Folder view (opens Quick Modal in Edit mode)
        const editBtn = target.closest<HTMLElement>('[data-sf-edit-id]');
        if (editBtn) {
            event.preventDefault();
            const id = editBtn.getAttribute('data-sf-edit-id') || '';
            openQuickAddModal(undefined, id);
            return;
        }

        // Edit inside Admin Panel (populates inline Admin form)
        const adminEditBtn = target.closest<HTMLElement>('[data-sf-admin-edit]');
        if (adminEditBtn) {
            event.preventDefault();
            const id = adminEditBtn.getAttribute('data-sf-admin-edit') || '';
            startAdminEdit(id);
            return;
        }

        // Delete item
        const deleteBtn = target.closest<HTMLElement>('[data-sf-delete-id]');
        if (deleteBtn) {
            event.preventDefault();
            const id = deleteBtn.getAttribute('data-sf-delete-id') || '';
            openDeleteConfirm(id);
            return;
        }

        // Admin Card: Open Special Folder Modal
        const adminOpenBtn = target.closest<HTMLElement>('[data-sf-admin-open]');
        if (adminOpenBtn) {
            event.preventDefault();
            const sec = adminOpenBtn.getAttribute('data-sf-admin-open') || 'TEACHERS-ONLY';
            if (typeof win.closeAdminModal === 'function') win.closeAdminModal();
            if (typeof win.openSpecialFolderModal === 'function') win.openSpecialFolderModal(sec);
            return;
        }

        // Admin Card: Select Section in Admin Form
        const adminSelBtn = target.closest<HTMLElement>('[data-sf-admin-select]');
        if (adminSelBtn) {
            event.preventDefault();
            const sec = adminSelBtn.getAttribute('data-sf-admin-select') || 'TEACHERS-ONLY';
            focusAdminSectionForm(sec);
            return;
        }

        // Admin Manage List Filter Tabs
        const filterBtn = target.closest<HTMLElement>('[data-sf-admin-filter]');
        if (filterBtn) {
            event.preventDefault();
            const val = filterBtn.getAttribute('data-sf-admin-filter') || 'ALL';
            activeAdminFilter =
                val === 'ALL' ? 'ALL' : normalizeSectionKey(val) || 'ALL';
            renderAdminPanel();
            return;
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeLightbox();
            closeQuickAddModal();
            closeDeleteConfirm();
        }
    });
}

/* --------------------------------------------------------------------------
 * Initialization & Public API Registration
 * -------------------------------------------------------------------------- */

function initSpecialFoldersManager(): void {
    ensureOverlayModals();
    wireAdminFormListeners();
    wireGlobalDelegation();
    renderAdminPanel();

    window.addEventListener('skk-admin-lock-change', () => {
        renderAdminPanel();
        const spModal = document.getElementById('special-folder-modal');
        if (spModal && !spModal.classList.contains('hidden') && typeof win.renderSpecialFolderFiles === 'function') {
            const q = (document.getElementById('special-folder-search') as HTMLInputElement | null)?.value || '';
            win.renderSpecialFolderFiles(q);
        }
    });
}

win.skkSpecialFolders = {
    normalizeSectionKey,
    getItems(section = 'ALL') {
        const all = readAllItems();
        if (section === 'ALL') return all;
        return all.filter((i) => i.section === section);
    },
    countBySection(section) {
        return readAllItems().filter((i) => i.section === section).length;
    },
    buildSectionCardsHtml,
    hydratePosterImages,
    openQuickAddModal,
    openLightbox,
    focusAdminSectionForm,
    renderAdminPanel,
    getSectionMeta
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSpecialFoldersManager);
} else {
    initSpecialFoldersManager();
}
