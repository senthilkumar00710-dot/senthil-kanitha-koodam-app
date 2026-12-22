// =============================================================================
// GK (பொது அறிவு) — Standalone Animated 3D Main Folder with Smooth Collapsible
// Categories, Nested Sub-Folders, Short Notes, Dynamic "+" Add, & PDF Uploads
// =============================================================================

import gkFolderEmblemUrl from './assets/images/gk_folder_emblem_1797244761492.jpg';
import { downloadBrandedFile } from './download-branding';

export interface GkPdfFile {
    id: string;
    title: string;
    url: string; // https://... OR idb://<id> OR data:application/pdf;base64,...
    fileName?: string;
    type: string;
    date: string;
    description?: string;
    createdAt: number;
}

export interface GkNode {
    id: string;
    titleTa: string;
    titleEn?: string;
    icon?: string;
    note?: string;
    files: GkPdfFile[];
    children: GkNode[];
    isDefault?: boolean;
}

declare global {
    interface Window {
        isSkkAdminUnlocked?: () => boolean;
        openSkkAdminPinModal?: (autoOpenAdmin?: boolean) => void;
        openPdfPreviewModal?: (item: Record<string, unknown>, options?: Record<string, unknown>) => void;
        getGoogleDriveDownloadUrl?: (url: string) => string;
        skkGkOpenSection?: () => void;
    }
}

const GK_STORAGE_KEY = 'skk_gk_folder_tree_v1';
const GK_IDB_NAME = 'skk_gk_pdfs_db';
const GK_IDB_STORE = 'pdfs';

const DEFAULT_GK_TREE: GkNode[] = [
    {
        id: 'gk-india',
        titleTa: 'இந்தியா',
        titleEn: 'India',
        icon: 'fa-flag',
        note: 'இந்தியாவின் மாநிலங்கள், யூனியன் பிரதேசங்கள், தேசியச் சின்னங்கள், முக்கிய வரலாற்று மற்றும் பொது அறிவுத் தகவல்கள்.',
        isDefault: true,
        files: [],
        children: [
            {
                id: 'gk-india-tn',
                titleTa: 'தமிழ்நாடு',
                titleEn: 'Tamil Nadu',
                icon: 'fa-gopuram',
                note: 'தமிழ்நாட்டின் 38 மாவட்டங்கள், புவியியல், பண்பாடு, ஆறுகள், அணைகள் மற்றும் போட்டித் தேர்வுக்கான முக்கிய பொது அறிவுக் குறிப்புகள்.',
                isDefault: true,
                files: [],
                children: [
                    {
                        id: 'gk-india-tn-theni',
                        titleTa: 'தேனி',
                        titleEn: 'Theni',
                        icon: 'fa-location-dot',
                        note: 'தேனி மாவட்டம்: மேற்குத் தொடர்ச்சி மலை அடிவாரத்தில் அமைந்துள்ள இயற்கை வளம் மிகுந்த மாவட்டம். பெரியகுளம், வைகை அணை, மேகமலை, சுருளி அருவி, கம்பம் பள்ளத்தாக்கு ஆகியவை இதன் சிறப்பம்சங்கள்.',
                        isDefault: true,
                        files: [],
                        children: []
                    },
                    {
                        id: 'gk-india-tn-madurai',
                        titleTa: 'மதுரை',
                        titleEn: 'Madurai',
                        icon: 'fa-location-dot',
                        note: 'மதுரை: சங்கம் வளர்த்த மாநகர், தூங்கா நகரம், மீனாட்சி அம்மன் கோவில், வைகை ஆறு மற்றும் கீழடி அகழாய்வு தொடர்பான பொது அறிவுக் குறிப்புகள்.',
                        isDefault: true,
                        files: [],
                        children: []
                    },
                    {
                        id: 'gk-india-tn-chennai',
                        titleTa: 'சென்னை',
                        titleEn: 'Chennai',
                        icon: 'fa-location-dot',
                        note: 'சென்னை: தமிழ்நாட்டின் தலைநகரம், மெரினா கடற்கரை, புனித ஜார்ஜ் கோட்டை, கல்வி மற்றும் தொழில் மையம் பற்றிய முக்கிய குறிப்புகள்.',
                        isDefault: true,
                        files: [],
                        children: []
                    }
                ]
            }
        ]
    },
    {
        id: 'gk-world',
        titleTa: 'உலகம்',
        titleEn: 'World',
        icon: 'fa-earth-asia',
        note: 'உலக நாடுகள், தலைநகரங்கள், நாணயங்கள், சர்வதேச அமைப்புகள் (UN, WHO, UNESCO) மற்றும் உலக சாதனைகள்.',
        isDefault: true,
        files: [],
        children: []
    },
    {
        id: 'gk-history',
        titleTa: 'ஹிஸ்டரி',
        titleEn: 'History',
        icon: 'fa-landmark',
        note: 'சிந்து சமவெளி நாகரிகம், சங்க காலம், சோழர்-பாண்டியர்-சேரர் வரலாறு, இந்திய சுதந்திரப் போராட்டம் மற்றும் உலக வரலாற்று நிகழ்வுகள்.',
        isDefault: true,
        files: [],
        children: []
    },
    {
        id: 'gk-geography',
        titleTa: 'ஜியோகிராபி',
        titleEn: 'Geography',
        icon: 'fa-mountain-sun',
        note: 'சூரிய குடும்பம், புவியின் அமைப்பு, மலைகள், ஆறுகள், பருவமழை, மண் வகைகள் மற்றும் இந்திய / தமிழ்நாடு புவியியல்.',
        isDefault: true,
        files: [],
        children: []
    },
    {
        id: 'gk-economics',
        titleTa: 'எகனாமிக்ஸ்',
        titleEn: 'Economics',
        icon: 'fa-chart-line',
        note: 'இந்தியப் பொருளாதாரம், ஐந்தாண்டுத் திட்டங்கள், ரிசர்வ் வங்கி (RBI), வரி விதிப்பு, நிதி ஆயோக் மற்றும் பொருளாதாரத் திட்டங்கள்.',
        isDefault: true,
        files: [],
        children: []
    },
    {
        id: 'gk-civics',
        titleTa: 'சிவிக்ஸ்',
        titleEn: 'Civics',
        icon: 'fa-scale-balanced',
        note: 'இந்திய அரசியலமைப்பு, அடிப்படை உரிமைகள், பாராளுமன்றம், மாநில சட்டமன்றம், உள்ளாட்சி அமைப்புகள் மற்றும் தேர்தல் ஆணையம்.',
        isDefault: true,
        files: [],
        children: []
    },
    {
        id: 'gk-physics',
        titleTa: 'பிசிக்ஸ்',
        titleEn: 'Physics',
        icon: 'fa-atom',
        note: 'அளவீடுகள், இயக்க விதிகள், ஒளி, ஒலி, மின்சாரம், காந்தவியல், விண்வெளி அறிவியல் மற்றும் கண்டுபிடிப்புகள்.',
        isDefault: true,
        files: [],
        children: []
    },
    {
        id: 'gk-chemistry',
        titleTa: 'கெமிஸ்ட்ரி',
        titleEn: 'Chemistry',
        icon: 'fa-flask-vial',
        note: 'தனிமங்கள், சேர்மங்கள், அமிலம்-காரம்-உப்பு, தனிம வரிசை அட்டவணை மற்றும் அன்றாட வாழ்வில் வேதியியல்.',
        isDefault: true,
        files: [],
        children: []
    },
    {
        id: 'gk-botany',
        titleTa: 'பாட்டனி',
        titleEn: 'Botany',
        icon: 'fa-seedling',
        note: 'தாவரவியல், ஒளிச்சேர்க்கை, தாவர திசுக்கள், மரபியல், மருத்துவத் தாவரங்கள் மற்றும் சுற்றுச்சூழல் அறிவியல்.',
        isDefault: true,
        files: [],
        children: []
    },
    {
        id: 'gk-zoology',
        titleTa: 'ஜூவாலஜி',
        titleEn: 'Zoology',
        icon: 'fa-paw',
        note: 'விலங்கியல், மனித உடல் உறுப்பு மண்டலங்கள், இரத்த ஓட்டம், வைட்டமின்கள், நோய்கள் மற்றும் உயிரியல் வகைப்பாடு.',
        isDefault: true,
        files: [],
        children: []
    }
];

interface CategoryTheme {
    header: string;
    iconBg: string;
    borderOpen: string;
    tabStrip: string;
}

