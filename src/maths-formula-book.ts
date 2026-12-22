// =============================================================================
// மேத்ஸ் ஃபார்முலா புக் (Maths Formula Book) — Prominent Animated Main Folder
// 3 Main Categories (Classes 6-12, TNPSC Groups 1-4, TET Paper 1 & 2 Maths)
// Every sub-folder has separate Tamil Medium & English Medium folders + Full
// Admin Panel & In-Folder PIN-Protected Add / Edit / PDF Upload / Link Support
// =============================================================================

import formulaBookEmblemUrl from './assets/images/maths_formula_book_emblem_1797308634416.jpg';
import { downloadBrandedFile } from './download-branding';

export type FormulaCategoryId = 'CLASSES' | 'TNPSC' | 'TET';
export type FormulaMediumId = 'TAMIL' | 'ENGLISH';

export interface FormulaSubfolderDef {
    id: string;
    categoryId: FormulaCategoryId;
    labelTa: string;
    labelEn: string;
    shortCode: string;
    icon: string;
}

export interface FormulaEntry {
    id: string;
    categoryId: FormulaCategoryId;
    subfolderId: string;
    medium: FormulaMediumId;
    title: string;
    subHeading?: string;
    formula?: string;
    notes?: string;
    url?: string; // https://... OR idb-mfb://<id> OR data:application/pdf;base64,...
    fileName?: string;
    date: string;
    createdAt: number;
}

declare global {
    interface Window {
        isSkkAdminUnlocked?: () => boolean;
        openSkkAdminPinModal?: (autoOpenAdmin?: boolean) => void;
        openAdminModal?: (focusSection?: string) => void;
        openPdfPreviewModal?: (item: Record<string, unknown>, options?: Record<string, unknown>) => void;
        getGoogleDriveDownloadUrl?: (url: string) => string;
        openMathsFormulaBookSection?: (opts?: {
            categoryId?: FormulaCategoryId;
            subfolderId?: string;
            medium?: FormulaMediumId;
        }) => void;
        openMathsFormulaBookAdmin?: (
            categoryId?: FormulaCategoryId,
            subfolderId?: string,
            medium?: FormulaMediumId
        ) => void;
    }
}

const MFB_STORAGE_KEY = 'skk_maths_formula_book_v1';
const MFB_IDB_NAME = 'skk_maths_formula_book_pdfs_db';
const MFB_IDB_STORE = 'pdfs';

export const FORMULA_CATEGORIES: {
    id: FormulaCategoryId;
    num: string;
    titleTa: string;
    titleEn: string;
    descTa: string;
    icon: string;
    accentGrad: string;
    accentBorder: string;
    accentSoft: string;
}[] = [
    {
        id: 'CLASSES',
        num: '01',
        titleTa: 'வகுப்புகள் 6 முதல் 12 வரை',
        titleEn: 'Classes 6 to 12',
        descTa: 'சமச்சீர் கல்வி 6 முதல் 12-ஆம் வகுப்பு வரையிலான அனைத்து கணிதச் சூத்திரங்கள்',
        icon: 'fa-graduation-cap',
        accentGrad: 'from-royal-950 via-royal-900 to-indigo-900',
        accentBorder: 'border-gold-500/80',
        accentSoft: 'bg-indigo-50/70 text-royal-950'
    },
    {
        id: 'TNPSC',
        num: '02',
        titleTa: 'டிஎன்பிஎஸ்சி குரூப் 1 முதல் 4 வரை',
        titleEn: 'TNPSC Groups 1 to 4',
        descTa: 'Group 1, Group 2 / 2A, Group 3 & Group 4 போட்டித் தேர்வு குறுக்குவழிச் சூத்திரங்கள்',
        icon: 'fa-landmark',
        accentGrad: 'from-teal-950 via-emerald-900 to-teal-900',
        accentBorder: 'border-emerald-500/80',
        accentSoft: 'bg-emerald-50/70 text-emerald-950'
    },
    {
        id: 'TET',
        num: '03',
        titleTa: 'டெட் தேர்வு தாள் 1 & 2 கணிதம்',
        titleEn: 'TET Exam Paper 1 & Paper 2 Maths',
        descTa: 'TN TET Paper 1 & Paper 2 கணிதத் தேர்வுக்கான முழு சூத்திரத் தொகுப்பு & PDF',
        icon: 'fa-chalkboard-user',
        accentGrad: 'from-[#2e1065] via-purple-900 to-royal-950',
        accentBorder: 'border-purple-400/80',
        accentSoft: 'bg-purple-50/70 text-purple-950'
    }
];

export const FORMULA_SUBFOLDERS: FormulaSubfolderDef[] = [
    // 1. Classes 6 to 12
    { id: 'CLASS-6', categoryId: 'CLASSES', labelTa: '6 ஆம் வகுப்பு', labelEn: 'Class 6', shortCode: '6th', icon: 'fa-book-open' },
    { id: 'CLASS-7', categoryId: 'CLASSES', labelTa: '7 ஆம் வகுப்பு', labelEn: 'Class 7', shortCode: '7th', icon: 'fa-book-open' },
    { id: 'CLASS-8', categoryId: 'CLASSES', labelTa: '8 ஆம் வகுப்பு', labelEn: 'Class 8', shortCode: '8th', icon: 'fa-book-open' },
    { id: 'CLASS-9', categoryId: 'CLASSES', labelTa: '9 ஆம் வகுப்பு', labelEn: 'Class 9', shortCode: '9th', icon: 'fa-book-open' },
    { id: 'CLASS-10', categoryId: 'CLASSES', labelTa: '10 ஆம் வகுப்பு', labelEn: 'Class 10', shortCode: '10th', icon: 'fa-award' },
    { id: 'CLASS-11', categoryId: 'CLASSES', labelTa: '11 ஆம் வகுப்பு', labelEn: 'Class 11', shortCode: '11th', icon: 'fa-compass-drafting' },
    { id: 'CLASS-12', categoryId: 'CLASSES', labelTa: '12 ஆம் வகுப்பு', labelEn: 'Class 12', shortCode: '12th', icon: 'fa-award' },

    // 2. TNPSC Groups 1 to 4
    { id: 'TNPSC-G1', categoryId: 'TNPSC', labelTa: 'குரூப் 1', labelEn: 'Group 1', shortCode: 'G1', icon: 'fa-building-columns' },
    { id: 'TNPSC-G2', categoryId: 'TNPSC', labelTa: 'குரூப் 2 / 2A', labelEn: 'Group 2 / 2A', shortCode: 'G2', icon: 'fa-briefcase' },
    { id: 'TNPSC-G3', categoryId: 'TNPSC', labelTa: 'குரூப் 3', labelEn: 'Group 3', shortCode: 'G3', icon: 'fa-file-lines' },
    { id: 'TNPSC-G4', categoryId: 'TNPSC', labelTa: 'குரூப் 4', labelEn: 'Group 4', shortCode: 'G4', icon: 'fa-certificate' },

    // 3. TET Exam Paper 1 & 2 Maths
    { id: 'TET-P1', categoryId: 'TET', labelTa: 'டெட் தாள் 1 கணிதம்', labelEn: 'TET Paper 1 Maths', shortCode: 'P1', icon: 'fa-shapes' },
    { id: 'TET-P2', categoryId: 'TET', labelTa: 'டெட் தாள் 2 கணிதம்', labelEn: 'TET Paper 2 Maths', shortCode: 'P2', icon: 'fa-square-root-variable' }
];

const DEFAULT_FORMULA_ENTRIES: FormulaEntry[] = [
    {
        id: 'mfb-seed-10-ta-1',
        categoryId: 'CLASSES',
        subfolderId: 'CLASS-10',
        medium: 'TAMIL',
        title: 'இருபடிச் சமன்பாட்டின் மூலங்கள் & கூட்டுத்தொடர் வரிசை (Quadratic & AP)',
        formula: 'x = [ -b ± √(b² - 4ac) ] / 2a   |   tₙ = a + (n - 1)d   |   Sₙ = (n/2)[2a + (n - 1)d]',
        notes: '10-ஆம் வகுப்பு இயற்கணிதம் மற்றும் எண்களும் தொடர்வரிசைகளும் பாடத்தின் முக்கியப் பொதுத்தேர்வுச் சூத்திரங்கள்.',
        date: '14 டிசம்பர் 2026',
        createdAt: 1700000001000
    },
    {
        id: 'mfb-seed-10-en-1',
        categoryId: 'CLASSES',
        subfolderId: 'CLASS-10',
        medium: 'ENGLISH',
        title: 'Trigonometric Identities & Mensuration Key Formulas',
        formula: 'sin²θ + cos²θ = 1   |   1 + tan²θ = sec²θ   |   Volume of Cone = (1/3)πr²h',
        notes: 'Essential Class 10 SSLC English Medium Trigonometry & Mensuration quick revision sheet.',
        date: '14 டிசம்பர் 2026',
        createdAt: 1700000002000
    },
    {
        id: 'mfb-seed-tnpsc-g4-ta-1',
        categoryId: 'TNPSC',
        subfolderId: 'TNPSC-G4',
        medium: 'TAMIL',
        title: 'தனிவட்டி, கூட்டுவட்டி & மீ.பொ.வ – மீ.பொ.ம குறுக்குவழிச் சூத்திரங்கள்',
        formula: 'SI = (PNR) / 100   |   CI = P(1 + R/100)ⁿ - P   |   எண் 1 × எண் 2 = HCF × LCM',
        notes: 'TNPSC Group 4 & VAO கணிதத் தேர்வில் அதிகம் கேட்கப்படும் அடிப்படைக் குறுக்குவழிச் சூத்திரங்கள்.',
        date: '14 டிசம்பர் 2026',
        createdAt: 1700000003000
    },
    {
        id: 'mfb-seed-tet-p2-ta-1',
        categoryId: 'TET',
        subfolderId: 'TET-P2',
        medium: 'TAMIL',
        title: 'இயற்கணித முற்றொருமைகள் & வடிவியல் பரப்பளவு சூத்திரங்கள்',
        formula: '(a + b)³ = a³ + 3a²b + 3ab² + b³   |   முக்கோணப் பரப்பு = √[s(s-a)(s-b)(s-c)]',
        notes: 'TN TET Paper 2 கணிதப் பகுதிக்கான வகுப்பு 6–10 முக்கிய சூத்திரச் சுருக்கம்.',
        date: '14 டிசம்பர் 2026',
        createdAt: 1700000004000
    }
];

