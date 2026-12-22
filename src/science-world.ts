// =============================================================================
// அறிவியல் உலகம்: அறிஞர்கள், கண்டுபிடிப்புகள் & முன்னோடிகள் (Science World)
// Admin PIN-Protected CRUD + Media Uploads & Dedicated Wikipedia-Style Editorial Articles
// =============================================================================

export interface ScienceWorldProfile {
    id: string;
    categoryType: string; // அறிவியல் அறிஞர் / கண்டுபிடிப்பாளர் / கண்டுபிடிப்பு / கண்டுபிடிப்பின் தந்தை
    titleName: string; // பெயர் / தலைப்பு & காலம் (எ.கா: ஆல்பர்ட் ஐன்ஸ்டீன், 1879 – 1955)
    photoUrl: string;
    overview: string; // பயография & அறிமுகம் (Biography & Overview)
    inventions: string; // முக்கியக் கண்டுபிடிப்புகள் & பங்களிப்புகள்
    historyFacts: string; // சிறப்புக் குறிப்புகள் & வரலாறு
    awardsHonors: string; // விருதுகள் & சிறப்புகள்
    isDefault?: boolean;
    createdAt: number;
}

declare global {
    interface Window {
        isSkkAdminUnlocked?: () => boolean;
        openSkkAdminPinModal?: (autoOpenAdmin?: boolean) => void;
        skkOpenScienceWorldCorner?: () => void;
        skkOpenScienceProfile?: (id: string) => void;
    }
}

const STORAGE_KEY = 'skk_science_world_v1';
const MEDIA_IDB_NAME = 'skk_science_world_media_db';
const MEDIA_IDB_STORE = 'images';

const DEFAULT_SCIENCE_PROFILES: ScienceWorldProfile[] = [
    {
        id: 'sci-kalam',
        categoryType: 'அறிவியல் முன்னோடி & ஏவுகணை நாயகன்',
        titleName: 'டாக்டர் ஏ.பி.ஜே. அப்துல் கலாம் (1931 – 2015)',
        photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/3/36/A._P._J._Abdul_Kalam.jpg',
        overview: 'இந்தியாவின் 11-வது குடியரசுத் தலைவர் மற்றும் \'இந்தியாவின் ஏவுகணை நாயகன்\' என்று போற்றப்பட்ட புகழ்பெற்ற விண்வெளி & பாதுகாப்பு விஞ்ஞானி. தமிழ்நாட்டின் ராமேஸ்வரத்தில் பிறந்து, உலக அரங்கில் இந்தியாவின் அறிவியல் பெருமையை உயர்த்தியவர்.',
        inventions: '1. இஸ்ரோவின் SLV-III செயற்கைக்கோள் ஏவுகலத் திட்ட இயக்குநர் (Project Director).\n2. DRDO-வில் அக்னி மற்றும் பிரித்வி ஏவுகணைத் திட்டங்களின் தலைமைச் சிற்பி.\n3. இந்தியாவின் தொழில்நுட்ப வளர்ச்சிக்கான \'இந்தியா 2020\' (India 2020) தொலைநோக்குத் திட்டம்.',
        historyFacts: 'இராமேஸ்வரத்தில் சிறுவயதில் நாளிதழ் விநியோகம் செய்து கல்வி கற்ந்தவர். மாணவர்களுடன் உரையாடுவதையே தனது வாழ்வின் சுவாசமாகக் கொண்டிருந்தார். இவரது பிறந்த நாளான அக்டோபர் 15-ஆம் நாள் ஐ.நா. சபையால் \'உலக மாணவர்கள் நாளாக\'க் கொண்டாடப்படுகிறது.',
        awardsHonors: 'பத்ம பூஷண் (1981), பத்ம விபூஷண் (1990), பாரத ரத்னா (1997), மற்றும் 40-க்கும் மேற்பட்ட பல்கலைக்கழகங்களின் கவுரவ டாக்டர் பட்டங்கள்.',
        isDefault: true,
        createdAt: 1734200000000
    },
    {
        id: 'sci-einstein',
        categoryType: 'அறிவியல் அறிஞர் & கோட்பாட்டு இயற்பியலாளர்',
        titleName: 'ஆல்பர்ட் ஐன்ஸ்டீன் (Albert Einstein, 1879 – 1955)',
        photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/3/3e/Einstein_1921_by_F_Schmutzer_-_restoration.jpg',
        overview: 'ஜெர்மனியில் பிறந்து உலகப் புகழ்பெற்ற கோட்பாட்டு இயற்பியலாளர். நவீன இயற்பியலின் இரண்டு தூண்களில் ஒன்றான சார்பியல் கோட்பாட்டை (Theory of Relativity) உருவாக்கி மனிதகுலத்தின் பிரபஞ்சப் பார்வையை மாற்றியமைத்தவர்.',
        inventions: '1. சிறப்புச் சார்பியல் கோட்பாடு மற்றும் பொதுச் சார்பியல் கோட்பாடு ($E = mc^2$).\n2. ஒளிமின் விளைவு (Photoelectric Effect) பற்றிய குவாண்டம் விளக்கமளித்தல்.\n3. பிரவுனியன் இயக்கம் பற்றிய கணிதவியல் விளக்கம்.',
        historyFacts: 'அறிவியல் சிந்தனையோடு உலக அமைதி, போர் எதிர்ப்பு மற்றும் மனிதநேயத்துக்காகக் குரல் கொடுத்த மாபெரும் சிந்தனையாளர். பிரின்ஸ்டன் இன்ஸ்டிடியூட் ஆப் அட்வான்ஸ்டு ஸ்டடியில் வாழ்நாளின் இறுதிவரை பணியாற்றினார்.',
        awardsHonors: 'இயற்பியலுக்கான நோபல் பரிசு (1921), கோப்லி பதக்கம், ஃபிராங்க்ளின் பதக்கம்.',
        isDefault: true,
        createdAt: 1734200001000
    },
    {
        id: 'sci-edison',
        categoryType: 'கண்டுபிடிப்பாளர் & தொழிலதிபர்',
        titleName: 'தாமஸ் ஆல்வா எடிசன் (Thomas Alva Edison, 1847 – 1931)',
        photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/9/9d/Thomas_Edison_by_L.C._Handy%2C_1922_%28cropped%29.jpg',
        overview: 'அமெரிக்காவின் தலைசிறந்த கண்டுபிடிப்பாளர் மற்றும் தொழிலதிபர். நவீன உலகின் இரவு நேர வாழ்க்கையை மாற்றியமைத்த மின்சார விளக்கு மற்றும் ஒலிப்பதிவுக் கருவிகளை உருவாக்கிய மாபெரும் சாதனையாளர்.',
        inventions: '1. நடைமுறைக்கு ஏற்ற ஒளிரும் மின்சார விளக்கு (Incandescent Light Bulb).\n2. ஒலியைப் பதிவு செய்து மீட்டமைக்கும் ஃபோனோகிராஃப் (Phonograph).\n3. மோஷன் பிக்சர் கேமரா மற்றும் Kinetoscope.',
        historyFacts: 'தனது வாழ்நாளில் 1,000-க்கும் மேற்பட்ட காப்புரிமைகளைப் பெற்றவர். மென்லோ பார்க் (Menlo Park) என்ற உலகின் முதல் தொழில்துறை ஆராய்ச்சி ஆய்வகத்தை நிறுவி கூட்டு ஆராய்ச்சி முறைக்கு வித்திட்டவர்.',
        awardsHonors: 'காங்கிரஸ் தங்கம் பதக்கம் (Congressional Gold Medal), பிராங்க்ளின் பதக்கம், பிரெஞ்சு லெஜியன் ஆஃப் ஹானர்.',
        isDefault: true,
        createdAt: 1734200002000
    }
];

