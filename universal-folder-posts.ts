// =============================================================================
// Universal Folder Post & Upload Engine (செந்தில் கணித கூடம்)
// Uniform "+ Add / Upload New Item" flow across EVERY folder, sub-folder,
// category, and section in the entire website with Admin PIN protection,
// localStorage + IndexedDB persistence, View & Download actions, Edit & Delete.
// =============================================================================

import { downloadBrandedFile } from './download-branding';

export interface UniversalFolderPost {
    id: string;
    folderKey: string;
    folderLabel: string;
    heading: string;
    subHeading?: string;
    matter?: string;
    attachmentUrl?: string; // https://... OR idb-upost://<id> OR data:...
    fileName?: string;
    fileType?: string; // PDF | IMAGE | FILE | LINK
    date: string;
    createdAt: number;
    updatedAt?: number;
}

export interface FolderCatalogOption {
    key: string;
    label: string;
}

export interface FolderCatalogGroup {
    groupLabel: string;
    options: FolderCatalogOption[];
}

export interface UniversalPostsApi {
    openAddModal: (folderKey: string, folderLabel: string, editPostId?: string) => void;
    getPostsByFolder: (folderKey: string) => UniversalFolderPost[];
    countByFolder: (folderKey: string) => number;
    countByPrefix: (prefix: string) => number;
    buildFolderBlockHtml: (
        folderKey: string,
        folderLabel: string,
        options?: {
            compact?: boolean;
            showHeaderWhenEmpty?: boolean;
            buttonLabel?: string;
            headingText?: string;
            accent?: 'royal' | 'emerald' | 'amber' | 'indigo' | 'teal';
        }
    ) => string;
    buildAddButtonHtml: (
        folderKey: string,
        folderLabel: string,
        label?: string,
        variant?: 'gold' | 'royal' | 'emerald' | 'subtle'
    ) => string;
    mountAllStaticSlots: () => void;
    refreshAdminUploader: () => void;
    getAllPosts: () => UniversalFolderPost[];
}

declare global {
    interface Window {
        isSkkAdminUnlocked?: () => boolean;
        openSkkAdminPinModal?: (autoOpenAdmin?: boolean) => void;
        openPdfPreviewModal?: (item: Record<string, unknown>, options?: Record<string, unknown>) => void;
        getGoogleDriveDownloadUrl?: (url: string) => string;
        skkUniversalPosts?: UniversalPostsApi;
    }
}

const UPOST_STORAGE_KEY = 'skk_universal_folder_posts_v1';
const UPOST_IDB_NAME = 'skk_universal_posts_files_db';
const UPOST_IDB_STORE = 'files';

let posts: UniversalFolderPost[] = [];
let pendingAdminAction: (() => void) | null = null;
let pendingConfirmAction: (() => void) | null = null;
let activeModalFolderKey = '';
let activeModalFolderLabel = '';
let activeEditingPostId: string | null = null;
let removeExistingAttachmentOnEdit = false;
const blobUrlCache = new Map<string, string>();

// =============================================================================
// IndexedDB Storage for Local Uploaded Files (PDF, Images, Docs, etc.)
// =============================================================================
function openUpostIdb(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
        if (typeof indexedDB === 'undefined') {
            reject(new Error('IndexedDB unavailable'));
            return;
        }
        const req = indexedDB.open(UPOST_IDB_NAME, 1);
        req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains(UPOST_IDB_STORE)) {
                db.createObjectStore(UPOST_IDB_STORE);
            }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error || new Error('Failed to open Universal Posts DB'));
    });
}

async function saveAttachmentBlob(id: string, blob: Blob): Promise<void> {
    const db = await openUpostIdb();
    await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(UPOST_IDB_STORE, 'readwrite');
        tx.objectStore(UPOST_IDB_STORE).put(blob, id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error || new Error('IDB save failed'));
    });
    db.close();
}

async function getAttachmentBlob(id: string): Promise<Blob | null> {
    try {
        const db = await openUpostIdb();
        const blob = await new Promise<Blob | null>((resolve, reject) => {
            const tx = db.transaction(UPOST_IDB_STORE, 'readonly');
            const req = tx.objectStore(UPOST_IDB_STORE).get(id);
            req.onsuccess = () => resolve((req.result as Blob) || null);
            req.onerror = () => reject(req.error);
        });
        db.close();
        return blob;
    } catch {
        return null;
    }
}

async function deleteAttachmentBlob(id: string): Promise<void> {
    try {
        const db = await openUpostIdb();
        await new Promise<void>((resolve) => {
            const tx = db.transaction(UPOST_IDB_STORE, 'readwrite');
            tx.objectStore(UPOST_IDB_STORE).delete(id);
            tx.oncomplete = () => resolve();
            tx.onerror = () => resolve();
        });
        db.close();
    } catch {
        // ignore cleanup error
    }
}

// =============================================================================
// Persistence & Helpers
// =============================================================================
const LEGACY_FOLDER_KEY_MAP: Record<string, string> = {
    'PORTAL::6th': 'PORTAL::CLASS-6',
    'PORTAL::7th': 'PORTAL::CLASS-7',
    'PORTAL::8th': 'PORTAL::CLASS-8',
    'PORTAL::9th': 'PORTAL::CLASS-9',
    'PORTAL::10th': 'PORTAL::CLASS-10',
    'PORTAL::11th': 'PORTAL::CLASS-11',
    'PORTAL::12th': 'PORTAL::CLASS-12',
    'PORTAL::TNPSC-MATHS': 'PORTAL::TNPSC-MATHS-GS',
    'PORTAL::TET1': 'PORTAL::TET-1-MATHS',
    'PORTAL::TET2': 'PORTAL::TET-2-MATHS'
};

function normalizeFolderKey(key: string): string {
    return LEGACY_FOLDER_KEY_MAP[key] || key;
}

function loadPosts(): UniversalFolderPost[] {
    try {
        const raw = localStorage.getItem(UPOST_STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
                let migrated = false;
                const normalized = (parsed as UniversalFolderPost[]).map((p) => {
                    if (!p || !p.folderKey) return p;
                    const mapped = normalizeFolderKey(p.folderKey);
                    if (mapped !== p.folderKey) {
                        migrated = true;
                        return { ...p, folderKey: mapped };
                    }
                    return p;
                });
                if (migrated) {
                    try {
                        localStorage.setItem(UPOST_STORAGE_KEY, JSON.stringify(normalized));
                    } catch {
                        // ignore storage quota errors
                    }
                }
                return normalized;
            }
        }
    } catch {
        // fallback empty
    }
    return [];
}

function savePosts(affectedFolderKey?: string): void {
    try {
        localStorage.setItem(UPOST_STORAGE_KEY, JSON.stringify(posts));
    } catch {
        showUpostToast('சேமிப்பக இடம் நிரம்பியுள்ளது. சிறிய கோப்பு அல்லது Google Drive இணைப்பைப் பயன்படுத்தவும்.', 'error');
    }
    mountAllStaticSlots();
    renderAdminUniversalManageList();
    window.dispatchEvent(
        new CustomEvent('skk-universal-posts-updated', {
            detail: { folderKey: affectedFolderKey || '' }
        })
    );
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
        showUpostToast('தயவுசெய்து முதலில் Admin PIN உள்ளிடவும்.', 'error');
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

function detectFileType(fileName?: string, url?: string, mime?: string): string {
    const m = (mime || '').toLowerCase();
    const fn = (fileName || '').toLowerCase();
    const u = (url || '').toLowerCase();
    if (m.includes('pdf') || fn.endsWith('.pdf') || u.includes('.pdf')) return 'PDF';
    if (m.startsWith('image/') || /\.(png|jpe?g|webp|gif|bmp|avif)(\?.*)?$/i.test(fn || u)) return 'IMAGE';
    if (u.includes('drive.google.com') || u.includes('docs.google.com')) return 'PDF / Drive';
    if (fn) return 'FILE';
    if (u) return 'LINK';
    return '';
}

function getSafeDownloadHref(url: string): string {
    if (typeof window.getGoogleDriveDownloadUrl === 'function') {
        return window.getGoogleDriveDownloadUrl(url);
    }
    return url;
}

async function resolveAttachmentUrl(post: UniversalFolderPost): Promise<string | null> {
    if (!post.attachmentUrl) return null;
    if (post.attachmentUrl.startsWith('idb-upost://')) {
        const key = post.attachmentUrl.replace('idb-upost://', '');
        const cached = blobUrlCache.get(key);
        if (cached) return cached;
        const blob = await getAttachmentBlob(key);
        if (!blob) return null;
        const objUrl = URL.createObjectURL(blob);
        blobUrlCache.set(key, objUrl);
        return objUrl;
    }
    return post.attachmentUrl;
}

async function storeLocalFile(postId: string, file: File): Promise<string> {
    try {
        await saveAttachmentBlob(postId, file);
        return `idb-upost://${postId}`;
    } catch {
        return await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ''));
            reader.onerror = () => reject(new Error('File read failed'));
            reader.readAsDataURL(file);
        });
    }
}