// =============================================================================
// IndexedDB for uploaded PDF files inside Maths Formula Book
// =============================================================================
function openMfbIdb(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
        if (typeof indexedDB === 'undefined') {
            reject(new Error('IndexedDB unavailable'));
            return;
        }
        const req = indexedDB.open(MFB_IDB_NAME, 1);
        req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains(MFB_IDB_STORE)) {
                db.createObjectStore(MFB_IDB_STORE);
            }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error || new Error('Failed to open MFB DB'));
    });
}

async function saveMfbPdfBlob(id: string, blob: Blob): Promise<void> {
    const db = await openMfbIdb();
    await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(MFB_IDB_STORE, 'readwrite');
        tx.objectStore(MFB_IDB_STORE).put(blob, id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error || new Error('Failed to save PDF'));
    });
    db.close();
}

async function getMfbPdfBlob(id: string): Promise<Blob | null> {
    try {
        const db = await openMfbIdb();
        const blob = await new Promise<Blob | null>((resolve, reject) => {
            const tx = db.transaction(MFB_IDB_STORE, 'readonly');
            const req = tx.objectStore(MFB_IDB_STORE).get(id);
            req.onsuccess = () => resolve((req.result as Blob) || null);
            req.onerror = () => reject(req.error);
        });
        db.close();
        return blob;
    } catch {
        return null;
    }
}

async function deleteMfbPdfBlob(id: string): Promise<void> {
    try {
        const db = await openMfbIdb();
        await new Promise<void>((resolve) => {
            const tx = db.transaction(MFB_IDB_STORE, 'readwrite');
            tx.objectStore(MFB_IDB_STORE).delete(id);
            tx.oncomplete = () => resolve();
            tx.onerror = () => resolve();
        });
        db.close();
    } catch {
        // ignore
    }
}

// =============================================================================
// State & Helpers
// =============================================================================
let entries: FormulaEntry[] = [];
let activeCategoryId: FormulaCategoryId = 'CLASSES';
let activeSubfolderId: string | null = null;
let activeMedium: FormulaMediumId | null = null;
let searchQuery = '';
let pendingAdminAction: (() => void) | null = null;
let pendingConfirmAction: (() => void) | null = null;
let editingEntryId: string | null = null;
const blobUrlCache = new Map<string, string>();

function loadEntries(): FormulaEntry[] {
    try {
        const raw = localStorage.getItem(MFB_STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) return parsed as FormulaEntry[];
        }
    } catch {
        // fallback
    }
    return JSON.parse(JSON.stringify(DEFAULT_FORMULA_ENTRIES)) as FormulaEntry[];
}

function saveEntries(): void {
    try {
        localStorage.setItem(MFB_STORAGE_KEY, JSON.stringify(entries));
    } catch {
        showMfbToast('சேமிப்பக இடம் நிரம்பியுள்ளது. Google Drive இணைப்பு அல்லது சிறிய PDF பயன்படுத்தவும்.', 'error');
    }
}

function isAdminUnlocked(): boolean {
    return typeof window.isSkkAdminUnlocked === 'function' ? Boolean(window.isSkkAdminUnlocked()) : false;
}

function requireAdmin(action: () => void): void {
    if (isAdminUnlocked()) {
        action();
        return;
    }
    pendingAdminAction = action;
    if (typeof window.openSkkAdminPinModal === 'function') {
        window.openSkkAdminPinModal(false);
    } else {
        showMfbToast('தயவுசெய்து முதலில் Admin PIN உள்ளிடவும்.', 'error');
    }
}