// =============================================================================
// IndexedDB helpers for locally uploaded science photos
// =============================================================================
function openMediaIdb(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
        if (typeof indexedDB === 'undefined') {
            reject(new Error('IndexedDB unavailable'));
            return;
        }
        const req = indexedDB.open(MEDIA_IDB_NAME, 1);
        req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains(MEDIA_IDB_STORE)) {
                db.createObjectStore(MEDIA_IDB_STORE);
            }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error || new Error('DB error'));
    });
}

async function saveImageBlobToIdb(id: string, blob: Blob): Promise<void> {
    const db = await openMediaIdb();
    await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(MEDIA_IDB_STORE, 'readwrite');
        tx.objectStore(MEDIA_IDB_STORE).put(blob, id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
    });
    db.close();
}

async function getImageBlobFromIdb(id: string): Promise<Blob | null> {
    try {
        const db = await openMediaIdb();
        const blob = await new Promise<Blob | null>((resolve, reject) => {
            const tx = db.transaction(MEDIA_IDB_STORE, 'readonly');
            const req = tx.objectStore(MEDIA_IDB_STORE).get(id);
            req.onsuccess = () => resolve((req.result as Blob) || null);
            req.onerror = () => reject(req.error);
        });
        db.close();
        return blob;
    } catch {
        return null;
    }
}

async function deleteImageBlobFromIdb(id: string): Promise<void> {
    try {
        const db = await openMediaIdb();
        await new Promise<void>((resolve) => {
            const tx = db.transaction(MEDIA_IDB_STORE, 'readwrite');
            tx.objectStore(MEDIA_IDB_STORE).delete(id);
            tx.oncomplete = () => resolve();
            tx.onerror = () => resolve();
        });
        db.close();
    } catch {
        // ignore
    }
}

// =============================================================================
// State & Persistence
// =============================================================================
let scienceProfiles: ScienceWorldProfile[] = [];
let activeProfileId: string | null = null;
let editingProfileId: string | null = null;
let searchQuery = '';
let pendingAdminAction: (() => void) | null = null;
let pendingConfirmAction: (() => void) | null = null;
const resolvedImageCache = new Map<string, string>();

function normalizeImageUrl(raw: string): string {
    const trimmed = (raw || '').trim();
    if (!trimmed) return '';
    const gdriveMatch =
        trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/) ||
        trimmed.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/) ||
        trimmed.match(/drive\.google\.com\/uc\?.*id=([a-zA-Z0-9_-]+)/);
    if (gdriveMatch && gdriveMatch[1]) {
        return `https://drive.google.com/thumbnail?id=${gdriveMatch[1]}&sz=w1000`;
    }
    return trimmed;
}

function loadScienceProfiles(): ScienceWorldProfile[] {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed) && parsed.length > 0) {
                return parsed;
            }
        }
    } catch {
        // fallback
    }
    return JSON.parse(JSON.stringify(DEFAULT_SCIENCE_PROFILES)) as ScienceWorldProfile[];
}

function saveScienceProfiles(): void {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(scienceProfiles));
    } catch {
        showScienceToast('சேமிப்பக இடம் நிரம்பியுள்ளது.', 'error');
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
        showScienceToast('தயவுசெய்து முதலில் Admin PIN உள்ளிடவும்.', 'error');
    }
}

