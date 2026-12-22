// =============================================================================
// கணித அறிஞர்கள் (Mathematicians) — Corner/Sidebar Directory, Admin PIN-Protected
// CRUD + Media Uploads, & Dedicated Editorial Profile Page with 4 Sub-Folders
// =============================================================================

import ramanujanPortraitUrl from './assets/images/ramanujan_portrait_1797307948236.jpg';

export interface MathematicianDiscovery {
    id: string;
    title: string;
    formula?: string;
    description: string;
}

export interface MathematicianAnecdote {
    id: string;
    title: string;
    content: string;
}

export interface MathematicianGalleryItem {
    id: string;
    imageUrl?: string; // https://... OR idb-img://<id> OR data:image/...
    caption: string;
    note?: string;
}

export interface MathematicianProfile {
    id: string;
    nameTa: string;
    nameEn: string;
    photoUrl: string; // bundled asset, https://..., idb-img://<id>, or data:image/...
    era: string;
    birthplace?: string;
    famousContribution: string;
    quote?: string;
    biography: string; // Sub-folder 1: வாழ்க்கை வரலாறு (Tamil & English)
    discoveries: MathematicianDiscovery[]; // Sub-folder 2: முக்கிய கண்டுபிடிப்புகள்
    anecdotes: MathematicianAnecdote[]; // Sub-folder 3: சுவாரஸ்யமான நிகழ்வுகள்
    galleryNotes: MathematicianGalleryItem[]; // Sub-folder 4: புகைப்படங்கள் & குறிப்புகள்
    isDefault?: boolean;
    createdAt: number;
}

type ProfileTabKey = 'biography' | 'discoveries' | 'anecdotes' | 'gallery';

declare global {
    interface Window {
        isSkkAdminUnlocked?: () => boolean;
        openSkkAdminPinModal?: (autoOpenAdmin?: boolean) => void;
        skkOpenMathematiciansCorner?: () => void;
        skkOpenMathematicianProfile?: (id: string) => void;
    }
}

const STORAGE_KEY = 'skk_mathematicians_v2';
const MEDIA_IDB_NAME = 'skk_mathematicians_media_db';
const MEDIA_IDB_STORE = 'images';

const DEFAULT_MATHEMATICIANS: MathematicianProfile[] = [
    {
        id: 'math-srinivasa-ramanujan-v2',
        nameTa: 'ஸ்ரீனிவாச ராமானுஜன்',
        nameEn: 'Srinivasa Ramanujan',
        photoUrl: ramanujanPortraitUrl,
        era: '1887 – 1920',
        birthplace: 'ஈரோடு, தமிழ்நாடு, இந்தியா',
        famousContribution: 'இந்தியாவின் தலைசிறந்த கணித மேதை · எண் கோட்பாடு, தொடர் பின்னங்கள், ராமானுஜன் எண் 1729',
        quote: 'கடவுளின் எண்ணத்தை வெளிப்படுத்தாத எந்தவொரு சமன்பாடும் எனக்குப் பொருளற்றது.',
        biography: `அறிமுகம்:
இந்தியாவின் தலைசிறந்த கணித மேதை.

இளமைக் காலமும் கல்வியும்:
ஈரோட்டில் பிறந்து கும்பகோணத்தில் வளர்ந்தது, சிறுவயதிலேயே கணிதத்தில் காட்டிய ஆர்வம்.

முக்கியக் கணிதக் கண்டுபிடிப்புகள் & பங்களிப்புகள்:
எண் கோட்பாடு (Number Theory), முடிவிலாத் தொடர்கள் (Infinite Series), ராமானுஜன் எண் 1729, பகிர்வுச் சார்புகள் (Partition Functions).

சிறப்புக் குறிப்புகள் & சுவாரசிய நிகழ்வுகள்:
பேராசிரியர் ஜி.எச். ஹார்டியுடனான கேம்பிரிட்ஜ் ஆய்வுகள் மற்றும் 1729 டாக்ஸி எண் நிகழ்வு.

விருதுகள் & கௌரவங்கள்:
ராயல் சொசைட்டி உறுப்பினர் (FRS), தேசிய கணித தினம் (டிசம்பர் 22).

பொன்மொழிகள்:
"கடவுளின் எண்ணத்தை வெளிப்படுத்தாத எந்தவொரு சமன்பாடும் எனக்குப் பொருளற்றது."`,
        discoveries: [
            { id: 'd1', title: 'ராமானுஜன் எண் 1729', formula: '1729 = 1³ + 12³ = 9³ + 10³', description: 'இரண்டு வெவ்வேறு கன எண்களின் கூட்டுத்தொகையாக இரண்டு வழிகளில் வெளிப்படுத்தப்படும் மிகச்சிறிய எண்.' },
            { id: 'd2', title: 'முடிவிலாத் தொடர்கள் (Infinite Series)', formula: '1/π = (2√2/9801) Σ ...', description: 'பை (π) மதிப்பை மிக விரைவாகவும் துல்லியமாகவும் கணக்கிட உதவும் எல்லையற்ற தொடர்கள்.' },
            { id: 'd3', title: 'பகிர்வுச் சார்புகள் (Partition Functions)', formula: 'p(5n + 4) ≡ 0 (mod 5)', description: 'எண்களின் பாகுபடுத்தல் மற்றும் அதன் பண்புகள் பற்றிய புரட்சிகரமான கணிதக் கோட்பாடுகள்.' }
        ],
        anecdotes: [
            { id: 'a1', title: 'ஹார்டி-ராமானுஜன் டாக்ஸி எண் நிகழ்வு', content: 'ஹார்டி மருத்துவமனையில் ராமானுஜனைச் சந்தித்தபோது, தான் வந்த டாக்ஸி எண் 1729 என்றும், அது ஒரு மந்தமான எண் என்று தோன்றியதாகக் கூறினார். உடனே ராமானுஜன், அது மிக சுவாரசியமான எண் என்றும், இரண்டு கன எண்களின் கூட்டுத்தொகையை இரண்டு வழிகளில் தரும் மிகச்சிறிய எண் என்றும் உடனடியாகக் கூறினார்.' }
        ],
        galleryNotes: [
            { id: 'g1', imageUrl: ramanujanPortraitUrl, caption: 'ஸ்ரீனிவாச ராமானுஜன் — கணித மேதை', note: 'கேம்பிரிட்ஜ் பல்கலைக்கழகக் காலத்தில் எடுக்கப்பட்ட வரலாற்றுப் புகைப்படம்.' }
        ],
        isDefault: true,
        createdAt: 1734200000000
    }
];

// =============================================================================
// IndexedDB helpers for locally uploaded mathematician photos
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
        req.onerror = () => reject(req.error || new Error('Failed to open media DB'));
    });
}

async function saveImageBlobToIdb(id: string, blob: Blob): Promise<void> {
    const db = await openMediaIdb();
    await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(MEDIA_IDB_STORE, 'readwrite');
        tx.objectStore(MEDIA_IDB_STORE).put(blob, id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error || new Error('IDB save failed'));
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
let mathematicians: MathematicianProfile[] = [];
let activeProfileId: string | null = null;
let activeProfileTab: ProfileTabKey = 'biography';
let editingProfileId: string | null = null;
let sidebarSearchQuery = '';
let pendingAdminAction: (() => void) | null = null;
let pendingConfirmAction: (() => void) | null = null;
const resolvedImageCache = new Map<string, string>();

function normalizeImageUrl(raw: string): string {
    const trimmed = (raw || '').trim();
    if (!trimmed) return '';
    // Convert Google Drive share links to high-res thumbnail URLs
    const gdriveMatch =
        trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/) ||
        trimmed.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/) ||
        trimmed.match(/drive\.google\.com\/uc\?.*id=([a-zA-Z0-9_-]+)/);
    if (gdriveMatch && gdriveMatch[1]) {
        return `https://drive.google.com/thumbnail?id=${gdriveMatch[1]}&sz=w1000`;
    }
    return trimmed;
}

function loadMathematicians(): MathematicianProfile[] {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed) && parsed.length > 0) {
                return parsed;
            }
        }
    } catch {
        // fallback to default list
    }
    return JSON.parse(JSON.stringify(DEFAULT_MATHEMATICIANS)) as MathematicianProfile[];
}