function escapeHtml(value: string): string {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function formatTodayTa(): string {
    try {
        return new Date().toLocaleDateString('ta-IN', {
            day: '2-digit',
            month: 'long',
            year: 'numeric'
        });
    } catch {
        return new Date().toISOString().slice(0, 10);
    }
}

function getCategoryDef(id: FormulaCategoryId) {
    return FORMULA_CATEGORIES.find(c => c.id === id) || FORMULA_CATEGORIES[0];
}

function getSubfolderDef(id: string) {
    return FORMULA_SUBFOLDERS.find(s => s.id === id) || null;
}

function getSubfoldersByCategory(catId: FormulaCategoryId): FormulaSubfolderDef[] {
    return FORMULA_SUBFOLDERS.filter(s => s.categoryId === catId);
}

function getMediumLabel(med: FormulaMediumId): { ta: string; en: string } {
    return med === 'TAMIL'
        ? { ta: 'தமிழ் மீடியம்', en: 'Tamil Medium' }
        : { ta: 'ஆங்கில மீடியம்', en: 'English Medium' };
}

function countByCategory(catId: FormulaCategoryId): number {
    return entries.filter(e => e.categoryId === catId).length;
}

function countBySubfolder(subId: string, med?: FormulaMediumId): number {
    return entries.filter(e => e.subfolderId === subId && (!med || e.medium === med)).length;
}

async function resolveFileUrl(entry: FormulaEntry): Promise<string | null> {
    if (!entry.url) return null;
    if (entry.url.startsWith('idb-mfb://')) {
        const key = entry.url.replace('idb-mfb://', '');
        const cached = blobUrlCache.get(key);
        if (cached) return cached;
        const blob = await getMfbPdfBlob(key);
        if (!blob) return null;
        const url = URL.createObjectURL(blob);
        blobUrlCache.set(key, url);
        return url;
    }
    return entry.url;
}

function getDownloadHref(url: string): string {
    if (typeof window.getGoogleDriveDownloadUrl === 'function') {
        return window.getGoogleDriveDownloadUrl(url);
    }
    return url;
}

// =============================================================================
// Toast Notification (Non-blocking, zero window.alert)
// =============================================================================
let mfbToastTimer: number | null = null;
function showMfbToast(message: string, variant: 'success' | 'error' = 'success'): void {
    let el = document.getElementById('skk-mfb-toast');
    if (!el) {
        el = document.createElement('div');
        el.id = 'skk-mfb-toast';
        document.body.appendChild(el);
    }
    el.className =
        'fixed bottom-5 right-5 z-[145] max-w-sm px-4 py-3 rounded-2xl shadow-2xl border-2 text-xs sm:text-sm font-extrabold flex items-center gap-2.5 transition-all duration-300 ' +
        (variant === 'error'
            ? 'bg-rose-950 text-white border-rose-400'
            : 'bg-royal-950 text-gold-300 border-gold-500');
    el.innerHTML = `<i class="fa-solid ${variant === 'error' ? 'fa-circle-exclamation text-rose-400' : 'fa-circle-check text-emerald-400'} text-base shrink-0"></i><span>${escapeHtml(message)}</span>`;
    if (mfbToastTimer) window.clearTimeout(mfbToastTimer);
    mfbToastTimer = window.setTimeout(() => {
        if (el) el.classList.add('opacity-0', 'translate-y-3', 'pointer-events-none');
    }, 3400);
}

// =============================================================================
// PDF View & Download Handlers
// =============================================================================
async function handleViewEntryPdf(entryId: string): Promise<void> {
    const entry = entries.find(e => e.id === entryId);
    if (!entry || !entry.url) return;
    const resolved = await resolveFileUrl(entry);
    if (!resolved) {
        showMfbToast('இந்த PDF கோப்பைத் திறக்க முடியவில்லை. மீண்டும் பதிவேற்றவும்.', 'error');
        return;
    }
    const sub = getSubfolderDef(entry.subfolderId);
    const med = getMediumLabel(entry.medium);
    const pathBadge = `மேத்ஸ் ஃபார்முலா புக் › ${sub ? sub.labelTa : entry.subfolderId} › ${med.ta}`;

    if (typeof window.openPdfPreviewModal === 'function') {
        window.openPdfPreviewModal({
            shareId: entry.id,
            category: 'Formula Guide',
            title: entry.title,
            type: 'PDF',
            classBadge: pathBadge,
            medium: entry.medium,
            date: entry.date,
            description: entry.notes || `${pathBadge} — செந்தில் கணித கூடம் மேத்ஸ் ஃபார்முலா புக்.`,
            url: resolved,
            downloadUrl: entry.url.startsWith('idb-mfb://') ? resolved : getDownloadHref(entry.url)
        });
    } else {
        const a = document.createElement('a');
        a.href = resolved;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.click();
    }
}

async function handleDownloadEntryPdf(entryId: string): Promise<void> {
    const entry = entries.find(e => e.id === entryId);
    if (!entry || !entry.url) return;
    const resolved = await resolveFileUrl(entry);
    if (!resolved) {
        showMfbToast('இந்தக் கோப்பைப் பதிவிறக்க முடியவில்லை.', 'error');
        return;
    }
    const isLocal = entry.url.startsWith('idb-mfb://') || entry.url.startsWith('data:');
    const targetUrl = isLocal ? resolved : getDownloadHref(resolved);
    const filename = entry.fileName || `${entry.title}.pdf`;
    await downloadBrandedFile(targetUrl, filename, { fallbackHref: targetUrl });
}

// =============================================================================
// Main Section Renderer (#maths-formula-book-section)
// =============================================================================
function renderBreadcrumbs(): void {
    const navEl = document.getElementById('mfb-breadcrumbs');
    const backWrap = document.getElementById('mfb-back-wrap');
    if (!navEl) return;

    const cat = getCategoryDef(activeCategoryId);
    const sub = activeSubfolderId ? getSubfolderDef(activeSubfolderId) : null;
    const med = activeMedium ? getMediumLabel(activeMedium) : null;

    const crumbs: string[] = [
        `<button type="button" data-mfb-action="go-root" class="hover:text-amber-700 transition-colors font-extrabold inline-flex items-center gap-1.5 cursor-pointer"><i class="fa-solid fa-book-bookmark text-gold-600"></i><span>மேத்ஸ் ஃபார்முலா புக்</span></button>`,
        `<span class="text-slate-400" aria-hidden="true">/</span>`,
        `<button type="button" data-mfb-action="select-cat" data-cat-id="${cat.id}" class="${!sub ? 'text-royal-950 font-extrabold' : 'text-slate-600 hover:text-royal-900 font-bold'} transition-colors cursor-pointer">${escapeHtml(cat.titleTa)}</button>`
    ];

    if (sub) {
        crumbs.push(`<span class="text-slate-400" aria-hidden="true">/</span>`);
        crumbs.push(
            `<button type="button" data-mfb-action="open-subfolder" data-sub-id="${sub.id}" class="${!med ? 'text-royal-950 font-extrabold' : 'text-slate-600 hover:text-royal-900 font-bold'} transition-colors cursor-pointer">${escapeHtml(sub.labelTa)} (${escapeHtml(sub.labelEn)})</button>`
        );
    }

    if (med) {
        crumbs.push(`<span class="text-slate-400" aria-hidden="true">/</span>`);
        crumbs.push(`<span class="text-amber-800 font-extrabold">${escapeHtml(med.ta)} (${escapeHtml(med.en)})</span>`);
    }

    navEl.innerHTML = crumbs.join('');
    if (backWrap) {
        backWrap.classList.toggle('hidden', !sub);
    }
}

function renderEntryCardsHtml(list: FormulaEntry[], showFolderTag: boolean): string {
    const admin = isAdminUnlocked();
    return `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            ${list
                .map(entry => {
                    const safeId = escapeHtml(entry.id);
                    const sub = getSubfolderDef(entry.subfolderId);
                    const med = getMediumLabel(entry.medium);
                    const hasLink = Boolean(entry.url && entry.url.trim());
                    const metaParts: string[] = [];
                    if (showFolderTag && sub) metaParts.push(`${sub.labelTa} · ${med.ta}`);
                    if (entry.date) metaParts.push(entry.date);
                    if (hasLink) metaParts.push('PDF / இணைப்பு');

                    return `
                        <article class="mfb-card-lift bg-white rounded-2xl border border-slate-200 hover:border-gold-500 p-4 sm:p-5 shadow-xs hover:shadow-lg flex flex-col justify-between gap-3.5">
                            <div class="space-y-2.5">
                                <div class="flex items-start justify-between gap-2">
                                    <p class="text-[11px] font-bold text-slate-500 truncate">
                                        ${metaParts.length > 0 ? escapeHtml(metaParts.join(' · ')) : 'கணிதச் சூத்திரம்'}
                                    </p>
                                    ${
                                        admin
                                            ? `<div class="flex items-center gap-1 shrink-0">
                                                   <button type="button" data-mfb-action="edit-entry" data-entry-id="${safeId}" class="w-7 h-7 rounded-lg bg-amber-50 hover:bg-royal-900 text-amber-800 hover:text-gold-400 border border-amber-200 flex items-center justify-center text-xs transition-colors cursor-pointer" title="திருத்து"><i class="fa-solid fa-pen"></i></button>
                                                   <button type="button" data-mfb-action="delete-entry" data-entry-id="${safeId}" class="w-7 h-7 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 flex items-center justify-center text-xs transition-colors cursor-pointer" title="நீக்கு"><i class="fa-solid fa-trash-can"></i></button>
                                               </div>`
                                            : ''
                                    }
                                </div>

                                <div>
                                    <h4 class="text-sm sm:text-base font-extrabold text-royal-950 leading-snug break-words">
                                        ${escapeHtml(entry.title)}
                                    </h4>
                                    ${
                                        entry.subHeading
                                            ? `<p class="text-xs font-bold text-amber-800 mt-0.5 break-words">${escapeHtml(entry.subHeading)}</p>`
                                            : ''
                                    }
                                </div>

                                ${
                                    entry.formula
                                        ? `<div class="px-3.5 py-3 rounded-xl bg-royal-950 text-gold-300 font-english font-bold text-xs sm:text-sm overflow-x-auto tracking-wide shadow-inner">
                                               ${escapeHtml(entry.formula)}
                                           </div>`
                                        : ''
                                }

                                ${
                                    entry.notes
                                        ? `<p class="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed whitespace-pre-line break-words">${escapeHtml(entry.notes)}</p>`
                                        : ''
                                }
                            </div>

                            ${
                                hasLink
                                    ? `<div class="flex items-center gap-2 pt-3 border-t border-slate-100">
                                           <button type="button" data-mfb-action="view-pdf" data-entry-id="${safeId}" class="flex-1 min-h-[38px] py-2 px-3 rounded-xl bg-royal-900 hover:bg-royal-800 text-gold-400 font-extrabold text-xs shadow-xs inline-flex items-center justify-center gap-1.5 transition-all whitespace-nowrap cursor-pointer">
                                               <i class="fa-solid fa-eye"></i>
                                               <span>பார் (View PDF)</span>
                                           </button>
                                           <button type="button" data-mfb-action="download-pdf" data-entry-id="${safeId}" class="flex-1 min-h-[38px] py-2 px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs shadow-xs inline-flex items-center justify-center gap-1.5 transition-all whitespace-nowrap cursor-pointer">
                                               <i class="fa-solid fa-download"></i>
                                               <span>Download</span>
                                           </button>
                                       </div>`
                                    : ''
                            }
                        </article>
                    `;
                })
                .join('')}
        </div>
    `;
}

function renderMathsFormulaBook(): void {
    const contentEl = document.getElementById('mfb-content-container');
    const statsEl = document.getElementById('mfb-stats-text');
    if (!contentEl) return;

    if (statsEl) {
        statsEl.textContent = `3 முதன்மைப் பிரிவுகள் · 13 துணைப் பெட்டகங்கள் · 26 மீடியம் பிரிவுகள் · ${entries.length} சூத்திரப் பதிவுகள்`;
    }

    renderBreadcrumbs();

    // Update active visual state on the 3 Category Tabs
    document.querySelectorAll<HTMLElement>('[data-mfb-cat-tab]').forEach(btn => {
        const isCurrent = btn.getAttribute('data-mfb-cat-tab') === activeCategoryId;
        btn.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
        btn.classList.toggle('bg-royal-900', isCurrent);
        btn.classList.toggle('text-white', isCurrent);
        btn.classList.toggle('border-gold-500', isCurrent);
        btn.classList.toggle('shadow-md', isCurrent);
        btn.classList.toggle('bg-white', !isCurrent);
        btn.classList.toggle('text-royal-950', !isCurrent);
        btn.classList.toggle('border-slate-200', !isCurrent);
        const subLabel = btn.querySelector<HTMLElement>('[data-mfb-tab-sub]');
        if (subLabel) {
            subLabel.classList.toggle('text-gold-300', isCurrent);
            subLabel.classList.toggle('text-slate-500', !isCurrent);
        }
        const countBadge = btn.querySelector<HTMLElement>('[data-mfb-tab-count]');
        if (countBadge) {
            const cId = btn.getAttribute('data-mfb-cat-tab') as FormulaCategoryId;
            countBadge.textContent = `${countByCategory(cId)} பதிவுகள்`;
        }
    });

    // Global live search view across all Formula Book entries
    const q = searchQuery.trim().toLowerCase();
    if (q) {
        const matched = entries.filter(e => {
            const sub = getSubfolderDef(e.subfolderId);
            const med = getMediumLabel(e.medium);
            return (
                e.title.toLowerCase().includes(q) ||
                (e.formula && e.formula.toLowerCase().includes(q)) ||
                (e.notes && e.notes.toLowerCase().includes(q)) ||
                (sub && (sub.labelTa.toLowerCase().includes(q) || sub.labelEn.toLowerCase().includes(q))) ||
                med.ta.toLowerCase().includes(q) ||
                med.en.toLowerCase().includes(q)
            );
        });

        contentEl.innerHTML = `
            <div class="space-y-4 mfb-reveal">
                <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
                    <p class="text-sm font-extrabold text-royal-950">
                        "${escapeHtml(searchQuery)}" — ${matched.length} சூத்திரப் பதிவுகள் கண்டறியப்பட்டன
                    </p>
                    <button type="button" data-mfb-action="clear-search" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-royal-900 text-royal-950 hover:text-gold-300 text-xs font-bold transition-colors cursor-pointer">
                        தேடலை அழி
                    </button>
                </div>
                ${
                    matched.length === 0
                        ? `<div class="py-10 px-5 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-300 text-sm text-slate-600 font-semibold">
                               பொருத்தமான சூத்திரப் பதிவுகள் இல்லை.
                           </div>`
                        : renderEntryCardsHtml(matched, true)
                }
            </div>
        `;
        return;
    }

    // LEVEL 3: Specific Sub-folder + Specific Medium (Tamil or English) Entries View
    if (activeSubfolderId && activeMedium) {
        const sub = getSubfolderDef(activeSubfolderId);
        const cat = getCategoryDef(activeCategoryId);
        const med = getMediumLabel(activeMedium);
        const otherMedium: FormulaMediumId = activeMedium === 'TAMIL' ? 'ENGLISH' : 'TAMIL';
        const otherMedLabel = getMediumLabel(otherMedium);
        const folderEntries = entries.filter(e => e.subfolderId === activeSubfolderId && e.medium === activeMedium);

        const mfbUniversalKey = `MFB::${activeSubfolderId}::${activeMedium}`;
        const mfbUniversalLabel = `மேத்ஸ் ஃபார்முலா புக் › ${sub ? sub.labelTa : activeSubfolderId} › ${med.ta}`;
        const mfbUniversalHtml = window.skkUniversalPosts
            ? window.skkUniversalPosts.buildFolderBlockHtml(mfbUniversalKey, mfbUniversalLabel, {
                  showHeaderWhenEmpty: true,
                  headingText: `${sub ? sub.labelTa : ''} (${med.ta}) — கூடுதல் பதிவுகள் & கோப்புகள்`,
                  accent: activeMedium === 'TAMIL' ? 'amber' : 'indigo'
              })
            : '';

        contentEl.innerHTML = `
            <div class="space-y-5 mfb-reveal">
                <div class="p-4 sm:p-5 rounded-2xl bg-gradient-to-r ${cat.accentGrad} text-white flex flex-wrap items-center justify-between gap-4 shadow-md">
                    <div class="space-y-1 min-w-0">
                        <p class="text-xs font-bold text-gold-300">
                            ${escapeHtml(cat.titleTa)} · ${escapeHtml(med.ta)} (${escapeHtml(med.en)})
                        </p>
                        <h3 class="text-lg sm:text-2xl font-extrabold tracking-tight leading-snug">
                            ${sub ? `${escapeHtml(sub.labelTa)} (${escapeHtml(sub.labelEn)})` : ''} — ${escapeHtml(med.ta)}
                        </h3>
                        <p class="text-xs text-slate-200 font-medium">
                            ${folderEntries.length} சூத்திரப் பதிவுகள் &amp; PDF கோப்புகள்
                        </p>
                    </div>
                    <div class="flex flex-wrap items-center gap-2 shrink-0">
                        <button type="button" data-mfb-action="open-medium" data-sub-id="${escapeHtml(activeSubfolderId)}" data-medium="${otherMedium}" class="min-h-[40px] px-3.5 py-2 rounded-xl bg-white/12 hover:bg-white/22 text-white border border-white/25 text-xs font-bold inline-flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer">
                            <i class="fa-solid fa-right-left text-gold-300"></i>
                            <span>${escapeHtml(otherMedLabel.ta)}</span>
                        </button>
                        <button type="button" data-mfb-action="add-here" data-cat-id="${cat.id}" data-sub-id="${escapeHtml(activeSubfolderId)}" data-medium="${activeMedium}" class="min-h-[40px] px-4 py-2 rounded-xl bg-gold-500 hover:bg-gold-400 text-royal-950 font-extrabold text-xs shadow inline-flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer">
                            <i class="fa-solid fa-plus"></i>
                            <span>சூத்திரம் / PDF சேர்</span>
                        </button>
                    </div>
                </div>

                ${
                    folderEntries.length === 0
                        ? `<div class="py-10 px-5 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-300 space-y-3">
                               <div class="w-12 h-12 mx-auto rounded-2xl bg-royal-900/10 text-royal-900 flex items-center justify-center text-xl">
                                   <i class="fa-solid fa-square-root-variable"></i>
                               </div>
                               <div class="space-y-1">
                                   <p class="text-sm font-extrabold text-royal-950">இந்தத் துணைப் பெட்டகத்தில் இன்னும் சூத்திரங்கள் அல்லது PDF சேர்க்கப்படவில்லை</p>
                                   <p class="text-xs text-slate-500 font-medium">Admin PIN மூலம் சூத்திரங்கள், குறிப்புகள், PDF கோப்புகள் அல்லது Drive இணைப்புகளை உடனடியாகச் சேர்க்கலாம்.</p>
                               </div>
                               <button type="button" data-mfb-action="add-here" data-cat-id="${cat.id}" data-sub-id="${escapeHtml(activeSubfolderId)}" data-medium="${activeMedium}" class="min-h-[40px] px-4 py-2 rounded-xl bg-royal-900 hover:bg-royal-800 text-gold-400 font-extrabold text-xs shadow inline-flex items-center gap-2 transition-all cursor-pointer">
                                   <i class="fa-solid fa-plus"></i>
                                   <span>முதல் சூத்திரம் / PDF சேர்</span>
                               </button>
                           </div>`
                        : renderEntryCardsHtml(folderEntries, false)
                }

                ${mfbUniversalHtml}
            </div>
        `;
        return;
    }

    // LEVEL 2: Selected Sub-folder showing its 2 Medium Sub-Folders (Tamil Medium & English Medium)
    if (activeSubfolderId) {
        const sub = getSubfolderDef(activeSubfolderId);
        const cat = getCategoryDef(activeCategoryId);
        const taCount = countBySubfolder(activeSubfolderId, 'TAMIL');
        const enCount = countBySubfolder(activeSubfolderId, 'ENGLISH');

        contentEl.innerHTML = `
            <div class="space-y-5 mfb-reveal">
                <div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
                    <div>
                        <p class="text-xs font-bold text-amber-800">${escapeHtml(cat.titleTa)} · பயிற்று மொழியைத் தேர்ந்தெடுக்கவும்</p>
                        <h3 class="text-xl sm:text-2xl font-extrabold text-royal-950 mt-0.5">
                            ${sub ? `${escapeHtml(sub.labelTa)} (${escapeHtml(sub.labelEn)})` : ''}
                        </h3>
                    </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <!-- தமிழ் மீடியம் (Tamil Medium) -->
                    <div class="mfb-card-lift bg-white rounded-2xl border border-amber-300/90 shadow-sm hover:shadow-xl overflow-hidden flex flex-col justify-between">
                        <button type="button" data-mfb-action="open-medium" data-sub-id="${escapeHtml(activeSubfolderId)}" data-medium="TAMIL" class="w-full text-left p-6 space-y-3 group cursor-pointer">
                            <div class="flex items-center justify-between gap-3">
                                <span class="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-gold-600 text-royal-950 flex items-center justify-center text-xl shadow-md group-hover:scale-105 transition-transform">
                                    <i class="fa-solid fa-folder-open"></i>
                                </span>
                                <span class="w-9 h-9 rounded-xl bg-amber-50 group-hover:bg-royal-900 text-amber-900 group-hover:text-gold-400 flex items-center justify-center text-sm transition-colors">
                                    <i class="fa-solid fa-arrow-right"></i>
                                </span>
                            </div>
                            <div>
                                <h4 class="text-lg sm:text-xl font-extrabold text-royal-950 group-hover:text-amber-800 transition-colors">தமிழ் மீடியம்</h4>
                                <p class="text-xs font-english font-bold text-amber-700">Tamil Medium · ${taCount} சூத்திரப் பதிவுகள்</p>
                            </div>
                            <p class="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
                                ${sub ? escapeHtml(sub.labelTa) : ''} தமிழ் வழிக் கணிதச் சூத்திரங்கள், எளிய விளக்கக் குறிப்புகள் மற்றும் PDF தொகுப்பு.
                            </p>
                        </button>
                        <div class="px-6 py-3 bg-amber-50/70 border-t border-amber-200/80 flex items-center justify-between gap-2">
                            <button type="button" data-mfb-action="open-medium" data-sub-id="${escapeHtml(activeSubfolderId)}" data-medium="TAMIL" class="text-xs font-extrabold text-royal-900 hover:text-amber-800 cursor-pointer">
                                பெட்டகத்தைத் திற →
                            </button>
                            <button type="button" data-mfb-action="add-here" data-cat-id="${cat.id}" data-sub-id="${escapeHtml(activeSubfolderId)}" data-medium="TAMIL" class="px-3 py-1.5 rounded-lg bg-royal-900 hover:bg-royal-800 text-gold-400 text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer">
                                <i class="fa-solid fa-plus"></i><span>சேர்</span>
                            </button>
                        </div>
                    </div>

                    <!-- ஆங்கில மீடியம் (English Medium) -->
                    <div class="mfb-card-lift bg-white rounded-2xl border border-indigo-300/90 shadow-sm hover:shadow-xl overflow-hidden flex flex-col justify-between">
                        <button type="button" data-mfb-action="open-medium" data-sub-id="${escapeHtml(activeSubfolderId)}" data-medium="ENGLISH" class="w-full text-left p-6 space-y-3 group cursor-pointer">
                            <div class="flex items-center justify-between gap-3">
                                <span class="w-12 h-12 rounded-2xl bg-gradient-to-br from-royal-800 to-indigo-900 text-gold-300 flex items-center justify-center text-xl shadow-md group-hover:scale-105 transition-transform">
                                    <i class="fa-solid fa-folder-open"></i>
                                </span>
                                <span class="w-9 h-9 rounded-xl bg-indigo-50 group-hover:bg-royal-900 text-indigo-900 group-hover:text-gold-400 flex items-center justify-center text-sm transition-colors">
                                    <i class="fa-solid fa-arrow-right"></i>
                                </span>
                            </div>
                            <div>
                                <h4 class="text-lg sm:text-xl font-extrabold text-royal-950 group-hover:text-indigo-800 transition-colors">ஆங்கில மீடியம்</h4>
                                <p class="text-xs font-english font-bold text-indigo-700">English Medium · ${enCount} Formula Entries</p>
                            </div>
                            <p class="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
                                ${sub ? escapeHtml(sub.labelEn) : ''} English Medium complete mathematics formulas, shortcut notes, and downloadable PDFs.
                            </p>
                        </button>
                        <div class="px-6 py-3 bg-indigo-50/70 border-t border-indigo-200/80 flex items-center justify-between gap-2">
                            <button type="button" data-mfb-action="open-medium" data-sub-id="${escapeHtml(activeSubfolderId)}" data-medium="ENGLISH" class="text-xs font-extrabold text-royal-900 hover:text-indigo-800 cursor-pointer">
                                Open Folder →
                            </button>
                            <button type="button" data-mfb-action="add-here" data-cat-id="${cat.id}" data-sub-id="${escapeHtml(activeSubfolderId)}" data-medium="ENGLISH" class="px-3 py-1.5 rounded-lg bg-royal-900 hover:bg-royal-800 text-gold-400 text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer">
                                <i class="fa-solid fa-plus"></i><span>Add</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        return;
    }

    // LEVEL 1: Active Main Category Sub-Folders Grid (with direct Tamil Medium & English Medium sub-folder pills/buttons on each card!)
    const cat = getCategoryDef(activeCategoryId);
    const subList = getSubfoldersByCategory(activeCategoryId);
    const gridCols =
        activeCategoryId === 'CLASSES'
            ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
            : activeCategoryId === 'TNPSC'
                ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
                : 'grid-cols-1 md:grid-cols-2';

    contentEl.innerHTML = `
        <div class="space-y-4 mfb-reveal">
            <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h3 class="text-base sm:text-lg font-extrabold text-royal-950">
                        ${cat.num}. ${escapeHtml(cat.titleTa)} <span class="text-xs sm:text-sm font-english font-bold text-amber-800">(${escapeHtml(cat.titleEn)})</span>
                    </h3>
                    <p class="text-xs text-slate-600 font-medium">${escapeHtml(cat.descTa)}</p>
                </div>
            </div>

            <div class="grid ${gridCols} gap-4">
                ${subList
                    .map(sub => {
                        const taCount = countBySubfolder(sub.id, 'TAMIL');
                        const enCount = countBySubfolder(sub.id, 'ENGLISH');
                        const total = taCount + enCount;
                        return `
                            <div class="mfb-card-lift bg-white rounded-2xl border border-slate-200 hover:border-gold-500 shadow-xs hover:shadow-lg overflow-hidden flex flex-col justify-between">
                                <button type="button" data-mfb-action="open-subfolder" data-sub-id="${sub.id}" class="w-full text-left p-4 sm:p-5 flex items-start gap-3.5 group cursor-pointer">
                                    <span class="w-12 h-12 rounded-2xl bg-gradient-to-br ${cat.accentGrad} text-gold-300 flex flex-col items-center justify-center shadow-md shrink-0 group-hover:scale-105 transition-transform">
                                        <span class="font-english font-extrabold text-sm leading-none">${escapeHtml(sub.shortCode)}</span>
                                    </span>
                                    <div class="min-w-0 flex-1">
                                        <h4 class="text-base font-extrabold text-royal-950 group-hover:text-royal-800 leading-snug truncate">${escapeHtml(sub.labelTa)}</h4>
                                        <p class="text-xs font-english font-bold text-amber-800 truncate">${escapeHtml(sub.labelEn)}</p>
                                        <p class="text-[11px] font-semibold text-slate-500 mt-1 tabular-nums">
                                            ${total} பதிவுகள் · தமிழ் (${taCount}) · ஆங்கிலம் (${enCount})
                                        </p>
                                    </div>
                                </button>

                                <!-- Direct One-Click Tamil Medium & English Medium Sub-Folder Actions -->
                                <div class="px-3.5 pb-3.5 pt-2 border-t border-slate-100 bg-slate-50/70 grid grid-cols-2 gap-2">
                                    <button type="button" data-mfb-action="open-medium" data-sub-id="${sub.id}" data-medium="TAMIL" class="min-h-[38px] px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-royal-900 text-amber-950 hover:text-gold-300 border border-amber-300/80 hover:border-royal-900 font-extrabold text-[11px] transition-all inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer">
                                        <i class="fa-solid fa-folder text-[10px]"></i>
                                        <span>தமிழ் மீடியம்</span>
                                    </button>
                                    <button type="button" data-mfb-action="open-medium" data-sub-id="${sub.id}" data-medium="ENGLISH" class="min-h-[38px] px-2.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-royal-900 text-royal-900 hover:text-gold-300 border border-indigo-200 hover:border-royal-900 font-extrabold text-[11px] transition-all inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer">
                                        <i class="fa-solid fa-folder text-[10px]"></i>
                                        <span>ஆங்கில மீடியம்</span>
                                    </button>
                                </div>
                            </div>
                        `;
                    })
                    .join('')}
            </div>
        </div>
    `;
}

// =============================================================================
// In-Folder Quick Add / Edit Entry Modal + Admin Panel Integration
// =============================================================================
function ensureMfbModalsExist(): void {
    if (document.getElementById('skk-mfb-entry-modal')) return;

    const wrap = document.createElement('div');
    wrap.innerHTML = `
        <!-- 1. Add / Edit Maths Formula Book Entry Modal -->
        <div id="skk-mfb-entry-modal" class="hidden fixed inset-0 z-[130] bg-royal-950/80 backdrop-blur-xs overflow-y-auto p-3 sm:p-6" role="dialog" aria-modal="true" aria-labelledby="mfb-entry-modal-title">
            <div class="min-h-full flex items-center justify-center">
                <div class="bg-white rounded-3xl shadow-2xl border-2 border-gold-500 w-full max-w-xl overflow-hidden mfb-reveal">
                    <div class="bg-gradient-to-r from-royal-950 via-royal-900 to-indigo-900 px-5 sm:px-6 py-4 border-b-2 border-gold-500 flex items-center justify-between gap-3">
                        <div class="flex items-center gap-3 min-w-0">
                            <span class="w-9 h-9 rounded-xl bg-gold-500 text-royal-950 flex items-center justify-center text-base shrink-0">
                                <i class="fa-solid fa-square-root-variable"></i>
                            </span>
                            <div class="min-w-0">
                                <h3 id="mfb-entry-modal-title" class="text-white font-extrabold text-sm sm:text-base truncate">மேத்ஸ் ஃபார்முலா புக் — புதிய பதிவு சேர்</h3>
                                <p class="text-[11px] text-gold-300 font-medium truncate">சூத்திரங்கள், குறிப்புகள், PDF அல்லது Drive இணைப்பு</p>
                            </div>
                        </div>
                        <button type="button" id="mfb-entry-modal-close" class="w-9 h-9 rounded-xl bg-white/10 hover:bg-rose-600 text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer" aria-label="Close">
                            <i class="fa-solid fa-xmark"></i>
                        </button>
                    </div>

                    <form id="skk-mfb-entry-form" class="p-5 sm:p-6 space-y-4">
                        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                            <div>
                                <label for="mfb-f-cat" class="block text-[11px] font-extrabold text-royal-950 mb-1">1. முதன்மைப் பிரிவு *</label>
                                <select id="mfb-f-cat" required class="w-full px-2.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-royal-950 outline-none">
                                    <option value="CLASSES">வகுப்புகள் 6 – 12</option>
                                    <option value="TNPSC">டிஎன்பிஎஸ்சி Group 1 – 4</option>
                                    <option value="TET">டெட் தாள் 1 &amp; 2</option>
                                </select>
                            </div>
                            <div>
                                <label for="mfb-f-sub" class="block text-[11px] font-extrabold text-royal-950 mb-1">2. துணைப் பெட்டகம் *</label>
                                <select id="mfb-f-sub" required class="w-full px-2.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-royal-950 outline-none"></select>
                            </div>
                            <div>
                                <label for="mfb-f-med" class="block text-[11px] font-extrabold text-royal-950 mb-1">3. பயிற்று மொழி *</label>
                                <select id="mfb-f-med" required class="w-full px-2.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-royal-950 outline-none">
                                    <option value="TAMIL">தமிழ் மீடியம் (Tamil)</option>
                                    <option value="ENGLISH">ஆங்கில மீடியம் (English)</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label for="mfb-f-title" class="block text-xs font-extrabold text-royal-950 mb-1.5">தலைப்பு (Heading / Title) *</label>
                            <input id="mfb-f-title" type="text" required placeholder="எ.கா: முக்கோணவியல் முக்கிய சூத்திரங்கள் / அளவியல் PDF" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 focus:ring-2 focus:ring-royal-900/15 outline-none text-sm font-bold text-royal-950" />
                        </div>

                        <div>
                            <label for="mfb-f-subheading" class="block text-xs font-extrabold text-slate-700 mb-1.5">துணைத் தலைப்பு (Sub-heading — விருப்பம்)</label>
                            <input id="mfb-f-subheading" type="text" placeholder="எ.கா: இயற்கணிதம் · அலகு 3 · தேர்வுக் குறுக்குவழி" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 outline-none text-sm font-semibold text-slate-800" />
                        </div>

                        <div>
                            <label for="mfb-f-formula" class="block text-xs font-extrabold text-slate-700 mb-1.5">கணிதச் சூத்திரம் (Formula Expression — விருப்பம்)</label>
                            <input id="mfb-f-formula" type="text" placeholder="எ.கா: (a + b)² = a² + 2ab + b²  |  Area = πr²" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 outline-none text-sm font-english font-bold text-royal-950" />
                        </div>

                        <div>
                            <label for="mfb-f-notes" class="block text-xs font-extrabold text-slate-700 mb-1.5">விவரம் / மேட்டர் / குறிப்புகள் (Matter / Notes — தமிழ் &amp; English)</label>
                            <textarea id="mfb-f-notes" rows="3" placeholder="சூத்திரத்தின் பயன்பாடு, தேர்வுக்கான குறுக்குவழி அல்லது சுருக்கக் குறிப்பு..." class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 outline-none text-sm font-medium text-slate-800 leading-relaxed"></textarea>
                        </div>

                        <div class="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2.5">
                            <p class="text-xs font-extrabold text-emerald-950">PDF கோப்பு அல்லது இணைப்பு (விருப்பம்)</p>
                            <input id="mfb-f-file" type="file" accept=".pdf,application/pdf" class="block w-full text-xs text-slate-700 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-extrabold file:bg-royal-900 file:text-gold-400 hover:file:bg-royal-800 cursor-pointer" />
                            <input id="mfb-f-url" type="url" placeholder="அல்லது Google Drive / PDF இணைப்பு (https://...)" class="w-full px-3 py-2 rounded-xl bg-white border border-emerald-300 focus:border-emerald-700 outline-none text-xs font-english text-slate-800" />
                            <p id="mfb-f-file-status" class="text-[11px] font-semibold text-emerald-800"></p>
                        </div>

                        <div class="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                            <button type="button" id="mfb-entry-cancel-btn" class="min-h-[40px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm cursor-pointer">ரத்து செய்</button>
                            <button type="submit" id="mfb-entry-submit-btn" class="min-h-[40px] px-5 py-2 rounded-xl bg-royal-900 hover:bg-royal-800 text-gold-400 font-extrabold text-xs sm:text-sm shadow inline-flex items-center gap-1.5 cursor-pointer">
                                <i class="fa-solid fa-check"></i>
                                <span>சேமி (Save)</span>
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>

        <!-- 2. Delete Confirm Modal -->
        <div id="skk-mfb-confirm-modal" class="hidden fixed inset-0 z-[135] bg-royal-950/80 backdrop-blur-xs flex items-center justify-center p-4" role="dialog" aria-modal="true">
            <div class="bg-white rounded-3xl shadow-2xl border-2 border-rose-400 w-full max-w-md overflow-hidden mfb-reveal">
                <div class="bg-rose-900 px-5 py-3.5 flex items-center gap-2.5 text-white">
                    <i class="fa-solid fa-triangle-exclamation text-amber-300 text-lg"></i>
                    <h3 class="font-extrabold text-sm sm:text-base">நீக்குவதை உறுதி செய்க</h3>
                </div>
                <div class="p-5 space-y-4">
                    <p id="mfb-confirm-msg" class="text-sm text-slate-700 font-semibold leading-relaxed"></p>
                    <div class="flex items-center justify-end gap-2.5">
                        <button type="button" id="mfb-confirm-cancel" class="min-h-[40px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm cursor-pointer">வேண்டாம்</button>
                        <button type="button" id="mfb-confirm-ok" class="min-h-[40px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs sm:text-sm shadow cursor-pointer">ஆம், நீக்கு</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(wrap);
    bindMfbModalEvents();
}

function populateSubfolderSelect(selectEl: HTMLSelectElement | null, catId: FormulaCategoryId, selectedSubId?: string): void {
    if (!selectEl) return;
    const list = getSubfoldersByCategory(catId);
    selectEl.innerHTML = list
        .map(s => `<option value="${s.id}" ${s.id === selectedSubId ? 'selected' : ''}>${escapeHtml(s.labelTa)} (${escapeHtml(s.labelEn)})</option>`)
        .join('');
    if (selectedSubId && list.some(s => s.id === selectedSubId)) {
        selectEl.value = selectedSubId;
    }
}

function openEntryModal(opts: {
    editId?: string | null;
    categoryId?: FormulaCategoryId;
    subfolderId?: string;
    medium?: FormulaMediumId;
}): void {
    ensureMfbModalsExist();
    editingEntryId = opts.editId || null;

    const modal = document.getElementById('skk-mfb-entry-modal')!;
    const titleEl = document.getElementById('mfb-entry-modal-title')!;
    const form = document.getElementById('skk-mfb-entry-form') as HTMLFormElement;
    const catSel = document.getElementById('mfb-f-cat') as HTMLSelectElement;
    const subSel = document.getElementById('mfb-f-sub') as HTMLSelectElement;
    const medSel = document.getElementById('mfb-f-med') as HTMLSelectElement;
    const fileStatus = document.getElementById('mfb-f-file-status')!;

    form.reset();
    fileStatus.textContent = '';

    if (editingEntryId) {
        const existing = entries.find(e => e.id === editingEntryId);
        if (!existing) return;
        titleEl.textContent = 'சூத்திரப் பதிவைத் திருத்து (Edit Entry)';
        catSel.value = existing.categoryId;
        populateSubfolderSelect(subSel, existing.categoryId, existing.subfolderId);
        medSel.value = existing.medium;
        (document.getElementById('mfb-f-title') as HTMLInputElement).value = existing.title;
        (document.getElementById('mfb-f-subheading') as HTMLInputElement).value = existing.subHeading || '';
        (document.getElementById('mfb-f-formula') as HTMLInputElement).value = existing.formula || '';
        (document.getElementById('mfb-f-notes') as HTMLTextAreaElement).value = existing.notes || '';
        (document.getElementById('mfb-f-url') as HTMLInputElement).value =
            existing.url && !existing.url.startsWith('idb-mfb://') ? existing.url : '';
        if (existing.url?.startsWith('idb-mfb://')) {
            fileStatus.textContent = `ஏற்கனவே பதிவேற்றப்பட்ட PDF: ${existing.fileName || 'PDF கோப்பு'}`;
        }
    } else {
        titleEl.textContent = 'மேத்ஸ் ஃபார்முலா புக் — புதிய பதிவு சேர்';
        const targetCat = opts.categoryId || activeCategoryId || 'CLASSES';
        catSel.value = targetCat;
        const targetSub = opts.subfolderId || activeSubfolderId || getSubfoldersByCategory(targetCat)[0].id;
        populateSubfolderSelect(subSel, targetCat, targetSub);
        medSel.value = opts.medium || activeMedium || 'TAMIL';
    }

    modal.classList.remove('hidden');
    window.setTimeout(() => (document.getElementById('mfb-f-title') as HTMLInputElement)?.focus(), 60);
}

function closeEntryModal(): void {
    editingEntryId = null;
    document.getElementById('skk-mfb-entry-modal')?.classList.add('hidden');
}

function openMfbConfirm(msg: string, onConfirm: () => void): void {
    ensureMfbModalsExist();
    pendingConfirmAction = onConfirm;
    const modal = document.getElementById('skk-mfb-confirm-modal')!;
    const msgEl = document.getElementById('mfb-confirm-msg')!;
    msgEl.textContent = msg;
    modal.classList.remove('hidden');
}

function closeMfbConfirm(): void {
    pendingConfirmAction = null;
    document.getElementById('skk-mfb-confirm-modal')?.classList.add('hidden');
}

async function storeLocalPdf(file: File): Promise<string> {
    const id = `mfb-pdf-${Date.now()}`;
    try {
        await saveMfbPdfBlob(id, file);
        return `idb-mfb://${id}`;
    } catch {
        return await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ''));
            reader.onerror = () => reject(new Error('Failed to read PDF'));
            reader.readAsDataURL(file);
        });
    }
}