function escapeHtml(val: string): string {
    return String(val ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

async function resolveImageUrl(url: string): Promise<string> {
    if (!url) return '';
    if (!url.startsWith('idb-img://')) return normalizeImageUrl(url);
    const key = url.replace('idb-img://', '');
    const cached = resolvedImageCache.get(key);
    if (cached) return cached;
    const blob = await getImageBlobFromIdb(key);
    if (!blob) return '';
    const objUrl = URL.createObjectURL(blob);
    resolvedImageCache.set(key, objUrl);
    return objUrl;
}

function hydrateDeferredImages(root: HTMLElement): void {
    const imgs = root.querySelectorAll<HTMLImageElement>('img[data-idb-src]');
    imgs.forEach(img => {
        const rawSrc = img.getAttribute('data-idb-src') || '';
        if (!rawSrc) return;
        void resolveImageUrl(rawSrc).then(resolved => {
            if (resolved) {
                img.src = resolved;
                img.classList.remove('hidden');
                const fallback = img.nextElementSibling as HTMLElement | null;
                if (fallback?.hasAttribute('data-img-fallback')) {
                    fallback.classList.add('hidden');
                }
            }
        });
    });
}

// Toast
let toastTimer: number | null = null;
function showScienceToast(message: string, variant: 'success' | 'error' = 'success'): void {
    let el = document.getElementById('skk-science-toast');
    if (!el) {
        el = document.createElement('div');
        el.id = 'skk-science-toast';
        document.body.appendChild(el);
    }
    el.className =
        'fixed bottom-5 left-5 z-[140] max-w-sm px-4 py-3 rounded-2xl shadow-2xl border-2 text-xs sm:text-sm font-extrabold flex items-center gap-2.5 transition-all duration-300 ' +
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
// Sidebar Directory Renderer (#science-world-corner)
// =============================================================================
function renderSidebarDirectory(): void {
    const listWrap = document.getElementById('science-list-container');
    const countEl = document.getElementById('science-count-text');
    const searchWrap = document.getElementById('science-search-wrap');
    if (!listWrap) return;

    if (countEl) {
        countEl.textContent =
            scienceProfiles.length === 1
                ? '1 அறிவியல் பதிவு · விக்கிப்பீடியா பாணி'
                : `${scienceProfiles.length} அறிவியல் பதிவுகள் · விக்கிப்பீடியா பாணி`;
    }
    if (searchWrap) {
        searchWrap.classList.toggle('hidden', scienceProfiles.length < 2);
    }

    const q = searchQuery.trim().toLowerCase();
    const filtered = q
        ? scienceProfiles.filter(
              p =>
                  p.titleName.toLowerCase().includes(q) ||
                  p.categoryType.toLowerCase().includes(q) ||
                  p.overview.toLowerCase().includes(q)
          )
        : scienceProfiles;

    if (filtered.length === 0) {
        listWrap.innerHTML = `
            <div class="py-6 px-4 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-300 space-y-2">
                <p class="text-xs font-bold text-slate-600">பதிவுகள் எதுவும் இல்லை.</p>
                <button type="button" data-sci-action="clear-search" class="px-3 py-1.5 rounded-lg bg-royal-900 text-gold-300 text-xs font-bold cursor-pointer">
                    அனைத்தையும் காட்டு
                </button>
            </div>
        `;
        return;
    }

    const itemsHtml = filtered
        .map(p => {
            const safeId = escapeHtml(p.id);
            const safeTitle = escapeHtml(p.titleName);
            const safeCat = escapeHtml(p.categoryType);
            const safeSummary = escapeHtml(p.overview);
            const isIdb = p.photoUrl?.startsWith('idb-img://');
            const directSrc = !isIdb ? normalizeImageUrl(p.photoUrl) : '';

            return `
                <button
                    type="button"
                    data-sci-action="open-profile"
                    data-sci-id="${safeId}"
                    class="w-full text-left group rounded-2xl border border-slate-200 hover:border-gold-500 bg-white hover:bg-amber-50/40 p-3.5 transition-all duration-200 shadow-xs hover:shadow-md flex items-start gap-3.5 cursor-pointer"
                >
                    <div class="relative w-14 h-16 rounded-xl overflow-hidden bg-gradient-to-br from-royal-950 via-royal-900 to-emerald-900 border border-gold-500/60 shrink-0 flex items-center justify-center shadow-sm">
                        ${
                            p.photoUrl
                                ? `<img
                                    ${isIdb ? `data-idb-src="${escapeHtml(p.photoUrl)}"` : `src="${escapeHtml(directSrc)}"`}
                                    alt="${safeTitle}"
                                    referrerpolicy="no-referrer"
                                    class="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300 ${isIdb ? 'hidden' : ''}"
                                    onerror="this.classList.add('hidden'); this.nextElementSibling?.classList.remove('hidden');"
                                  />`
                                : ''
                        }
                        <span data-img-fallback class="${p.photoUrl && !isIdb ? 'hidden' : ''} text-gold-300 font-bold text-xs select-none">
                            <i class="fa-solid fa-atom text-base"></i>
                        </span>
                    </div>

                    <div class="min-w-0 flex-1 space-y-1">
                        <div class="flex items-start justify-between gap-2">
                            <div class="min-w-0">
                                <span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 text-[10px] font-extrabold tracking-wide">${safeCat}</span>
                                <h4 class="text-xs sm:text-sm font-extrabold text-royal-950 group-hover:text-royal-800 leading-snug truncate mt-1">
                                    ${safeTitle}
                                </h4>
                            </div>
                            <span class="w-7 h-7 rounded-lg bg-slate-100 group-hover:bg-royal-900 text-slate-500 group-hover:text-gold-400 flex items-center justify-center text-[11px] shrink-0 transition-colors mt-0.5">
                                <i class="fa-solid fa-arrow-right"></i>
                            </span>
                        </div>
                        <p class="text-xs text-slate-600 font-medium leading-relaxed line-clamp-2">
                            ${safeSummary}
                        </p>
                        <p class="pt-1 text-[11px] font-bold text-royal-800 group-hover:text-amber-800 transition-colors">
                            முழு விக்கிப்பீடியா கட்டுரை படிக்க →
                        </p>
                    </div>
                </button>
            `;
        })
        .join('');

    listWrap.innerHTML = `<div class="space-y-3">${itemsHtml}</div>`;
    hydrateDeferredImages(listWrap);
}

// =============================================================================
// Dedicated Article Profile Page Overlay
// =============================================================================
function ensureScienceOverlaysExist(): void {
    if (document.getElementById('skk-science-profile-page')) return;

    const root = document.createElement('div');
    root.innerHTML = `
        <!-- 1. Dedicated Full Article Profile Page -->
        <div id="skk-science-profile-page" class="hidden fixed inset-0 z-[115] bg-royal-950/80 backdrop-blur-xs overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="science-profile-heading">
            <div class="min-h-full px-3 sm:px-6 py-4 sm:py-8 flex items-start justify-center">
                <div id="science-profile-surface" class="w-full max-w-4xl bg-[#FBF9F5] rounded-3xl shadow-2xl border-2 border-gold-500/85 overflow-hidden gk-reveal-in">
                    <!-- Dynamic Profile Rendered Here -->
                </div>
            </div>
        </div>

        <!-- 2. Admin Add / Edit Science Profile Modal -->
        <div id="skk-science-form-modal" class="hidden fixed inset-0 z-[125] bg-royal-950/80 backdrop-blur-xs overflow-y-auto p-3 sm:p-6" role="dialog" aria-modal="true" aria-labelledby="science-form-title">
            <div class="min-h-full flex items-center justify-center">
                <div class="bg-white rounded-3xl shadow-2xl border-2 border-gold-500 w-full max-w-2xl overflow-hidden gk-reveal-in">
                    <div class="bg-gradient-to-r from-royal-950 via-royal-900 to-emerald-950 px-5 sm:px-6 py-4 border-b-2 border-gold-500 flex items-center justify-between gap-3">
                        <div class="flex items-center gap-3 min-w-0">
                            <span class="w-10 h-10 rounded-xl bg-gold-500 text-royal-950 flex items-center justify-center text-lg shrink-0">
                                <i class="fa-solid fa-atom"></i>
                            </span>
                            <div class="min-w-0">
                                <h3 id="science-form-title" class="text-white font-extrabold text-sm sm:text-base truncate">
                                    புதிய அறிவியல் பதிவு சேர் (Add Science Profile)
                                </h3>
                                <p class="text-[11px] text-gold-300 font-medium truncate">
                                    விக்கிப்பீடியா பாணி துணைத் தலைப்புகள் • பெரிய புகைப்படம்
                                </p>
                            </div>
                        </div>
                        <button type="button" id="science-form-close-btn" class="w-9 h-9 rounded-xl bg-white/10 hover:bg-rose-600 text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer" aria-label="Close">
                            <i class="fa-solid fa-xmark"></i>
                        </button>
                    </div>

                    <form id="skk-science-form" class="p-5 sm:p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                        <div>
                            <label for="sf-cat" class="block text-xs font-extrabold text-royal-950 mb-1.5">பிரிவு வகை (Category Type) *</label>
                            <input id="sf-cat" type="text" required placeholder="எ.கா: அறிவியல் அறிஞர் / கண்டுபிடிப்பாளர் / கண்டுபிடிப்பு / கண்டுபிடிப்பின் தந்தை" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 outline-none text-sm font-bold text-royal-950" />
                        </div>

                        <div>
                            <label for="sf-title" class="block text-xs font-extrabold text-royal-950 mb-1.5">பெயர் / தலைப்பு &amp; காலம் (Name / Title &amp; Era) *</label>
                            <input id="sf-title" type="text" required placeholder="எ.கா: ஆல்பர்ட் ஐன்ஸ்டீன், 1879 – 1955" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 outline-none text-sm font-bold text-royal-950" />
                        </div>

                        <!-- Photo Upload / Image URL -->
                        <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                            <div class="flex items-center justify-between gap-2">
                                <span class="text-xs font-extrabold text-royal-950">புகைப்படம் (Photo Upload அல்லது Image URL — பெரியதாகத் தெரியும்)</span>
                                <span id="sf-photo-preview-wrap" class="hidden inline-flex items-center gap-2 text-[11px] font-bold text-emerald-700">
                                    <img id="sf-photo-preview" src="" alt="Preview" class="w-8 h-8 rounded-lg object-cover border border-gold-400" />
                                    <span>தயார்</span>
                                </span>
                            </div>
                            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label for="sf-photo-file" class="block text-[11px] font-bold text-slate-600 mb-1">வழி 1: புகைப்படம் பதிவேற்று</label>
                                    <input id="sf-photo-file" type="file" accept="image/*" class="block w-full text-xs text-slate-700 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-royal-900 file:text-gold-400 hover:file:bg-royal-800 cursor-pointer" />
                                </div>
                                <div>
                                    <label for="sf-photo-url" class="block text-[11px] font-bold text-slate-600 mb-1">வழி 2: அல்லது Image / Drive URL</label>
                                    <input id="sf-photo-url" type="url" placeholder="https://..." class="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 outline-none text-xs font-english text-slate-800" />
                                </div>
                            </div>
                        </div>

                        <div>
                            <label for="sf-overview" class="block text-xs font-extrabold text-royal-950 mb-1.5">பயோகிராஃபி &amp; அறிமுகம் (Biography &amp; Overview) *</label>
                            <textarea id="sf-overview" rows="4" required placeholder="அறிஞரின் பயография மற்றும் விரிவான அறிமுகத்தை எழுதவும்..." class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 outline-none text-sm font-medium text-slate-800 leading-relaxed"></textarea>
                        </div>

                        <div>
                            <label for="sf-inventions" class="block text-xs font-extrabold text-royal-950 mb-1.5">முக்கியக் கண்டுபிடிப்புகள் &amp; பங்களிப்புகள் (Key Inventions &amp; Discoveries — விருப்பம்)</label>
                            <textarea id="sf-inventions" rows="3" placeholder="முக்கியக் கண்டுபிடிப்புகள் மற்றும் சாதனைகள்..." class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 outline-none text-xs sm:text-sm font-medium text-slate-800 leading-relaxed"></textarea>
                        </div>

                        <div>
                            <label for="sf-history" class="block text-xs font-extrabold text-royal-950 mb-1.5">சிறப்புக் குறிப்புகள் &amp; வரலாறு (Notable Facts &amp; History — விருப்பம்)</label>
                            <textarea id="sf-history" rows="3" placeholder="வரலாற்றுச் சிறப்புக் குறிப்புகள் அல்லது சுவாரசிய நிகழ்வுகள்..." class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 outline-none text-xs sm:text-sm font-medium text-slate-800 leading-relaxed"></textarea>
                        </div>

                        <div>
                            <label for="sf-awards" class="block text-xs font-extrabold text-royal-950 mb-1.5">விருதுகள் &amp; சிறப்புகள் (Awards &amp; Honors — விருப்பம்)</label>
                            <textarea id="sf-awards" rows="2" placeholder="பெற்ற விருதுகள் மற்றும் கௌரவங்கள்..." class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 outline-none text-xs sm:text-sm font-medium text-slate-800 leading-relaxed"></textarea>
                        </div>

                        <div class="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                            <button type="button" id="science-form-cancel-btn" class="min-h-[42px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm transition-colors cursor-pointer">
                                ரத்து செய்
                            </button>
                            <button type="submit" id="science-form-submit-btn" class="min-h-[42px] px-5 py-2 rounded-xl bg-royal-900 hover:bg-royal-800 text-gold-400 font-extrabold text-xs sm:text-sm shadow inline-flex items-center gap-2 transition-all cursor-pointer">
                                <i class="fa-solid fa-check"></i>
                                <span>சேமி (Save Article)</span>
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>

        <!-- 3. Delete Confirmation Modal -->
        <div id="skk-science-confirm-modal" class="hidden fixed inset-0 z-[135] bg-royal-950/80 backdrop-blur-xs flex items-center justify-center p-4" role="dialog" aria-modal="true">
            <div class="bg-white rounded-3xl shadow-2xl border-2 border-rose-400 w-full max-w-md overflow-hidden gk-reveal-in">
                <div class="bg-rose-900 px-5 py-3.5 flex items-center gap-2.5 text-white">
                    <i class="fa-solid fa-triangle-exclamation text-amber-300 text-lg"></i>
                    <h3 class="font-extrabold text-sm sm:text-base">நீக்குவதை உறுதி செய்க</h3>
                </div>
                <div class="p-5 space-y-4">
                    <p id="science-confirm-msg" class="text-sm text-slate-700 font-semibold leading-relaxed"></p>
                    <div class="flex items-center justify-end gap-2.5">
                        <button type="button" id="science-confirm-cancel" class="min-h-[40px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm cursor-pointer">வேண்டாம்</button>
                        <button type="button" id="science-confirm-ok" class="min-h-[40px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs sm:text-sm shadow cursor-pointer">ஆம், நீக்கு</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(root);
    bindOverlayEvents();
}

function renderProfilePage(): void {
    const page = document.getElementById('skk-science-profile-page');
    const surface = document.getElementById('science-profile-surface');
    if (!page || !surface || !activeProfileId) return;

    const p = scienceProfiles.find(item => item.id === activeProfileId);
    if (!p) {
        closeProfilePage();
        return;
    }

    const admin = isAdminUnlocked();
    const safeId = escapeHtml(p.id);
    const safeCat = escapeHtml(p.categoryType);
    const safeTitle = escapeHtml(p.titleName);
    const isIdb = p.photoUrl?.startsWith('idb-img://');
    const directSrc = !isIdb ? normalizeImageUrl(p.photoUrl) : '';

    surface.innerHTML = `
        <div class="relative bg-gradient-to-r from-royal-950 via-royal-900 to-emerald-950 px-6 py-6 sm:py-8 text-white border-b-2 border-gold-500 flex items-center justify-between gap-4">
            <div class="space-y-2 min-w-0">
                <span class="px-3 py-1 rounded-full bg-gold-400 text-royal-950 text-xs font-extrabold tracking-wide shadow-xs inline-block">
                    ${safeCat}
                </span>
                <h2 id="science-profile-heading" class="text-xl sm:text-3xl font-extrabold tracking-tight leading-tight">
                    ${safeTitle}
                </h2>
                <p class="text-xs text-gold-300 font-medium">அறிவியல் உலகம் — விக்கிப்பீடியா பாணி கட்டுரை</p>
            </div>
            <div class="flex items-center gap-2 shrink-0">
                ${
                    admin
                        ? `
                    <button type="button" data-sci-action="edit-profile" data-sci-id="${safeId}" class="px-3.5 py-2 rounded-xl bg-white/12 hover:bg-gold-500 text-white hover:text-royal-950 border border-white/25 text-xs font-extrabold transition-all inline-flex items-center gap-1.5 cursor-pointer">
                        <i class="fa-solid fa-pen-to-square"></i>
                        <span>திருத்து</span>
                    </button>
                    <button type="button" data-sci-action="delete-profile" data-sci-id="${safeId}" class="px-3.5 py-2 rounded-xl bg-rose-600/80 hover:bg-rose-700 text-white border border-rose-400 text-xs font-extrabold transition-all inline-flex items-center gap-1.5 cursor-pointer">
                        <i class="fa-solid fa-trash-can"></i>
                        <span>நீக்கு</span>
                    </button>
                `
                        : ''
                }
                <button type="button" data-sci-action="close" class="w-10 h-10 rounded-xl bg-white/15 hover:bg-rose-600 text-white flex items-center justify-center text-lg transition-colors cursor-pointer" aria-label="Close">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            </div>
        </div>

        <div class="p-5 sm:p-8 space-y-6 max-h-[76vh] overflow-y-auto">
            ${
                p.photoUrl
                    ? `
                <div class="relative w-full max-w-xl mx-auto rounded-2xl overflow-hidden bg-slate-900 border-2 border-gold-400 shadow-xl p-2 bg-gradient-to-b from-royal-950 to-slate-900">
                    <img
                        ${isIdb ? `data-idb-src="${escapeHtml(p.photoUrl)}"` : `src="${escapeHtml(directSrc)}"`}
                        alt="${safeTitle}"
                        referrerpolicy="no-referrer"
                        class="w-full max-h-[460px] object-contain rounded-xl mx-auto ${isIdb ? 'hidden' : ''}"
                        onerror="this.classList.add('hidden');"
                    />
                    <div class="p-3 text-center text-xs font-bold text-gold-300">
                        ${safeTitle}
                    </div>
                </div>
            `
                    : ''
            }

            <!-- 1. Biography & Overview -->
            <div class="space-y-3 bg-white rounded-2xl border border-stone-200 p-5 shadow-xs">
                <h4 class="text-sm font-extrabold text-amber-800 uppercase tracking-wide flex items-center gap-2">
                    <i class="fa-solid fa-book-open"></i>
                    <span>பயோகிராஃபி &amp; அறிமுகம் (Biography &amp; Overview)</span>
                </h4>
                <div class="text-sm sm:text-base text-stone-800 leading-[1.85] font-medium whitespace-pre-line">
                    ${escapeHtml(p.overview)}
                </div>
            </div>

            <!-- 2. Inventions & Discoveries (Auto-hidden if empty) -->
            ${
                p.inventions.trim()
                    ? `
                <div class="space-y-3 bg-white rounded-2xl border border-stone-200 p-5 shadow-xs">
                    <h4 class="text-sm font-extrabold text-amber-800 uppercase tracking-wide flex items-center gap-2">
                        <i class="fa-solid fa-lightbulb"></i>
                        <span>முக்கியக் கண்டுபிடிப்புகள் &amp; பங்களிப்புகள் (Key Inventions &amp; Discoveries)</span>
                    </h4>
                    <div class="text-sm sm:text-base text-stone-800 leading-[1.85] font-medium whitespace-pre-line">
                        ${escapeHtml(p.inventions)}
                    </div>
                </div>
            `
                    : ''
            }

            <!-- 3. Notable Facts & History (Auto-hidden if empty) -->
            ${
                p.historyFacts.trim()
                    ? `
                <div class="space-y-3 bg-white rounded-2xl border border-stone-200 p-5 shadow-xs">
                    <h4 class="text-sm font-extrabold text-amber-800 uppercase tracking-wide flex items-center gap-2">
                        <i class="fa-solid fa-landmark"></i>
                        <span>சிறப்புக் குறிப்புகள் &amp; வரலாறு (Notable Facts &amp; History)</span>
                    </h4>
                    <div class="text-sm sm:text-base text-stone-800 leading-[1.85] font-medium whitespace-pre-line">
                        ${escapeHtml(p.historyFacts)}
                    </div>
                </div>
            `
                    : ''
            }

            <!-- 4. Awards & Honors (Auto-hidden if empty) -->
            ${
                p.awardsHonors.trim()
                    ? `
                <div class="space-y-3 bg-white rounded-2xl border border-stone-200 p-5 shadow-xs">
                    <h4 class="text-sm font-extrabold text-amber-800 uppercase tracking-wide flex items-center gap-2">
                        <i class="fa-solid fa-award"></i>
                        <span>விருதுகள் &amp; சிறப்புகள் (Awards &amp; Honors)</span>
                    </h4>
                    <div class="text-sm sm:text-base text-stone-800 leading-[1.85] font-medium whitespace-pre-line">
                        ${escapeHtml(p.awardsHonors)}
                    </div>
                </div>
            `
                    : ''
            }
        </div>
    `;

    page.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
    hydrateDeferredImages(surface);
}

function openProfilePage(id: string): void {
    ensureScienceOverlaysExist();
    activeProfileId = id;
    renderProfilePage();
}

function closeProfilePage(): void {
    activeProfileId = null;
    const page = document.getElementById('skk-science-profile-page');
    if (page) page.classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
}

function openFormModal(editId: string | null): void {
    ensureScienceOverlaysExist();
    editingProfileId = editId;
    const modal = document.getElementById('skk-science-form-modal');
    const titleEl = document.getElementById('science-form-title');
    const catInput = document.getElementById('sf-cat') as HTMLInputElement;
    const titleInput = document.getElementById('sf-title') as HTMLInputElement;
    const urlInput = document.getElementById('sf-photo-url') as HTMLInputElement;
    const overviewInput = document.getElementById('sf-overview') as HTMLTextAreaElement;
    const invInput = document.getElementById('sf-inventions') as HTMLTextAreaElement;
    const histInput = document.getElementById('sf-history') as HTMLTextAreaElement;
    const awardsInput = document.getElementById('sf-awards') as HTMLTextAreaElement;
    const previewWrap = document.getElementById('sf-photo-preview-wrap');
    const previewImg = document.getElementById('sf-photo-preview') as HTMLImageElement;

    if (!modal) return;
    previewWrap?.classList.add('hidden');

    if (editId) {
        if (titleEl) titleEl.textContent = 'அறிவியல் பதிவைத் திருத்து (Edit Science Profile)';
        const found = scienceProfiles.find(item => item.id === editId);
        if (found) {
            catInput.value = found.categoryType;
            titleInput.value = found.titleName;
            urlInput.value = found.photoUrl && !found.photoUrl.startsWith('idb-img://') ? found.photoUrl : '';
            overviewInput.value = found.overview;
            invInput.value = found.inventions;
            histInput.value = found.historyFacts;
            awardsInput.value = found.awardsHonors;
            if (found.photoUrl) {
                void resolveImageUrl(found.photoUrl).then(url => {
                    if (url && previewImg && previewWrap) {
                        previewImg.src = url;
                        previewWrap.classList.remove('hidden');
                    }
                });
            }
        }
    } else {
        if (titleEl) titleEl.textContent = 'புதிய அறிவியல் பதிவு சேர் (Add Science Profile)';
        catInput.value = '';
        titleInput.value = '';
        urlInput.value = '';
        overviewInput.value = '';
        invInput.value = '';
        histInput.value = '';
        awardsInput.value = '';
    }

    modal.classList.remove('hidden');
}

function closeFormModal(): void {
    editingProfileId = null;
    document.getElementById('skk-science-form-modal')?.classList.add('hidden');
}

function openConfirmModal(msg: string, onConfirm: () => void): void {
    ensureScienceOverlaysExist();
    pendingConfirmAction = onConfirm;
    const modal = document.getElementById('skk-science-confirm-modal')!;
    const msgEl = document.getElementById('science-confirm-msg')!;
    msgEl.textContent = msg;
    modal.classList.remove('hidden');
}

function closeConfirmModal(): void {
    pendingConfirmAction = null;
    document.getElementById('skk-science-confirm-modal')?.classList.add('hidden');
}

async function storeUploadedImage(file: File): Promise<string> {
    const id = `sci-photo-${Date.now()}`;
    try {
        await saveImageBlobToIdb(id, file);
        return `idb-img://${id}`;
    } catch {
        return await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ''));
            reader.onerror = () => reject(new Error('Read failed'));
            reader.readAsDataURL(file);
        });
    }
}