const CATEGORY_THEMES: Record<string, CategoryTheme> = {
    'gk-india': {
        header: 'from-[#1a183b] via-[#5c2c0e] to-royal-900',
        iconBg: 'bg-gradient-to-br from-amber-300 to-amber-500 text-royal-950',
        borderOpen: 'border-amber-400/90',
        tabStrip: 'bg-amber-400'
    },
    'gk-world': {
        header: 'from-[#072647] via-[#0b3c6e] to-royal-900',
        iconBg: 'bg-gradient-to-br from-sky-300 to-cyan-400 text-royal-950',
        borderOpen: 'border-sky-400/90',
        tabStrip: 'bg-sky-400'
    },
    'gk-history': {
        header: 'from-[#281b12] via-[#4a2f18] to-royal-950',
        iconBg: 'bg-gradient-to-br from-gold-300 to-gold-500 text-royal-950',
        borderOpen: 'border-gold-500/90',
        tabStrip: 'bg-gold-400'
    },
    'gk-geography': {
        header: 'from-[#062d26] via-[#0f4c41] to-[#0a3642]',
        iconBg: 'bg-gradient-to-br from-emerald-300 to-teal-400 text-royal-950',
        borderOpen: 'border-emerald-400/90',
        tabStrip: 'bg-emerald-400'
    },
    'gk-economics': {
        header: 'from-[#111a4a] via-royal-900 to-[#1e2d70]',
        iconBg: 'bg-gradient-to-br from-indigo-300 to-blue-400 text-royal-950',
        borderOpen: 'border-indigo-400/90',
        tabStrip: 'bg-indigo-400'
    },
    'gk-civics': {
        header: 'from-[#0d182d] via-royal-950 to-[#1e293b]',
        iconBg: 'bg-gradient-to-br from-gold-300 to-amber-400 text-royal-950',
        borderOpen: 'border-slate-400/90',
        tabStrip: 'bg-gold-400'
    },
    'gk-physics': {
        header: 'from-[#231047] via-[#3b1c73] to-royal-950',
        iconBg: 'bg-gradient-to-br from-violet-300 to-purple-400 text-royal-950',
        borderOpen: 'border-violet-400/90',
        tabStrip: 'bg-violet-400'
    },
    'gk-chemistry': {
        header: 'from-[#08303b] via-[#0e5263] to-[#0a2f4d]',
        iconBg: 'bg-gradient-to-br from-cyan-300 to-teal-400 text-royal-950',
        borderOpen: 'border-cyan-400/90',
        tabStrip: 'bg-cyan-400'
    },
    'gk-botany': {
        header: 'from-[#092e1c] via-[#14532d] to-[#0c3b2e]',
        iconBg: 'bg-gradient-to-br from-lime-300 to-emerald-400 text-royal-950',
        borderOpen: 'border-emerald-400/90',
        tabStrip: 'bg-lime-400'
    },
    'gk-zoology': {
        header: 'from-[#3b0d1e] via-[#6b1834] to-royal-950',
        iconBg: 'bg-gradient-to-br from-rose-300 to-pink-400 text-royal-950',
        borderOpen: 'border-rose-400/90',
        tabStrip: 'bg-rose-400'
    }
};

// =============================================================================
// IndexedDB helpers for storing uploaded local PDF blobs reliably
// =============================================================================
function openGkIdb(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
        if (typeof indexedDB === 'undefined') {
            reject(new Error('IndexedDB unavailable'));
            return;
        }
        const req = indexedDB.open(GK_IDB_NAME, 1);
        req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains(GK_IDB_STORE)) {
                db.createObjectStore(GK_IDB_STORE);
            }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB'));
    });
}

async function savePdfBlobToIdb(id: string, blob: Blob): Promise<void> {
    const db = await openGkIdb();
    await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(GK_IDB_STORE, 'readwrite');
        tx.objectStore(GK_IDB_STORE).put(blob, id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error || new Error('IDB write failed'));
    });
    db.close();
}

async function getPdfBlobFromIdb(id: string): Promise<Blob | null> {
    try {
        const db = await openGkIdb();
        const result = await new Promise<Blob | null>((resolve, reject) => {
            const tx = db.transaction(GK_IDB_STORE, 'readonly');
            const req = tx.objectStore(GK_IDB_STORE).get(id);
            req.onsuccess = () => resolve((req.result as Blob) || null);
            req.onerror = () => reject(req.error);
        });
        db.close();
        return result;
    } catch {
        return null;
    }
}

async function deletePdfBlobFromIdb(id: string): Promise<void> {
    try {
        const db = await openGkIdb();
        await new Promise<void>((resolve) => {
            const tx = db.transaction(GK_IDB_STORE, 'readwrite');
            tx.objectStore(GK_IDB_STORE).delete(id);
            tx.oncomplete = () => resolve();
            tx.onerror = () => resolve();
        });
        db.close();
    } catch {
        // ignore cleanup error
    }
}

// =============================================================================
// State & Helpers
// =============================================================================
let gkTree: GkNode[] = [];
const expandedNodeIds = new Set<string>(['gk-india', 'gk-india-tn']);
let isMainFolderOpen = true;
let gkSearchQuery = '';
let pendingAdminAction: (() => void) | null = null;
const activeBlobUrls = new Map<string, string>();

function cloneDefaultTree(): GkNode[] {
    return JSON.parse(JSON.stringify(DEFAULT_GK_TREE)) as GkNode[];
}

function loadGkTree(): GkNode[] {
    try {
        const raw = localStorage.getItem(GK_STORAGE_KEY);
        if (!raw) return cloneDefaultTree();
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed as GkNode[];
        }
    } catch {
        // fallback to default tree
    }
    return cloneDefaultTree();
}

function saveGkTree(): void {
    try {
        localStorage.setItem(GK_STORAGE_KEY, JSON.stringify(gkTree));
    } catch {
        showGkToast('சேமிப்பக இடம் நிரம்பியுள்ளது. சிறிய கோப்பு அல்லது Google Drive இணைப்பைப் பயன்படுத்தவும்.', 'error');
    }
}

function isGkAdminUnlocked(): boolean {
    return typeof window.isSkkAdminUnlocked === 'function' ? Boolean(window.isSkkAdminUnlocked()) : false;
}