function saveMathematicians(): void {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(mathematicians));
    } catch {
        showMathToast('சேமிப்பக இடம் நிரம்பியுள்ளது. சிறிய புகைப்படம் அல்லது Image URL பயன்படுத்தவும்.', 'error');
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
        showMathToast('தயவுசெய்து முதலில் Admin PIN உள்ளிடவும்.', 'error');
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

function getInitials(nameEn: string, nameTa: string): string {
    const cleanEn = (nameEn || '').trim();
    if (cleanEn) {
        const parts = cleanEn.split(/\s+/).filter(Boolean);
        if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
        return cleanEn.slice(0, 2).toUpperCase();
    }
    return (nameTa || 'க').trim().slice(0, 2);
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

// =============================================================================
// Toast Notification (Non-blocking, zero window.alert)
// =============================================================================
let mathToastTimer: number | null = null;
function showMathToast(message: string, variant: 'success' | 'error' = 'success'): void {
    let el = document.getElementById('skk-math-toast');
    if (!el) {
        el = document.createElement('div');
        el.id = 'skk-math-toast';
        document.body.appendChild(el);
    }
    el.className =
        'fixed bottom-5 left-5 z-[140] max-w-sm px-4 py-3 rounded-2xl shadow-2xl border-2 text-xs sm:text-sm font-extrabold flex items-center gap-2.5 transition-all duration-300 ' +
        (variant === 'error'
            ? 'bg-rose-950 text-white border-rose-400'
            : 'bg-royal-950 text-gold-300 border-gold-500');
    el.innerHTML = `<i class="fa-solid ${variant === 'error' ? 'fa-circle-exclamation text-rose-400' : 'fa-circle-check text-emerald-400'} text-base shrink-0"></i><span>${escapeHtml(message)}</span>`;
    if (mathToastTimer) window.clearTimeout(mathToastTimer);
    mathToastTimer = window.setTimeout(() => {
        if (el) el.classList.add('opacity-0', 'translate-y-3', 'pointer-events-none');
    }, 3400);
}

// =============================================================================
// Parse & Format Helpers for Multi-line Sub-Folder Inputs
// =============================================================================
function parseDiscoveriesInput(text: string): MathematicianDiscovery[] {
    return text
        .split('\n')
        .map(line => line.trim())
        .filter(Boolean)
        .map((line, idx) => {
            const parts = line.split('::').map(p => p.trim());
            if (parts.length >= 3) {
                return { id: `disc-${Date.now()}-${idx}`, title: parts[0], formula: parts[1], description: parts.slice(2).join(' — ') };
            }
            if (parts.length === 2) {
                return { id: `disc-${Date.now()}-${idx}`, title: parts[0], description: parts[1] };
            }
            return { id: `disc-${Date.now()}-${idx}`, title: line, description: '' };
        });
}

function serializeDiscoveriesInput(items: MathematicianDiscovery[]): string {
    return items
        .map(d => {
            if (d.formula && d.description) return `${d.title} :: ${d.formula} :: ${d.description}`;
            if (d.description) return `${d.title} :: ${d.description}`;
            return d.title;
        })
        .join('\n');
}

function parseAnecdotesInput(text: string): MathematicianAnecdote[] {
    return text
        .split('\n')
        .map(line => line.trim())
        .filter(Boolean)
        .map((line, idx) => {
            const parts = line.split('::').map(p => p.trim());
            if (parts.length >= 2) {
                return { id: `anec-${Date.now()}-${idx}`, title: parts[0], content: parts.slice(1).join(' — ') };
            }
            return { id: `anec-${Date.now()}-${idx}`, title: `நிகழ்வு ${idx + 1}`, content: line };
        });
}

function serializeAnecdotesInput(items: MathematicianAnecdote[]): string {
    return items.map(a => `${a.title} :: ${a.content}`).join('\n');
}

// =============================================================================
// Sidebar / Corner Card Renderer (#mathematicians-corner)
// =============================================================================
function renderSidebarDirectory(): void {
    const listWrap = document.getElementById('mathematicians-list-container');
    const countEl = document.getElementById('mathematicians-count-text');
    const searchWrap = document.getElementById('mathematicians-search-wrap');
    if (!listWrap) return;

    if (countEl) {
        countEl.textContent =
            mathematicians.length === 1
                ? '1 கணித அறிஞர் · 4 பிரிவுகள்'
                : `${mathematicians.length} கணித அறிஞர்கள் · 4 பிரிவுகள்`;
    }
    if (searchWrap) {
        searchWrap.classList.toggle('hidden', mathematicians.length < 2);
    }

    const q = sidebarSearchQuery.trim().toLowerCase();
    const filtered = q
        ? mathematicians.filter(
              m =>
                  m.nameTa.toLowerCase().includes(q) ||
                  m.nameEn.toLowerCase().includes(q) ||
                  m.famousContribution.toLowerCase().includes(q) ||
                  m.era.toLowerCase().includes(q)
          )
        : mathematicians;

    if (filtered.length === 0) {
        if (mathematicians.length === 0) {
            listWrap.innerHTML = `
                <div class="py-5 px-4 text-center rounded-2xl bg-gradient-to-b from-amber-50/70 to-white border border-gold-500/40 space-y-2">
                    <div class="w-10 h-10 mx-auto rounded-xl bg-royal-900 text-gold-300 flex items-center justify-center text-base shadow-xs">
                        <i class="fa-solid fa-user-graduate" aria-hidden="true"></i>
                    </div>
                    <p class="text-xs sm:text-sm font-extrabold text-royal-950">
                        செந்தில் கணிதக் கூடம் — கணித அறிஞர்கள் களஞ்சியம்
                    </p>
                    <p class="text-[11px] font-medium text-slate-600 leading-relaxed">
                        மேலே உள்ள <strong>"சேர்"</strong> பொத்தான் மூலம் உலக மற்றும் இந்தியக் கணித அறிஞர்களின் வாழ்க்கை வரலாறு மற்றும் கண்டுபிடிப்புகளைச் சேர்க்கலாம்.
                    </p>
                </div>
            `;
            return;
        }
        listWrap.innerHTML = `
            <div class="py-7 px-4 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-300 space-y-2">
                <p class="text-xs font-bold text-slate-600">பொருத்தமான கணித அறிஞர் இல்லை.</p>
                <button type="button" data-math-action="clear-search" class="px-3 py-1.5 rounded-lg bg-royal-900 text-gold-300 text-xs font-bold cursor-pointer">
                    அனைவரையும் காட்டு
                </button>
            </div>
        `;
        return;
    }

    const itemsHtml = filtered
        .map((m, idx) => {
            const safeId = escapeHtml(m.id);
            const safeTa = escapeHtml(m.nameTa);
            const safeEn = escapeHtml(m.nameEn);
            const safeEra = escapeHtml(m.era);
            const safeSummary = escapeHtml(m.famousContribution);
            const initials = escapeHtml(getInitials(m.nameEn, m.nameTa));
            const isIdb = m.photoUrl?.startsWith('idb-img://');
            const directSrc = !isIdb ? normalizeImageUrl(m.photoUrl) : '';
            const isFeaturedSingle = filtered.length === 1 && idx === 0;

            return `
                <button
                    type="button"
                    data-math-action="open-profile"
                    data-math-id="${safeId}"
                    class="w-full text-left group rounded-2xl border border-slate-200 hover:border-gold-500 bg-white hover:bg-amber-50/40 p-3.5 transition-all duration-200 shadow-xs hover:shadow-md flex items-start gap-3.5 cursor-pointer"
                >
                    <div class="relative ${isFeaturedSingle ? 'w-16 h-20' : 'w-14 h-16'} rounded-xl overflow-hidden bg-gradient-to-br from-royal-950 via-royal-900 to-amber-900 border border-gold-500/60 shrink-0 flex items-center justify-center shadow-sm">
                        ${
                            m.photoUrl
                                ? `<img
                                    ${isIdb ? `data-idb-src="${escapeHtml(m.photoUrl)}"` : `src="${escapeHtml(directSrc)}"`}
                                    alt="${safeTa} (${safeEn})"
                                    referrerpolicy="no-referrer"
                                    class="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300 ${isIdb ? 'hidden' : ''}"
                                    onerror="this.classList.add('hidden'); this.nextElementSibling?.classList.remove('hidden');"
                                  />`
                                : ''
                        }
                        <span data-img-fallback class="${m.photoUrl && !isIdb ? 'hidden' : ''} text-gold-300 font-english font-extrabold text-base tracking-wide select-none">
                            ${initials}
                        </span>
                    </div>

                    <div class="min-w-0 flex-1 space-y-1">
                        <div class="flex items-start justify-between gap-2">
                            <div class="min-w-0">
                                <h4 class="text-sm sm:text-[15px] font-extrabold text-royal-950 group-hover:text-royal-800 leading-snug truncate">
                                    ${safeTa}
                                </h4>
                                <p class="text-xs font-english font-semibold text-amber-800 truncate">
                                    ${safeEn}
                                </p>
                            </div>
                            <span class="w-7 h-7 rounded-lg bg-slate-100 group-hover:bg-royal-900 text-slate-500 group-hover:text-gold-400 flex items-center justify-center text-[11px] shrink-0 transition-colors mt-0.5">
                                <i class="fa-solid fa-arrow-right"></i>
                            </span>
                        </div>
                        <p class="text-[11px] font-semibold text-slate-500 tabular-nums truncate">
                            ${safeEra}
                        </p>
                        <p class="text-xs text-slate-600 font-medium leading-relaxed line-clamp-2">
                            ${safeSummary}
                        </p>
                        <p class="pt-1 text-[11px] font-bold text-royal-800 group-hover:text-amber-800 transition-colors">
                            முழு வரலாறு &amp; 4 பிரிவுகளைப் படிக்க →
                        </p>
                    </div>
                </button>
            `;
        })
        .join('');

    const cornerUniversalHtml = window.skkUniversalPosts
        ? window.skkUniversalPosts.buildFolderBlockHtml(
              'MATHEMATICIANS::ROOT',
              'கணித அறிஞர்கள் (Mathematicians) — கூடுதல் பதிவுகள்',
              {
                  compact: true,
                  showHeaderWhenEmpty: true,
                  headingText: 'கணித அறிஞர் குறிப்புகள் & PDF',
                  accent: 'amber'
              }
          )
        : '';

    listWrap.innerHTML = `<div class="space-y-3">${itemsHtml}</div>${cornerUniversalHtml}`;
    hydrateDeferredImages(listWrap);
}

// =============================================================================
// Dedicated Mathematician Profile Page Overlay (4 Sub-Folders + Full Article)
// =============================================================================
function ensureMathematicianOverlaysExist(): void {
    if (document.getElementById('skk-mathematician-profile-page')) return;

    const root = document.createElement('div');
    root.innerHTML = `
        <!-- 1. Dedicated Full Mathematician Profile Page -->
        <div id="skk-mathematician-profile-page" class="hidden fixed inset-0 z-[115] bg-royal-950/80 backdrop-blur-xs overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="math-profile-heading">
            <div class="min-h-full px-3 sm:px-6 py-4 sm:py-8 flex items-start justify-center">
                <div id="math-profile-surface" class="w-full max-w-5xl bg-[#FBF9F5] rounded-3xl shadow-2xl border-2 border-gold-500/85 overflow-hidden gk-reveal-in">
                    <!-- Dynamic Profile View Rendered Here -->
                </div>
            </div>
        </div>

        <!-- 2. Admin Add / Edit Mathematician Modal -->
        <div id="skk-mathematician-form-modal" class="hidden fixed inset-0 z-[125] bg-royal-950/80 backdrop-blur-xs overflow-y-auto p-3 sm:p-6" role="dialog" aria-modal="true" aria-labelledby="math-form-modal-title">
            <div class="min-h-full flex items-center justify-center">
                <div class="bg-white rounded-3xl shadow-2xl border-2 border-gold-500 w-full max-w-2xl overflow-hidden gk-reveal-in">
                    <div class="bg-gradient-to-r from-royal-950 via-royal-900 to-royal-800 px-5 sm:px-6 py-4 border-b-2 border-gold-500 flex items-center justify-between gap-3">
                        <div class="flex items-center gap-3 min-w-0">
                            <span class="w-10 h-10 rounded-xl bg-gold-500 text-royal-950 flex items-center justify-center text-lg shrink-0">
                                <i class="fa-solid fa-user-graduate"></i>
                            </span>
                            <div class="min-w-0">
                                <h3 id="math-form-modal-title" class="text-white font-extrabold text-sm sm:text-base truncate">
                                    புதிய கணித அறிஞர் சேர் (Add Mathematician)
                                </h3>
                                <p class="text-[11px] text-gold-300 font-medium truncate">
                                    வாழ்க்கை வரலாறு • கண்டுபிடிப்புகள் • சுவாரஸ்ய நிகழ்வுகள் • புகைப்படம்
                                </p>
                            </div>
                        </div>
                        <button type="button" id="math-form-close-btn" class="w-9 h-9 rounded-xl bg-white/10 hover:bg-rose-600 text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer" aria-label="Close">
                            <i class="fa-solid fa-xmark"></i>
                        </button>
                    </div>

                    <form id="skk-mathematician-form" class="p-5 sm:p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label for="mf-name-ta" class="block text-xs font-extrabold text-royal-950 mb-1.5">கணித அறிஞர் பெயர் (தமிழ்) *</label>
                                <input id="mf-name-ta" type="text" required placeholder="எ.கா: ஆரியபட்டர் / யூக்ளிட்" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 focus:ring-2 focus:ring-royal-900/15 outline-none text-sm font-bold text-royal-950" />
                            </div>
                            <div>
                                <label for="mf-name-en" class="block text-xs font-extrabold text-royal-950 mb-1.5">Mathematician Name (English) *</label>
                                <input id="mf-name-en" type="text" required placeholder="e.g. Aryabhata / Euclid" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 focus:ring-2 focus:ring-royal-900/15 outline-none text-sm font-english font-semibold text-royal-950" />
                            </div>
                        </div>

                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label for="mf-era" class="block text-xs font-extrabold text-royal-950 mb-1.5">காலம் (Birth &amp; Death Years / Era) *</label>
                                <input id="mf-era" type="text" required placeholder="எ.கா: கி.பி. 476 – 550 / 1887 – 1920" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 outline-none text-sm font-semibold text-slate-800" />
                            </div>
                            <div>
                                <label for="mf-birthplace" class="block text-xs font-extrabold text-slate-700 mb-1.5">பிறந்த இடம் / நாடு (Origin — விருப்பம்)</label>
                                <input id="mf-birthplace" type="text" placeholder="எ.கா: தமிழ்நாடு, இந்தியா / கிரீஸ்" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 outline-none text-sm font-medium text-slate-800" />
                            </div>
                        </div>

                        <!-- Photo Upload / Image URL -->
                        <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                            <div class="flex items-center justify-between gap-2">
                                <span class="text-xs font-extrabold text-royal-950">புகைப்படம் (Photo Upload அல்லது Image URL)</span>
                                <span id="mf-photo-preview-wrap" class="hidden inline-flex items-center gap-2 text-[11px] font-bold text-emerald-700">
                                    <img id="mf-photo-preview" src="" alt="Preview" class="w-8 h-8 rounded-lg object-cover border border-gold-400" />
                                    <span>தயார்</span>
                                </span>
                            </div>
                            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label for="mf-photo-file" class="block text-[11px] font-bold text-slate-600 mb-1">வழி 1: புகைப்படம் பதிவேற்று (Upload)</label>
                                    <input id="mf-photo-file" type="file" accept="image/*" class="block w-full text-xs text-slate-700 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-royal-900 file:text-gold-400 hover:file:bg-royal-800 cursor-pointer" />
                                </div>
                                <div>
                                    <label for="mf-photo-url" class="block text-[11px] font-bold text-slate-600 mb-1">வழி 2: அல்லது Image / Drive URL ஒட்டவும்</label>
                                    <input id="mf-photo-url" type="url" placeholder="https://..." class="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 focus:border-royal-900 outline-none text-xs font-english text-slate-800" />
                                </div>
                            </div>
                        </div>

                        <div>
                            <label for="mf-summary" class="block text-xs font-extrabold text-royal-950 mb-1.5">முக்கிய கண்டுபிடிப்பு / சுருக்க அறிமுகம் (Short Summary) *</label>
                            <input id="mf-summary" type="text" required placeholder="எ.கா: பூஜ்ஜியம் (0), பை (π) மதிப்பு மற்றும் கோள வானியல் சூத்திரங்கள்" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 outline-none text-sm font-semibold text-slate-800" />
                        </div>

                        <div>
                            <label for="mf-quote" class="block text-xs font-extrabold text-slate-700 mb-1.5">புகழ்பெற்ற பொன்மொழி (Famous Quote — விருப்பம்)</label>
                            <input id="mf-quote" type="text" placeholder="அறிஞரின் புகழ்பெற்ற கணிதப் பொன்மொழி..." class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 outline-none text-sm font-medium text-slate-800" />
                        </div>

                        <div>
                            <label for="mf-bio" class="block text-xs font-extrabold text-royal-950 mb-1.5">1. வாழ்க்கை வரலாறு மற்றும் கதை (Full Biography &amp; Story — தமிழ் &amp; English) *</label>
                            <textarea id="mf-bio" rows="5" required placeholder="அறிஞரின் முழு வாழ்க்கை வரலாறு, கல்வி, கணிதப் பயணம் மற்றும் சாதனைகளைத் தமிழ் அல்லது ஆங்கிலத்தில் விரிவாக எழுதவும்..." class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 outline-none text-sm font-medium text-slate-800 leading-relaxed"></textarea>
                        </div>

                        <div>
                            <label for="mf-discoveries" class="block text-xs font-extrabold text-royal-950 mb-1">2. முக்கிய கண்டுபிடிப்புகள் &amp; சூத்திரங்கள் (Key Discoveries — வரிக்கு ஒன்று)</label>
                            <p class="text-[11px] text-slate-500 mb-1.5">வடிவம்: தலைப்பு :: சூத்திரம் :: விளக்கம் (அல்லது எளிய வரியாக எழுதலாம்)</p>
                            <textarea id="mf-discoveries" rows="3" placeholder="பை (π) தோராய மதிப்பு :: π ≈ 3.1416 :: வட்டத்தின் சுற்றளவிற்கும் விட்டத்திற்கும் உள்ள விகிதத்தைத் துல்லியமாகக் கணக்கிட்டார்." class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 outline-none text-xs sm:text-sm font-medium text-slate-800 leading-relaxed"></textarea>
                        </div>

                        <div>
                            <label for="mf-anecdotes" class="block text-xs font-extrabold text-royal-950 mb-1">3. சுவாரஸ்யமான நிகழ்வுகள் (Interesting Facts &amp; Anecdotes — வரிக்கு ஒன்று)</label>
                            <p class="text-[11px] text-slate-500 mb-1.5">வடிவம்: நிகழ்வுத் தலைப்பு :: சுவாரஸ்யக் கதை</p>
                            <textarea id="mf-anecdotes" rows="3" placeholder="23 வயதில் சாதனை நூல் :: தனது 23-வது வயதிலேயே 'ஆரியபட்டீயம்' என்ற புகழ்பெற்ற கணித நூலை எழுதி முடித்தார்." class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 outline-none text-xs sm:text-sm font-medium text-slate-800 leading-relaxed"></textarea>
                        </div>

                        <div>
                            <label for="mf-notes" class="block text-xs font-extrabold text-royal-950 mb-1.5">4. புகைப்படங்கள் &amp; முக்கிய குறிப்புகள் (Gallery Caption / Study Notes)</label>
                            <textarea id="mf-notes" rows="2" placeholder="மாணவர்கள் தேர்வுக்காக நினைவில் கொள்ள வேண்டிய முக்கிய குறிப்புகள்..." class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 outline-none text-xs sm:text-sm font-medium text-slate-800 leading-relaxed"></textarea>
                        </div>

                        <div class="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                            <button type="button" id="math-form-cancel-btn" class="min-h-[42px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm transition-colors cursor-pointer">
                                ரத்து செய்
                            </button>
                            <button type="submit" id="math-form-submit-btn" class="min-h-[42px] px-5 py-2 rounded-xl bg-royal-900 hover:bg-royal-800 text-gold-400 font-extrabold text-xs sm:text-sm shadow inline-flex items-center gap-2 transition-all cursor-pointer">
                                <i class="fa-solid fa-check"></i>
                                <span>சேமி (Save Mathematician)</span>
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>

        <!-- 3. Quick Sub-Folder Entry Modal (Add Discovery / Anecdote / Gallery Photo+Note directly inside profile) -->
        <div id="skk-math-subitem-modal" class="hidden fixed inset-0 z-[130] bg-royal-950/80 backdrop-blur-xs flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="math-subitem-title">
            <div class="bg-white rounded-3xl shadow-2xl border-2 border-gold-500 w-full max-w-lg overflow-hidden gk-reveal-in">
                <div class="bg-gradient-to-r from-royal-950 via-royal-900 to-royal-800 px-5 py-4 border-b-2 border-gold-500 flex items-center justify-between gap-3">
                    <h3 id="math-subitem-title" class="text-white font-extrabold text-sm sm:text-base truncate">புதிய தகவல் சேர்</h3>
                    <button type="button" id="math-subitem-close" class="w-9 h-9 rounded-xl bg-white/10 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer" aria-label="Close">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>
                <form id="skk-math-subitem-form" class="p-5 space-y-4">
                    <div id="math-subitem-fields" class="space-y-3.5"></div>
                    <div class="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                        <button type="button" id="math-subitem-cancel" class="min-h-[40px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm cursor-pointer">ரத்து செய்</button>
                        <button type="submit" class="min-h-[40px] px-5 py-2 rounded-xl bg-royal-900 hover:bg-royal-800 text-gold-400 font-extrabold text-xs sm:text-sm shadow inline-flex items-center gap-1.5 cursor-pointer">
                            <i class="fa-solid fa-plus"></i>
                            <span>சேர் (Add)</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>

        <!-- 4. Delete Confirmation Modal -->
        <div id="skk-math-confirm-modal" class="hidden fixed inset-0 z-[135] bg-royal-950/80 backdrop-blur-xs flex items-center justify-center p-4" role="dialog" aria-modal="true">
            <div class="bg-white rounded-3xl shadow-2xl border-2 border-rose-400 w-full max-w-md overflow-hidden gk-reveal-in">
                <div class="bg-rose-900 px-5 py-3.5 flex items-center gap-2.5 text-white">
                    <i class="fa-solid fa-triangle-exclamation text-amber-300 text-lg"></i>
                    <h3 class="font-extrabold text-sm sm:text-base">நீக்குவதை உறுதி செய்க</h3>
                </div>
                <div class="p-5 space-y-4">
                    <p id="math-confirm-msg" class="text-sm text-slate-700 font-semibold leading-relaxed"></p>
                    <div class="flex items-center justify-end gap-2.5">
                        <button type="button" id="math-confirm-cancel" class="min-h-[40px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm cursor-pointer">வேண்டாம்</button>
                        <button type="button" id="math-confirm-ok" class="min-h-[40px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs sm:text-sm shadow cursor-pointer">ஆம், நீக்கு</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(root);
    bindOverlayEvents();
}

function renderProfilePage(): void {
    const page = document.getElementById('skk-mathematician-profile-page');
    const surface = document.getElementById('math-profile-surface');
    if (!page || !surface || !activeProfileId) return;

    const idx = mathematicians.findIndex(m => m.id === activeProfileId);
    if (idx === -1) {
        closeProfilePage();
        return;
    }

    const m = mathematicians[idx];
    const admin = isAdminUnlocked();
    const safeId = escapeHtml(m.id);
    const safeTa = escapeHtml(m.nameTa);
    const safeEn = escapeHtml(m.nameEn);
    const safeEra = escapeHtml(m.era);
    const safeBirthplace = m.birthplace ? escapeHtml(m.birthplace) : '';
    const safeSummary = escapeHtml(m.famousContribution);
    const safeQuote = m.quote ? escapeHtml(m.quote) : '';
    const initials = escapeHtml(getInitials(m.nameEn, m.nameTa));
    const isIdb = m.photoUrl?.startsWith('idb-img://');
    const directSrc = !isIdb ? normalizeImageUrl(m.photoUrl) : '';

    const prevItem = mathematicians.length > 1 ? mathematicians[(idx - 1 + mathematicians.length) % mathematicians.length] : null;
    const nextItem = mathematicians.length > 1 ? mathematicians[(idx + 1) % mathematicians.length] : null;

    const tabs: { key: ProfileTabKey; num: string; labelTa: string; labelEn: string; count: number; icon: string }[] = [
        { key: 'biography', num: '01', labelTa: 'வாழ்க்கை வரலாறு', labelEn: 'Biography & Story', count: m.biography.split(/\n\s*\n/).filter(Boolean).length, icon: 'fa-book-open' },
        { key: 'discoveries', num: '02', labelTa: 'முக்கிய கண்டுபிடிப்புகள்', labelEn: 'Discoveries & Formulas', count: m.discoveries.length, icon: 'fa-square-root-variable' },
        { key: 'anecdotes', num: '03', labelTa: 'சுவாரஸ்யமான நிகழ்வுகள்', labelEn: 'Facts & Anecdotes', count: m.anecdotes.length, icon: 'fa-lightbulb' },
        { key: 'gallery', num: '04', labelTa: 'புகைப்படங்கள் & குறிப்புகள்', labelEn: 'Gallery & Notes', count: m.galleryNotes.length, icon: 'fa-images' }
    ];

    let tabBodyHtml = '';

    if (activeProfileTab === 'biography') {
        const paragraphs = m.biography
            .split(/\n\s*\n/)
            .map(p => p.trim())
            .filter(Boolean);
        tabBodyHtml = `
            <div class="space-y-6 max-w-3xl">
                <div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-200">
                    <div>
                        <p class="text-xs font-semibold text-amber-800">01 · வாழ்க்கை வரலாறு &amp; கதை</p>
                        <h3 class="text-xl sm:text-2xl font-extrabold text-royal-950 mt-0.5">${safeTa} — முழு வரலாறு</h3>
                    </div>
                    <button type="button" data-profile-action="edit-profile" data-math-id="${safeId}" class="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white hover:bg-royal-900 text-royal-900 hover:text-gold-300 border border-stone-300 text-xs font-bold inline-flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer">
                        <i class="fa-solid fa-pen-to-square"></i>
                        <span>வரலாற்றைத் திருத்து</span>
                    </button>
                </div>

                ${
                    safeQuote
                        ? `<blockquote class="py-5 px-4 sm:px-6 border-y border-stone-300/90 text-center space-y-1">
                               <p class="text-base sm:text-lg font-bold text-royal-950 italic leading-relaxed">${safeQuote}</p>
                           </blockquote>`
                        : ''
                }

                <div class="space-y-4 text-sm sm:text-[16px] text-stone-800 leading-[1.85] font-medium">
                    ${paragraphs
                        .map(
                            p =>
                                `<p class="whitespace-pre-line break-words">${escapeHtml(p)}</p>`
                        )
                        .join('')}
                </div>
            </div>
        `;
    } else if (activeProfileTab === 'discoveries') {
        tabBodyHtml = `
            <div class="space-y-5">
                <div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-200">
                    <div>
                        <p class="text-xs font-semibold text-amber-800">02 · முக்கிய கண்டுபிடிப்புகள் &amp; சூத்திரங்கள்</p>
                        <h3 class="text-xl sm:text-2xl font-extrabold text-royal-950 mt-0.5">Key Discoveries &amp; Formulas</h3>
                    </div>
                    <button type="button" data-profile-action="add-subitem" data-sub-kind="discoveries" data-math-id="${safeId}" class="min-h-[38px] px-4 py-1.5 rounded-xl bg-royal-900 hover:bg-royal-800 text-gold-400 text-xs font-extrabold inline-flex items-center gap-1.5 shadow-xs transition-all whitespace-nowrap cursor-pointer">
                        <i class="fa-solid fa-plus"></i>
                        <span>கண்டுபிடிப்பு சேர்</span>
                    </button>
                </div>

                ${
                    m.discoveries.length === 0
                        ? `<div class="py-10 px-5 text-center rounded-2xl bg-white border border-dashed border-stone-300 text-sm text-stone-500 font-semibold">
                               இந்தப் பிரிவில் இன்னும் கண்டுபிடிப்புகள் சேர்க்கப்படவில்லை.
                           </div>`
                        : `<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            ${m.discoveries
                                .map(
                                    (d, i) => `
                                    <article class="bg-white rounded-2xl border border-stone-200 p-5 flex flex-col justify-between gap-3 shadow-xs">
                                        <div class="space-y-2.5">
                                            <div class="flex items-start justify-between gap-2">
                                                <p class="text-xs font-bold text-amber-800 tabular-nums">0${i + 1} · கண்டுபிடிப்பு</p>
                                                ${
                                                    admin
                                                        ? `<button type="button" data-profile-action="delete-subitem" data-sub-kind="discoveries" data-sub-id="${escapeHtml(d.id)}" data-math-id="${safeId}" class="w-7 h-7 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white flex items-center justify-center text-xs transition-colors cursor-pointer" title="நீக்கு"><i class="fa-solid fa-trash-can"></i></button>`
                                                        : ''
                                                }
                                            </div>
                                            <h4 class="text-base font-extrabold text-royal-950 leading-snug">${escapeHtml(d.title)}</h4>
                                            ${
                                                d.formula
                                                    ? `<div class="px-3.5 py-2.5 rounded-xl bg-royal-950 text-gold-300 font-english font-bold text-xs sm:text-sm overflow-x-auto tracking-wide">
                                                           ${escapeHtml(d.formula)}
                                                       </div>`
                                                    : ''
                                            }
                                            ${
                                                d.description
                                                    ? `<p class="text-xs sm:text-sm text-stone-700 leading-relaxed font-medium">${escapeHtml(d.description)}</p>`
                                                    : ''
                                            }
                                        </div>
                                    </article>
                                `
                                )
                                .join('')}
                           </div>`
                }
            </div>
        `;
    } else if (activeProfileTab === 'anecdotes') {
        tabBodyHtml = `
            <div class="space-y-5">
                <div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-200">
                    <div>
                        <p class="text-xs font-semibold text-amber-800">03 · சுவாரஸ்யமான நிகழ்வுகள்</p>
                        <h3 class="text-xl sm:text-2xl font-extrabold text-royal-950 mt-0.5">Interesting Facts &amp; Anecdotes</h3>
                    </div>
                    <button type="button" data-profile-action="add-subitem" data-sub-kind="anecdotes" data-math-id="${safeId}" class="min-h-[38px] px-4 py-1.5 rounded-xl bg-royal-900 hover:bg-royal-800 text-gold-400 text-xs font-extrabold inline-flex items-center gap-1.5 shadow-xs transition-all whitespace-nowrap cursor-pointer">
                        <i class="fa-solid fa-plus"></i>
                        <span>நிகழ்வு சேர்</span>
                    </button>
                </div>

                ${
                    m.anecdotes.length === 0
                        ? `<div class="py-10 px-5 text-center rounded-2xl bg-white border border-dashed border-stone-300 text-sm text-stone-500 font-semibold">
                               இந்தப் பிரிவில் இன்னும் சுவாரஸ்ய நிகழ்வுகள் சேர்க்கப்படவில்லை.
                           </div>`
                        : `<div class="space-y-3.5 max-w-4xl">
                            ${m.anecdotes
                                .map(
                                    (a, i) => `
                                    <article class="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-2">
                                        <div class="flex items-start justify-between gap-3">
                                            <div class="flex items-baseline gap-2.5 min-w-0">
                                                <span class="text-sm font-english font-extrabold text-amber-700 tabular-nums shrink-0">0${i + 1}.</span>
                                                <h4 class="text-base font-extrabold text-royal-950 leading-snug">${escapeHtml(a.title)}</h4>
                                            </div>
                                            ${
                                                admin
                                                    ? `<button type="button" data-profile-action="delete-subitem" data-sub-kind="anecdotes" data-sub-id="${escapeHtml(a.id)}" data-math-id="${safeId}" class="w-7 h-7 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white flex items-center justify-center text-xs transition-colors shrink-0 cursor-pointer" title="நீக்கு"><i class="fa-solid fa-trash-can"></i></button>`
                                                    : ''
                                            }
                                        </div>
                                        <p class="text-sm text-stone-700 leading-[1.8] font-medium whitespace-pre-line">${escapeHtml(a.content)}</p>
                                    </article>
                                `
                                )
                                .join('')}
                           </div>`
                }
            </div>
        `;
    } else {
        tabBodyHtml = `
            <div class="space-y-5">
                <div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-200">
                    <div>
                        <p class="text-xs font-semibold text-amber-800">04 · புகைப்படங்கள் &amp; குறிப்புகள்</p>
                        <h3 class="text-xl sm:text-2xl font-extrabold text-royal-950 mt-0.5">Gallery &amp; Study Notes</h3>
                    </div>
                    <button type="button" data-profile-action="add-subitem" data-sub-kind="gallery" data-math-id="${safeId}" class="min-h-[38px] px-4 py-1.5 rounded-xl bg-royal-900 hover:bg-royal-800 text-gold-400 text-xs font-extrabold inline-flex items-center gap-1.5 shadow-xs transition-all whitespace-nowrap cursor-pointer">
                        <i class="fa-solid fa-plus"></i>
                        <span>புகைப்படம் / குறிப்பு சேர்</span>
                    </button>
                </div>

                ${
                    m.galleryNotes.length === 0
                        ? `<div class="py-10 px-5 text-center rounded-2xl bg-white border border-dashed border-stone-300 text-sm text-stone-500 font-semibold">
                               இந்தப் பிரிவில் இன்னும் புகைப்படங்கள் அல்லது குறிப்புகள் சேர்க்கப்படவில்லை.
                           </div>`
                        : `<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            ${m.galleryNotes
                                .map(g => {
                                    const gIsIdb = g.imageUrl?.startsWith('idb-img://');
                                    const gDirect = !gIsIdb && g.imageUrl ? normalizeImageUrl(g.imageUrl) : '';
                                    return `
                                        <figure class="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs flex flex-col">
                                            ${
                                                g.imageUrl
                                                    ? `<div class="bg-royal-950/95 aspect-[4/3] overflow-hidden flex items-center justify-center relative">
                                                           <img
                                                               ${gIsIdb ? `data-idb-src="${escapeHtml(g.imageUrl)}"` : `src="${escapeHtml(gDirect)}"`}
                                                               alt="${escapeHtml(g.caption)}"
                                                               referrerpolicy="no-referrer"
                                                               class="w-full h-full object-contain ${gIsIdb ? 'hidden' : ''}"
                                                               onerror="this.classList.add('hidden'); this.nextElementSibling?.classList.remove('hidden');"
                                                           />
                                                           <div data-img-fallback class="${!gIsIdb ? 'hidden' : ''} text-gold-300 text-sm font-bold p-4 text-center">
                                                               <i class="fa-regular fa-image text-2xl mb-1 block"></i>
                                                               <span>${escapeHtml(g.caption)}</span>
                                                           </div>
                                                       </div>`
                                                    : ''
                                            }
                                            <figcaption class="p-4 sm:p-5 space-y-2 flex-1">
                                                <div class="flex items-start justify-between gap-2">
                                                    <h4 class="text-sm sm:text-base font-extrabold text-royal-950 leading-snug">${escapeHtml(g.caption)}</h4>
                                                    ${
                                                        admin
                                                            ? `<button type="button" data-profile-action="delete-subitem" data-sub-kind="gallery" data-sub-id="${escapeHtml(g.id)}" data-math-id="${safeId}" class="w-7 h-7 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white flex items-center justify-center text-xs transition-colors shrink-0 cursor-pointer" title="நீக்கு"><i class="fa-solid fa-trash-can"></i></button>`
                                                            : ''
                                                    }
                                                </div>
                                                ${
                                                    g.note
                                                        ? `<p class="text-xs sm:text-sm text-stone-700 leading-relaxed font-medium whitespace-pre-line">${escapeHtml(g.note)}</p>`
                                                        : ''
                                                }
                                            </figcaption>
                                        </figure>
                                    `;
                                })
                                .join('')}
                           </div>`
                }
            </div>
        `;
    }

    surface.innerHTML = `
        <!-- Top Navigation Strip -->
        <div class="bg-royal-950 px-4 sm:px-7 py-3.5 border-b border-gold-500/40 flex flex-wrap items-center justify-between gap-3">
            <button type="button" data-profile-action="close" class="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-gold-500 text-gold-300 hover:text-royal-950 text-xs font-extrabold inline-flex items-center gap-2 transition-all whitespace-nowrap cursor-pointer">
                <i class="fa-solid fa-arrow-left"></i>
                <span>கணித அறிஞர்கள் பட்டியல்</span>
            </button>

            <div class="flex flex-wrap items-center gap-2">
                ${
                    prevItem
                        ? `<button type="button" data-profile-action="switch" data-math-id="${escapeHtml(prevItem.id)}" class="min-h-[36px] px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer" title="${escapeHtml(prevItem.nameTa)}">
                               <i class="fa-solid fa-chevron-left"></i>
                               <span class="hidden sm:inline">${escapeHtml(prevItem.nameTa)}</span>
                           </button>`
                        : ''
                }
                ${
                    nextItem && nextItem.id !== prevItem?.id
                        ? `<button type="button" data-profile-action="switch" data-math-id="${escapeHtml(nextItem.id)}" class="min-h-[36px] px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer" title="${escapeHtml(nextItem.nameTa)}">
                               <span class="hidden sm:inline">${escapeHtml(nextItem.nameTa)}</span>
                               <i class="fa-solid fa-chevron-right"></i>
                           </button>`
                        : ''
                }
                <button type="button" data-profile-action="edit-profile" data-math-id="${safeId}" class="min-h-[36px] px-3 py-1.5 rounded-xl bg-gold-500/20 hover:bg-gold-500 text-gold-300 hover:text-royal-950 border border-gold-400/40 text-xs font-extrabold inline-flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer">
                    <i class="fa-solid fa-pen"></i>
                    <span>திருத்து</span>
                </button>
                ${
                    admin && mathematicians.length > 1
                        ? `<button type="button" data-profile-action="delete-profile" data-math-id="${safeId}" class="min-h-[36px] px-3 py-1.5 rounded-xl bg-rose-600/25 hover:bg-rose-600 text-rose-200 hover:text-white border border-rose-400/40 text-xs font-bold inline-flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer">
                               <i class="fa-solid fa-trash-can"></i>
                               <span>நீக்கு</span>
                           </button>`
                        : ''
                }
                <button type="button" data-profile-action="close" class="w-9 h-9 rounded-xl bg-white/10 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer" aria-label="Close">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            </div>
        </div>

        <!-- Editorial Monograph Masthead -->
        <div class="bg-gradient-to-br from-royal-950 via-[#0d2457] to-[#1a1f4a] px-5 sm:px-8 py-6 sm:py-8 border-b-2 border-gold-500">
            <div class="flex flex-col sm:flex-row items-start sm:items-center gap-5 sm:gap-7">
                <div class="w-28 h-36 sm:w-36 sm:h-44 rounded-2xl p-1 bg-gradient-to-br from-gold-300 via-gold-500 to-amber-700 shadow-2xl shrink-0">
                    <div class="w-full h-full rounded-[13px] bg-royal-950 overflow-hidden flex items-center justify-center relative">
                        ${
                            m.photoUrl
                                ? `<img
                                    ${isIdb ? `data-idb-src="${escapeHtml(m.photoUrl)}"` : `src="${escapeHtml(directSrc)}"`}
                                    alt="${safeTa} (${safeEn})"
                                    referrerpolicy="no-referrer"
                                    class="w-full h-full object-cover object-top ${isIdb ? 'hidden' : ''}"
                                    onerror="this.classList.add('hidden'); this.nextElementSibling?.classList.remove('hidden');"
                                  />`
                                : ''
                        }
                        <span data-img-fallback class="${m.photoUrl && !isIdb ? 'hidden' : ''} text-gold-300 font-english font-extrabold text-3xl tracking-wider">
                            ${initials}
                        </span>
                    </div>
                </div>

                <div class="min-w-0 space-y-2.5 flex-1">
                    <p class="text-xs font-bold text-gold-300 tracking-wide">
                        கணித அறிஞர்கள் களஞ்சியம் · Mathematicians Archive
                    </p>
                    <div>
                        <h2 id="math-profile-heading" class="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-tight">
                            ${safeTa}
                        </h2>
                        <p class="text-base sm:text-xl font-english font-bold text-gold-300 mt-0.5">
                            ${safeEn}
                        </p>
                    </div>
                    <p class="text-xs sm:text-sm font-semibold text-slate-200 tabular-nums flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span>காலம்: ${safeEra}</span>
                        ${safeBirthplace ? `<span aria-hidden="true">·</span><span>${safeBirthplace}</span>` : ''}
                    </p>
                    <p class="text-xs sm:text-sm text-amber-100/95 font-medium leading-relaxed max-w-2xl pt-1 border-t border-white/15">
                        ${safeSummary}
                    </p>
                </div>
            </div>
        </div>

        <!-- 4 Sub-Folder Navigation Tabs -->
        <div class="bg-white border-b border-stone-200 px-4 sm:px-7 py-3">
            <div class="grid grid-cols-2 lg:grid-cols-4 gap-2" role="tablist" aria-label="Mathematician Profile Sub-folders">
                ${tabs
                    .map(t => {
                        const isActive = activeProfileTab === t.key;
                        return `
                            <button
                                type="button"
                                role="tab"
                                aria-selected="${isActive ? 'true' : 'false'}"
                                data-profile-action="switch-tab"
                                data-tab-key="${t.key}"
                                class="min-h-[48px] px-3.5 py-2.5 rounded-xl text-left border transition-all flex items-center gap-2.5 cursor-pointer ${
                                    isActive
                                        ? 'bg-royal-900 text-white border-royal-900 shadow-sm'
                                        : 'bg-[#FBF9F5] hover:bg-amber-50/80 text-royal-950 border-stone-200'
                                }"
                            >
                                <span class="w-8 h-8 rounded-lg flex items-center justify-center text-xs shrink-0 ${
                                    isActive ? 'bg-gold-500 text-royal-950' : 'bg-royal-900/10 text-royal-900'
                                }">
                                    <i class="fa-solid ${t.icon}"></i>
                                </span>
                                <div class="min-w-0">
                                    <div class="text-xs font-extrabold truncate">${t.num}. ${t.labelTa}</div>
                                    <div class="text-[11px] font-english font-semibold truncate ${
                                        isActive ? 'text-gold-300' : 'text-stone-500'
                                    }">${t.labelEn}</div>
                                </div>
                            </button>
                        `;
                    })
                    .join('')}
            </div>
        </div>

        <!-- Active Sub-Folder Editorial Reading Canvas -->
        <div class="p-5 sm:p-8 space-y-6">
            ${tabBodyHtml}
            ${
                window.skkUniversalPosts
                    ? window.skkUniversalPosts.buildFolderBlockHtml(
                          `MATH::${m.id}::${activeProfileTab}`,
                          `கணித அறிஞர் › ${m.nameTa} › ${tabs.find(t => t.key === activeProfileTab)?.labelTa || activeProfileTab}`,
                          {
                              showHeaderWhenEmpty: true,
                              headingText: `${m.nameTa} — ${tabs.find(t => t.key === activeProfileTab)?.labelTa || ''} கூடுதல் பதிவுகள் & PDF`,
                              accent: 'amber'
                          }
                      )
                    : ''
            }
        </div>
    `;

    hydrateDeferredImages(surface);
    page.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
}

function openProfilePage(id: string, tab: ProfileTabKey = 'biography'): void {
    ensureMathematicianOverlaysExist();
    activeProfileId = id;
    activeProfileTab = tab;
    renderProfilePage();
    const page = document.getElementById('skk-mathematician-profile-page');
    if (page) page.scrollTop = 0;
}

function closeProfilePage(): void {
    activeProfileId = null;
    document.getElementById('skk-mathematician-profile-page')?.classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
}

// =============================================================================
// Admin Add / Edit Mathematician Modal Logic
// =============================================================================
function openFormModal(editId: string | null): void {
    ensureMathematicianOverlaysExist();
    editingProfileId = editId;

    const modal = document.getElementById('skk-mathematician-form-modal')!;
    const heading = document.getElementById('math-form-modal-title')!;
    const form = document.getElementById('skk-mathematician-form') as HTMLFormElement;
    const previewWrap = document.getElementById('mf-photo-preview-wrap')!;
    const previewImg = document.getElementById('mf-photo-preview') as HTMLImageElement;

    form.reset();
    previewWrap.classList.add('hidden');

    if (editId) {
        const found = mathematicians.find(m => m.id === editId);
        if (!found) return;
        heading.textContent = `திருத்து: ${found.nameTa} (${found.nameEn})`;
        (document.getElementById('mf-name-ta') as HTMLInputElement).value = found.nameTa;
        (document.getElementById('mf-name-en') as HTMLInputElement).value = found.nameEn;
        (document.getElementById('mf-era') as HTMLInputElement).value = found.era;
        (document.getElementById('mf-birthplace') as HTMLInputElement).value = found.birthplace || '';
        (document.getElementById('mf-photo-url') as HTMLInputElement).value = found.photoUrl.startsWith('idb-img://') ? '' : found.photoUrl;
        (document.getElementById('mf-summary') as HTMLInputElement).value = found.famousContribution;
        (document.getElementById('mf-quote') as HTMLInputElement).value = found.quote || '';
        (document.getElementById('mf-bio') as HTMLTextAreaElement).value = found.biography;
        (document.getElementById('mf-discoveries') as HTMLTextAreaElement).value = serializeDiscoveriesInput(found.discoveries);
        (document.getElementById('mf-anecdotes') as HTMLTextAreaElement).value = serializeAnecdotesInput(found.anecdotes);
        (document.getElementById('mf-notes') as HTMLTextAreaElement).value = found.galleryNotes
            .map(g => g.note || g.caption)
            .filter(Boolean)
            .join('\n\n');

        if (found.photoUrl) {
            void resolveImageUrl(found.photoUrl).then(url => {
                if (url) {
                    previewImg.src = url;
                    previewWrap.classList.remove('hidden');
                }
            });
        }
    } else {
        heading.textContent = 'புதிய கணித அறிஞர் சேர் (Add Mathematician)';
    }

    modal.classList.remove('hidden');
    window.setTimeout(() => (document.getElementById('mf-name-ta') as HTMLInputElement)?.focus(), 60);
}

function closeFormModal(): void {
    editingProfileId = null;
    document.getElementById('skk-mathematician-form-modal')?.classList.add('hidden');
}

// =============================================================================
// Quick Sub-Item Modal (Add Discovery / Anecdote / Gallery Photo & Note)
// =============================================================================
let subModalKind: 'discoveries' | 'anecdotes' | 'gallery' = 'discoveries';
let subModalProfileId: string | null = null;

function openSubItemModal(profileId: string, kind: 'discoveries' | 'anecdotes' | 'gallery'): void {
    ensureMathematicianOverlaysExist();
    subModalProfileId = profileId;
    subModalKind = kind;

    const modal = document.getElementById('skk-math-subitem-modal')!;
    const titleEl = document.getElementById('math-subitem-title')!;
    const fieldsEl = document.getElementById('math-subitem-fields')!;

    if (kind === 'discoveries') {
        titleEl.textContent = 'முக்கிய கண்டுபிடிப்பு / சூத்திரம் சேர்';
        fieldsEl.innerHTML = `
            <div>
                <label class="block text-xs font-extrabold text-royal-950 mb-1.5">கண்டுபிடிப்புத் தலைப்பு *</label>
                <input id="ms-title" type="text" required placeholder="எ.கா: பைதாகரஸ் தேற்றம்" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 outline-none text-sm font-bold text-royal-950" />
            </div>
            <div>
                <label class="block text-xs font-extrabold text-slate-700 mb-1.5">சூத்திரம் (Formula — விருப்பம்)</label>
                <input id="ms-formula" type="text" placeholder="எ.கா: a² + b² = c²" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 outline-none text-sm font-english font-bold text-slate-800" />
            </div>
            <div>
                <label class="block text-xs font-extrabold text-slate-700 mb-1.5">விளக்கம் (Description) *</label>
                <textarea id="ms-desc" rows="3" required placeholder="சூத்திரம் மற்றும் அதன் முக்கியத்துவத்தை விளக்கவும்..." class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 outline-none text-sm font-medium text-slate-800"></textarea>
            </div>
        `;
    } else if (kind === 'anecdotes') {
        titleEl.textContent = 'சுவாரஸ்யமான நிகழ்வு சேர்';
        fieldsEl.innerHTML = `
            <div>
                <label class="block text-xs font-extrabold text-royal-950 mb-1.5">நிகழ்வுத் தலைப்பு *</label>
                <input id="ms-title" type="text" required placeholder="எ.கா: சுவாரஸ்யமான வரலாற்று நிகழ்வு" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 outline-none text-sm font-bold text-royal-950" />
            </div>
            <div>
                <label class="block text-xs font-extrabold text-slate-700 mb-1.5">விரிவான நிகழ்வு / கதை *</label>
                <textarea id="ms-desc" rows="4" required placeholder="மாணவர்களை ஊக்குவிக்கும் சுவாரஸ்ய நிகழ்வை எழுதவும்..." class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 outline-none text-sm font-medium text-slate-800 leading-relaxed"></textarea>
            </div>
        `;
    } else {
        titleEl.textContent = 'புகைப்படம் & குறிப்பு சேர்';
        fieldsEl.innerHTML = `
            <div>
                <label class="block text-xs font-extrabold text-royal-950 mb-1.5">தலைப்பு / புகைப்படக் குறிப்பு (Caption) *</label>
                <input id="ms-title" type="text" required placeholder="எ.கா: வரலாற்றுக் குறிப்பேடு / முக்கிய தேர்வுக் குறிப்பு" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 outline-none text-sm font-bold text-royal-950" />
            </div>
            <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <label class="block text-[11px] font-bold text-slate-600">புகைப்படம் பதிவேற்று (விருப்பம்)</label>
                <input id="ms-file" type="file" accept="image/*" class="block w-full text-xs text-slate-700 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-royal-900 file:text-gold-400 cursor-pointer" />
                <input id="ms-url" type="url" placeholder="அல்லது Image URL (https://...)" class="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 outline-none text-xs font-english text-slate-800" />
            </div>
            <div>
                <label class="block text-xs font-extrabold text-slate-700 mb-1.5">குறிப்பு / விளக்கம் (Study Note)</label>
                <textarea id="ms-desc" rows="3" placeholder="மாணவர்களுக்கான முக்கியக் குறிப்புகள்..." class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 outline-none text-sm font-medium text-slate-800"></textarea>
            </div>
        `;
    }

    modal.classList.remove('hidden');
}

function closeSubItemModal(): void {
    subModalProfileId = null;
    document.getElementById('skk-math-subitem-modal')?.classList.add('hidden');
}

function openConfirmModal(msg: string, onConfirm: () => void): void {
    ensureMathematicianOverlaysExist();
    pendingConfirmAction = onConfirm;
    const modal = document.getElementById('skk-math-confirm-modal')!;
    const msgEl = document.getElementById('math-confirm-msg')!;
    msgEl.textContent = msg;
    modal.classList.remove('hidden');
}

function closeConfirmModal(): void {
    pendingConfirmAction = null;
    document.getElementById('skk-math-confirm-modal')?.classList.add('hidden');
}

async function storeUploadedImage(file: File, prefix: string): Promise<string> {
    const id = `${prefix}-${Date.now()}`;
    try {
        await saveImageBlobToIdb(id, file);
        return `idb-img://${id}`;
    } catch {
        return await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ''));
            reader.onerror = () => reject(new Error('Image read failed'));
            reader.readAsDataURL(file);
        });
    }
}