function bindOverlayEvents(): void {
    const profilePage = document.getElementById('skk-science-profile-page');
    profilePage?.addEventListener('click', (e) => {
        if (e.target === profilePage) {
            closeProfilePage();
            return;
        }
        const btn = (e.target as HTMLElement)?.closest<HTMLElement>('[data-sci-action]');
        if (!btn) return;
        const action = btn.getAttribute('data-sci-action');
        const sciId = btn.getAttribute('data-sci-id');

        if (action === 'close') {
            closeProfilePage();
        } else if (action === 'edit-profile' && sciId) {
            requireAdmin(() => openFormModal(sciId));
        } else if (action === 'delete-profile' && sciId) {
            requireAdmin(() => {
                const target = scienceProfiles.find(item => item.id === sciId);
                if (!target) return;
                openConfirmModal(`"${target.titleName}" பதிவை நீக்க விரும்புகிறீர்களா?`, async () => {
                    if (target.photoUrl?.startsWith('idb-img://')) {
                        await deleteImageBlobFromIdb(target.photoUrl.replace('idb-img://', ''));
                    }
                    scienceProfiles = scienceProfiles.filter(item => item.id !== sciId);
                    saveScienceProfiles();
                    closeProfilePage();
                    renderSidebarDirectory();
                    showScienceToast('பதிவு நீக்கப்பட்டது.');
                });
            });
        }
    });

    window.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        const confirmModal = document.getElementById('skk-science-confirm-modal');
        const formModal = document.getElementById('skk-science-form-modal');
        if (confirmModal && !confirmModal.classList.contains('hidden')) {
            closeConfirmModal();
        } else if (formModal && !formModal.classList.contains('hidden')) {
            closeFormModal();
        } else if (activeProfileId) {
            closeProfilePage();
        }
    });

    document.getElementById('science-form-close-btn')?.addEventListener('click', closeFormModal);
    document.getElementById('science-form-cancel-btn')?.addEventListener('click', closeFormModal);
    document.getElementById('skk-science-form-modal')?.addEventListener('click', (e) => {
        if (e.target === e.currentTarget) closeFormModal();
    });

    const photoFileInput = document.getElementById('sf-photo-file') as HTMLInputElement | null;
    const photoUrlInput = document.getElementById('sf-photo-url') as HTMLInputElement | null;
    photoFileInput?.addEventListener('change', () => {
        const f = photoFileInput.files?.[0];
        const previewWrap = document.getElementById('sf-photo-preview-wrap');
        const previewImg = document.getElementById('sf-photo-preview') as HTMLImageElement | null;
        if (f && previewImg && previewWrap) {
            previewImg.src = URL.createObjectURL(f);
            previewWrap.classList.remove('hidden');
        }
    });
    photoUrlInput?.addEventListener('input', () => {
        const val = normalizeImageUrl(photoUrlInput.value);
        const previewWrap = document.getElementById('sf-photo-preview-wrap');
        const previewImg = document.getElementById('sf-photo-preview') as HTMLImageElement | null;
        if (val && previewImg && previewWrap) {
            previewImg.src = val;
            previewWrap.classList.remove('hidden');
        }
    });

    document.getElementById('skk-science-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!isAdminUnlocked()) {
            const editRef = editingProfileId;
            closeFormModal();
            requireAdmin(() => openFormModal(editRef));
            return;
        }

        const categoryType = (document.getElementById('sf-cat') as HTMLInputElement).value.trim();
        const titleName = (document.getElementById('sf-title') as HTMLInputElement).value.trim();
        const urlRaw = (document.getElementById('sf-photo-url') as HTMLInputElement).value.trim();
        const pickedPhoto = (document.getElementById('sf-photo-file') as HTMLInputElement).files?.[0];
        const overview = (document.getElementById('sf-overview') as HTMLTextAreaElement).value.trim();
        const inventions = (document.getElementById('sf-inventions') as HTMLTextAreaElement).value.trim();
        const historyFacts = (document.getElementById('sf-history') as HTMLTextAreaElement).value.trim();
        const awardsHonors = (document.getElementById('sf-awards') as HTMLTextAreaElement).value.trim();
        const submitBtn = document.getElementById('science-form-submit-btn') as HTMLButtonElement;

        if (!categoryType || !titleName || !overview) return;

        submitBtn.disabled = true;
        let finalPhotoUrl = normalizeImageUrl(urlRaw);
        try {
            if (pickedPhoto) {
                finalPhotoUrl = await storeUploadedImage(pickedPhoto);
            }
        } finally {
            submitBtn.disabled = false;
        }

        if (editingProfileId) {
            const target = scienceProfiles.find(item => item.id === editingProfileId);
            if (!target) return;
            target.categoryType = categoryType;
            target.titleName = titleName;
            if (finalPhotoUrl) target.photoUrl = finalPhotoUrl;
            target.overview = overview;
            target.inventions = inventions;
            target.historyFacts = historyFacts;
            target.awardsHonors = awardsHonors;
            saveScienceProfiles();
            renderSidebarDirectory();
            const reopenedId = target.id;
            closeFormModal();
            if (activeProfileId === reopenedId) renderProfilePage();
            showScienceToast(`புதுப்பிக்கப்பட்டது: ${titleName}`);
        } else {
            const newId = `sci-${Date.now()}`;
            const created: ScienceWorldProfile = {
                id: newId,
                categoryType,
                titleName,
                photoUrl: finalPhotoUrl,
                overview,
                inventions,
                historyFacts,
                awardsHonors,
                isDefault: false,
                createdAt: Date.now()
            };
            scienceProfiles.unshift(created);
            saveScienceProfiles();
            renderSidebarDirectory();
            closeFormModal();
            openProfilePage(newId);
            showScienceToast(`புதிய அறிவியல் பதிவு சேமிக்கப்பட்டது: ${titleName}`);
        }
    });

    document.getElementById('science-confirm-cancel')?.addEventListener('click', closeConfirmModal);
    document.getElementById('skk-science-confirm-modal')?.addEventListener('click', (e) => {
        if (e.target === e.currentTarget) closeConfirmModal();
    });
    document.getElementById('science-confirm-ok')?.addEventListener('click', () => {
        const fn = pendingConfirmAction;
        closeConfirmModal();
        if (fn) fn();
    });
}