function bindMfbModalEvents(): void {
    const catSel = document.getElementById('mfb-f-cat') as HTMLSelectElement | null;
    const subSel = document.getElementById('mfb-f-sub') as HTMLSelectElement | null;
    catSel?.addEventListener('change', () => {
        populateSubfolderSelect(subSel, catSel.value as FormulaCategoryId);
    });

    const fileInput = document.getElementById('mfb-f-file') as HTMLInputElement | null;
    fileInput?.addEventListener('change', () => {
        const picked = fileInput.files?.[0];
        const statusEl = document.getElementById('mfb-f-file-status');
        const titleInput = document.getElementById('mfb-f-title') as HTMLInputElement | null;
        if (picked) {
            const mb = (picked.size / (1024 * 1024)).toFixed(2);
            if (statusEl) statusEl.textContent = `தேர்ந்தெடுக்கப்பட்ட கோப்பு: ${picked.name} (${mb} MB)`;
            if (titleInput && !titleInput.value.trim()) {
                titleInput.value = picked.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim();
            }
        } else if (statusEl) {
            statusEl.textContent = '';
        }
    });

    document.getElementById('mfb-entry-modal-close')?.addEventListener('click', closeEntryModal);
    document.getElementById('mfb-entry-cancel-btn')?.addEventListener('click', closeEntryModal);
    document.getElementById('skk-mfb-entry-modal')?.addEventListener('click', (e) => {
        if (e.target === e.currentTarget) closeEntryModal();
    });

    document.getElementById('skk-mfb-entry-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!isAdminUnlocked()) {
            const editRef = editingEntryId;
            closeEntryModal();
            requireAdmin(() => openEntryModal({ editId: editRef }));
            return;
        }

        const categoryId = (document.getElementById('mfb-f-cat') as HTMLSelectElement).value as FormulaCategoryId;
        const subfolderId = (document.getElementById('mfb-f-sub') as HTMLSelectElement).value;
        const medium = (document.getElementById('mfb-f-med') as HTMLSelectElement).value as FormulaMediumId;
        const title = (document.getElementById('mfb-f-title') as HTMLInputElement).value.trim();
        const subHeading = (document.getElementById('mfb-f-subheading') as HTMLInputElement).value.trim();
        const formula = (document.getElementById('mfb-f-formula') as HTMLInputElement).value.trim();
        const notes = (document.getElementById('mfb-f-notes') as HTMLTextAreaElement).value.trim();
        const urlInput = (document.getElementById('mfb-f-url') as HTMLInputElement).value.trim();
        const pickedFile = (document.getElementById('mfb-f-file') as HTMLInputElement).files?.[0];
        const submitBtn = document.getElementById('mfb-entry-submit-btn') as HTMLButtonElement;

        if (!title) return;

        submitBtn.disabled = true;
        let finalUrl = urlInput;
        let finalFileName = pickedFile?.name || `${title.slice(0, 50)}.pdf`;
        try {
            if (pickedFile) {
                finalUrl = await storeLocalPdf(pickedFile);
            }
        } finally {
            submitBtn.disabled = false;
        }

        if (editingEntryId) {
            const target = entries.find(item => item.id === editingEntryId);
            if (!target) return;
            target.categoryId = categoryId;
            target.subfolderId = subfolderId;
            target.medium = medium;
            target.title = title;
            target.subHeading = subHeading || undefined;
            target.formula = formula || undefined;
            target.notes = notes || undefined;
            if (finalUrl) {
                target.url = finalUrl;
                target.fileName = finalFileName;
            }
            saveEntries();
            activeCategoryId = categoryId;
            activeSubfolderId = subfolderId;
            activeMedium = medium;
            renderMathsFormulaBook();
            renderAdminPanelMfbList();
            closeEntryModal();
            showMfbToast(`புதுப்பிக்கப்பட்டது: ${title}`);
        } else {
            const created: FormulaEntry = {
                id: `mfb-${Date.now()}`,
                categoryId,
                subfolderId,
                medium,
                title,
                subHeading: subHeading || undefined,
                formula: formula || undefined,
                notes: notes || undefined,
                url: finalUrl || undefined,
                fileName: finalUrl ? finalFileName : undefined,
                date: formatTodayTa(),
                createdAt: Date.now()
            };
            entries.unshift(created);
            saveEntries();
            activeCategoryId = categoryId;
            activeSubfolderId = subfolderId;
            activeMedium = medium;
            renderMathsFormulaBook();
            renderAdminPanelMfbList();
            closeEntryModal();
            showMfbToast(`சேர்க்கப்பட்டது: ${title}`);
        }
    });

    document.getElementById('mfb-confirm-cancel')?.addEventListener('click', closeMfbConfirm);
    document.getElementById('skk-mfb-confirm-modal')?.addEventListener('click', (e) => {
        if (e.target === e.currentTarget) closeMfbConfirm();
    });
    document.getElementById('mfb-confirm-ok')?.addEventListener('click', () => {
        const fn = pendingConfirmAction;
        closeMfbConfirm();
        if (fn) fn();
    });
}