function requireAdminThen(action: () => void): void {
    if (isGkAdminUnlocked()) {
        action();
        return;
    }
    pendingAdminAction = action;
    if (typeof window.openSkkAdminPinModal === 'function') {
        window.openSkkAdminPinModal(false);
    } else {
        showGkToast('தயவுசெய்து முதலில் Admin PIN உள்ளிடவும்.', 'error');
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

function findNodeAndPath(
    nodes: GkNode[],
    targetId: string,
    trail: GkNode[] = []
): { node: GkNode; path: GkNode[]; parentArray: GkNode[]; index: number } | null {
    for (let i = 0; i < nodes.length; i++) {
        const current = nodes[i];
        const nextTrail = [...trail, current];
        if (current.id === targetId) {
            return { node: current, path: nextTrail, parentArray: nodes, index: i };
        }
        if (current.children && current.children.length > 0) {
            const found = findNodeAndPath(current.children, targetId, nextTrail);
            if (found) return found;
        }
    }
    return null;
}

function countStats(node: GkNode): { subCount: number; fileCount: number } {
    let subCount = node.children.length;
    let fileCount = node.files.length;
    for (const child of node.children) {
        const c = countStats(child);
        subCount += c.subCount;
        fileCount += c.fileCount;
    }
    return { subCount, fileCount };
}

function collectAllFileIds(node: GkNode): string[] {
    const ids = node.files.filter(f => f.url.startsWith('idb://')).map(f => f.url.replace('idb://', ''));
    for (const child of node.children) {
        ids.push(...collectAllFileIds(child));
    }
    return ids;
}

function nodeMatchesSearch(node: GkNode, query: string): boolean {
    if (!query) return true;
    const q = query.toLowerCase();
    const selfHit =
        node.titleTa.toLowerCase().includes(q) ||
        (node.titleEn && node.titleEn.toLowerCase().includes(q)) ||
        (node.note && node.note.toLowerCase().includes(q)) ||
        node.files.some(
            f =>
                f.title.toLowerCase().includes(q) ||
                (f.description && f.description.toLowerCase().includes(q))
        );
    if (selfHit) return true;
    return node.children.some(child => nodeMatchesSearch(child, q));
}

function collectAllNodeIds(nodes: GkNode[], out: Set<string>): void {
    for (const n of nodes) {
        out.add(n.id);
        if (n.children.length > 0) collectAllNodeIds(n.children, out);
    }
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

function getSafeDownloadHref(url: string): string {
    if (typeof window.getGoogleDriveDownloadUrl === 'function') {
        return window.getGoogleDriveDownloadUrl(url);
    }
    return url;
}

async function resolvePlayablePdfUrl(file: GkPdfFile): Promise<string | null> {
    if (file.url.startsWith('idb://')) {
        const key = file.url.replace('idb://', '');
        const existing = activeBlobUrls.get(key);
        if (existing) return existing;
        const blob = await getPdfBlobFromIdb(key);
        if (!blob) return null;
        const blobUrl = URL.createObjectURL(blob);
        activeBlobUrls.set(key, blobUrl);
        return blobUrl;
    }
    return file.url;
}

function setMainFolderOpenState(open: boolean): void {
    isMainFolderOpen = open;
    const bodyEl = document.getElementById('gk-main-folder-body');
    const toggleBtn = document.getElementById('gk-main-folder-toggle-btn');
    const toggleLabel = document.getElementById('gk-main-toggle-label');

    if (bodyEl) {
        bodyEl.classList.toggle('gk-is-open', open);
    }
    if (toggleBtn) {
        toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        toggleBtn.classList.toggle('gk-main-toggle-open', open);
    }
    if (toggleLabel) {
        toggleLabel.textContent = open ? 'மூடு' : 'திற';
    }
}

// =============================================================================
// Toast Notification (Non-blocking, zero window.alert)
// =============================================================================
let toastTimer: number | null = null;
function showGkToast(message: string, variant: 'success' | 'error' = 'success'): void {
    let el = document.getElementById('skk-gk-toast');
    if (!el) {
        el = document.createElement('div');
        el.id = 'skk-gk-toast';
        el.className = 'fixed bottom-5 right-5 z-[120] max-w-sm px-4 py-3 rounded-2xl shadow-2xl border-2 text-xs sm:text-sm font-extrabold flex items-center gap-2.5 transition-all duration-300 opacity-0 translate-y-3 pointer-events-none';
        document.body.appendChild(el);
    }
    el.className =
        'fixed bottom-5 right-5 z-[120] max-w-sm px-4 py-3 rounded-2xl shadow-2xl border-2 text-xs sm:text-sm font-extrabold flex items-center gap-2.5 transition-all duration-300 ' +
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
// Modals Injection (Add/Edit Node Modal, Upload PDF Modal, Delete Confirm Modal)
// =============================================================================
function ensureGkModalsExist(): void {
    if (document.getElementById('gk-node-modal')) return;

    const modalWrapper = document.createElement('div');
    modalWrapper.innerHTML = `
        <!-- 1. Add / Edit GK Category or Sub-Heading Modal -->
        <div id="gk-node-modal" class="hidden fixed inset-0 z-[105] bg-royal-950/75 backdrop-blur-xs flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="gk-node-modal-title">
            <div class="bg-white rounded-3xl shadow-2xl border-2 border-gold-500 w-full max-w-lg overflow-hidden gk-reveal-in">
                <div class="bg-gradient-to-r from-royal-950 via-royal-900 to-royal-800 px-5 py-4 border-b-2 border-gold-500 flex items-center justify-between gap-3">
                    <div class="flex items-center gap-2.5 min-w-0">
                        <span class="w-9 h-9 rounded-xl bg-gold-500 text-royal-950 flex items-center justify-center text-base shrink-0">
                            <i id="gk-node-modal-icon" class="fa-solid fa-folder-plus"></i>
                        </span>
                        <h3 id="gk-node-modal-title" class="text-white font-extrabold text-sm sm:text-base truncate">புதிய தலைப்பு சேர்</h3>
                    </div>
                    <button type="button" id="gk-node-modal-close" class="w-9 h-9 rounded-xl bg-white/10 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer" aria-label="Close">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>
                <form id="gk-node-form" class="p-5 space-y-4">
                    <div id="gk-node-path-box" class="px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-royal-900 flex items-center gap-2">
                        <i class="fa-solid fa-folder-tree text-amber-700 shrink-0"></i>
                        <span id="gk-node-path-text" class="truncate">GK (பொது அறிவு)</span>
                    </div>
                    <div>
                        <label for="gk-node-title-ta" class="block text-xs font-extrabold text-royal-950 mb-1.5">தமிழ் தலைப்பு / பிரிவுப் பெயர் (Tamil Heading) *</label>
                        <input id="gk-node-title-ta" type="text" required placeholder="எ.கா: தமிழ்நாடு / தேனி / பெரியகுளம் / பொது அறிவு..." class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 focus:ring-2 focus:ring-royal-900/15 outline-none text-sm font-bold text-royal-950" />
                    </div>
                    <div>
                        <label for="gk-node-title-en" class="block text-xs font-extrabold text-slate-700 mb-1.5">ஆங்கிலத் தலைப்பு (English Subtitle — விருப்பம்)</label>
                        <input id="gk-node-title-en" type="text" placeholder="e.g. Tamil Nadu / Theni / Periyakulam" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 focus:ring-2 focus:ring-royal-900/15 outline-none text-sm font-english font-semibold text-slate-800" />
                    </div>
                    <div>
                        <label for="gk-node-note" class="block text-xs font-extrabold text-slate-700 mb-1.5">சிறு குறிப்பு / கதை / விளக்கம் (Short Note / Story — விருப்பம்)</label>
                        <textarea id="gk-node-note" rows="3" placeholder="இந்தத் தலைப்பு பற்றிய சுருக்கமான வரலாறு, குறிப்பு அல்லது தகவலை இங்கே எழுதலாம்..." class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 focus:ring-2 focus:ring-royal-900/15 outline-none text-sm font-medium text-slate-800 leading-relaxed"></textarea>
                    </div>
                    <div class="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                        <button type="button" id="gk-node-cancel-btn" class="min-h-[40px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm transition-colors cursor-pointer">ரத்து செய்</button>
                        <button type="submit" id="gk-node-submit-btn" class="min-h-[40px] px-5 py-2 rounded-xl bg-royal-900 hover:bg-royal-800 text-gold-400 font-extrabold text-xs sm:text-sm shadow inline-flex items-center gap-1.5 transition-all cursor-pointer">
                            <i class="fa-solid fa-check"></i>
                            <span>சேமி (Save)</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>

        <!-- 2. Upload / Link PDF Modal inside any GK Heading / Sub-Heading -->
        <div id="gk-pdf-modal" class="hidden fixed inset-0 z-[105] bg-royal-950/75 backdrop-blur-xs flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="gk-pdf-modal-title">
            <div class="bg-white rounded-3xl shadow-2xl border-2 border-gold-500 w-full max-w-lg overflow-hidden gk-reveal-in">
                <div class="bg-gradient-to-r from-emerald-950 via-teal-900 to-royal-900 px-5 py-4 border-b-2 border-gold-500 flex items-center justify-between gap-3">
                    <div class="flex items-center gap-2.5 min-w-0">
                        <span class="w-9 h-9 rounded-xl bg-gold-500 text-royal-950 flex items-center justify-center text-base shrink-0">
                            <i class="fa-solid fa-file-arrow-up"></i>
                        </span>
                        <h3 id="gk-pdf-modal-title" class="text-white font-extrabold text-sm sm:text-base truncate">GK PDF கோப்பு பதிவேற்று (Upload PDF)</h3>
                    </div>
                    <button type="button" id="gk-pdf-modal-close" class="w-9 h-9 rounded-xl bg-white/10 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer" aria-label="Close">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>
                <form id="gk-pdf-form" class="p-5 space-y-4">
                    <div class="px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-950 flex items-center gap-2">
                        <i class="fa-solid fa-folder-open text-emerald-700 shrink-0"></i>
                        <span id="gk-pdf-path-text" class="truncate">GK (பொது அறிவு)</span>
                    </div>
                    <div>
                        <label for="gk-pdf-title" class="block text-xs font-extrabold text-royal-950 mb-1.5">PDF தலைப்பு (Title) *</label>
                        <input id="gk-pdf-title" type="text" required placeholder="எ.கா: தேனி மாவட்ட பொது அறிவு வினா வங்கி PDF" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-emerald-800 focus:ring-2 focus:ring-emerald-800/15 outline-none text-sm font-bold text-royal-950" />
                    </div>
                    <div class="p-3.5 rounded-2xl bg-slate-50 border-2 border-dashed border-slate-300 space-y-2.5">
                        <label for="gk-pdf-file-input" class="block text-xs font-extrabold text-royal-900">
                            <i class="fa-solid fa-upload text-emerald-700 mr-1"></i>வழி 1: கணினி / மொபைலில் இருந்து PDF கோப்பைத் தேர்ந்தெடுக்கவும்
                        </label>
                        <input id="gk-pdf-file-input" type="file" accept=".pdf,application/pdf" class="block w-full text-xs text-slate-700 file:mr-3 file:py-2 file:px-3.5 file:rounded-xl file:border-0 file:text-xs file:font-extrabold file:bg-royal-900 file:text-gold-400 hover:file:bg-royal-800 cursor-pointer" />
                        <p id="gk-pdf-file-status" class="text-[11px] font-semibold text-slate-500">PDF கோப்பைத் தேர்ந்தெடுத்தால் தானாகவே சேமிக்கப்படும்.</p>
                    </div>
                    <div>
                        <label for="gk-pdf-url-input" class="block text-xs font-extrabold text-royal-900 mb-1.5">
                            <i class="fa-solid fa-link text-indigo-700 mr-1"></i>வழி 2: அல்லது Google Drive / PDF இணைப்பு (URL) ஒட்டவும்
                        </label>
                        <input id="gk-pdf-url-input" type="url" placeholder="https://drive.google.com/file/d/.../view" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-emerald-800 outline-none text-sm font-english text-slate-800" />
                    </div>
                    <div>
                        <label for="gk-pdf-desc-input" class="block text-xs font-extrabold text-slate-700 mb-1.5">சுருக்கக் குறிப்பு (Description — விருப்பம்)</label>
                        <input id="gk-pdf-desc-input" type="text" placeholder="எ.கா: TNPSC & TET பொது அறிவு முக்கிய வினாக்கள்" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-emerald-800 outline-none text-xs sm:text-sm font-medium text-slate-800" />
                    </div>
                    <div class="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                        <button type="button" id="gk-pdf-cancel-btn" class="min-h-[40px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm transition-colors cursor-pointer">ரத்து செய்</button>
                        <button type="submit" id="gk-pdf-submit-btn" class="min-h-[40px] px-5 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm shadow inline-flex items-center gap-1.5 transition-all cursor-pointer">
                            <i class="fa-solid fa-cloud-arrow-up"></i>
                            <span>PDF பதிவேற்று (Save PDF)</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>

        <!-- 3. Delete Confirmation Modal -->
        <div id="gk-confirm-modal" class="hidden fixed inset-0 z-[110] bg-royal-950/75 backdrop-blur-xs flex items-center justify-center p-4" role="dialog" aria-modal="true">
            <div class="bg-white rounded-3xl shadow-2xl border-2 border-rose-400 w-full max-w-md overflow-hidden gk-reveal-in">
                <div class="bg-rose-900 px-5 py-3.5 flex items-center gap-2.5 text-white">
                    <i class="fa-solid fa-triangle-exclamation text-amber-300 text-lg"></i>
                    <h3 class="font-extrabold text-sm sm:text-base">நீக்குவதை உறுதி செய்க (Confirm Delete)</h3>
                </div>
                <div class="p-5 space-y-4">
                    <p id="gk-confirm-message" class="text-sm text-slate-700 font-semibold leading-relaxed"></p>
                    <div class="flex items-center justify-end gap-2.5">
                        <button type="button" id="gk-confirm-cancel" class="min-h-[40px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm cursor-pointer">வேண்டாம்</button>
                        <button type="button" id="gk-confirm-ok" class="min-h-[40px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs sm:text-sm shadow cursor-pointer">ஆம், நீக்கு</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(modalWrapper);
    bindGkModalEvents();
}

// Active modal states
let nodeModalMode: 'add-root' | 'add-child' | 'edit' = 'add-root';
let nodeModalTargetId: string | null = null;
let pdfModalTargetNodeId: string | null = null;
let pendingConfirmAction: (() => void) | null = null;

function openNodeModal(mode: 'add-root' | 'add-child' | 'edit', targetId: string | null): void {
    ensureGkModalsExist();
    nodeModalMode = mode;
    nodeModalTargetId = targetId;

    const modal = document.getElementById('gk-node-modal')!;
    const titleEl = document.getElementById('gk-node-modal-title')!;
    const iconEl = document.getElementById('gk-node-modal-icon')!;
    const pathText = document.getElementById('gk-node-path-text')!;
    const titleTaInput = document.getElementById('gk-node-title-ta') as HTMLInputElement;
    const titleEnInput = document.getElementById('gk-node-title-en') as HTMLInputElement;
    const noteInput = document.getElementById('gk-node-note') as HTMLTextAreaElement;

    if (mode === 'add-root') {
        titleEl.textContent = 'புதிய முதன்மை GK பிரிவு சேர் (Add Main Category)';
        iconEl.className = 'fa-solid fa-folder-plus';
        pathText.textContent = 'GK (பொது அறிவு) › புதிய முதன்மைப் பிரிவு';
        titleTaInput.value = '';
        titleEnInput.value = '';
        noteInput.value = '';
    } else if (mode === 'add-child' && targetId) {
        const found = findNodeAndPath(gkTree, targetId);
        if (!found) return;
        const breadcrumb = ['GK (பொது அறிவு)', ...found.path.map(n => n.titleTa)].join(' › ');
        titleEl.textContent = 'புதிய துணைத் தலைப்பு சேர் (Add Sub-Folder)';
        iconEl.className = 'fa-solid fa-folder-plus';
        pathText.textContent = `${breadcrumb} › புதிய துணைப் பெட்டகம்`;
        titleTaInput.value = '';
        titleEnInput.value = '';
        noteInput.value = '';
    } else if (mode === 'edit' && targetId) {
        const found = findNodeAndPath(gkTree, targetId);
        if (!found) return;
        const breadcrumb = ['GK (பொது அறிவு)', ...found.path.map(n => n.titleTa)].join(' › ');
        titleEl.textContent = 'தலைப்பு & குறிப்பைத் திருத்து (Edit Heading / Note)';
        iconEl.className = 'fa-solid fa-pen-to-square';
        pathText.textContent = breadcrumb;
        titleTaInput.value = found.node.titleTa;
        titleEnInput.value = found.node.titleEn || '';
        noteInput.value = found.node.note || '';
    }

    modal.classList.remove('hidden');
    window.setTimeout(() => titleTaInput.focus(), 60);
}

function closeNodeModal(): void {
    document.getElementById('gk-node-modal')?.classList.add('hidden');
}

function openPdfModal(targetNodeId: string): void {
    ensureGkModalsExist();
    const found = findNodeAndPath(gkTree, targetNodeId);
    if (!found) return;

    pdfModalTargetNodeId = targetNodeId;
    const modal = document.getElementById('gk-pdf-modal')!;
    const pathText = document.getElementById('gk-pdf-path-text')!;
    const form = document.getElementById('gk-pdf-form') as HTMLFormElement;
    const fileStatus = document.getElementById('gk-pdf-file-status')!;

    form.reset();
    pathText.textContent = ['GK (பொது அறிவு)', ...found.path.map(n => n.titleTa)].join(' › ');
    fileStatus.textContent = 'PDF கோப்பைத் தேர்ந்தெடுத்தால் தானாகவே சேமிக்கப்படும்.';
    modal.classList.remove('hidden');
    window.setTimeout(() => (document.getElementById('gk-pdf-title') as HTMLInputElement)?.focus(), 60);
}

function closePdfModal(): void {
    document.getElementById('gk-pdf-modal')?.classList.add('hidden');
}

function openConfirmModal(message: string, onConfirm: () => void): void {
    ensureGkModalsExist();
    pendingConfirmAction = onConfirm;
    const modal = document.getElementById('gk-confirm-modal')!;
    const msgEl = document.getElementById('gk-confirm-message')!;
    msgEl.textContent = message;
    modal.classList.remove('hidden');
}

function closeConfirmModal(): void {
    pendingConfirmAction = null;
    document.getElementById('gk-confirm-modal')?.classList.add('hidden');
}

function bindGkModalEvents(): void {
    document.getElementById('gk-node-modal-close')?.addEventListener('click', closeNodeModal);
    document.getElementById('gk-node-cancel-btn')?.addEventListener('click', closeNodeModal);
    document.getElementById('gk-node-modal')?.addEventListener('click', (e) => {
        if (e.target === e.currentTarget) closeNodeModal();
    });

    document.getElementById('gk-node-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!isGkAdminUnlocked()) {
            closeNodeModal();
            requireAdminThen(() => openNodeModal(nodeModalMode, nodeModalTargetId));
            return;
        }
        const titleTa = (document.getElementById('gk-node-title-ta') as HTMLInputElement).value.trim();
        const titleEn = (document.getElementById('gk-node-title-en') as HTMLInputElement).value.trim();
        const note = (document.getElementById('gk-node-note') as HTMLTextAreaElement).value.trim();
        if (!titleTa) return;

        if (!isMainFolderOpen) setMainFolderOpenState(true);

        if (nodeModalMode === 'add-root') {
            const newId = 'gk-cat-' + Date.now();
            gkTree.push({
                id: newId,
                titleTa,
                titleEn: titleEn || undefined,
                icon: 'fa-folder-open',
                note: note || undefined,
                files: [],
                children: [],
                isDefault: false
            });
            expandedNodeIds.add(newId);
            saveGkTree();
            renderGkFolderTree();
            closeNodeModal();
            showGkToast(`புதிய GK பிரிவு சேர்க்கப்பட்டது: ${titleTa}`);
        } else if (nodeModalMode === 'add-child' && nodeModalTargetId) {
            const found = findNodeAndPath(gkTree, nodeModalTargetId);
            if (!found) return;
            const newId = 'gk-sub-' + Date.now();
            found.node.children.push({
                id: newId,
                titleTa,
                titleEn: titleEn || undefined,
                icon: 'fa-folder',
                note: note || undefined,
                files: [],
                children: [],
                isDefault: false
            });
            found.path.forEach(p => expandedNodeIds.add(p.id));
            expandedNodeIds.add(newId);
            saveGkTree();
            renderGkFolderTree();
            closeNodeModal();
            showGkToast(`புதிய துணைப் பெட்டகம் சேர்க்கப்பட்டது: ${titleTa}`);
        } else if (nodeModalMode === 'edit' && nodeModalTargetId) {
            const found = findNodeAndPath(gkTree, nodeModalTargetId);
            if (!found) return;
            found.node.titleTa = titleTa;
            found.node.titleEn = titleEn || undefined;
            found.node.note = note || undefined;
            saveGkTree();
            renderGkFolderTree();
            closeNodeModal();
            showGkToast(`வெற்றிகரமாகப் புதுப்பிக்கப்பட்டது: ${titleTa}`);
        }
    });

    document.getElementById('gk-pdf-modal-close')?.addEventListener('click', closePdfModal);
    document.getElementById('gk-pdf-cancel-btn')?.addEventListener('click', closePdfModal);
    document.getElementById('gk-pdf-modal')?.addEventListener('click', (e) => {
        if (e.target === e.currentTarget) closePdfModal();
    });

    const fileInput = document.getElementById('gk-pdf-file-input') as HTMLInputElement | null;
    fileInput?.addEventListener('change', () => {
        const picked = fileInput.files?.[0];
        const statusEl = document.getElementById('gk-pdf-file-status');
        const titleInput = document.getElementById('gk-pdf-title') as HTMLInputElement | null;
        if (picked) {
            const sizeMb = (picked.size / (1024 * 1024)).toFixed(2);
            if (statusEl) statusEl.textContent = `தேர்ந்தெடுக்கப்பட்ட கோப்பு: ${picked.name} (${sizeMb} MB)`;
            if (titleInput && !titleInput.value.trim()) {
                titleInput.value = picked.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim();
            }
        } else if (statusEl) {
            statusEl.textContent = 'PDF கோப்பைத் தேர்ந்தெடுத்தால் தானாகவே சேமிக்கப்படும்.';
        }
    });

    document.getElementById('gk-pdf-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!pdfModalTargetNodeId) return;
        if (!isGkAdminUnlocked()) {
            const tid = pdfModalTargetNodeId;
            closePdfModal();
            requireAdminThen(() => openPdfModal(tid));
            return;
        }

        const found = findNodeAndPath(gkTree, pdfModalTargetNodeId);
        if (!found) return;

        const titleInput = document.getElementById('gk-pdf-title') as HTMLInputElement;
        const urlInput = document.getElementById('gk-pdf-url-input') as HTMLInputElement;
        const descInput = document.getElementById('gk-pdf-desc-input') as HTMLInputElement;
        const localFileInput = document.getElementById('gk-pdf-file-input') as HTMLInputElement;
        const submitBtn = document.getElementById('gk-pdf-submit-btn') as HTMLButtonElement;

        const title = titleInput.value.trim();
        const urlText = urlInput.value.trim();
        const desc = descInput.value.trim();
        const pickedFile = localFileInput.files?.[0];

        if (!title) return;
        if (!pickedFile && !urlText) {
            showGkToast('PDF கோப்பைத் தேர்ந்தெடுக்கவும் அல்லது Google Drive / PDF இணைப்பை உள்ளிடவும்.', 'error');
            return;
        }

        const pdfId = 'gk-pdf-' + Date.now();
        let storedUrl = urlText;
        let storedFileName = `${title.replace(/[\\/:*?"<>|]+/g, '').trim().slice(0, 60) || 'GK-Notes'}.pdf`;

        if (pickedFile) {
            submitBtn.disabled = true;
            storedFileName = pickedFile.name || storedFileName;
            try {
                await savePdfBlobToIdb(pdfId, pickedFile);
                storedUrl = `idb://${pdfId}`;
            } catch {
                storedUrl = await new Promise<string>((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onload = () => resolve(String(reader.result || ''));
                    reader.onerror = () => reject(new Error('File read failed'));
                    reader.readAsDataURL(pickedFile);
                });
            } finally {
                submitBtn.disabled = false;
            }
        }

        const newFile: GkPdfFile = {
            id: pdfId,
            title,
            url: storedUrl,
            fileName: storedFileName,
            type: 'PDF',
            date: formatTodayTa(),
            description: desc || undefined,
            createdAt: Date.now()
        };

        found.node.files.unshift(newFile);
        found.path.forEach(p => expandedNodeIds.add(p.id));
        if (!isMainFolderOpen) setMainFolderOpenState(true);
        saveGkTree();
        renderGkFolderTree();
        closePdfModal();
        showGkToast(`PDF வெற்றிகரமாகப் பதிவேற்றப்பட்டது: ${title}`);
    });

    document.getElementById('gk-confirm-cancel')?.addEventListener('click', closeConfirmModal);
    document.getElementById('gk-confirm-modal')?.addEventListener('click', (e) => {
        if (e.target === e.currentTarget) closeConfirmModal();
    });
    document.getElementById('gk-confirm-ok')?.addEventListener('click', () => {
        const fn = pendingConfirmAction;
        closeConfirmModal();
        if (fn) fn();
    });
}

// =============================================================================
// PDF View & Download Actions
// =============================================================================
async function handleViewGkPdf(nodeId: string, fileId: string): Promise<void> {
    const found = findNodeAndPath(gkTree, nodeId);
    if (!found) return;
    const file = found.node.files.find(f => f.id === fileId);
    if (!file) return;

    const resolvedUrl = await resolvePlayablePdfUrl(file);
    if (!resolvedUrl) {
        showGkToast('இந்த PDF கோப்பைத் திறக்க முடியவில்லை. மீண்டும் பதிவேற்றவும்.', 'error');
        return;
    }

    const pathLabel = ['GK (பொது அறிவு)', ...found.path.map(n => n.titleTa)].join(' › ');
    if (typeof window.openPdfPreviewModal === 'function') {
        window.openPdfPreviewModal({
            shareId: file.id,
            category: 'GK',
            title: file.title,
            type: 'PDF',
            classBadge: pathLabel,
            medium: 'BOTH',
            date: file.date,
            description: file.description || `${pathLabel} — செந்தில் கணித கூடம் பொது அறிவு (GK) PDF தொகுப்பு.`,
            url: resolvedUrl,
            downloadUrl: file.url.startsWith('idb://') ? resolvedUrl : getSafeDownloadHref(file.url)
        });
    } else {
        const link = document.createElement('a');
        link.href = resolvedUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.click();
    }
}

async function handleDownloadGkPdf(nodeId: string, fileId: string): Promise<void> {
    const found = findNodeAndPath(gkTree, nodeId);
    if (!found) return;
    const file = found.node.files.find(f => f.id === fileId);
    if (!file) return;

    const resolvedUrl = await resolvePlayablePdfUrl(file);
    if (!resolvedUrl) {
        showGkToast('இந்த PDF கோப்பைப் பதிவிறக்க முடியவில்லை.', 'error');
        return;
    }

    const isLocal = file.url.startsWith('idb://') || file.url.startsWith('data:');
    const targetUrl = isLocal ? resolvedUrl : getSafeDownloadHref(resolvedUrl);
    const filename = file.fileName || `${file.title}.pdf`;
    await downloadBrandedFile(targetUrl, filename, { fallbackHref: targetUrl });
}

// =============================================================================
// Recursive Smooth Accordion Tree Renderer
// =============================================================================
function renderNodeHtml(node: GkNode, depth: number, isAdmin: boolean, searchActive: boolean): string {
    if (searchActive && !nodeMatchesSearch(node, gkSearchQuery)) {
        return '';
    }

    const isExpanded = searchActive ? true : expandedNodeIds.has(node.id);
    const stats = countStats(node);
    const safeId = escapeHtml(node.id);
    const safeTitleTa = escapeHtml(node.titleTa);
    const safeTitleEn = node.titleEn ? escapeHtml(node.titleEn) : '';
    const safeNote = node.note ? escapeHtml(node.note) : '';
    const iconClass = node.icon || (depth === 0 ? 'fa-folder-open' : 'fa-folder');

    const childrenHtml = node.children
        .map(child => renderNodeHtml(child, depth + 1, isAdmin, searchActive))
        .filter(Boolean)
        .join('');

    const visibleFiles = searchActive
        ? node.files.filter(f => {
              const q = gkSearchQuery.toLowerCase();
              const nodeSelfHit =
                  node.titleTa.toLowerCase().includes(q) ||
                  (node.titleEn && node.titleEn.toLowerCase().includes(q)) ||
                  (node.note && node.note.toLowerCase().includes(q));
              return (
                  nodeSelfHit ||
                  f.title.toLowerCase().includes(q) ||
                  (f.description && f.description.toLowerCase().includes(q))
              );
          })
        : node.files;

    const filesHtml =
        visibleFiles.length > 0
            ? `
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                ${visibleFiles
                    .map(file => {
                        const safeFileTitle = escapeHtml(file.title);
                        const safeFileDesc = file.description ? escapeHtml(file.description) : '';
                        const safeFileDate = escapeHtml(file.date || '');
                        return `
                            <article class="bg-white rounded-2xl p-4 border border-slate-200 hover:border-gold-500 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-3">
                                <div class="space-y-1.5">
                                    <div class="flex items-center justify-between gap-2 text-[11px] font-bold text-slate-500">
                                        <span class="inline-flex items-center gap-1.5 text-red-700 font-extrabold">
                                            <i class="fa-solid fa-file-pdf"></i>
                                            <span>PDF ஆவணம்</span>
                                        </span>
                                        ${safeFileDate ? `<span>${safeFileDate}</span>` : ''}
                                    </div>
                                    <h5 class="text-sm font-extrabold text-royal-950 leading-snug break-words">${safeFileTitle}</h5>
                                    ${safeFileDesc ? `<p class="text-xs text-slate-600 font-medium leading-relaxed">${safeFileDesc}</p>` : ''}
                                </div>
                                <div class="flex items-center gap-2 pt-2.5 border-t border-slate-100">
                                    <button type="button" data-gk-action="view-pdf" data-node-id="${safeId}" data-file-id="${escapeHtml(file.id)}" class="flex-1 min-h-[38px] py-2 px-3 rounded-xl bg-royal-900 hover:bg-royal-800 text-gold-400 font-extrabold text-xs shadow-xs inline-flex items-center justify-center gap-1.5 transition-all whitespace-nowrap cursor-pointer">
                                        <i class="fa-solid fa-eye"></i>
                                        <span>பார் (View)</span>
                                    </button>
                                    <button type="button" data-gk-action="download-pdf" data-node-id="${safeId}" data-file-id="${escapeHtml(file.id)}" class="flex-1 min-h-[38px] py-2 px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs shadow-xs inline-flex items-center justify-center gap-1.5 transition-all whitespace-nowrap cursor-pointer">
                                        <i class="fa-solid fa-download"></i>
                                        <span>Download</span>
                                    </button>
                                    ${
                                        isAdmin
                                            ? `<button type="button" data-gk-action="delete-pdf" data-node-id="${safeId}" data-file-id="${escapeHtml(file.id)}" class="min-h-[38px] w-9 rounded-xl bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 font-bold text-xs inline-flex items-center justify-center transition-colors shrink-0 cursor-pointer" title="PDF நீக்கு"><i class="fa-solid fa-trash-can"></i></button>`
                                            : ''
                                    }
                                </div>
                            </article>
                        `;
                    })
                    .join('')}
            </div>
        `
            : '';

    const noteHtml = safeNote
        ? `
            <div class="p-3.5 sm:p-4 rounded-2xl bg-amber-50/75 border border-amber-200/80 text-xs sm:text-sm text-slate-800 leading-relaxed flex items-start justify-between gap-3">
                <div class="flex items-start gap-2.5 min-w-0">
                    <span class="w-7 h-7 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center text-xs shrink-0 mt-0.5">
                        <i class="fa-solid fa-book-open-reader"></i>
                    </span>
                    <p class="whitespace-pre-line font-medium break-words">${safeNote}</p>
                </div>
                ${
                    isAdmin
                        ? `<button type="button" data-gk-action="edit-node" data-node-id="${safeId}" class="min-h-[32px] px-2.5 py-1 rounded-lg bg-white hover:bg-royal-900 text-royal-900 hover:text-gold-400 border border-amber-300 text-[11px] font-bold shrink-0 transition-colors cursor-pointer" title="குறிப்பைத் திருத்து"><i class="fa-solid fa-pen"></i></button>`
                        : ''
                }
            </div>
        `
        : '';

    const emptyNoticeHtml =
        node.children.length === 0 && visibleFiles.length === 0 && !safeNote
            ? `
            <div class="py-4 px-4 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-xs text-slate-600 font-semibold flex flex-wrap items-center justify-between gap-2.5">
                <span class="inline-flex items-center gap-2"><i class="fa-regular fa-folder-open text-amber-600"></i>இந்தப் பிரிவில் இன்னும் துணைப் பெட்டகங்கள் அல்லது PDF கோப்புகள் சேர்க்கப்படவில்லை.</span>
                <div class="flex items-center gap-2 shrink-0">
                    <button type="button" data-gk-action="add-child" data-node-id="${safeId}" class="min-h-[34px] px-3 py-1 rounded-lg bg-royal-900 hover:bg-royal-800 text-gold-300 font-extrabold text-[11px] inline-flex items-center gap-1 transition-all whitespace-nowrap cursor-pointer">
                        <i class="fa-solid fa-plus"></i><span>துணைப் பெட்டகம்</span>
                    </button>
                    <button type="button" data-gk-action="upload-pdf" data-node-id="${safeId}" class="min-h-[34px] px-3 py-1 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white font-extrabold text-[11px] inline-flex items-center gap-1 transition-all whitespace-nowrap cursor-pointer">
                        <i class="fa-solid fa-file-arrow-up"></i><span>PDF சேர்</span>
                    </button>
                </div>
            </div>
        `
            : '';

    const nodeFolderKey = `GK::${node.id}`;
    const nodeFolderLabel = `GK (பொது அறிவு) › ${node.titleTa}${node.titleEn ? ` (${node.titleEn})` : ''}`;
    const universalPostsHtml = window.skkUniversalPosts
        ? window.skkUniversalPosts.buildFolderBlockHtml(nodeFolderKey, nodeFolderLabel, {
              compact: depth > 0,
              showHeaderWhenEmpty: false,
              accent: depth === 0 ? 'royal' : 'amber'
          })
        : '';

    const actionToolbarHtml = `
        <div class="flex flex-wrap items-center gap-2">
            <button type="button" data-upost-open-add="${escapeHtml(nodeFolderKey)}" data-upost-folder-label="${escapeHtml(nodeFolderLabel)}" class="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-royal-950 font-extrabold text-xs shadow-xs inline-flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 cursor-pointer" title="புதிய பதிவு / குறிப்பு / கோப்பு சேர்">
                <i class="fa-solid fa-file-circle-plus"></i>
                <span>புதிய பதிவு சேர் (+ Add)</span>
            </button>
            <button type="button" data-gk-action="add-child" data-node-id="${safeId}" class="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-royal-900 hover:bg-royal-800 text-gold-300 font-extrabold text-xs shadow-xs inline-flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 cursor-pointer" title="புதிய துணைப் பெட்டகம் / தலைப்பு சேர்">
                <i class="fa-solid fa-plus"></i>
                <span>துணைப் பெட்டகம் சேர்</span>
            </button>
            <button type="button" data-gk-action="upload-pdf" data-node-id="${safeId}" class="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-xs inline-flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 cursor-pointer" title="PDF பதிவேற்று">
                <i class="fa-solid fa-file-arrow-up"></i>
                <span>PDF பதிவேற்று</span>
            </button>
            <button type="button" data-gk-action="edit-node" data-node-id="${safeId}" class="min-h-[38px] px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300/80 font-bold text-xs inline-flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 cursor-pointer" title="தலைப்பு / குறிப்பைத் திருத்து">
                <i class="fa-solid fa-pen-to-square"></i>
                <span>குறிப்பு / திருத்து</span>
            </button>
            ${
                isAdmin && !node.isDefault
                    ? `<button type="button" data-gk-action="delete-node" data-node-id="${safeId}" class="min-h-[38px] px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 font-bold text-xs inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer" title="இந்தப் பிரிவை நீக்கு"><i class="fa-solid fa-trash-can"></i><span>நீக்கு</span></button>`
                    : ''
            }
        </div>
    `;

    // TOP-LEVEL MAIN CATEGORY 3D FOLDER CARD (Depth 0)
    if (depth === 0) {
        const theme = CATEGORY_THEMES[node.id] || {
            header: 'from-royal-950 via-royal-900 to-indigo-900',
            iconBg: 'bg-gradient-to-br from-gold-300 to-gold-500 text-royal-950',
            borderOpen: 'border-gold-400/90',
            tabStrip: 'bg-gold-400'
        };

        const metaParts: string[] = [
            `${stats.subCount} துணைப் பிரிவுகள்`,
            `${stats.fileCount} PDF`
        ];

        return `
            <div class="gk-accordion-item gk-cat-card bg-white rounded-2xl border ${isExpanded ? theme.borderOpen + ' shadow-lg' : 'border-slate-200 hover:border-gold-500/80 shadow-sm'} overflow-hidden ${isExpanded ? 'gk-is-open' : ''}" data-gk-node-card="${safeId}">
                <!-- Subtle top folder-color rim -->
                <div class="h-1 w-full ${theme.tabStrip} opacity-85" aria-hidden="true"></div>

                <div class="gk-accordion-header bg-gradient-to-r ${theme.header} px-4 sm:px-5 py-3.5 sm:py-4 flex flex-wrap items-center justify-between gap-3">
                    <button type="button" data-gk-action="toggle" data-node-id="${safeId}" aria-expanded="${isExpanded ? 'true' : 'false'}" class="flex-1 min-w-[200px] flex items-center gap-3.5 text-left group cursor-pointer">
                        <span class="w-11 h-11 rounded-xl ${theme.iconBg} flex items-center justify-center text-lg shadow-md shrink-0 group-hover:scale-105 transition-transform">
                            <i class="fa-solid ${escapeHtml(iconClass)}"></i>
                        </span>
                        <div class="min-w-0">
                            <div class="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                                <h3 class="text-white font-extrabold text-base sm:text-lg leading-snug group-hover:text-gold-300 transition-colors">${safeTitleTa}</h3>
                                ${safeTitleEn ? `<span class="text-xs sm:text-sm font-english font-semibold text-gold-300/90">(${safeTitleEn})</span>` : ''}
                            </div>
                            <p class="mt-0.5 text-xs font-semibold text-slate-200/90 truncate">
                                ${metaParts.join(' · ')}
                            </p>
                        </div>
                    </button>

                    <div class="flex items-center gap-2 shrink-0">
                        <button type="button" data-gk-action="add-child" data-node-id="${safeId}" class="min-h-[38px] px-3 py-1.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-royal-950 font-extrabold text-xs shadow-sm inline-flex items-center justify-center gap-1.5 transition-all whitespace-nowrap shrink-0 cursor-pointer" title="${safeTitleTa}-இல் புதிய துணைப் பெட்டகம் சேர்">
                            <i class="fa-solid fa-plus"></i>
                            <span class="hidden sm:inline">துணைப் பிரிவு</span>
                        </button>
                        <button type="button" data-gk-action="upload-pdf" data-node-id="${safeId}" class="min-h-[38px] px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 font-bold text-xs inline-flex items-center justify-center gap-1.5 transition-all whitespace-nowrap shrink-0 cursor-pointer" title="${safeTitleTa}-இல் PDF பதிவேற்று">
                            <i class="fa-solid fa-file-arrow-up text-gold-300"></i>
                            <span class="hidden sm:inline">PDF</span>
                        </button>
                        <button type="button" data-gk-action="toggle" data-node-id="${safeId}" aria-label="Toggle ${safeTitleTa}" class="w-10 h-10 rounded-xl bg-white/15 hover:bg-gold-500 hover:text-royal-950 text-gold-300 flex items-center justify-center text-sm transition-all shrink-0 cursor-pointer">
                            <i class="fa-solid fa-chevron-down gk-chevron-icon"></i>
                        </button>
                    </div>
                </div>

                <!-- Smoothly Animated Accordion Panel -->
                <div class="gk-accordion-body">
                    <div class="gk-accordion-inner">
                        <div class="p-4 sm:p-5 bg-gradient-to-b from-slate-50/65 to-white space-y-4 border-t border-slate-200/80">
                            ${actionToolbarHtml}
                            ${noteHtml}
                            ${filesHtml}
                            ${universalPostsHtml}
                            ${
                                childrenHtml
                                    ? `<div class="space-y-3 pt-1">${childrenHtml}</div>`
                                    : ''
                            }
                            ${universalPostsHtml ? '' : emptyNoticeHtml}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // NESTED SUB-FOLDER ACCORDION (Depth 1, 2, 3, ... — Clean hairline borders, zero border-l-4)
    const nestedSurface =
        depth === 1
            ? 'bg-white border-slate-200/95 shadow-xs'
            : depth === 2
                ? 'bg-slate-50/75 border-amber-200/85'
                : 'bg-white border-slate-200';

    const nestedIconStyle =
        depth === 1
            ? 'bg-royal-900/10 text-royal-900'
            : depth === 2
                ? 'bg-emerald-900/10 text-emerald-800'
                : 'bg-amber-100 text-amber-900';

    const subMetaParts: string[] = [];
    if (stats.subCount > 0) subMetaParts.push(`${stats.subCount} துணைப் பிரிவுகள்`);
    if (stats.fileCount > 0) subMetaParts.push(`${stats.fileCount} PDF`);
    if (subMetaParts.length === 0 && safeNote) subMetaParts.push('குறிப்பு உள்ளது');

    return `
        <div class="gk-accordion-item rounded-2xl border ${nestedSurface} overflow-hidden transition-colors ${isExpanded ? 'gk-is-open' : ''}" data-gk-node-card="${safeId}">
            <div class="gk-accordion-header px-3.5 sm:px-4 py-3 flex flex-wrap items-center justify-between gap-2.5 hover:bg-slate-50/90 transition-colors">
                <button type="button" data-gk-action="toggle" data-node-id="${safeId}" aria-expanded="${isExpanded ? 'true' : 'false'}" class="flex-1 min-w-[180px] flex items-center gap-3 text-left group cursor-pointer">
                    <span class="w-8 h-8 rounded-xl ${nestedIconStyle} group-hover:bg-royal-900 group-hover:text-gold-400 flex items-center justify-center text-xs shrink-0 transition-colors">
                        <i class="fa-solid fa-chevron-right gk-sub-chevron"></i>
                    </span>
                    <span class="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-700 flex items-center justify-center text-sm shrink-0">
                        <i class="fa-solid ${escapeHtml(iconClass)}"></i>
                    </span>
                    <div class="min-w-0">
                        <div class="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                            <span class="font-extrabold text-sm sm:text-base text-royal-950 group-hover:text-royal-800 transition-colors">${safeTitleTa}</span>
                            ${safeTitleEn ? `<span class="text-xs font-english font-semibold text-slate-500">(${safeTitleEn})</span>` : ''}
                        </div>
                        ${
                            subMetaParts.length > 0
                                ? `<p class="text-[11px] font-semibold text-slate-500 mt-0.5 truncate">${subMetaParts.join(' · ')}</p>`
                                : ''
                        }
                    </div>
                </button>

                <div class="flex items-center gap-1.5 shrink-0">
                    <button type="button" data-gk-action="add-child" data-node-id="${safeId}" class="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-royal-900 hover:bg-royal-800 text-gold-300 font-extrabold text-xs inline-flex items-center gap-1.5 shadow-xs transition-all whitespace-nowrap shrink-0 cursor-pointer" title="${safeTitleTa}-இல் புதிய துணைப் பெட்டகம் சேர்">
                        <i class="fa-solid fa-plus"></i>
                        <span class="hidden sm:inline">சேர்</span>
                    </button>
                    <button type="button" data-gk-action="upload-pdf" data-node-id="${safeId}" class="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-xs transition-all whitespace-nowrap shrink-0 cursor-pointer" title="${safeTitleTa}-இல் PDF பதிவேற்று">
                        <i class="fa-solid fa-file-arrow-up"></i>
                        <span class="hidden sm:inline">PDF</span>
                    </button>
                </div>
            </div>

            <div class="gk-accordion-body">
                <div class="gk-accordion-inner">
                    <div class="p-3.5 sm:p-4 space-y-3.5 border-t border-slate-200/80 bg-white/85">
                        ${actionToolbarHtml}
                        ${noteHtml}
                        ${filesHtml}
                        ${universalPostsHtml}
                        ${
                            childrenHtml
                                ? `<div class="space-y-2.5 pl-2 sm:pl-4 border-l border-slate-200/90">${childrenHtml}</div>`
                                : ''
                        }
                        ${universalPostsHtml ? '' : emptyNoticeHtml}
                    </div>
                </div>
            </div>
        </div>
    `;
}

function updateTopSummaryUi(): void {
    const statsText = document.getElementById('gk-total-stats-text');
    const adminBtn = document.getElementById('gk-admin-mode-btn');
    const isAdmin = isGkAdminUnlocked();

    let totalSub = 0;
    let totalFiles = 0;
    for (const root of gkTree) {
        const s = countStats(root);
        totalSub += s.subCount;
        totalFiles += s.fileCount;
    }

    if (statsText) {
        statsText.textContent = `${gkTree.length} முதன்மைப் பிரிவுகள் · ${totalSub} துணைப் பிரிவுகள் · ${totalFiles} PDF`;
    }
    if (adminBtn) {
        adminBtn.innerHTML = isAdmin
            ? '<i class="fa-solid fa-unlock-keyhole text-emerald-300"></i><span>Admin Active</span>'
            : '<i class="fa-solid fa-lock text-gold-300"></i><span>Admin PIN</span>';
    }
}

function renderGkFolderTree(): void {
    const container = document.getElementById('gk-folder-tree-container');
    if (!container) return;

    const isAdmin = isGkAdminUnlocked();
    const searchActive = gkSearchQuery.trim().length > 0;

    updateTopSummaryUi();

    const renderedCards = gkTree
        .map(rootNode => renderNodeHtml(rootNode, 0, isAdmin, searchActive))
        .filter(Boolean)
        .join('');

    if (!renderedCards) {
        container.innerHTML = `
            <div class="py-10 px-5 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-300 space-y-3 gk-reveal-in">
                <div class="w-12 h-12 mx-auto rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center text-xl">
                    <i class="fa-solid fa-magnifying-glass"></i>
                </div>
                <p class="text-sm font-extrabold text-royal-950">"${escapeHtml(gkSearchQuery)}" — பொருத்தமான GK தலைப்புகள் இல்லை</p>
                <button type="button" id="gk-clear-search-inline" class="min-h-[40px] px-4 py-2 rounded-xl bg-royal-900 hover:bg-royal-800 text-gold-400 font-extrabold text-xs shadow cursor-pointer">
                    அனைத்து GK பிரிவுகளையும் காட்டு
                </button>
            </div>
        `;
        document.getElementById('gk-clear-search-inline')?.addEventListener('click', () => {
            gkSearchQuery = '';
            const inp = document.getElementById('gk-search-input') as HTMLInputElement | null;
            if (inp) inp.value = '';
            renderGkFolderTree();
        });
        return;
    }

    const rootUniversalHtml = window.skkUniversalPosts
        ? window.skkUniversalPosts.buildFolderBlockHtml('GK::ROOT', 'GK (பொது அறிவு) — முதன்மைப் பெட்டகம்', {
              showHeaderWhenEmpty: true,
              headingText: 'GK முதன்மைப் பெட்டகப் பதிவுகள் (Main GK Posts)',
              accent: 'royal'
          })
        : '';

    container.innerHTML = `<div class="space-y-3.5">${renderedCards}</div>${rootUniversalHtml}`;
}

// Smooth in-place DOM accordion toggle so both open AND close animate cleanly
function toggleNodeSmoothly(nodeId: string): void {
    const willOpen = !expandedNodeIds.has(nodeId);
    if (willOpen) {
        expandedNodeIds.add(nodeId);
    } else {
        expandedNodeIds.delete(nodeId);
    }

    const container = document.getElementById('gk-folder-tree-container');
    if (!container) return;

    const card = Array.from(container.querySelectorAll<HTMLElement>('[data-gk-node-card]')).find(
        el => el.getAttribute('data-gk-node-card') === nodeId
    );
    if (!card) {
        renderGkFolderTree();
        return;
    }

    card.classList.toggle('gk-is-open', willOpen);

    // Update top-level border highlight if depth-0 card
    if (card.classList.contains('gk-cat-card')) {
        const theme = CATEGORY_THEMES[nodeId];
        const openBorder = theme ? theme.borderOpen : 'border-gold-400/90';
        card.classList.toggle('shadow-lg', willOpen);
        card.classList.toggle('shadow-sm', !willOpen);
        card.classList.toggle(openBorder, willOpen);
        card.classList.toggle('border-slate-200', !willOpen);
    }

    const header = card.querySelector(':scope > .gk-accordion-header');
    header?.querySelectorAll<HTMLElement>('[data-gk-action="toggle"]').forEach(btn => {
        btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    });
}

// =============================================================================
// Emblem Image Hydration + Event Delegation & Initialization
// =============================================================================
function hydrateGkEmblemIllustration(): void {
    const img = document.getElementById('gk-folder-emblem-img') as HTMLImageElement | null;
    const fallback = document.getElementById('gk-folder-emblem-fallback');
    if (!img) return;

    img.onload = () => {
        img.classList.remove('hidden');
        fallback?.classList.add('hidden');
    };
    img.onerror = () => {
        img.classList.add('hidden');
        fallback?.classList.remove('hidden');
    };
    img.src = gkFolderEmblemUrl;
    if (img.complete && img.naturalWidth > 0) {
        img.classList.remove('hidden');
        fallback?.classList.add('hidden');
    }
}

function initGkFolderSection(): void {
    const section = document.getElementById('gk-main-folder-section');
    const container = document.getElementById('gk-folder-tree-container');
    if (!section || !container) return;

    hydrateGkEmblemIllustration();
    gkTree = loadGkTree();
    ensureGkModalsExist();
    setMainFolderOpenState(true);
    renderGkFolderTree();

    // Main Folder Open / Close toggle
    document.getElementById('gk-main-folder-toggle-btn')?.addEventListener('click', () => {
        setMainFolderOpenState(!isMainFolderOpen);
    });

    // Event delegation on tree container
    container.addEventListener('click', (event) => {
        const target = (event.target as HTMLElement)?.closest<HTMLElement>('[data-gk-action]');
        if (!target) return;

        const action = target.getAttribute('data-gk-action');
        const nodeId = target.getAttribute('data-node-id');
        const fileId = target.getAttribute('data-file-id');
        if (!action || !nodeId) return;

        if (action === 'toggle') {
            toggleNodeSmoothly(nodeId);
        } else if (action === 'add-child') {
            requireAdminThen(() => openNodeModal('add-child', nodeId));
        } else if (action === 'edit-node') {
            requireAdminThen(() => openNodeModal('edit', nodeId));
        } else if (action === 'upload-pdf') {
            requireAdminThen(() => openPdfModal(nodeId));
        } else if (action === 'delete-node') {
            requireAdminThen(() => {
                const found = findNodeAndPath(gkTree, nodeId);
                if (!found) return;
                openConfirmModal(
                    `"${found.node.titleTa}" பிரிவையும் அதனுள் உள்ள அனைத்து துணைப் பெட்டகங்கள் மற்றும் PDF கோப்புகளையும் நீக்க விரும்புகிறீர்களா?`,
                    async () => {
                        const idbKeys = collectAllFileIds(found.node);
                        found.parentArray.splice(found.index, 1);
                        expandedNodeIds.delete(nodeId);
                        saveGkTree();
                        renderGkFolderTree();
                        for (const key of idbKeys) {
                            await deletePdfBlobFromIdb(key);
                        }
                        showGkToast(`நீக்கப்பட்டது: ${found.node.titleTa}`);
                    }
                );
            });
        } else if (action === 'view-pdf' && fileId) {
            void handleViewGkPdf(nodeId, fileId);
        } else if (action === 'download-pdf' && fileId) {
            void handleDownloadGkPdf(nodeId, fileId);
        } else if (action === 'delete-pdf' && fileId) {
            requireAdminThen(() => {
                const found = findNodeAndPath(gkTree, nodeId);
                if (!found) return;
                const file = found.node.files.find(f => f.id === fileId);
                if (!file) return;
                openConfirmModal(`"${file.title}" என்ற PDF கோப்பை நீக்க விரும்புகிறீர்களா?`, async () => {
                    found.node.files = found.node.files.filter(f => f.id !== fileId);
                    saveGkTree();
                    renderGkFolderTree();
                    if (file.url.startsWith('idb://')) {
                        await deletePdfBlobFromIdb(file.url.replace('idb://', ''));
                    }
                    showGkToast(`PDF நீக்கப்பட்டது: ${file.title}`);
                });
            });
        }
    });

    // Header "+ புதிய GK பிரிவு" button
    document.getElementById('gk-add-root-category-btn')?.addEventListener('click', () => {
        requireAdminThen(() => openNodeModal('add-root', null));
    });

    // Header Admin Unlock button
    document.getElementById('gk-admin-mode-btn')?.addEventListener('click', () => {
        if (isGkAdminUnlocked()) {
            showGkToast('Admin Mode ஏற்கனவே திறந்துள்ளது. "+" பொத்தான் மூலம் புதிய தலைப்பு & PDF சேர்க்கலாம்.');
        } else if (typeof window.openSkkAdminPinModal === 'function') {
            window.openSkkAdminPinModal(false);
        }
    });

    // Expand All / Collapse All (smoothly animates live DOM nodes!)
    document.getElementById('gk-expand-all-btn')?.addEventListener('click', () => {
        if (!isMainFolderOpen) setMainFolderOpenState(true);
        collectAllNodeIds(gkTree, expandedNodeIds);
        container.querySelectorAll<HTMLElement>('[data-gk-node-card]').forEach(card => {
            card.classList.add('gk-is-open');
            const header = card.querySelector(':scope > .gk-accordion-header');
            header?.querySelectorAll<HTMLElement>('[data-gk-action="toggle"]').forEach(btn => {
                btn.setAttribute('aria-expanded', 'true');
            });
        });
    });

    document.getElementById('gk-collapse-all-btn')?.addEventListener('click', () => {
        expandedNodeIds.clear();
        container.querySelectorAll<HTMLElement>('[data-gk-node-card]').forEach(card => {
            card.classList.remove('gk-is-open');
            const header = card.querySelector(':scope > .gk-accordion-header');
            header?.querySelectorAll<HTMLElement>('[data-gk-action="toggle"]').forEach(btn => {
                btn.setAttribute('aria-expanded', 'false');
            });
        });
    });

    // Live search input
    const searchInput = document.getElementById('gk-search-input') as HTMLInputElement | null;
    searchInput?.addEventListener('input', () => {
        gkSearchQuery = searchInput.value.trim();
        if (gkSearchQuery && !isMainFolderOpen) setMainFolderOpenState(true);
        renderGkFolderTree();
    });

    // Sync with Admin PIN unlock/lock changes & auto-resume pending action
    window.addEventListener('skk-admin-lock-change', () => {
        renderGkFolderTree();
        if (isGkAdminUnlocked() && pendingAdminAction) {
            const actionToRun = pendingAdminAction;
            pendingAdminAction = null;
            window.setTimeout(actionToRun, 120);
        }
    });

    window.addEventListener('skk-universal-posts-updated', () => {
        renderGkFolderTree();
    });
    window.setTimeout(() => renderGkFolderTree(), 200);

    // Expose helper so Quick Tabs / Links can jump straight into GK and open it
    window.skkGkOpenSection = () => {
        if (!isMainFolderOpen) setMainFolderOpenState(true);
        const el = document.getElementById('gk-main-folder-section');
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGkFolderSection);
} else {
    initGkFolderSection();
}