// =============================================================================
// Initialization
// =============================================================================
function initScienceWorld(): void {
    const corner = document.getElementById('science-world-corner');
    if (!corner) return;

    scienceProfiles = loadScienceProfiles();
    ensureScienceOverlaysExist();
    renderSidebarDirectory();

    const addBtn = document.getElementById('science-add-btn');
    if (addBtn) {
        addBtn.classList.toggle('hidden', !isAdminUnlocked());
    }

    document.getElementById('science-add-btn')?.addEventListener('click', () => {
        requireAdmin(() => openFormModal(null));
    });

    const listWrap = document.getElementById('science-list-container');
    listWrap?.addEventListener('click', (e) => {
        const target = (e.target as HTMLElement)?.closest<HTMLElement>('[data-sci-action]');
        if (!target) return;
        const action = target.getAttribute('data-sci-action');
        if (action === 'open-profile') {
            const id = target.getAttribute('data-sci-id');
            if (id) openProfilePage(id);
        } else if (action === 'clear-search') {
            searchQuery = '';
            const inp = document.getElementById('science-search-input') as HTMLInputElement | null;
            if (inp) inp.value = '';
            renderSidebarDirectory();
        }
    });

    const searchInput = document.getElementById('science-search-input') as HTMLInputElement | null;
    searchInput?.addEventListener('input', () => {
        searchQuery = searchInput.value.trim();
        renderSidebarDirectory();
    });

    window.addEventListener('skk-admin-lock-change', () => {
        const btn = document.getElementById('science-add-btn');
        if (btn) {
            btn.classList.toggle('hidden', !isAdminUnlocked());
        }
        if (activeProfileId) renderProfilePage();
        if (isAdminUnlocked() && pendingAdminAction) {
            const fn = pendingAdminAction;
            pendingAdminAction = null;
            window.setTimeout(fn, 120);
        }
    });

    window.skkOpenScienceWorldCorner = () => {
        corner.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    window.skkOpenScienceProfile = (id: string) => {
        openProfilePage(id);
    };
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initScienceWorld);
} else {
    initScienceWorld();
}