// =============================================================================
// Toast Notification (Non-blocking, zero window.alert)
// =============================================================================
let toastTimer: number | null = null;
function showUpostToast(message: string, variant: 'success' | 'error' = 'success'): void {
    let el = document.getElementById('skk-upost-toast');
    if (!el) {
        el = document.createElement('div');
        el.id = 'skk-upost-toast';
        document.body.appendChild(el);
    }
    el.className =
        'fixed bottom-5 right-5 z-[165] max-w-sm px-4 py-3 rounded-2xl shadow-2xl border-2 text-xs sm:text-sm font-extrabold flex items-center gap-2.5 transition-all duration-300 ' +
        (variant === 'error'
            ? 'bg-rose-950 text-white border-rose-400'
            : 'bg-royal-950 text-gold-300 border-gold-500');
    el.innerHTML = `<i class="fa-solid ${variant === 'error' ? 'fa-circle-exclamation text-rose-400' : 'fa-circle-check text-emerald-400'} text-base shrink-0"></i><span>${escapeHtml(message)}</span>`;
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
        if (el) el.classList.add('opacity-0', 'translate-y-3', 'pointer-events-none');
    }, 3400);
}

// =============================================================================
// View & Download Handlers (Matches Government Orders UX)
// =============================================================================
async function handleViewPostAttachment(postId: string): Promise<void> {
    const post = posts.find(p => p.id === postId);
    if (!post || !post.attachmentUrl) return;
    const resolved = await resolveAttachmentUrl(post);
    if (!resolved) {
        showUpostToast('இந்தக் கோப்பைத் திறக்க முடியவில்லை. மீண்டும் பதிவேற்றவும்.', 'error');
        return;
    }

    const isLocalIdb = post.attachmentUrl.startsWith('idb-upost://');
    const isImage =
        post.fileType === 'IMAGE' ||
        resolved.startsWith('data:image/') ||
        /\.(png|jpe?g|webp|gif|bmp|avif)(\?.*)?$/i.test(post.fileName || resolved);

    if (isImage) {
        openImagePreviewOverlay(post.heading, post.subHeading || post.folderLabel, resolved, post.fileName);
        return;
    }

    if (typeof window.openPdfPreviewModal === 'function') {
        window.openPdfPreviewModal({
            shareId: post.id,
            category: post.folderLabel,
            title: post.heading,
            type: post.fileType || 'PDF',
            classBadge: post.subHeading ? `${post.folderLabel} · ${post.subHeading}` : post.folderLabel,
            medium: 'TAMIL',
            date: post.date,
            description: post.matter || post.subHeading || post.folderLabel,
            url: resolved,
            downloadUrl: isLocalIdb ? resolved : getSafeDownloadHref(post.attachmentUrl)
        });
    } else {
        const a = document.createElement('a');
        a.href = resolved;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.click();
    }
}

async function handleDownloadPostAttachment(postId: string): Promise<void> {
    const post = posts.find(p => p.id === postId);
    if (!post || !post.attachmentUrl) return;
    const resolved = await resolveAttachmentUrl(post);
    if (!resolved) {
        showUpostToast('இந்தக் கோப்பைப் பதிவிறக்க முடியவில்லை.', 'error');
        return;
    }
    const isLocal = post.attachmentUrl.startsWith('idb-upost://') || post.attachmentUrl.startsWith('data:');
    const cleanTitle = (post.heading || 'SKK-File').replace(/[\\/:*?"<>|]+/g, '').trim().slice(0, 60);
    const filename = post.fileName || `${cleanTitle}.pdf`;
    const targetUrl = isLocal ? resolved : getSafeDownloadHref(resolved);
    await downloadBrandedFile(targetUrl, filename, { fallbackHref: targetUrl });
}

function openImagePreviewOverlay(title: string, subtitle: string, src: string, fileName?: string): void {
    let overlay = document.getElementById('skk-upost-image-preview');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'skk-upost-image-preview';
        overlay.className = 'hidden fixed inset-0 z-[160] bg-royal-950/85 backdrop-blur-xs flex items-center justify-center p-4';
        overlay.innerHTML = `
            <div class="bg-white rounded-3xl shadow-2xl border-2 border-gold-500 max-w-3xl w-full overflow-hidden">
                <div class="bg-royal-950 px-5 py-3.5 border-b border-gold-500/70 flex items-center justify-between gap-3">
                    <div class="min-w-0">
                        <h3 id="skk-upost-img-title" class="text-white font-extrabold text-sm sm:text-base truncate"></h3>
                        <p id="skk-upost-img-sub" class="text-[11px] text-gold-300 font-semibold truncate"></p>
                    </div>
                    <div class="flex items-center gap-2 shrink-0">
                        <a id="skk-upost-img-dl" href="#" download class="min-h-[36px] px-3 py-1.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-royal-950 font-extrabold text-xs inline-flex items-center gap-1.5 whitespace-nowrap">
                            <i class="fa-solid fa-download"></i><span>Download</span>
                        </a>
                        <button type="button" id="skk-upost-img-close" class="w-9 h-9 rounded-xl bg-white/10 hover:bg-rose-600 text-white flex items-center justify-center cursor-pointer" aria-label="Close">
                            <i class="fa-solid fa-xmark"></i>
                        </button>
                    </div>
                </div>
                <div class="p-4 bg-slate-900 flex items-center justify-center max-h-[75vh] overflow-auto">
                    <img id="skk-upost-img-el" src="" alt="" class="max-w-full max-h-[68vh] rounded-xl object-contain" />
                </div>
            </div>
        `;
        document.body.appendChild(overlay);
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) overlay?.classList.add('hidden');
        });
        document.getElementById('skk-upost-img-close')?.addEventListener('click', () => {
            overlay?.classList.add('hidden');
        });
    }
    const titleEl = document.getElementById('skk-upost-img-title');
    const subEl = document.getElementById('skk-upost-img-sub');
    const imgEl = document.getElementById('skk-upost-img-el') as HTMLImageElement | null;
    const dlEl = document.getElementById('skk-upost-img-dl') as HTMLAnchorElement | null;
    if (titleEl) titleEl.textContent = title;
    if (subEl) subEl.textContent = subtitle;
    if (imgEl) {
        imgEl.src = src;
        imgEl.alt = title;
    }
    if (dlEl) {
        dlEl.href = src;
        dlEl.download = fileName || `${title.slice(0, 40)}.jpg`;
    }
    overlay.classList.remove('hidden');
}