// =============================================================================
// Existing Admin Panel (#admin-modal) Direct Integration
// =============================================================================
function renderAdminPanelMfbList(): void {
    const listEl = document.getElementById('admin-mfb-entries-list');
    const subSel = document.getElementById('admin-mfb-sub') as HTMLSelectElement | null;
    const medSel = document.getElementById('admin-mfb-med') as HTMLSelectElement | null;
    if (!listEl || !subSel || !medSel) return;

    const currentSub = subSel.value;
    const currentMed = medSel.value as FormulaMediumId;
    const filtered = entries.filter(e => e.subfolderId === currentSub && e.medium === currentMed);

    if (filtered.length === 0) {
        listEl.innerHTML = `<p class="text-xs text-slate-500 font-semibold py-2">இந்தத் துணைப் பெட்டகத்தில் தற்போது பதிவுகள் இல்லை.</p>`;
        return;
    }

    listEl.innerHTML = filtered
        .map(item => `
            <div class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs">
                <div class="min-w-0">
                    <p class="font-extrabold text-royal-950 truncate">${escapeHtml(item.title)}</p>
                    <p class="text-[11px] text-slate-500 truncate">${escapeHtml(item.formula || item.notes || (item.url ? 'PDF / Link' : ''))}</p>
                </div>
                <div class="flex items-center gap-1 shrink-0">
                    <button type="button" data-admin-mfb-action="edit" data-entry-id="${escapeHtml(item.id)}" class="px-2 py-1 rounded-lg bg-amber-100 hover:bg-royal-900 text-amber-950 hover:text-gold-400 font-bold cursor-pointer">திருத்து</button>
                    <button type="button" data-admin-mfb-action="delete" data-entry-id="${escapeHtml(item.id)}" class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white font-bold cursor-pointer">நீக்கு</button>
                </div>
            </div>
        `)
        .join('');
}