// =============================================================================
// Bind Modal & Profile Events
// =============================================================================
function bindOverlayEvents(): void {
    // Profile page clicks
    const profilePage = document.getElementById('skk-mathematician-profile-page');
    profilePage?.addEventListener('click', (e) => {
        if (e.target === profilePage) {
            closeProfilePage();
            return;
        }
        const btn = (e.target as HTMLElement)?.closest<HTMLElement>('[data-profile-action]');
        if (!btn) return;
        const action = btn.getAttribute('data-profile-action');
        const mathId = btn.getAttribute('data-math-id');

        if (action === 'close') {
            closeProfilePage();
        } else if (action === 'switch' && mathId) {
            openProfilePage(mathId, 'biography');
        } else if (action === 'switch-tab') {
            const tabKey = btn.getAttribute('data-tab-key') as ProfileTabKey | null;
            if (tabKey) {
                activeProfileTab = tabKey;
                renderProfilePage();
            }
        } else if (action === 'edit-profile' && mathId) {
            requireAdmin(() => openFormModal(mathId));
        } else if (action === 'add-subitem' && mathId) {
            const kind = btn.getAttribute('data-sub-kind') as 'discoveries' | 'anecdotes' | 'gallery' | null;
            if (kind) requireAdmin(() => openSubItemModal(mathId, kind));
        } else if (action === 'delete-subitem' && mathId) {
            const kind = btn.getAttribute('data-sub-kind') as 'discoveries' | 'anecdotes' | 'gallery' | null;
            const subId = btn.getAttribute('data-sub-id');
            if (!kind || !subId) return;
            requireAdmin(() => {
                openConfirmModal('இந்தப் பதிவை நீக்க விரும்புகிறீர்களா?', async () => {
                    const m = mathematicians.find(item => item.id === mathId);
                    if (!m) return;
                    if (kind === 'discoveries') {
                        m.discoveries = m.discoveries.filter(d => d.id !== subId);
                    } else if (kind === 'anecdotes') {
                        m.anecdotes = m.anecdotes.filter(a => a.id !== subId);
                    } else if (kind === 'gallery') {
                        const target = m.galleryNotes.find(g => g.id === subId);
                        if (target?.imageUrl?.startsWith('idb-img://')) {
                            await deleteImageBlobFromIdb(target.imageUrl.replace('idb-img://', ''));
                        }
                        m.galleryNotes = m.galleryNotes.filter(g => g.id !== subId);
                    }
                    saveMathematicians();
                    renderProfilePage();
                    showMathToast('பதிவு நீக்கப்பட்டது.');
                });
            });
        } else if (action === 'delete-profile' && mathId) {
            requireAdmin(() => {
                const target = mathematicians.find(m => m.id === mathId);
                if (!target) return;
                openConfirmModal(`"${target.nameTa}" (${target.nameEn}) சுயவிவரத்தை முழுமையாக நீக்க விரும்புகிறீர்களா?`, async () => {
                    if (target.photoUrl?.startsWith('idb-img://')) {
                        await deleteImageBlobFromIdb(target.photoUrl.replace('idb-img://', ''));
                    }
                    for (const g of target.galleryNotes) {
                        if (g.imageUrl?.startsWith('idb-img://')) {
                            await deleteImageBlobFromIdb(g.imageUrl.replace('idb-img://', ''));
                        }
                    }
                    mathematicians = mathematicians.filter(m => m.id !== mathId);
                    saveMathematicians();
                    closeProfilePage();
                    renderSidebarDirectory();
                    showMathToast(`நீக்கப்பட்டது: ${target.nameTa}`);
                });
            });
        }
    });

    // Escape key closes topmost modal/overlay
    window.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        const confirmModal = document.getElementById('skk-math-confirm-modal');
        const subModal = document.getElementById('skk-math-subitem-modal');
        const formModal = document.getElementById('skk-mathematician-form-modal');
        if (confirmModal && !confirmModal.classList.contains('hidden')) {
            closeConfirmModal();
        } else if (subModal && !subModal.classList.contains('hidden')) {
            closeSubItemModal();
        } else if (formModal && !formModal.classList.contains('hidden')) {
            closeFormModal();
        } else if (activeProfileId) {
            closeProfilePage();
        }
    });

    // Form Modal Close & Live Image Preview
    document.getElementById('math-form-close-btn')?.addEventListener('click', closeFormModal);
    document.getElementById('math-form-cancel-btn')?.addEventListener('click', closeFormModal);
    document.getElementById('skk-mathematician-form-modal')?.addEventListener('click', (e) => {
        if (e.target === e.currentTarget) closeFormModal();
    });

    const photoFileInput = document.getElementById('mf-photo-file') as HTMLInputElement | null;
    const photoUrlInput = document.getElementById('mf-photo-url') as HTMLInputElement | null;
    photoFileInput?.addEventListener('change', () => {
        const f = photoFileInput.files?.[0];
        const previewWrap = document.getElementById('mf-photo-preview-wrap');
        const previewImg = document.getElementById('mf-photo-preview') as HTMLImageElement | null;
        if (f && previewImg && previewWrap) {
            previewImg.src = URL.createObjectURL(f);
            previewWrap.classList.remove('hidden');
        }
    });
    photoUrlInput?.addEventListener('input', () => {
        const val = normalizeImageUrl(photoUrlInput.value);
        const previewWrap = document.getElementById('mf-photo-preview-wrap');
        const previewImg = document.getElementById('mf-photo-preview') as HTMLImageElement | null;
        if (val && previewImg && previewWrap) {
            previewImg.src = val;
            previewWrap.classList.remove('hidden');
        }
    });

    // Form Modal Submit (Add / Edit Mathematician)
    document.getElementById('skk-mathematician-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!isAdminUnlocked()) {
            const editRef = editingProfileId;
            closeFormModal();
            requireAdmin(() => openFormModal(editRef));
            return;
        }

        const nameTa = (document.getElementById('mf-name-ta') as HTMLInputElement).value.trim();
        const nameEn = (document.getElementById('mf-name-en') as HTMLInputElement).value.trim();
        const era = (document.getElementById('mf-era') as HTMLInputElement).value.trim();
        const birthplace = (document.getElementById('mf-birthplace') as HTMLInputElement).value.trim();
        const urlRaw = (document.getElementById('mf-photo-url') as HTMLInputElement).value.trim();
        const pickedPhoto = (document.getElementById('mf-photo-file') as HTMLInputElement).files?.[0];
        const summary = (document.getElementById('mf-summary') as HTMLInputElement).value.trim();
        const quote = (document.getElementById('mf-quote') as HTMLInputElement).value.trim();
        const bio = (document.getElementById('mf-bio') as HTMLTextAreaElement).value.trim();
        const discText = (document.getElementById('mf-discoveries') as HTMLTextAreaElement).value.trim();
        const anecText = (document.getElementById('mf-anecdotes') as HTMLTextAreaElement).value.trim();
        const notesText = (document.getElementById('mf-notes') as HTMLTextAreaElement).value.trim();
        const submitBtn = document.getElementById('math-form-submit-btn') as HTMLButtonElement;

        if (!nameTa || !nameEn || !era || !summary || !bio) return;

        submitBtn.disabled = true;
        let finalPhotoUrl = normalizeImageUrl(urlRaw);
        try {
            if (pickedPhoto) {
                finalPhotoUrl = await storeUploadedImage(pickedPhoto, 'math-photo');
            }
        } finally {
            submitBtn.disabled = false;
        }

        const discoveries = parseDiscoveriesInput(discText);
        const anecdotes = parseAnecdotesInput(anecText);

        if (editingProfileId) {
            const target = mathematicians.find(m => m.id === editingProfileId);
            if (!target) return;
            target.nameTa = nameTa;
            target.nameEn = nameEn;
            target.era = era;
            target.birthplace = birthplace || undefined;
            if (finalPhotoUrl) target.photoUrl = finalPhotoUrl;
            target.famousContribution = summary;
            target.quote = quote || undefined;
            target.biography = bio;
            if (discText) target.discoveries = discoveries;
            if (anecText) target.anecdotes = anecdotes;
            if (notesText && target.galleryNotes.length === 0) {
                target.galleryNotes.push({
                    id: `gal-${Date.now()}`,
                    imageUrl: target.photoUrl || undefined,
                    caption: `${nameTa} — முக்கியக் குறிப்புகள்`,
                    note: notesText
                });
            }
            saveMathematicians();
            renderSidebarDirectory();
            const reopenedId = target.id;
            closeFormModal();
            if (activeProfileId === reopenedId) renderProfilePage();
            showMathToast(`புதுப்பிக்கப்பட்டது: ${nameTa}`);
        } else {
            const newId = `math-${Date.now()}`;
            const galleryNotes: MathematicianGalleryItem[] = [];
            if (finalPhotoUrl || notesText) {
                galleryNotes.push({
                    id: `gal-${Date.now()}`,
                    imageUrl: finalPhotoUrl || undefined,
                    caption: `${nameTa} (${nameEn})`,
                    note: notesText || summary
                });
            }
            const created: MathematicianProfile = {
                id: newId,
                nameTa,
                nameEn,
                photoUrl: finalPhotoUrl,
                era,
                birthplace: birthplace || undefined,
                famousContribution: summary,
                quote: quote || undefined,
                biography: bio,
                discoveries,
                anecdotes,
                galleryNotes,
                isDefault: false,
                createdAt: Date.now()
            };
            mathematicians.push(created);
            saveMathematicians();
            renderSidebarDirectory();
            closeFormModal();
            openProfilePage(newId, 'biography');
            showMathToast(`புதிய கணித அறிஞர் சேர்க்கப்பட்டது: ${nameTa}`);
        }
    });

    // Sub-item modal events
    document.getElementById('math-subitem-close')?.addEventListener('click', closeSubItemModal);
    document.getElementById('math-subitem-cancel')?.addEventListener('click', closeSubItemModal);
    document.getElementById('skk-math-subitem-modal')?.addEventListener('click', (e) => {
        if (e.target === e.currentTarget) closeSubItemModal();
    });

    document.getElementById('skk-math-subitem-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!subModalProfileId) return;
        const m = mathematicians.find(item => item.id === subModalProfileId);
        if (!m) return;

        const title = (document.getElementById('ms-title') as HTMLInputElement)?.value.trim() || '';
        const desc = (document.getElementById('ms-desc') as HTMLTextAreaElement)?.value.trim() || '';
        if (!title) return;

        if (subModalKind === 'discoveries') {
            const formula = (document.getElementById('ms-formula') as HTMLInputElement)?.value.trim() || '';
            m.discoveries.push({
                id: `disc-${Date.now()}`,
                title,
                formula: formula || undefined,
                description: desc
            });
        } else if (subModalKind === 'anecdotes') {
            m.anecdotes.push({
                id: `anec-${Date.now()}`,
                title,
                content: desc
            });
        } else {
            const fileInput = document.getElementById('ms-file') as HTMLInputElement | null;
            const urlInput = document.getElementById('ms-url') as HTMLInputElement | null;
            let imageUrl = normalizeImageUrl(urlInput?.value || '');
            const picked = fileInput?.files?.[0];
            if (picked) {
                imageUrl = await storeUploadedImage(picked, 'math-gal');
            }
            m.galleryNotes.push({
                id: `gal-${Date.now()}`,
                imageUrl: imageUrl || undefined,
                caption: title,
                note: desc || undefined
            });
        }

        saveMathematicians();
        closeSubItemModal();
        renderProfilePage();
        showMathToast('புதிய தகவல் வெற்றிகரமாகச் சேர்க்கப்பட்டது.');
    });

    // Confirm modal events
    document.getElementById('math-confirm-cancel')?.addEventListener('click', closeConfirmModal);
    document.getElementById('skk-math-confirm-modal')?.addEventListener('click', (e) => {
        if (e.target === e.currentTarget) closeConfirmModal();
    });
    document.getElementById('math-confirm-ok')?.addEventListener('click', () => {
        const fn = pendingConfirmAction;
        closeConfirmModal();
        if (fn) fn();
    });
}