// =============================================================================
// Universal Add / Edit Modal + Confirm Delete Modal
// =============================================================================
function ensureUniversalModalsExist(): void {
    if (document.getElementById('skk-universal-post-modal')) return;

    const wrap = document.createElement('div');
    wrap.innerHTML = `
        <!-- Universal Add / Edit Item Modal (Heading, Sub-heading, Matter, Optional File/Link) -->
        <div id="skk-universal-post-modal" class="hidden fixed inset-0 z-[150] bg-royal-950/80 backdrop-blur-xs overflow-y-auto p-3 sm:p-6" role="dialog" aria-modal="true" aria-labelledby="upost-modal-title">
            <div class="min-h-full flex items-center justify-center">
                <div class="bg-white rounded-3xl shadow-2xl border-2 border-gold-500 w-full max-w-xl overflow-hidden">
                    <div class="bg-gradient-to-r from-royal-950 via-royal-900 to-royal-800 px-5 sm:px-6 py-4 border-b-2 border-gold-500 flex items-center justify-between gap-3">
                        <div class="flex items-center gap-3 min-w-0">
                            <span class="w-10 h-10 rounded-xl bg-gold-500 text-royal-950 flex items-center justify-center text-lg shrink-0">
                                <i class="fa-solid fa-file-circle-plus"></i>
                            </span>
                            <div class="min-w-0">
                                <h3 id="upost-modal-title" class="text-white font-extrabold text-sm sm:text-base truncate">
                                    புதிய பதிவு சேர் (Add / Upload New Item)
                                </h3>
                                <p id="upost-modal-folder-path" class="text-[11px] text-gold-300 font-semibold truncate"></p>
                            </div>
                        </div>
                        <button type="button" id="upost-modal-close" class="w-9 h-9 rounded-xl bg-white/10 hover:bg-rose-600 text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer" aria-label="Close">
                            <i class="fa-solid fa-xmark"></i>
                        </button>
                    </div>

                    <form id="skk-universal-post-form" class="p-5 sm:p-6 space-y-4 max-h-[82vh] overflow-y-auto">
                        <!-- Target Folder Path Indicator -->
                        <div class="px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-200/90 text-xs font-bold text-royal-950 flex items-center gap-2">
                            <i class="fa-solid fa-folder-open text-amber-700 shrink-0"></i>
                            <span id="upost-folder-badge-text" class="truncate"></span>
                        </div>

                        <!-- 1. Heading (தலைப்பு) — Required -->
                        <div>
                            <label for="upost-heading" class="block text-xs font-extrabold text-royal-950 mb-1.5">
                                1. தலைப்பு (Heading) <span class="text-rose-600">*</span>
                            </label>
                            <input
                                id="upost-heading"
                                type="text"
                                required
                                placeholder="எ.கா: முக்கிய அறிவிப்பு / கணித வழிகாட்டி / G.O. எண் / பாடக்குறிப்பு..."
                                class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 focus:ring-2 focus:ring-royal-900/15 outline-none text-sm font-bold text-royal-950"
                            />
                        </div>

                        <!-- 2. Sub-heading (துணைத் தலைப்பு) — Optional -->
                        <div>
                            <label for="upost-subheading" class="block text-xs font-extrabold text-slate-700 mb-1.5">
                                2. துணைத் தலைப்பு (Sub-heading / Subtitle — விருப்பம்)
                            </label>
                            <input
                                id="upost-subheading"
                                type="text"
                                placeholder="எ.கா: தமிழ் மீடியம் / வகுப்பு 10 / 2026 பதிப்பு / பிரிவுத் தலைப்பு..."
                                class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 focus:ring-2 focus:ring-royal-900/15 outline-none text-sm font-semibold text-slate-800"
                            />
                        </div>

                        <!-- 3. Matter / Content / Details (விவரம் / மேட்டர்) -->
                        <div>
                            <label for="upost-matter" class="block text-xs font-extrabold text-royal-950 mb-1.5">
                                3. விவரம் / மேட்டர் (Matter / Content / Details)
                            </label>
                            <textarea
                                id="upost-matter"
                                rows="4"
                                placeholder="விரிவான குறிப்பு, விளக்கம், சூத்திரம், தகவல் அல்லது செய்தியைத் தமிழ் அல்லது ஆங்கிலத்தில் இங்கே எழுதவும் (கோப்பு இல்லாமல் எழுத்துப் பதிவாகவும் சேமிக்கலாம்)..."
                                class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 focus:ring-2 focus:ring-royal-900/15 outline-none text-sm font-medium text-slate-800 leading-relaxed"
                            ></textarea>
                        </div>

                        <!-- 4. Optional Attachment / Link (View & Download) -->
                        <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                            <div class="flex flex-wrap items-center justify-between gap-2">
                                <span class="text-xs font-extrabold text-royal-950">
                                    4. கோப்பு அல்லது இணைப்பு (Attachment / Link — விருப்பம்)
                                </span>
                                <span class="text-[11px] font-semibold text-slate-500">
                                    Optional · PDF / Image / Drive URL
                                </span>
                            </div>

                            <div id="upost-existing-file-row" class="hidden px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-2 text-xs">
                                <span id="upost-existing-file-name" class="font-bold text-emerald-900 truncate"></span>
                                <button type="button" id="upost-remove-existing-file" class="text-rose-700 hover:underline font-extrabold shrink-0 cursor-pointer">
                                    நீக்கு (Remove)
                                </button>
                            </div>

                            <div>
                                <label for="upost-file-input" class="block text-[11px] font-bold text-slate-600 mb-1">
                                    வழி A: கணினி / மொபைலில் இருந்து கோப்பைப் பதிவேற்று (Upload File — PDF / Image / Doc)
                                </label>
                                <input
                                    id="upost-file-input"
                                    type="file"
                                    accept=".pdf,image/*,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.html,.txt"
                                    class="block w-full text-xs text-slate-700 file:mr-3 file:py-2 file:px-3.5 file:rounded-xl file:border-0 file:text-xs file:font-extrabold file:bg-royal-900 file:text-gold-400 hover:file:bg-royal-800 cursor-pointer"
                                />
                                <p id="upost-file-status" class="text-[11px] font-semibold text-slate-500 mt-1">
                                    கோப்பு இல்லாமலும் நேரடியாக எழுத்துப் பதிவாக (Text Post) சேமிக்கலாம்.
                                </p>
                            </div>

                            <div>
                                <label for="upost-url-input" class="block text-[11px] font-bold text-slate-600 mb-1">
                                    வழி B: அல்லது View / Download / Google Drive / PDF இணைப்பு (URL)
                                </label>
                                <input
                                    id="upost-url-input"
                                    type="url"
                                    placeholder="https://drive.google.com/file/d/... அல்லது https://..."
                                    class="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300 focus:border-royal-900 outline-none text-xs sm:text-sm font-english text-slate-800"
                                />
                            </div>
                        </div>

                        <div class="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                            <button type="button" id="upost-cancel-btn" class="min-h-[42px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm transition-colors cursor-pointer">
                                ரத்து செய்
                            </button>
                            <button type="submit" id="upost-submit-btn" class="min-h-[42px] px-5 py-2 rounded-xl bg-royal-900 hover:bg-royal-800 text-gold-400 font-extrabold text-xs sm:text-sm shadow inline-flex items-center gap-2 transition-all whitespace-nowrap cursor-pointer">
                                <i class="fa-solid fa-floppy-disk"></i>
                                <span>சேமி &amp; வெளியிடு (Save Item)</span>
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>

        <!-- Delete Confirmation Modal -->
        <div id="skk-upost-confirm-modal" class="hidden fixed inset-0 z-[160] bg-royal-950/75 backdrop-blur-xs flex items-center justify-center p-4" role="dialog" aria-modal="true">
            <div class="bg-white rounded-3xl shadow-2xl border-2 border-rose-400 w-full max-w-md overflow-hidden">
                <div class="bg-rose-900 px-5 py-3.5 flex items-center gap-2.5 text-white">
                    <i class="fa-solid fa-triangle-exclamation text-amber-300 text-lg"></i>
                    <h3 class="font-extrabold text-sm sm:text-base">நீக்குவதை உறுதி செய்க (Confirm Delete)</h3>
                </div>
                <div class="p-5 space-y-4">
                    <p id="skk-upost-confirm-msg" class="text-sm text-slate-700 font-semibold leading-relaxed"></p>
                    <div class="flex items-center justify-end gap-2.5">
                        <button type="button" id="skk-upost-confirm-cancel" class="min-h-[40px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm cursor-pointer">
                            வேண்டாம்
                        </button>
                        <button type="button" id="skk-upost-confirm-ok" class="min-h-[40px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs sm:text-sm shadow cursor-pointer">
                            ஆம், நீக்கு
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(wrap);
    bindUniversalModalEvents();
}

function closeUniversalModal(): void {
    document.getElementById('skk-universal-post-modal')?.classList.add('hidden');
}

function openDeleteConfirmModal(message: string, onConfirm: () => void): void {
    ensureUniversalModalsExist();
    pendingConfirmAction = onConfirm;
    const msgEl = document.getElementById('skk-upost-confirm-msg');
    if (msgEl) msgEl.textContent = message;
    document.getElementById('skk-upost-confirm-modal')?.classList.remove('hidden');
}

function closeDeleteConfirmModal(): void {
    pendingConfirmAction = null;
    document.getElementById('skk-upost-confirm-modal')?.classList.add('hidden');
}

function openUniversalAddModal(folderKey: string, folderLabel: string, editPostId?: string): void {
    requireAdmin(() => {
        ensureUniversalModalsExist();
        activeModalFolderKey = folderKey;
        activeModalFolderLabel = folderLabel || folderKey;
        activeEditingPostId = editPostId || null;
        removeExistingAttachmentOnEdit = false;

        const form = document.getElementById('skk-universal-post-form') as HTMLFormElement;
        const titleEl = document.getElementById('upost-modal-title')!;
        const pathEl = document.getElementById('upost-modal-folder-path')!;
        const badgeEl = document.getElementById('upost-folder-badge-text')!;
        const headingInput = document.getElementById('upost-heading') as HTMLInputElement;
        const subHeadingInput = document.getElementById('upost-subheading') as HTMLInputElement;
        const matterInput = document.getElementById('upost-matter') as HTMLTextAreaElement;
        const urlInput = document.getElementById('upost-url-input') as HTMLInputElement;
        const fileStatus = document.getElementById('upost-file-status')!;
        const existingRow = document.getElementById('upost-existing-file-row')!;
        const existingName = document.getElementById('upost-existing-file-name')!;
        const submitBtn = document.getElementById('upost-submit-btn')!;

        form.reset();
        pathEl.textContent = activeModalFolderLabel;
        badgeEl.textContent = `பெட்டகம்: ${activeModalFolderLabel}`;
        fileStatus.textContent = 'கோப்பு இல்லாமலும் நேரடியாக எழுத்துப் பதிவாக (Text Post) சேமிக்கலாம்.';
        existingRow.classList.add('hidden');

        if (editPostId) {
            const existing = posts.find(p => p.id === editPostId);
            if (!existing) return;
            activeModalFolderKey = existing.folderKey;
            activeModalFolderLabel = existing.folderLabel;
            pathEl.textContent = existing.folderLabel;
            badgeEl.textContent = `பெட்டகம்: ${existing.folderLabel}`;
            titleEl.textContent = 'பதிவைத் திருத்து (Edit Item)';
            submitBtn.innerHTML = '<i class="fa-solid fa-check"></i><span>மாற்றங்களைச் சேமி (Update)</span>';

            headingInput.value = existing.heading;
            subHeadingInput.value = existing.subHeading || '';
            matterInput.value = existing.matter || '';
            if (existing.attachmentUrl && !existing.attachmentUrl.startsWith('idb-upost://') && !existing.attachmentUrl.startsWith('data:')) {
                urlInput.value = existing.attachmentUrl;
            }
            if (existing.attachmentUrl) {
                existingRow.classList.remove('hidden');
                existingName.textContent = existing.fileName || (existing.attachmentUrl.startsWith('http') ? existing.attachmentUrl : 'இணைக்கப்பட்ட கோப்பு');
            }
        } else {
            titleEl.textContent = 'புதிய பதிவு சேர் (Add / Upload New Item)';
            submitBtn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i><span>சேமி &amp; வெளியிடு (Save Item)</span>';
        }

        document.getElementById('skk-universal-post-modal')?.classList.remove('hidden');
        window.setTimeout(() => headingInput.focus(), 60);
    });
}

function bindUniversalModalEvents(): void {
    document.getElementById('upost-modal-close')?.addEventListener('click', closeUniversalModal);
    document.getElementById('upost-cancel-btn')?.addEventListener('click', closeUniversalModal);
    document.getElementById('skk-universal-post-modal')?.addEventListener('click', (e) => {
        if (e.target === e.currentTarget) closeUniversalModal();
    });

    document.getElementById('upost-remove-existing-file')?.addEventListener('click', () => {
        removeExistingAttachmentOnEdit = true;
        document.getElementById('upost-existing-file-row')?.classList.add('hidden');
        const urlInput = document.getElementById('upost-url-input') as HTMLInputElement | null;
        if (urlInput) urlInput.value = '';
    });

    const fileInput = document.getElementById('upost-file-input') as HTMLInputElement | null;
    fileInput?.addEventListener('change', () => {
        const picked = fileInput.files?.[0];
        const statusEl = document.getElementById('upost-file-status');
        const headingInput = document.getElementById('upost-heading') as HTMLInputElement | null;
        if (picked) {
            const sizeMb = (picked.size / (1024 * 1024)).toFixed(2);
            if (statusEl) statusEl.textContent = `தேர்ந்தெடுக்கப்பட்ட கோப்பு: ${picked.name} (${sizeMb} MB)`;
            if (headingInput && !headingInput.value.trim()) {
                headingInput.value = picked.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
            }
        } else if (statusEl) {
            statusEl.textContent = 'கோப்பு இல்லாமலும் நேரடியாக எழுத்துப் பதிவாக (Text Post) சேமிக்கலாம்.';
        }
    });

    document.getElementById('skk-universal-post-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!isAdminUnlocked()) {
            closeUniversalModal();
            openUniversalAddModal(activeModalFolderKey, activeModalFolderLabel, activeEditingPostId || undefined);
            return;
        }

        const heading = (document.getElementById('upost-heading') as HTMLInputElement).value.trim();
        const subHeading = (document.getElementById('upost-subheading') as HTMLInputElement).value.trim();
        const matter = (document.getElementById('upost-matter') as HTMLTextAreaElement).value.trim();
        const urlText = (document.getElementById('upost-url-input') as HTMLInputElement).value.trim();
        const localFile = (document.getElementById('upost-file-input') as HTMLInputElement).files?.[0];
        const submitBtn = document.getElementById('upost-submit-btn') as HTMLButtonElement;

        if (!heading) {
            showUpostToast('தயவுசெய்து தலைப்பை (Heading) உள்ளிடவும்.', 'error');
            return;
        }

        const postId = activeEditingPostId || `upost-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const existing = activeEditingPostId ? posts.find(p => p.id === activeEditingPostId) : null;

        let attachmentUrl: string | undefined = existing?.attachmentUrl;
        let fileName: string | undefined = existing?.fileName;
        let fileType: string | undefined = existing?.fileType;

        if (removeExistingAttachmentOnEdit) {
            if (existing?.attachmentUrl?.startsWith('idb-upost://')) {
                void deleteAttachmentBlob(existing.attachmentUrl.replace('idb-upost://', ''));
            }
            attachmentUrl = undefined;
            fileName = undefined;
            fileType = undefined;
        }

        if (localFile) {
            submitBtn.disabled = true;
            try {
                if (existing?.attachmentUrl?.startsWith('idb-upost://')) {
                    void deleteAttachmentBlob(existing.attachmentUrl.replace('idb-upost://', ''));
                }
                attachmentUrl = await storeLocalFile(postId, localFile);
                fileName = localFile.name;
                fileType = detectFileType(localFile.name, '', localFile.type);
            } finally {
                submitBtn.disabled = false;
            }
        } else if (urlText) {
            if (existing?.attachmentUrl?.startsWith('idb-upost://') && existing.attachmentUrl !== urlText) {
                void deleteAttachmentBlob(existing.attachmentUrl.replace('idb-upost://', ''));
            }
            attachmentUrl = urlText;
            fileName = undefined;
            fileType = detectFileType('', urlText, '');
        } else if (!existing) {
            attachmentUrl = undefined;
            fileName = undefined;
            fileType = undefined;
        }

        if (existing) {
            existing.heading = heading;
            existing.subHeading = subHeading || undefined;
            existing.matter = matter || undefined;
            existing.attachmentUrl = attachmentUrl;
            existing.fileName = fileName;
            existing.fileType = fileType;
            existing.updatedAt = Date.now();
            savePosts(existing.folderKey);
            closeUniversalModal();
            showUpostToast(`பதிவு புதுப்பிக்கப்பட்டது: ${heading}`);
        } else {
            const created: UniversalFolderPost = {
                id: postId,
                folderKey: activeModalFolderKey,
                folderLabel: activeModalFolderLabel,
                heading,
                subHeading: subHeading || undefined,
                matter: matter || undefined,
                attachmentUrl,
                fileName,
                fileType,
                date: formatTodayTa(),
                createdAt: Date.now()
            };
            posts.unshift(created);
            savePosts(created.folderKey);
            closeUniversalModal();
            showUpostToast(`புதிய பதிவு சேர்க்கப்பட்டது: ${heading}`);
        }
    });

    document.getElementById('skk-upost-confirm-cancel')?.addEventListener('click', closeDeleteConfirmModal);
    document.getElementById('skk-upost-confirm-modal')?.addEventListener('click', (e) => {
        if (e.target === e.currentTarget) closeDeleteConfirmModal();
    });
    document.getElementById('skk-upost-confirm-ok')?.addEventListener('click', () => {
        const fn = pendingConfirmAction;
        closeDeleteConfirmModal();
        if (fn) fn();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeDeleteConfirmModal();
            closeUniversalModal();
            document.getElementById('skk-upost-image-preview')?.classList.add('hidden');
        }
    });
}