function initAdminPanelMfbForm(): void {
    const form = document.getElementById('admin-mfb-upload-form') as HTMLFormElement | null;
    const catSel = document.getElementById('admin-mfb-cat') as HTMLSelectElement | null;
    const subSel = document.getElementById('admin-mfb-sub') as HTMLSelectElement | null;
    const medSel = document.getElementById('admin-mfb-med') as HTMLSelectElement | null;
    const listEl = document.getElementById('admin-mfb-entries-list');
    if (!form || !catSel || !subSel || !medSel) return;

    populateSubfolderSelect(subSel, catSel.value as FormulaCategoryId, 'CLASS-10');
    renderAdminPanelMfbList();

    catSel.addEventListener('change', () => {
        populateSubfolderSelect(subSel, catSel.value as FormulaCategoryId);
        renderAdminPanelMfbList();
    });
    subSel.addEventListener('change', renderAdminPanelMfbList);
    medSel.addEventListener('change', renderAdminPanelMfbList);

    const adminFileInp = document.getElementById('admin-mfb-file') as HTMLInputElement | null;
    adminFileInp?.addEventListener('change', () => {
        const f = adminFileInp.files?.[0];
        const titleInp = document.getElementById('admin-mfb-title') as HTMLInputElement | null;
        if (f && titleInp && !titleInp.value.trim()) {
            titleInp.value = f.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim();
        }
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!isAdminUnlocked()) {
            requireAdmin(() => {
                if (typeof window.openAdminModal === 'function') window.openAdminModal('formula-book');
            });
            return;
        }

        const categoryId = catSel.value as FormulaCategoryId;
        const subfolderId = subSel.value;
        const medium = medSel.value as FormulaMediumId;
        const title = (document.getElementById('admin-mfb-title') as HTMLInputElement).value.trim();
        const formula = (document.getElementById('admin-mfb-formula') as HTMLInputElement).value.trim();
        const notes = (document.getElementById('admin-mfb-notes') as HTMLTextAreaElement).value.trim();
        const urlRaw = (document.getElementById('admin-mfb-url') as HTMLInputElement).value.trim();
        const pickedFile = adminFileInp?.files?.[0];
        const submitBtn = document.getElementById('admin-mfb-submit-btn') as HTMLButtonElement | null;

        if (!title) return;

        if (submitBtn) submitBtn.disabled = true;
        let finalUrl = urlRaw;
        let finalFileName = pickedFile?.name || `${title.slice(0, 50)}.pdf`;
        try {
            if (pickedFile) finalUrl = await storeLocalPdf(pickedFile);
        } finally {
            if (submitBtn) submitBtn.disabled = false;
        }

        entries.unshift({
            id: `mfb-${Date.now()}`,
            categoryId,
            subfolderId,
            medium,
            title,
            formula: formula || undefined,
            notes: notes || undefined,
            url: finalUrl || undefined,
            fileName: finalUrl ? finalFileName : undefined,
            date: formatTodayTa(),
            createdAt: Date.now()
        });
        saveEntries();

        // Clear fields while keeping target folder selected for fast batch uploads
        (document.getElementById('admin-mfb-title') as HTMLInputElement).value = '';
        (document.getElementById('admin-mfb-formula') as HTMLInputElement).value = '';
        (document.getElementById('admin-mfb-notes') as HTMLTextAreaElement).value = '';
        (document.getElementById('admin-mfb-url') as HTMLInputElement).value = '';
        if (adminFileInp) adminFileInp.value = '';

        activeCategoryId = categoryId;
        activeSubfolderId = subfolderId;
        activeMedium = medium;
        renderMathsFormulaBook();
        renderAdminPanelMfbList();
        showMfbToast(`மேத்ஸ் ஃபார்முலா புக்கில் சேர்க்கப்பட்டது: ${title}`);
    });

    listEl?.addEventListener('click', (e) => {
        const btn = (e.target as HTMLElement)?.closest<HTMLElement>('[data-admin-mfb-action]');
        if (!btn) return;
        const action = btn.getAttribute('data-admin-mfb-action');
        const entryId = btn.getAttribute('data-entry-id');
        if (!entryId) return;

        if (action === 'edit') {
            requireAdmin(() => openEntryModal({ editId: entryId }));
        } else if (action === 'delete') {
            requireAdmin(() => {
                const target = entries.find(item => item.id === entryId);
                if (!target) return;
                openMfbConfirm(`"${target.title}" பதிவை நீக்க விரும்புகிறீர்களா?`, async () => {
                    if (target.url?.startsWith('idb-mfb://')) {
                        await deleteMfbPdfBlob(target.url.replace('idb-mfb://', ''));
                    }
                    entries = entries.filter(item => item.id !== entryId);
                    saveEntries();
                    renderMathsFormulaBook();
                    renderAdminPanelMfbList();
                    showMfbToast(`நீக்கப்பட்டது: ${target.title}`);
                });
            });
        }
    });
}