// =============================================================================
// Initialization
// =============================================================================
function initMathematiciansSection(): void {
    const corner = document.getElementById('mathematicians-corner');
    if (!corner) return;

    mathematicians = loadMathematicians();
    ensureMathematicianOverlaysExist();
    renderSidebarDirectory();

    const mathAddBtn = document.getElementById('mathematicians-add-btn');
    if (mathAddBtn) {
        mathAddBtn.classList.toggle('hidden', !isAdminUnlocked());
    }

    // "+ சேர்" Admin Add button on the corner card
    document.getElementById('mathematicians-add-btn')?.addEventListener('click', () => {
        requireAdmin(() => openFormModal(null));
    });

    // Sidebar list click delegation
    const listWrap = document.getElementById('mathematicians-list-container');
    listWrap?.addEventListener('click', (e) => {
        const target = (e.target as HTMLElement)?.closest<HTMLElement>('[data-math-action]');
        if (!target) return;
        const action = target.getAttribute('data-math-action');
        if (action === 'open-profile') {
            const id = target.getAttribute('data-math-id');
            if (id) openProfilePage(id, 'biography');
        } else if (action === 'clear-search') {
            sidebarSearchQuery = '';
            const inp = document.getElementById('mathematicians-search-input') as HTMLInputElement | null;
            if (inp) inp.value = '';
            renderSidebarDirectory();
        }
    });

    // Sidebar quick search
    const searchInput = document.getElementById('mathematicians-search-input') as HTMLInputElement | null;
    searchInput?.addEventListener('input', () => {
        sidebarSearchQuery = searchInput.value.trim();
        renderSidebarDirectory();
    });

    // Sync with Admin PIN lock/unlock events
    window.addEventListener('skk-admin-lock-change', () => {
        const btn = document.getElementById('mathematicians-add-btn');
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

    window.addEventListener('skk-universal-posts-updated', () => {
        renderSidebarDirectory();
        if (activeProfileId) renderProfilePage();
    });
    window.setTimeout(() => renderSidebarDirectory(), 200);

    window.skkOpenMathematiciansCorner = () => {
        corner.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    window.skkOpenMathematicianProfile = (id: string) => {
        openProfilePage(id, 'biography');
    };
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMathematiciansSection);
} else {
    initMathematiciansSection();
}