// =============================================================================
// HTML Builders for Any Folder or Sub-Folder
// =============================================================================
function getPostsByFolder(folderKey: string): UniversalFolderPost[] {
    return posts
        .filter(p => p.folderKey === folderKey)
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

function countByFolder(folderKey: string): number {
    return posts.filter(p => p.folderKey === folderKey).length;
}

function countByPrefix(prefix: string): number {
    return posts.filter(p => p.folderKey === prefix || p.folderKey.startsWith(prefix + '::')).length;
}

function buildAddButtonHtml(
    folderKey: string,
    folderLabel: string,
    label = '+ புதிய பதிவு சேர்',
    variant: 'gold' | 'royal' | 'emerald' | 'subtle' = 'gold'
): string {
    const cls =
        variant === 'royal'
            ? 'min-h-[38px] px-3.5 py-2 rounded-xl bg-royal-900 hover:bg-royal-800 text-gold-400 font-extrabold text-xs shadow-sm inline-flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 cursor-pointer'
            : variant === 'emerald'
                ? 'min-h-[38px] px-3.5 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-sm inline-flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 cursor-pointer'
                : variant === 'subtle'
                    ? 'min-h-[36px] px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-royal-900 text-royal-950 hover:text-gold-400 border border-amber-300 font-extrabold text-xs inline-flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 cursor-pointer'
                    : 'min-h-[38px] px-3.5 py-2 rounded-xl bg-gold-500 hover:bg-gold-400 text-royal-950 font-extrabold text-xs shadow-sm inline-flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 cursor-pointer';

    return `
        <button
            type="button"
            data-upost-open-add="${escapeHtml(folderKey)}"
            data-upost-folder-label="${escapeHtml(folderLabel)}"
            class="${cls}"
            title="இந்தப் பெட்டகத்தில் புதிய பதிவு சேர் (Admin PIN)"
        >
            <i class="fa-solid fa-plus"></i>
            <span>${escapeHtml(label)}</span>
        </button>
    `;
}

function buildSinglePostCardHtml(post: UniversalFolderPost): string {
    const safeId = escapeHtml(post.id);
    const hasAttachment = Boolean(post.attachmentUrl && post.attachmentUrl.trim());
    const metaParts: string[] = [];
    if (post.date) metaParts.push(post.date);
    if (hasAttachment) metaParts.push(post.fileType || 'Attachment');
    else metaParts.push('குறிப்பு / பதிவு');

    return `
        <article class="bg-white rounded-2xl border border-slate-200 hover:border-gold-500/90 p-4 sm:p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-3.5">
            <div class="space-y-2">
                <div class="flex items-start justify-between gap-2">
                    <p class="text-[11px] font-bold text-slate-500 truncate">
                        ${escapeHtml(metaParts.join(' · '))}
                    </p>
                    <div class="flex items-center gap-1 shrink-0">
                        <button
                            type="button"
                            data-upost-edit="${safeId}"
                            class="w-7 h-7 rounded-lg bg-amber-50 hover:bg-royal-900 text-amber-800 hover:text-gold-400 border border-amber-200 flex items-center justify-center text-[11px] transition-colors cursor-pointer"
                            title="திருத்து (Edit)"
                            aria-label="Edit item"
                        >
                            <i class="fa-solid fa-pen"></i>
                        </button>
                        <button
                            type="button"
                            data-upost-delete="${safeId}"
                            class="w-7 h-7 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 flex items-center justify-center text-[11px] transition-colors cursor-pointer"
                            title="நீக்கு (Delete)"
                            aria-label="Delete item"
                        >
                            <i class="fa-solid fa-trash-can"></i>
                        </button>
                    </div>
                </div>

                <div>
                    <h4 class="text-sm sm:text-base font-extrabold text-royal-950 leading-snug break-words">
                        ${escapeHtml(post.heading)}
                    </h4>
                    ${
                        post.subHeading
                            ? `<p class="text-xs font-bold text-amber-800 mt-0.5 break-words">${escapeHtml(post.subHeading)}</p>`
                            : ''
                    }
                </div>

                ${
                    post.matter
                        ? `<div class="pt-1 text-xs sm:text-sm text-slate-700 font-medium leading-relaxed whitespace-pre-line break-words">${escapeHtml(post.matter)}</div>`
                        : ''
                }
            </div>

            ${(() => {
                const shareSiteUrl = 'https://senthil-kanitha-koodam-1.ai.studio/';
                const waText = encodeURIComponent(
                    `📚 செந்தில் கணிதக் கூடம் (${post.folderLabel})\n📌 ${post.heading}${post.subHeading ? `\n${post.subHeading}` : ''}\n🔗 இலவசமாகப் பார்க்க / பதிவிறக்க: ${shareSiteUrl}`
                );
                return `
                    <div class="pt-3 border-t border-slate-100 space-y-2">
                        ${
                            hasAttachment
                                ? `<div class="flex items-center gap-2">
                                       <button
                                           type="button"
                                           data-upost-view="${safeId}"
                                           class="flex-1 min-h-[38px] py-2 px-3 rounded-xl bg-royal-900 hover:bg-royal-800 text-gold-400 font-extrabold text-xs shadow-xs inline-flex items-center justify-center gap-1.5 transition-all whitespace-nowrap cursor-pointer"
                                       >
                                           <i class="fa-solid fa-eye"></i>
                                           <span>View (பார்)</span>
                                       </button>
                                       <button
                                           type="button"
                                           data-upost-download="${safeId}"
                                           class="flex-1 min-h-[38px] py-2 px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs shadow-xs inline-flex items-center justify-center gap-1.5 transition-all whitespace-nowrap cursor-pointer"
                                       >
                                           <i class="fa-solid fa-download"></i>
                                           <span>Download</span>
                                       </button>
                                   </div>`
                                : ''
                        }
                        <div class="flex items-center gap-2">
                            <a
                                href="https://api.whatsapp.com/send?text=${waText}"
                                target="_blank"
                                rel="noopener noreferrer"
                                class="flex-1 min-h-[34px] py-1.5 px-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-600 text-emerald-800 hover:text-white border border-emerald-200 font-extrabold text-[11px] inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                                title="WhatsApp-இல் பகிர்க"
                            >
                                <i class="fa-brands fa-whatsapp text-sm"></i>
                                <span>WhatsApp பகிர்</span>
                            </a>
                            <button
                                type="button"
                                data-upost-copy-link="${safeId}"
                                class="min-h-[34px] py-1.5 px-2.5 rounded-xl bg-slate-50 hover:bg-royal-900 text-royal-900 hover:text-gold-400 border border-slate-200 font-extrabold text-[11px] inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                                title="இணைப்பை நகலெடு (Copy Link)"
                            >
                                <i class="fa-solid fa-link text-[11px]"></i>
                                <span>நகலெடு</span>
                            </button>
                        </div>
                    </div>
                `;
            })()}
        </article>
    `;
}

function buildFolderBlockHtml(
    folderKey: string,
    folderLabel: string,
    options?: {
        compact?: boolean;
        showHeaderWhenEmpty?: boolean;
        buttonLabel?: string;
        headingText?: string;
        accent?: 'royal' | 'emerald' | 'amber' | 'indigo' | 'teal';
    }
): string {
    const list = getPostsByFolder(folderKey);
    const compact = Boolean(options?.compact);
    const showHeaderWhenEmpty = options?.showHeaderWhenEmpty !== false;
    const btnLabel = options?.buttonLabel || 'புதிய பதிவு சேர் (+ Add / Upload)';

    if (list.length === 0 && !showHeaderWhenEmpty) {
        return '';
    }

    const headerBarBg =
        options?.accent === 'emerald'
            ? 'bg-emerald-50/70 border-emerald-200/80'
            : options?.accent === 'amber'
                ? 'bg-amber-50/70 border-amber-200/80'
                : options?.accent === 'indigo'
                    ? 'bg-indigo-50/70 border-indigo-200/80'
                    : options?.accent === 'teal'
                        ? 'bg-teal-50/70 border-teal-200/80'
                        : 'bg-slate-50 border-slate-200';

    const titleText =
        options?.headingText ||
        (list.length > 0
            ? `கூடுதல் பதிவுகள் & கோப்புகள் (${list.length})`
            : 'இந்தப் பெட்டகத்தில் புதிய பதிவு / கோப்பு சேர்க்க');

    return `
        <div class="${compact ? 'mt-3' : 'mt-4'} space-y-3" data-upost-rendered-block="${escapeHtml(folderKey)}">
            <div class="px-3.5 py-2.5 rounded-2xl ${headerBarBg} border flex flex-wrap items-center justify-between gap-2.5">
                <div class="flex items-center gap-2 min-w-0">
                    <i class="fa-solid fa-folder-plus text-royal-900 text-sm shrink-0"></i>
                    <div class="min-w-0">
                        <p class="text-xs font-extrabold text-royal-950 truncate">${escapeHtml(titleText)}</p>
                        <p class="text-[11px] font-medium text-slate-600 truncate">
                            தலைப்பு · துணைத் தலைப்பு · விவரம் / மேட்டர் · View / Download கோப்பு
                        </p>
                    </div>
                </div>
                ${buildAddButtonHtml(folderKey, folderLabel, btnLabel, list.length > 0 ? 'royal' : 'gold')}
            </div>

            ${
                list.length > 0
                    ? `<div class="grid grid-cols-1 ${compact ? '' : 'md:grid-cols-2'} gap-3.5">
                           ${list.map(buildSinglePostCardHtml).join('')}
                       </div>`
                    : ''
            }
        </div>
    `;
}

// =============================================================================
// Static Slot Auto-Mounting Across ALL HTML Sections & Portal Boxes
// =============================================================================
function mountAllStaticSlots(): void {
    const slots = document.querySelectorAll<HTMLElement>('[data-skk-folder-slot]');
    slots.forEach(slot => {
        const key = slot.getAttribute('data-skk-folder-slot') || '';
        const label = slot.getAttribute('data-skk-folder-label') || key;
        const compact = slot.getAttribute('data-skk-folder-compact') === 'true';
        const accent = (slot.getAttribute('data-skk-folder-accent') as 'royal' | 'emerald' | 'amber' | 'indigo' | 'teal') || 'royal';
        const hideEmpty = slot.getAttribute('data-skk-folder-hide-empty') === 'true';
        if (!key) return;
        slot.innerHTML = buildFolderBlockHtml(key, label, {
            compact,
            accent,
            showHeaderWhenEmpty: !hideEmpty
        });
    });
}

// =============================================================================
// Complete All-Folders Catalog & Admin Panel Unified Uploader (#admin-universal-folder-section)
// =============================================================================
function buildCompleteFolderCatalog(): FolderCatalogGroup[] {
    // 1. Dynamic GO folders
    const goOptions: FolderCatalogOption[] = [
        { key: 'GO::ALL', label: 'அரசு ஆணைகள் — பொது (All G.O. Portal)' }
    ];
    try {
        const rawGo = localStorage.getItem('skk_go_folders_v1');
        const goFolders = rawGo ? (JSON.parse(rawGo) as Array<{ id: string; name: string; parentId?: string }>) : [];
        const mains = goFolders.filter(f => !f.parentId);
        if (mains.length > 0) {
            mains.forEach(m => {
                goOptions.push({ key: `GO::${m.id}`, label: `G.O. › ${m.name}` });
                goFolders
                    .filter(s => s.parentId === m.id)
                    .forEach(s => {
                        goOptions.push({ key: `GO::${m.id}::${s.id}`, label: `G.O. › ${m.name} › ${s.name}` });
                    });
            });
        } else {
            goOptions.push(
                { key: 'GO::teachers', label: 'G.O. › ஆசிரியர்களுக்கு மட்டும் (Teachers Only)' },
                { key: 'GO::students', label: 'G.O. › மாணவர்களுக்கு மட்டும் (Students Only)' },
                { key: 'GO::govt-employees', label: 'G.O. › அரசு ஊழியர்களுக்கு மட்டும் (Govt Employees Only)' },
                { key: 'GO::general-go', label: 'G.O. › மற்றவை / பொது அரசாணைகள் (General G.O.)' }
            );
        }
    } catch {
        // fallback defaults above
    }

    // 2. Dynamic GK folders
    const gkOptions: FolderCatalogOption[] = [
        { key: 'GK::ROOT', label: 'GK (பொது அறிவு) — முதன்மைப் பெட்டகம்' }
    ];
    try {
        const rawGk = localStorage.getItem('skk_gk_folder_tree_v1');
        type SimpleGk = { id: string; titleTa: string; children?: SimpleGk[] };
        const walkGk = (nodes: SimpleGk[], trail: string[]) => {
            nodes.forEach(n => {
                const path = [...trail, n.titleTa];
                gkOptions.push({ key: `GK::${n.id}`, label: `GK › ${path.join(' › ')}` });
                if (Array.isArray(n.children) && n.children.length > 0) {
                    walkGk(n.children, path);
                }
            });
        };
        if (rawGk) {
            const tree = JSON.parse(rawGk) as SimpleGk[];
            if (Array.isArray(tree) && tree.length > 0) walkGk(tree, []);
        }
    } catch {
        // ignore
    }
    if (gkOptions.length === 1) {
        [
            ['gk-india', 'இந்தியா (India)'],
            ['gk-india-tn', 'இந்தியா › தமிழ்நாடு'],
            ['gk-india-tn-theni', 'இந்தியா › தமிழ்நாடு › தேனி'],
            ['gk-india-tn-madurai', 'இந்தியா › தமிழ்நாடு › மதுரை'],
            ['gk-india-tn-chennai', 'இந்தியா › தமிழ்நாடு › சென்னை'],
            ['gk-world', 'உலகம் (World)'],
            ['gk-history', 'ஹிஸ்டரி (History)'],
            ['gk-geography', 'ஜியோகிராபி (Geography)'],
            ['gk-economics', 'எகனாமிக்ஸ் (Economics)'],
            ['gk-civics', 'சிவிக்ஸ் (Civics)'],
            ['gk-physics', 'பிசிக்ஸ் (Physics)'],
            ['gk-chemistry', 'கெமிஸ்ட்ரி (Chemistry)'],
            ['gk-botany', 'பாட்டனி (Botany)'],
            ['gk-zoology', 'ஜூவாலஜி (Zoology)']
        ].forEach(([id, lbl]) => gkOptions.push({ key: `GK::${id}`, label: `GK › ${lbl}` }));
    }

    // 3. Dynamic Mathematicians
    const mathOptions: FolderCatalogOption[] = [
        { key: 'MATHEMATICIANS::ROOT', label: 'கணித அறிஞர்கள் (Mathematicians) — பொது' }
    ];
    try {
        const rawMath = localStorage.getItem('skk_mathematicians_v1');
        const list = rawMath ? (JSON.parse(rawMath) as Array<{ id: string; nameTa: string }>) : [];
        const items = list.filter(
            m => m && m.id !== 'math-srinivasa-ramanujan' && !/ராமானுஜ|இராமானுஜ|ramanuj/i.test(m.nameTa || '')
        );
        items.forEach(m => {
            mathOptions.push(
                { key: `MATH::${m.id}::biography`, label: `கணித அறிஞர் › ${m.nameTa} › வாழ்க்கை வரலாறு` },
                { key: `MATH::${m.id}::discoveries`, label: `கணித அறிஞர் › ${m.nameTa} › முக்கிய கண்டுபிடிப்புகள்` },
                { key: `MATH::${m.id}::anecdotes`, label: `கணித அறிஞர் › ${m.nameTa} › சுவாரஸ்ய நிகழ்வுகள்` },
                { key: `MATH::${m.id}::gallery`, label: `கணித அறிஞர் › ${m.nameTa} › புகைப்படம் & குறிப்புகள்` }
            );
        });
    } catch {
        // ignore
    }

    return [
        {
            groupLabel: '1. அரசு ஆணைகள் (Government Orders / G.O.)',
            options: goOptions
        },
        {
            groupLabel: '2. கணிதப் பள்ளித் தேர்வுகள் (School Exams)',
            options: [
                { key: 'SCHOOL_EXAMS::ROOT', label: 'கணிதப் பள்ளித் தேர்வுகள் — பொது' },
                { key: 'SCHOOL_EXAMS::MID1', label: '1. முதல் இடைப் பருவத் தேர்வு (First Mid-Term)' },
                { key: 'SCHOOL_EXAMS::QUARTERLY', label: '2. காலாண்டுத் தேர்வு (Quarterly Exam)' },
                { key: 'SCHOOL_EXAMS::MID2', label: '3. இரண்டாம் இடைப் பருவத் தேர்வு (Second Mid-Term)' },
                { key: 'SCHOOL_EXAMS::HALF_YEARLY', label: '4. அரையாண்டுத் தேர்வு (Half-Yearly Exam)' },
                { key: 'SCHOOL_EXAMS::MID3', label: '5. மூன்றாம் இடைப் பருவத் தேர்வு (Third Mid-Term)' },
                { key: 'SCHOOL_EXAMS::REV1', label: '6. திருப்புதல் தேர்வு - 1 (Revision Exam 1)' },
                { key: 'SCHOOL_EXAMS::REV2', label: '7. திருப்புதல் தேர்வு - 2 (Revision Exam 2)' },
                { key: 'SCHOOL_EXAMS::REV3', label: '8. திருப்புதல் தேர்வு - 3 (Revision Exam 3)' }
            ]
        },
        {
            groupLabel: '3. மாதத் தேர்வுகள் (Monthly Exams — Jan to Dec)',
            options: [
                { key: 'MONTHLY_EXAMS::ROOT', label: 'மாதத் தேர்வுகள் — பொது' },
                { key: 'MONTHLY_EXAMS::JAN', label: 'ஜனவரி (January) மாதத் தேர்வு' },
                { key: 'MONTHLY_EXAMS::FEB', label: 'பிப்ரவரி (February) மாதத் தேர்வு' },
                { key: 'MONTHLY_EXAMS::MAR', label: 'மார்ச் (March) மாதத் தேர்வு' },
                { key: 'MONTHLY_EXAMS::APR', label: 'ஏப்ரல் (April) மாதத் தேர்வு' },
                { key: 'MONTHLY_EXAMS::MAY', label: 'மே (May) மாதத் தேர்வு' },
                { key: 'MONTHLY_EXAMS::JUN', label: 'ஜூன் (June) மாதத் தேர்வு' },
                { key: 'MONTHLY_EXAMS::JUL', label: 'ஜூலை (July) மாதத் தேர்வு' },
                { key: 'MONTHLY_EXAMS::AUG', label: 'ஆகஸ்ட் (August) மாதத் தேர்வு' },
                { key: 'MONTHLY_EXAMS::SEP', label: 'செப்டம்பர் (September) மாதத் தேர்வு' },
                { key: 'MONTHLY_EXAMS::OCT', label: 'அக்டோபர் (October) மாதத் தேர்வு' },
                { key: 'MONTHLY_EXAMS::NOV', label: 'நவம்பர் (November) மாதத் தேர்வு' },
                { key: 'MONTHLY_EXAMS::DEC', label: 'டிசம்பர் (December) மாதத் தேர்வு' }
            ]
        },
        {
            groupLabel: '4. பொது அறிவு (General Knowledge — GK)',
            options: gkOptions
        },
        {
            groupLabel: '5. லெசன் பிளான் (LESSON PLAN)',
            options: [
                { key: 'LESSON_PLAN::TAMIL', label: 'லெசன் பிளான் › தமிழ் மீடியம் (Tamil Medium)' },
                { key: 'LESSON_PLAN::ENGLISH', label: 'லெசன் பிளான் › இங்கிலீஷ் மீடியம் (English Medium)' }
            ]
        },
        {
            groupLabel: '6. மேத்ஸ் ஃபார்முலா புக் (Maths Formula Book)',
            options: [
                { key: 'MFB::CLASS-6::TAMIL', label: 'Formula Book › Class 6 › தமிழ் மீடியம்' },
                { key: 'MFB::CLASS-6::ENGLISH', label: 'Formula Book › Class 6 › English Medium' },
                { key: 'MFB::CLASS-7::TAMIL', label: 'Formula Book › Class 7 › தமிழ் மீடியம்' },
                { key: 'MFB::CLASS-7::ENGLISH', label: 'Formula Book › Class 7 › English Medium' },
                { key: 'MFB::CLASS-8::TAMIL', label: 'Formula Book › Class 8 › தமிழ் மீடியம்' },
                { key: 'MFB::CLASS-8::ENGLISH', label: 'Formula Book › Class 8 › English Medium' },
                { key: 'MFB::CLASS-9::TAMIL', label: 'Formula Book › Class 9 › தமிழ் மீடியம்' },
                { key: 'MFB::CLASS-9::ENGLISH', label: 'Formula Book › Class 9 › English Medium' },
                { key: 'MFB::CLASS-10::TAMIL', label: 'Formula Book › Class 10 › தமிழ் மீடியம்' },
                { key: 'MFB::CLASS-10::ENGLISH', label: 'Formula Book › Class 10 › English Medium' },
                { key: 'MFB::CLASS-11::TAMIL', label: 'Formula Book › Class 11 › தமிழ் மீடியம்' },
                { key: 'MFB::CLASS-11::ENGLISH', label: 'Formula Book › Class 11 › English Medium' },
                { key: 'MFB::CLASS-12::TAMIL', label: 'Formula Book › Class 12 › தமிழ் மீடியம்' },
                { key: 'MFB::CLASS-12::ENGLISH', label: 'Formula Book › Class 12 › English Medium' },
                { key: 'MFB::TNPSC-G1::TAMIL', label: 'Formula Book › TNPSC Group 1 › தமிழ் மீடியம்' },
                { key: 'MFB::TNPSC-G1::ENGLISH', label: 'Formula Book › TNPSC Group 1 › English Medium' },
                { key: 'MFB::TNPSC-G2::TAMIL', label: 'Formula Book › TNPSC Group 2/2A › தமிழ் மீடியம்' },
                { key: 'MFB::TNPSC-G2::ENGLISH', label: 'Formula Book › TNPSC Group 2/2A › English Medium' },
                { key: 'MFB::TNPSC-G3::TAMIL', label: 'Formula Book › TNPSC Group 3 › தமிழ் மீடியம்' },
                { key: 'MFB::TNPSC-G3::ENGLISH', label: 'Formula Book › TNPSC Group 3 › English Medium' },
                { key: 'MFB::TNPSC-G4::TAMIL', label: 'Formula Book › TNPSC Group 4 › தமிழ் மீடியம்' },
                { key: 'MFB::TNPSC-G4::ENGLISH', label: 'Formula Book › TNPSC Group 4 › English Medium' },
                { key: 'MFB::TET-P1::TAMIL', label: 'Formula Book › TET Paper 1 › தமிழ் மீடியம்' },
                { key: 'MFB::TET-P1::ENGLISH', label: 'Formula Book › TET Paper 1 › English Medium' },
                { key: 'MFB::TET-P2::TAMIL', label: 'Formula Book › TET Paper 2 › தமிழ் மீடியம்' },
                { key: 'MFB::TET-P2::ENGLISH', label: 'Formula Book › TET Paper 2 › English Medium' }
            ]
        },
        {
            groupLabel: '7. கணித அறிஞர்கள் (Mathematicians)',
            options: mathOptions
        },
        {
            groupLabel: '8. TNPSC & TN TET தேர்வுகள்',
            options: [
                { key: 'PORTAL::TNPSC-GROUP-1', label: 'TNPSC › குரூப் 1 (Group 1)' },
                { key: 'PORTAL::TNPSC-GROUP-2', label: 'TNPSC › குரூப் 2 & 2A (Group 2/2A)' },
                { key: 'PORTAL::TNPSC-GROUP-4', label: 'TNPSC › குரூப் 4 & VAO (Group 4)' },
                { key: 'PORTAL::TNPSC-MATHS-GS', label: 'TNPSC › கணிதம் & பொது அறிவு (Maths & GS)' },
                { key: 'TNPSC_MATHS_BOX', label: 'TNPSC Maths PDF பெட்டகம்' },
                { key: 'PORTAL::TET-1-MATHS', label: 'TN TET Paper 1 — கணிதம் (Tab)' },
                { key: 'TET1_MATHS', label: 'TN TET Paper 1 — கணிதம் (PDF பெட்டகம்)' },
                { key: 'PORTAL::TET-1-PSYCHOLOGY', label: 'TN TET Paper 1 — உளவியல் (Tab)' },
                { key: 'TET1_CDP', label: 'TN TET Paper 1 — உளவியல் (PDF பெட்டகம்)' },
                { key: 'PORTAL::TET-2-MATHS', label: 'TN TET Paper 2 — கணிதம் (Tab)' },
                { key: 'TET2_MATHS', label: 'TN TET Paper 2 — கணிதம் (PDF பெட்டகம்)' },
                { key: 'PORTAL::TET-2-PSYCHOLOGY', label: 'TN TET Paper 2 — உளவியல் (Tab)' },
                { key: 'TET2_CDP', label: 'TN TET Paper 2 — உளவியல் (PDF பெட்டகம்)' }
            ]
        },
        {
            groupLabel: '9. Software & Tools (ஆசிரியர்கள் / மாணவர்கள் / பிறர்)',
            options: [
                { key: 'SOFTWARE_TOOLS::TEACHERS', label: 'Software & Tools › ஆசிரியர்களுக்கு (For Teachers)' },
                { key: 'SOFTWARE_TOOLS::STUDENTS', label: 'Software & Tools › மாணவர்களுக்கு (For Students)' },
                { key: 'SOFTWARE_TOOLS::OTHERS', label: 'Software & Tools › பிற பயனர்களுக்கு (For Others)' }
            ]
        },
        {
            groupLabel: '10. வகுப்புகள் 6 முதல் 12 பாடக்குறிப்புகள் (Classes 6–12)',
            options: [
                { key: 'PORTAL::CLASS-6', label: '6-ஆம் வகுப்பு (Class 6 Maths)' },
                { key: 'PORTAL::CLASS-7', label: '7-ஆம் வகுப்பு (Class 7 Maths)' },
                { key: 'PORTAL::CLASS-8', label: '8-ஆம் வகுப்பு (Class 8 Maths)' },
                { key: 'PORTAL::CLASS-9', label: '9-ஆம் வகுப்பு (Class 9 Maths)' },
                { key: 'PORTAL::CLASS-10', label: '10-ஆம் வகுப்பு (Class 10 Maths — பொது)' },
                { key: 'STD10_TAMIL', label: '10-ஆம் வகுப்பு — தமிழ் மீடியம் (Std 10 Tamil)' },
                { key: 'STD10_ENGLISH', label: '10-ஆம் வகுப்பு — ஆங்கில மீடியம் (Std 10 English)' },
                { key: 'PORTAL::CLASS-11', label: '11-ஆம் வகுப்பு (Class 11 Maths)' },
                { key: 'PORTAL::CLASS-12', label: '12-ஆம் வகுப்பு (Class 12 Maths — பொது)' },
                { key: 'STD12_MATHS', label: '12-ஆம் வகுப்பு கணிதப் பெட்டகம் (Std 12 Maths Box)' },
                { key: 'FORMULA_BOOK_BOX', label: 'சூத்திரக் கையேடு பெட்டகம் (Quick Formula Box)' },
                { key: 'PORTAL::ANNOUNCEMENTS', label: 'முக்கிய அறிவிப்புகள் & அரசாணைகள் (Announcements)' }
            ]
        },
        {
            groupLabel: '11. பிற பிரிவுகள் & சிறப்புப் பெட்டகங்கள் (All Other Sections)',
            options: [
                { key: 'MORNING_ASSEMBLY', label: 'காலை இறைவணக்கக் கூட்டம் (Morning Assembly)' },
                { key: 'STUDENTS_CLUB', label: 'மாணவர் மன்றம் (Students Club)' },
                { key: 'CAREER_GUIDANCE', label: 'உயர்கல்வி & வேலைவாய்ப்பு வழிகாட்டி (Career Guidance)' },
                { key: 'SPIRITUAL_THOUGHTS', label: 'ஆன்மீகச் சிந்தனைகள் (Spiritual Thoughts)' },
                { key: 'DAILY_POSTERS', label: 'தினசரி கணித போஸ்டர்கள் (Daily Maths Posters)' },
                { key: 'MATHS_QUIZ', label: 'ஆன்லைன் கணித வினாடி-வினா (Online Maths Quiz)' },
                { key: 'TEACHERS_FORMS', label: 'ஆசிரியர் படிவங்கள் (Teachers Forms)' },
                { key: 'USEFUL_WEBSITES', label: 'பயனுள்ள இணையதளங்கள் (Useful Websites)' },
                { key: 'SPECIAL::STUDENTS-ONLY', label: 'சிறப்புப் பெட்டகம் › மாணவர்களுக்கு மட்டும் (Students Only)' },
                { key: 'SPECIAL::TEACHERS-ONLY', label: 'சிறப்புப் பெட்டகம் › ஆசிரியர்களுக்கு மட்டும் (Teachers Only)' },
                { key: 'SPECIAL::GOVT-EMPLOYEES-ONLY', label: 'சிறப்புப் பெட்டகம் › அரசு அலுவலர்களுக்கு மட்டும்' },
                { key: 'SPECIAL::GO', label: 'சிறப்புப் பெட்டகம் › அரசு ஆணைகள் (Special G.O.)' },
                { key: 'SPECIAL::ANNOUNCEMENTS', label: 'சிறப்புப் பெட்டகம் › தினசரி முக்கிய அறிவிப்புகள்' }
            ]
        }
    ];
}

function populateAdminFolderSelect(): void {
    const sel = document.getElementById('admin-upost-folder-select') as HTMLSelectElement | null;
    if (!sel) return;
    const prev = sel.value;
    const groups = buildCompleteFolderCatalog();
    sel.innerHTML = groups
        .map(
            g => `
                <optgroup label="${escapeHtml(g.groupLabel)}">
                    ${g.options
                        .map(
                            opt => `<option value="${escapeHtml(opt.key)}" data-label="${escapeHtml(opt.label)}">${escapeHtml(opt.label)}</option>`
                        )
                        .join('')}
                </optgroup>
            `
        )
        .join('');
    if (prev && Array.from(sel.options).some(o => o.value === prev)) {
        sel.value = prev;
    }
}

function renderAdminUniversalManageList(): void {
    const listEl = document.getElementById('admin-upost-manage-list');
    const sel = document.getElementById('admin-upost-folder-select') as HTMLSelectElement | null;
    if (!listEl) return;

    const filterKey = sel?.value || '';
    const matching = filterKey ? getPostsByFolder(filterKey) : posts.slice(0, 12);
    const totalEl = document.getElementById('admin-upost-total-count');
    if (totalEl) totalEl.textContent = `${posts.length} மொத்தப் பதிவுகள் · இந்தப் பெட்டகத்தில் ${matching.length}`;

    if (matching.length === 0) {
        listEl.innerHTML = `<p class="text-[11px] font-semibold text-slate-500 text-center py-3">இந்தப் பெட்டகத்தில் இன்னும் கூடுதல் பதிவுகள் இல்லை. மேலே உள்ள படிவத்தின் மூலம் சேர்க்கலாம்.</p>`;
        return;
    }

    listEl.innerHTML = matching
        .map(
            p => `
                <div class="p-2.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-2 text-xs">
                    <div class="min-w-0 flex-1">
                        <p class="font-extrabold text-royal-950 truncate">${escapeHtml(p.heading)}</p>
                        <p class="text-[11px] text-slate-500 font-medium truncate">
                            ${p.subHeading ? `${escapeHtml(p.subHeading)} · ` : ''}${escapeHtml(p.date)}${p.attachmentUrl ? ' · கோப்பு இணைக்கப்பட்டது' : ''}
                        </p>
                    </div>
                    <div class="flex items-center gap-1 shrink-0">
                        <button type="button" data-upost-edit="${escapeHtml(p.id)}" class="px-2 py-1 rounded-lg bg-amber-50 hover:bg-royal-900 text-amber-800 hover:text-gold-400 border border-amber-200 font-bold text-[11px] cursor-pointer" title="Edit">
                            <i class="fa-solid fa-pen"></i>
                        </button>
                        <button type="button" data-upost-delete="${escapeHtml(p.id)}" class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 font-bold text-[11px] cursor-pointer" title="Delete">
                            <i class="fa-solid fa-trash-can"></i>
                        </button>
                    </div>
                </div>
            `
        )
        .join('');
}

function initAdminUniversalUploader(): void {
    const form = document.getElementById('admin-universal-folder-form') as HTMLFormElement | null;
    if (!form) return;

    populateAdminFolderSelect();
    renderAdminUniversalManageList();

    const sel = document.getElementById('admin-upost-folder-select') as HTMLSelectElement | null;
    sel?.addEventListener('change', () => {
        renderAdminUniversalManageList();
    });

    const fileInput = document.getElementById('admin-upost-file') as HTMLInputElement | null;
    fileInput?.addEventListener('change', () => {
        const picked = fileInput.files?.[0];
        const statusEl = document.getElementById('admin-upost-file-status');
        const headingEl = document.getElementById('admin-upost-heading') as HTMLInputElement | null;
        if (picked) {
            const sizeMb = (picked.size / (1024 * 1024)).toFixed(2);
            if (statusEl) statusEl.textContent = `தேர்ந்தெடுக்கப்பட்டது: ${picked.name} (${sizeMb} MB)`;
            if (headingEl && !headingEl.value.trim()) {
                headingEl.value = picked.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
            }
        } else if (statusEl) {
            statusEl.textContent = 'கோப்பு இணைப்பு விருப்பமானது (Optional).';
        }
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!isAdminUnlocked()) {
            requireAdmin(() => {
                showUpostToast('Admin திறக்கப்பட்டது! இப்போது சேமி பொத்தானை அழுத்தவும்.');
            });
            return;
        }

        const folderSelect = document.getElementById('admin-upost-folder-select') as HTMLSelectElement;
        const folderKey = folderSelect.value;
        const selectedOption = folderSelect.options[folderSelect.selectedIndex];
        const folderLabel = selectedOption?.getAttribute('data-label') || selectedOption?.textContent || folderKey;

        const heading = (document.getElementById('admin-upost-heading') as HTMLInputElement).value.trim();
        const subHeading = (document.getElementById('admin-upost-subheading') as HTMLInputElement).value.trim();
        const matter = (document.getElementById('admin-upost-matter') as HTMLTextAreaElement).value.trim();
        const urlText = (document.getElementById('admin-upost-url') as HTMLInputElement).value.trim();
        const localFile = (document.getElementById('admin-upost-file') as HTMLInputElement).files?.[0];
        const submitBtn = document.getElementById('admin-upost-submit-btn') as HTMLButtonElement;

        if (!folderKey || !heading) {
            showUpostToast('பெட்டகம் மற்றும் தலைப்பு (Heading) அவசியம்.', 'error');
            return;
        }

        const postId = `upost-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        let attachmentUrl: string | undefined;
        let fileName: string | undefined;
        let fileType: string | undefined;

        if (localFile) {
            submitBtn.disabled = true;
            try {
                attachmentUrl = await storeLocalFile(postId, localFile);
                fileName = localFile.name;
                fileType = detectFileType(localFile.name, '', localFile.type);
            } finally {
                submitBtn.disabled = false;
            }
        } else if (urlText) {
            attachmentUrl = urlText;
            fileType = detectFileType('', urlText, '');
        }

        posts.unshift({
            id: postId,
            folderKey,
            folderLabel,
            heading,
            subHeading: subHeading || undefined,
            matter: matter || undefined,
            attachmentUrl,
            fileName,
            fileType,
            date: formatTodayTa(),
            createdAt: Date.now()
        });

        savePosts(folderKey);
        const keepFolder = folderSelect.value;
        form.reset();
        folderSelect.value = keepFolder;
        const statusEl = document.getElementById('admin-upost-file-status');
        if (statusEl) statusEl.textContent = 'கோப்பு இணைப்பு விருப்பமானது (Optional).';
        showUpostToast(`"${folderLabel}" பெட்டகத்தில் பதிவு சேர்க்கப்பட்டது!`);
    });
}

// =============================================================================
// Document-Level Event Delegation (Works for ALL Static & Dynamic Views)
// =============================================================================
function bindGlobalDelegatedActions(): void {
    document.addEventListener('click', (e) => {
        const target = e.target as HTMLElement | null;
        if (!target) return;

        const addBtn = target.closest<HTMLElement>('[data-upost-open-add]');
        if (addBtn) {
            e.preventDefault();
            e.stopPropagation();
            const key = addBtn.getAttribute('data-upost-open-add') || '';
            const label = addBtn.getAttribute('data-upost-folder-label') || key;
            if (key) openUniversalAddModal(key, label);
            return;
        }

        const viewBtn = target.closest<HTMLElement>('[data-upost-view]');
        if (viewBtn) {
            e.preventDefault();
            e.stopPropagation();
            const id = viewBtn.getAttribute('data-upost-view') || '';
            if (id) void handleViewPostAttachment(id);
            return;
        }

        const dlBtn = target.closest<HTMLElement>('[data-upost-download]');
        if (dlBtn) {
            e.preventDefault();
            e.stopPropagation();
            const id = dlBtn.getAttribute('data-upost-download') || '';
            if (id) void handleDownloadPostAttachment(id);
            return;
        }

        const copyShareBtn = target.closest<HTMLElement>('[data-upost-copy-link]');
        if (copyShareBtn) {
            e.preventDefault();
            e.stopPropagation();
            const id = copyShareBtn.getAttribute('data-upost-copy-link') || '';
            const item = posts.find(p => p.id === id);
            if (!item) return;
            const shareText = `📚 செந்தில் கணிதக் கூடம் (${item.folderLabel}) — ${item.heading}\n🔗 https://senthil-kanitha-koodam-1.ai.studio/`;
            const hubApi = (window as unknown as {
                skkMasterHub?: { copyShareLink?: (title: string, url?: string, btn?: HTMLElement | null) => Promise<void> };
            }).skkMasterHub;
            if (hubApi?.copyShareLink) {
                void hubApi.copyShareLink(`${item.folderLabel}: ${item.heading}`, 'https://senthil-kanitha-koodam-1.ai.studio/', copyShareBtn);
            } else if (navigator.clipboard?.writeText) {
                void navigator.clipboard.writeText(shareText).then(() => {
                    showUpostToast('பகிர்வு இணைப்பு நகலெடுக்கப்பட்டது (Link Copied)!');
                });
            }
            return;
        }

        const editBtn = target.closest<HTMLElement>('[data-upost-edit]');
        if (editBtn) {
            e.preventDefault();
            e.stopPropagation();
            const id = editBtn.getAttribute('data-upost-edit') || '';
            const item = posts.find(p => p.id === id);
            if (item) openUniversalAddModal(item.folderKey, item.folderLabel, item.id);
            return;
        }

        const delBtn = target.closest<HTMLElement>('[data-upost-delete]');
        if (delBtn) {
            e.preventDefault();
            e.stopPropagation();
            const id = delBtn.getAttribute('data-upost-delete') || '';
            const item = posts.find(p => p.id === id);
            if (!item) return;
            requireAdmin(() => {
                openDeleteConfirmModal(
                    `"${item.heading}" என்ற பதிவை "${item.folderLabel}" பெட்டகத்திலிருந்து நீக்க விரும்புகிறீர்களா?`,
                    () => {
                        if (item.attachmentUrl?.startsWith('idb-upost://')) {
                            void deleteAttachmentBlob(item.attachmentUrl.replace('idb-upost://', ''));
                        }
                        const fk = item.folderKey;
                        posts = posts.filter(p => p.id !== item.id);
                        savePosts(fk);
                        showUpostToast(`நீக்கப்பட்டது: ${item.heading}`);
                    }
                );
            });
            return;
        }
    });
}

// =============================================================================
// Initialization & Global Registration
// =============================================================================
function initUniversalFolderPosts(): void {
    posts = loadPosts();
    ensureUniversalModalsExist();
    bindGlobalDelegatedActions();

    window.skkUniversalPosts = {
        openAddModal: openUniversalAddModal,
        getPostsByFolder,
        countByFolder,
        countByPrefix,
        buildFolderBlockHtml,
        buildAddButtonHtml,
        mountAllStaticSlots,
        refreshAdminUploader: () => {
            populateAdminFolderSelect();
            renderAdminUniversalManageList();
        },
        getAllPosts: () => [...posts]
    };

    mountAllStaticSlots();
    initAdminUniversalUploader();

    window.addEventListener('skk-admin-lock-change', () => {
        if (isAdminUnlocked() && pendingAdminAction) {
            const fn = pendingAdminAction;
            pendingAdminAction = null;
            fn();
        }
        mountAllStaticSlots();
        populateAdminFolderSelect();
        renderAdminUniversalManageList();
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initUniversalFolderPosts);
} else {
    initUniversalFolderPosts();
}