// =============================================================================
// Initialization & Global Navigation Hooks
// =============================================================================
function hydrateEmblemImage(): void {
    const img = document.getElementById('mfb-emblem-img') as HTMLImageElement | null;
    const fallback = document.getElementById('mfb-emblem-fallback');
    if (!img) return;
    img.onload = () => {
        img.classList.remove('hidden');
        fallback?.classList.add('hidden');
    };
    img.onerror = () => {
        img.classList.add('hidden');
        fallback?.classList.remove('hidden');
    };
    img.src = formulaBookEmblemUrl;
    if (img.complete && img.naturalWidth > 0) {
        img.classList.remove('hidden');
        fallback?.classList.add('hidden');
    }
}

function initMathsFormulaBook(): void {
    const section = document.getElementById('maths-formula-book-section');
    const contentEl = document.getElementById('mfb-content-container');
    if (!section || !contentEl) return;

    hydrateEmblemImage();
    entries = loadEntries();
    ensureMfbModalsExist();
    renderMathsFormulaBook();
    initAdminPanelMfbForm();

    // Top 3 Main Category Tabs
    document.querySelectorAll<HTMLElement>('[data-mfb-cat-tab]').forEach(btn => {
        btn.addEventListener('click', () => {
            const catId = btn.getAttribute('data-mfb-cat-tab') as FormulaCategoryId | null;
            if (!catId) return;
            activeCategoryId = catId;
            activeSubfolderId = null;
            activeMedium = null;
            searchQuery = '';
            const searchInp = document.getElementById('mfb-search-input') as HTMLInputElement | null;
            if (searchInp) searchInp.value = '';
            renderMathsFormulaBook();
        });
    });

    // Back button in Breadcrumb Bar
    document.getElementById('mfb-back-btn')?.addEventListener('click', () => {
        if (activeMedium) {
            activeMedium = null;
        } else if (activeSubfolderId) {
            activeSubfolderId = null;
        }
        renderMathsFormulaBook();
    });

    // Header Admin Upload button
    document.getElementById('mfb-header-admin-btn')?.addEventListener('click', () => {
        requireAdmin(() => {
            openEntryModal({
                categoryId: activeCategoryId,
                subfolderId: activeSubfolderId || undefined,
                medium: activeMedium || undefined
            });
        });
    });

    // Live Search inside Maths Formula Book
    const searchInp = document.getElementById('mfb-search-input') as HTMLInputElement | null;
    searchInp?.addEventListener('input', () => {
        searchQuery = searchInp.value.trim();
        renderMathsFormulaBook();
    });

    // Delegated clicks for breadcrumbs + content container
    const handleActionClick = (event: Event) => {
        const target = (event.target as HTMLElement)?.closest<HTMLElement>('[data-mfb-action]');
        if (!target) return;
        const action = target.getAttribute('data-mfb-action');

        if (action === 'go-root') {
            activeSubfolderId = null;
            activeMedium = null;
            searchQuery = '';
            if (searchInp) searchInp.value = '';
            renderMathsFormulaBook();
        } else if (action === 'select-cat') {
            const catId = target.getAttribute('data-cat-id') as FormulaCategoryId | null;
            if (catId) {
                activeCategoryId = catId;
                activeSubfolderId = null;
                activeMedium = null;
                renderMathsFormulaBook();
            }
        } else if (action === 'open-subfolder') {
            const subId = target.getAttribute('data-sub-id');
            if (subId) {
                const def = getSubfolderDef(subId);
                if (def) activeCategoryId = def.categoryId;
                activeSubfolderId = subId;
                activeMedium = null;
                renderMathsFormulaBook();
            }
        } else if (action === 'open-medium') {
            const subId = target.getAttribute('data-sub-id');
            const med = target.getAttribute('data-medium') as FormulaMediumId | null;
            if (subId && med) {
                const def = getSubfolderDef(subId);
                if (def) activeCategoryId = def.categoryId;
                activeSubfolderId = subId;
                activeMedium = med;
                renderMathsFormulaBook();
            }
        } else if (action === 'add-here') {
            const catId = (target.getAttribute('data-cat-id') as FormulaCategoryId) || activeCategoryId;
            const subId = target.getAttribute('data-sub-id') || activeSubfolderId || undefined;
            const med = (target.getAttribute('data-medium') as FormulaMediumId) || activeMedium || undefined;
            requireAdmin(() => openEntryModal({ categoryId: catId, subfolderId: subId, medium: med }));
        } else if (action === 'edit-entry') {
            const entryId = target.getAttribute('data-entry-id');
            if (entryId) requireAdmin(() => openEntryModal({ editId: entryId }));
        } else if (action === 'delete-entry') {
            const entryId = target.getAttribute('data-entry-id');
            if (!entryId) return;
            requireAdmin(() => {
                const found = entries.find(item => item.id === entryId);
                if (!found) return;
                openMfbConfirm(`"${found.title}" பதிவை நீக்க விரும்புகிறீர்களா?`, async () => {
                    if (found.url?.startsWith('idb-mfb://')) {
                        await deleteMfbPdfBlob(found.url.replace('idb-mfb://', ''));
                    }
                    entries = entries.filter(item => item.id !== entryId);
                    saveEntries();
                    renderMathsFormulaBook();
                    renderAdminPanelMfbList();
                    showMfbToast(`நீக்கப்பட்டது: ${found.title}`);
                });
            });
        } else if (action === 'view-pdf') {
            const entryId = target.getAttribute('data-entry-id');
            if (entryId) void handleViewEntryPdf(entryId);
        } else if (action === 'download-pdf') {
            const entryId = target.getAttribute('data-entry-id');
            if (entryId) void handleDownloadEntryPdf(entryId);
        } else if (action === 'clear-search') {
            searchQuery = '';
            if (searchInp) searchInp.value = '';
            renderMathsFormulaBook();
        }
    };

    contentEl.addEventListener('click', handleActionClick);
    document.getElementById('mfb-breadcrumbs')?.addEventListener('click', handleActionClick);

    // Sync Admin unlock/lock changes & auto-resume pending action
    window.addEventListener('skk-admin-lock-change', () => {
        renderMathsFormulaBook();
        renderAdminPanelMfbList();
        if (isAdminUnlocked() && pendingAdminAction) {
            const fn = pendingAdminAction;
            pendingAdminAction = null;
            window.setTimeout(fn, 120);
        }
    });

    window.addEventListener('skk-universal-posts-updated', () => {
        renderMathsFormulaBook();
    });
    window.setTimeout(() => renderMathsFormulaBook(), 200);

    // Global function wired from Quick Search Box, Category Tabs, and any link!
    window.openMathsFormulaBookSection = (opts) => {
        if (opts?.categoryId) activeCategoryId = opts.categoryId;
        if (opts?.subfolderId !== undefined) activeSubfolderId = opts.subfolderId;
        if (opts?.medium !== undefined) activeMedium = opts.medium;
        searchQuery = '';
        if (searchInp) searchInp.value = '';
        renderMathsFormulaBook();

        const el = document.getElementById('maths-formula-book-section');
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            const card = document.getElementById('mfb-main-shell');
            if (card) {
                card.classList.remove('mfb-spotlight-pulse');
                void card.offsetWidth;
                card.classList.add('mfb-spotlight-pulse');
            }
        }
    };

    window.openMathsFormulaBookAdmin = (catId, subId, med) => {
        requireAdmin(() => {
            if (catId) {
                const adminCat = document.getElementById('admin-mfb-cat') as HTMLSelectElement | null;
                const adminSub = document.getElementById('admin-mfb-sub') as HTMLSelectElement | null;
                const adminMed = document.getElementById('admin-mfb-med') as HTMLSelectElement | null;
                if (adminCat) adminCat.value = catId;
                populateSubfolderSelect(adminSub, catId, subId);
                if (adminMed && med) adminMed.value = med;
                renderAdminPanelMfbList();
            }
            if (typeof window.openAdminModal === 'function') {
                window.openAdminModal('formula-book');
            }
        });
    };
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMathsFormulaBook);
} else {
    initMathsFormulaBook();
}
