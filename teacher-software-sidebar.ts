import defaultBannerArtworkUrl from './assets/images/teacher_math_software_banner_1797324434377.jpg';

export type TeacherToolCategory = 'CORE' | 'WEBSITE' | 'APP' | 'EXTRA';

export type SoftwareIconKey =
  | 'geogebra'
  | 'office'
  | 'vlc'
  | 'obs'
  | 'chrome'
  | 'pdf'
  | 'web'
  | 'app'
  | 'media'
  | 'code'
  | 'design'
  | 'remote';

export interface TeacherToolItem {
  id: string;
  category: TeacherToolCategory;
  name: string;
  description: string;
  url: string;
  secondaryLabel?: string;
  secondaryUrl?: string;
  icon: SoftwareIconKey;
  visualId?: string;
  visualDataUrl?: string;
  visualName?: string;
  order: number;
}

interface TeacherToolsState {
  version: number;
  bannerVisualId?: string;
  bannerDataUrl?: string;
  bannerName?: string;
  items: TeacherToolItem[];
}

interface TeacherSoftwareAPI {
  focusAdmin: (cat?: TeacherToolCategory) => void;
  openFolder: () => void;
  toggleFolder: () => void;
  render: () => void;
  renderAdmin: () => void;
}

declare global {
  interface Window {
    isSkkAdminUnlocked?: () => boolean;
    openSkkAdminPinModal?: (autoOpenAdmin?: boolean) => void;
    openAdminModal?: (focusSection?: string) => void;
    skkTeacherSoftware?: TeacherSoftwareAPI;
  }
}

const STORAGE_KEY = 'skk_teacher_math_software_folder_v2';
const VISUAL_DB_NAME = 'skk_teacher_math_software_visuals_db';
const VISUAL_STORE_NAME = 'visuals';
const VISUAL_DB_VERSION = 1;
const FOLDER_TITLE = 'ஆசிரியர்களுக்கு கணினியில் பயன்படுத்த தேவையான கணித மென்பொருட்கள்';

interface CategoryMeta {
  key: TeacherToolCategory;
  tamilTitle: string;
  englishSubtitle: string;
  shortLabel: string;
  description: string;
}

const CATEGORIES: CategoryMeta[] = [
  {
    key: 'CORE',
    tamilTitle: 'முதன்மை கணினி மென்பொருட்கள்',
    englishSubtitle: 'Core Teacher Computer Software',
    shortLabel: 'முதன்மை மென்பொருட்கள்',
    description: 'கணிதக் கற்பித்தல், ஆவணம், காணொளி மற்றும் PDF பணிகளுக்குத் தேவையான அத்தியாவசிய இலவச மென்பொருட்கள்',
  },
  {
    key: 'WEBSITE',
    tamilTitle: 'பயனுள்ள இணையதளங்கள்',
    englishSubtitle: 'Useful Websites for Teachers',
    shortLabel: 'இணையதளங்கள்',
    description: 'தமிழ்நாடு கல்வித் தளங்கள், ஆன்லைன் கணித வரைபடங்கள், AI மற்றும் வகுப்பறை இணையக் கருவிகள்',
  },
  {
    key: 'APP',
    tamilTitle: 'பயனுள்ள செயலிகள்',
    englishSubtitle: 'Useful Apps for Teachers',
    shortLabel: 'செயலிகள்',
    description: 'வகுப்பறை மேலாண்மை, ஸ்கேனிங், தகவல் பகிர்வு மற்றும் மாணவர் மதிப்பீட்டுச் செயலிகள்',
  },
  {
    key: 'EXTRA',
    tamilTitle: 'கூடுதல் கணினி மென்பொருட்கள்',
    englishSubtitle: 'Extra Free Software',
    shortLabel: 'கூடுதல் மென்பொருட்கள்',
    description: 'ஆடியோ, படம், வீடியோ எடிட்டிங், வெக்டார் போஸ்டர், கோப்பு சுருக்கம் & ரிமோட் உதவி மென்பொருட்கள்',
  },
];

const CATEGORY_MAP: Record<TeacherToolCategory, CategoryMeta> = {
  CORE: CATEGORIES[0],
  WEBSITE: CATEGORIES[1],
  APP: CATEGORIES[2],
  EXTRA: CATEGORIES[3],
};

const ICON_OPTIONS: { key: SoftwareIconKey; label: string }[] = [
  { key: 'geogebra', label: 'கணிதம் & வடிவியல் (GeoGebra / Math)' },
  { key: 'office', label: 'அலுவலகம் & ஆவணம் (LibreOffice / Docs)' },
  { key: 'vlc', label: 'காணொளி / மீடியா (VLC / Video)' },
  { key: 'obs', label: 'திரை பதிவு (OBS / Recording)' },
  { key: 'chrome', label: 'இணைய உலாவி (Chrome / Browser)' },
  { key: 'pdf', label: 'PDF கருவிகள் (PDF24 / Smallpdf)' },
  { key: 'web', label: 'கல்வி இணையதளம் (Website / Portal)' },
  { key: 'app', label: 'செயலி (Mobile / Web App)' },
  { key: 'design', label: 'வடிவமைப்பு & படம் (Canva / GIMP / Inkscape)' },
  { key: 'media', label: 'ஆடியோ / வீடியோ எடிட்டிங் (Audacity / Shotcut)' },
  { key: 'code', label: 'குறியீடு & குறிப்பு (Notepad++ / 7-Zip / Anki)' },
  { key: 'remote', label: 'ரிமோட் உதவி (AnyDesk / TeamViewer)' },
];

const DEFAULT_ITEMS: TeacherToolItem[] = [
  // 1. Core Teacher Computer Software (6 items)
  {
    id: 'core-geogebra',
    category: 'CORE',
    name: 'GeoGebra',
    description: 'கணித வடிவியல் & வரைபட மென்பொருள்',
    url: 'https://www.geogebra.org/',
    icon: 'geogebra',
    order: 0,
  },
  {
    id: 'core-libreoffice',
    category: 'CORE',
    name: 'LibreOffice',
    description: 'ஆவணங்கள், விரிதாள்கள் & விளக்கக்காட்சிகள்',
    url: 'https://www.libreoffice.org/',
    icon: 'office',
    order: 1,
  },
  {
    id: 'core-vlc',
    category: 'CORE',
    name: 'VLC Media Player',
    description: 'காணொளி & ஆடியோ பிளேயர்',
    url: 'https://www.videolan.org/vlc/',
    icon: 'vlc',
    order: 2,
  },
  {
    id: 'core-obs',
    category: 'CORE',
    name: 'OBS Studio',
    description: 'திரை பதிவு & வகுப்பு காணொளி பதிவு',
    url: 'https://obsproject.com/',
    icon: 'obs',
    order: 3,
  },
  {
    id: 'core-chrome',
    category: 'CORE',
    name: 'Google Chrome',
    description: 'இணைய உலாவி',
    url: 'https://www.google.com/chrome/',
    icon: 'chrome',
    order: 4,
  },
  {
    id: 'core-pdf24',
    category: 'CORE',
    name: 'PDF24 Tools',
    description: 'PDF இணைப்பு, பிரிப்பு & சுருக்கம்',
    url: 'https://tools.pdf24.org/',
    icon: 'pdf',
    order: 5,
  },

  // 2A. Useful Websites (12 items)
  {
    id: 'web-diksha-tn',
    category: 'WEBSITE',
    name: 'DIKSHA / TN Educational Portals',
    description: 'தமிழ்நாடு பள்ளிக் கல்வி & DIKSHA மின்-பாடத் தளங்கள்',
    url: 'https://diksha.gov.in/',
    secondaryLabel: 'TN Schools',
    secondaryUrl: 'https://tnschools.gov.in/',
    icon: 'web',
    order: 0,
  },
  {
    id: 'web-khan-academy',
    category: 'WEBSITE',
    name: 'Khan Academy',
    description: 'இலவச கணிதப் பாடங்கள் & பயிற்சி காணொளிகள்',
    url: 'https://www.khanacademy.org/',
    icon: 'geogebra',
    order: 1,
  },
  {
    id: 'web-desmos',
    category: 'WEBSITE',
    name: 'Desmos Graphing Calculator',
    description: 'இலவச ஆன்லைன் கணித வரைபடக் கணிப்பான்',
    url: 'https://www.desmos.com/calculator',
    icon: 'geogebra',
    order: 2,
  },
  {
    id: 'web-wolframalpha',
    category: 'WEBSITE',
    name: 'WolframAlpha',
    description: 'கணிதச் சமன்பாடு தீர்வு & அறிவியல் கணக்கீட்டுத் தளம்',
    url: 'https://www.wolframalpha.com/',
    icon: 'geogebra',
    order: 3,
  },
  {
    id: 'web-canva-edu',
    category: 'WEBSITE',
    name: 'Canva for Education',
    description: 'ஆசிரியர்களுக்கான இலவச போஸ்டர் & ஸ்லைடு வடிவமைப்பு',
    url: 'https://www.canva.com/education/',
    icon: 'design',
    order: 4,
  },
  {
    id: 'web-google-ai-gemini',
    category: 'WEBSITE',
    name: 'Google AI Studio & Gemini',
    description: 'பாடக்குறிப்பு, வினாத்தாள் & கற்பித்தல் AI கருவிகள்',
    url: 'https://aistudio.google.com/',
    secondaryLabel: 'Gemini',
    secondaryUrl: 'https://gemini.google.com/',
    icon: 'web',
    order: 5,
  },
  {
    id: 'web-photopea',
    category: 'WEBSITE',
    name: 'Photopea',
    description: 'இலவச ஆன்லைன் பட எடிட்டர்',
    url: 'https://www.photopea.com/',
    icon: 'design',
    order: 6,
  },
  {
    id: 'web-smallpdf-ilovepdf',
    category: 'WEBSITE',
    name: 'Smallpdf / iLovePDF',
    description: 'ஆன்லைன் PDF இணைப்பு, மாற்றம் & சுருக்கம்',
    url: 'https://www.ilovepdf.com/',
    secondaryLabel: 'Smallpdf',
    secondaryUrl: 'https://smallpdf.com/',
    icon: 'pdf',
    order: 7,
  },
  {
    id: 'web-padlet-mentimeter',
    category: 'WEBSITE',
    name: 'Padlet / Mentimeter',
    description: 'வகுப்பறை கருத்து & பலகை',
    url: 'https://padlet.com/',
    secondaryLabel: 'Mentimeter',
    secondaryUrl: 'https://www.mentimeter.com/',
    icon: 'web',
    order: 8,
  },
  {
    id: 'web-quizizz-kahoot',
    category: 'WEBSITE',
    name: 'Quizizz / Kahoot Web',
    description: 'ஆன்லைன் வகுப்பறை வினாடி வினா & மதிப்பீட்டுத் தளம்',
    url: 'https://quizizz.com/',
    secondaryLabel: 'Kahoot',
    secondaryUrl: 'https://kahoot.com/',
    icon: 'web',
    order: 9,
  },
  {
    id: 'web-youtube-studio',
    category: 'WEBSITE',
    name: 'YouTube Studio',
    description: 'கல்வி காணொளி பதிவேற்றம் & சேனல் மேலாண்மை',
    url: 'https://studio.youtube.com/',
    icon: 'media',
    order: 10,
  },
  {
    id: 'web-tnpsc-teacher-portals',
    category: 'WEBSITE',
    name: 'TNPSC / TN Teacher Portals',
    description: 'தமிழ்நாடு அரசுப் பணியாளர் & EMIS ஆசிரியர் தளங்கள்',
    url: 'https://www.tnpsc.gov.in/',
    secondaryLabel: 'TN EMIS',
    secondaryUrl: 'https://emis.tnschools.gov.in/',
    icon: 'web',
    order: 11,
  },

  // 2B. Useful Apps (8 items)
  {
    id: 'app-google-classroom',
    category: 'APP',
    name: 'Google Classroom',
    description: 'வகுப்பறை பாடங்கள், தேர்வுகள் & மாணவர் மேலாண்மை',
    url: 'https://classroom.google.com/',
    icon: 'app',
    order: 0,
  },
  {
    id: 'app-google-lens',
    category: 'APP',
    name: 'Google Lens',
    description: 'உரை ஸ்கேன், மொழிபெயர்ப்பு & கணிதக் கேள்வி தேடல்',
    url: 'https://lens.google/',
    icon: 'app',
    order: 1,
  },
  {
    id: 'app-kahoot-quizizz',
    category: 'APP',
    name: 'Kahoot / Quizizz',
    description: 'விளையாட்டு வழி மாணவர் வினாடி வினா செயலி',
    url: 'https://kahoot.com/',
    secondaryLabel: 'Quizizz',
    secondaryUrl: 'https://quizizz.com/',
    icon: 'app',
    order: 2,
  },
  {
    id: 'app-camscanner-adobe',
    category: 'APP',
    name: 'CamScanner / Adobe Scan',
    description: 'வினாத்தாள் & பாடக்குறிப்பு தெளிவான PDF ஸ்கேன் செயலி',
    url: 'https://www.adobe.com/acrobat/mobile/scanner-app.html',
    secondaryLabel: 'CamScanner',
    secondaryUrl: 'https://www.camscanner.com/',
    icon: 'pdf',
    order: 3,
  },
  {
    id: 'app-telegram-whatsapp',
    category: 'APP',
    name: 'Telegram & WhatsApp Web',
    description: 'மாணவர் & ஆசிரியர் குழு தகவல் மற்றும் கோப்புப் பகிர்வு',
    url: 'https://web.whatsapp.com/',
    secondaryLabel: 'Telegram Web',
    secondaryUrl: 'https://web.telegram.org/',
    icon: 'app',
    order: 4,
  },
  {
    id: 'app-google-drive-suite',
    category: 'APP',
    name: 'Google Drive & Docs / Sheets / Slides',
    description: 'கிளவுட் கோப்பு சேமிப்பு & ஆன்லைன் ஆவண உருவாக்கம்',
    url: 'https://drive.google.com/',
    icon: 'office',
    order: 5,
  },
  {
    id: 'app-microsoft-lens',
    category: 'APP',
    name: 'Microsoft Lens',
    description: 'கரும்பலகை & ஆவணங்களைத் துல்லியமாக ஸ்கேன் செய்யும் செயலி',
    url: 'https://www.microsoft.com/en-us/microsoft-365/microsoft-lens',
    icon: 'app',
    order: 6,
  },
  {
    id: 'app-duolingo-quizlet',
    category: 'APP',
    name: 'Duolingo / Quizlet',
    description: 'மொழிப் பயிற்சி & நினைவூட்டல் அட்டைப் பயிற்சிச் செயலி',
    url: 'https://quizlet.com/',
    secondaryLabel: 'Duolingo',
    secondaryUrl: 'https://www.duolingo.com/',
    icon: 'app',
    order: 7,
  },

  // 2C. Extra Software (8 items)
  {
    id: 'extra-audacity',
    category: 'EXTRA',
    name: 'Audacity',
    description: 'ஆடியோ எடிட்டிங்',
    url: 'https://www.audacityteam.org/',
    icon: 'media',
    order: 0,
  },
  {
    id: 'extra-gimp',
    category: 'EXTRA',
    name: 'GIMP',
    description: 'பட எடிட்டிங்',
    url: 'https://www.gimp.org/',
    icon: 'design',
    order: 1,
  },
  {
    id: 'extra-notepadpp',
    category: 'EXTRA',
    name: 'Notepad++',
    description: 'குறியீடு & குறிப்பு எடிட்டர்',
    url: 'https://notepad-plus-plus.org/',
    icon: 'code',
    order: 2,
  },
  {
    id: 'extra-7zip',
    category: 'EXTRA',
    name: '7-Zip',
    description: 'கோப்பு சுருக்கம்',
    url: 'https://www.7-zip.org/',
    icon: 'code',
    order: 3,
  },
  {
    id: 'extra-shotcut-openshot',
    category: 'EXTRA',
    name: 'Shotcut / OpenShot',
    description: 'இலவச வீடியோ எடிட்டிங்',
    url: 'https://www.shotcut.org/',
    secondaryLabel: 'OpenShot',
    secondaryUrl: 'https://www.openshot.org/',
    icon: 'media',
    order: 4,
  },
  {
    id: 'extra-inkscape',
    category: 'EXTRA',
    name: 'Inkscape',
    description: 'வெக்டார் வரைகலை & போஸ்டர்',
    url: 'https://inkscape.org/',
    icon: 'design',
    order: 5,
  },
  {
    id: 'extra-anki',
    category: 'EXTRA',
    name: 'Anki',
    description: 'ஃபிளாஷ் கார்டு & பயிற்சி',
    url: 'https://apps.ankiweb.net/',
    icon: 'code',
    order: 6,
  },
  {
    id: 'extra-anydesk-teamviewer',
    category: 'EXTRA',
    name: 'AnyDesk / TeamViewer',
    description: 'ரிமோட் உதவி',
    url: 'https://anydesk.com/',
    secondaryLabel: 'TeamViewer',
    secondaryUrl: 'https://www.teamviewer.com/',
    icon: 'remote',
    order: 7,
  },
];

// IndexedDB visual cache
const visualUrlCache = new Map<string, string>();

// Interactive Folder UI state
let isFolderExpanded = false;
let activeExtraTab: 'ALL' | 'WEBSITE' | 'APP' | 'EXTRA' = 'ALL';
let searchQuery = '';

// Admin state
let adminFilter: 'ALL' | TeacherToolCategory = 'ALL';
let editingId: string | null = null;
let pendingDeleteId: string | null = null;
let confirmResetPending = false;

let formCategory: TeacherToolCategory = 'CORE';
let formName = '';
let formDesc = '';
let formUrl = '';
let formSecondaryLabel = '';
let formSecondaryUrl = '';
let formIcon: SoftwareIconKey = 'geogebra';
let stagedItemVisual: {
  blob?: Blob;
  dataUrl?: string;
  name: string;
  keepExistingVisualId?: string;
} | null = null;

let feedbackText = '';
let feedbackTone: 'success' | 'error' | '' = '';
let bannerFeedbackText = '';

// --- IndexedDB helpers for custom banner & item visuals ---
function openVisualDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(VISUAL_DB_NAME, VISUAL_DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(VISUAL_STORE_NAME)) {
        db.createObjectStore(VISUAL_STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function putVisualBlob(id: string, blob: Blob): Promise<void> {
  try {
    const db = await openVisualDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(VISUAL_STORE_NAME, 'readwrite');
      tx.objectStore(VISUAL_STORE_NAME).put(blob, id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    const prev = visualUrlCache.get(id);
    if (prev) URL.revokeObjectURL(prev);
    visualUrlCache.set(id, URL.createObjectURL(blob));
  } catch {
    // Fallback to inline dataUrl
  }
}

async function getVisualBlobUrl(id: string): Promise<string | null> {
  if (visualUrlCache.has(id)) return visualUrlCache.get(id) || null;
  try {
    const db = await openVisualDb();
    const blob = await new Promise<Blob | undefined>((resolve, reject) => {
      const tx = db.transaction(VISUAL_STORE_NAME, 'readonly');
      const req = tx.objectStore(VISUAL_STORE_NAME).get(id);
      req.onsuccess = () => resolve(req.result as Blob | undefined);
      req.onerror = () => reject(req.error);
    });
    if (!blob) return null;
    const url = URL.createObjectURL(blob);
    visualUrlCache.set(id, url);
    return url;
  } catch {
    return null;
  }
}

async function deleteVisualBlob(id?: string): Promise<void> {
  if (!id) return;
  const prev = visualUrlCache.get(id);
  if (prev) {
    URL.revokeObjectURL(prev);
    visualUrlCache.delete(id);
  }
  try {
    const db = await openVisualDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(VISUAL_STORE_NAME, 'readwrite');
      tx.objectStore(VISUAL_STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore cleanup errors
  }
}

function compressVisualFile(file: File, maxDim: number): Promise<{ blob: Blob; dataUrl: string }> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const original = String(reader.result || '');
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        const scale = Math.min(1, maxDim / Math.max(width, height));
        width = Math.max(1, Math.round(width * scale));
        height = Math.max(1, Math.round(height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ blob: file, dataUrl: original.length <= 260_000 ? original : '' });
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.84);
        canvas.toBlob(
          (blob) => {
            resolve({
              blob: blob || file,
              dataUrl: dataUrl.length <= 260_000 ? dataUrl : '',
            });
          },
          'image/jpeg',
          0.84,
        );
      };
      img.onerror = () => resolve({ blob: file, dataUrl: '' });
      img.src = original;
    };
    reader.onerror = () => resolve({ blob: file, dataUrl: '' });
    reader.readAsDataURL(file);
  });
}

async function hydrateVisualImages(root: HTMLElement): Promise<void> {
  const imgs = root.querySelectorAll<HTMLImageElement>('img[data-sw-visual-id]');
  for (const img of Array.from(imgs)) {
    const id = img.getAttribute('data-sw-visual-id');
    if (!id) continue;
    const url = await getVisualBlobUrl(id);
    if (url) img.src = url;
  }
}

// --- Core helpers ---
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeHttpUrl(raw?: string): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-zA-Z0-9][a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return '';
}

function normalizeItems(items: TeacherToolItem[]): TeacherToolItem[] {
  const grouped: Record<TeacherToolCategory, TeacherToolItem[]> = {
    CORE: [],
    WEBSITE: [],
    APP: [],
    EXTRA: [],
  };
  for (const item of items) {
    if (grouped[item.category]) {
      grouped[item.category].push({ ...item });
    }
  }
  const out: TeacherToolItem[] = [];
  (['CORE', 'WEBSITE', 'APP', 'EXTRA'] as TeacherToolCategory[]).forEach((cat) => {
    grouped[cat]
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .forEach((it, idx) => {
        it.order = idx;
        out.push(it);
      });
  });
  return out;
}

function loadState(): TeacherToolsState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as TeacherToolsState;
      if (parsed && Array.isArray(parsed.items)) {
        return {
          version: 2,
          bannerVisualId: parsed.bannerVisualId,
          bannerDataUrl: parsed.bannerDataUrl,
          bannerName: parsed.bannerName,
          items: normalizeItems(parsed.items),
        };
      }
    }
  } catch {
    // Fallback to defaults
  }
  const initial: TeacherToolsState = {
    version: 2,
    items: DEFAULT_ITEMS.map((it) => ({ ...it })),
  };
  saveState(initial);
  return initial;
}

function saveState(state: TeacherToolsState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Retry without inline dataUrls if quota exceeded (IndexedDB still preserves visuals)
    try {
      const slim: TeacherToolsState = {
        ...state,
        bannerDataUrl: state.bannerVisualId ? undefined : state.bannerDataUrl,
        items: state.items.map((it) =>
          it.visualId ? { ...it, visualDataUrl: undefined } : it,
        ),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(slim));
    } catch {
      // Best effort
    }
  }
}

function getByCategory(items: TeacherToolItem[], cat: TeacherToolCategory): TeacherToolItem[] {
  return items.filter((it) => it.category === cat).sort((a, b) => a.order - b.order);
}

function isAdminUnlocked(): boolean {
  return Boolean(window.isSkkAdminUnlocked?.());
}

function openAdminForCategory(cat?: TeacherToolCategory): void {
  if (!isAdminUnlocked()) {
    window.openSkkAdminPinModal?.(true);
    return;
  }
  if (cat) formCategory = cat;
  window.openAdminModal?.('teacher-software');
}

function getBannerLaptopMathEmblemSvg(): string {
  return `
    <div class="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-[#0E2B68] via-[#0A2052] to-[#061438] border border-[#E5C158]/85 shadow-[0_0_30px_rgba(212,175,55,0.48)] flex items-center justify-center shrink-0">
      <svg viewBox="0 0 64 64" class="w-12 h-12 sm:w-14 sm:h-14" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="skkGoldGrad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#FFF3C4"/>
            <stop offset="50%" stop-color="#E5C158"/>
            <stop offset="100%" stop-color="#C59624"/>
          </linearGradient>
        </defs>
        <rect x="11" y="13" width="42" height="29" rx="4" fill="#071940" stroke="url(#skkGoldGrad)" stroke-width="2.4"/>
        <path d="M17 34C21 20 26 20 30 28C34 36 39 22 46 19" stroke="#F6E299" stroke-width="2" stroke-linecap="round"/>
        <circle cx="30" cy="28" r="2.2" fill="#FDE68A"/>
        <text x="16.5" y="23.5" fill="#F3E5AB" font-size="8.5" font-weight="800" font-family="Georgia, serif">π</text>
        <text x="40" y="36" fill="#E5C158" font-size="8.5" font-weight="800" font-family="Georgia, serif">Σ</text>
        <path d="M6 45H58L55 49.5C54.5 50.4 53.5 51 52.4 51H11.6C10.5 51 9.5 50.4 9 49.5L6 45Z" fill="url(#skkGoldGrad)"/>
        <rect x="25" y="46.6" width="14" height="1.8" rx="0.9" fill="#06163D"/>
      </svg>
    </div>
  `;
}

function getToolIconSvg(icon: SoftwareIconKey): string {
  switch (icon) {
    case 'geogebra':
      return `
        <svg viewBox="0 0 38 38" class="w-9 h-9 shrink-0" fill="none" aria-hidden="true">
          <rect x="1" y="1" width="36" height="36" rx="10" fill="#EEF2FF" stroke="#C7D2FE" stroke-width="1"/>
          <ellipse cx="19" cy="19.5" rx="10" ry="7" transform="rotate(-18 19 19.5)" stroke="#3730A3" stroke-width="1.8"/>
          <circle cx="11.5" cy="18" r="2.3" fill="#4F46E5"/>
          <circle cx="18" cy="12" r="2.3" fill="#4F46E5"/>
          <circle cx="26.5" cy="14" r="2.3" fill="#4F46E5"/>
          <circle cx="25.5" cy="23.5" r="2.3" fill="#4F46E5"/>
          <circle cx="15.5" cy="25.5" r="2.3" fill="#4F46E5"/>
        </svg>
      `;
    case 'office':
      return `
        <svg viewBox="0 0 38 38" class="w-9 h-9 shrink-0" fill="none" aria-hidden="true">
          <rect x="1" y="1" width="36" height="36" rx="10" fill="#ECFDF5" stroke="#B7EBD2" stroke-width="1"/>
          <path d="M12 9.5H21.5L26 14V28.5H12V9.5Z" stroke="#047857" stroke-width="1.9" stroke-linejoin="round"/>
          <path d="M21 9.5V14.5H26" stroke="#047857" stroke-width="1.8" stroke-linejoin="round"/>
          <line x1="15" y1="19" x2="23" y2="19" stroke="#059669" stroke-width="1.7" stroke-linecap="round"/>
          <line x1="15" y1="22.8" x2="21" y2="22.8" stroke="#059669" stroke-width="1.7" stroke-linecap="round"/>
        </svg>
      `;
    case 'vlc':
      return `
        <svg viewBox="0 0 38 38" class="w-9 h-9 shrink-0" fill="none" aria-hidden="true">
          <rect x="1" y="1" width="36" height="36" rx="10" fill="#FFF7ED" stroke="#F8D4A8" stroke-width="1"/>
          <path d="M16.5 9.5H21.5L26 25.5H12L16.5 9.5Z" fill="#F97316" fill-opacity="0.16" stroke="#C2410C" stroke-width="1.8" stroke-linejoin="round"/>
          <line x1="14.8" y1="15.8" x2="23.2" y2="15.8" stroke="#EA580C" stroke-width="2"/>
          <line x1="13.4" y1="20.6" x2="24.6" y2="20.6" stroke="#EA580C" stroke-width="2"/>
          <line x1="10" y1="26.8" x2="28" y2="26.8" stroke="#9A3412" stroke-width="2" stroke-linecap="round"/>
        </svg>
      `;
    case 'obs':
      return `
        <svg viewBox="0 0 38 38" class="w-9 h-9 shrink-0" fill="none" aria-hidden="true">
          <rect x="1" y="1" width="36" height="36" rx="10" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1"/>
          <rect x="9" y="10.5" width="20" height="14" rx="2.5" stroke="#0F172A" stroke-width="1.8"/>
          <circle cx="19" cy="17.5" r="3.2" fill="#DC2626"/>
          <line x1="14.5" y1="28" x2="23.5" y2="28" stroke="#334155" stroke-width="1.9" stroke-linecap="round"/>
        </svg>
      `;
    case 'chrome':
      return `
        <svg viewBox="0 0 38 38" class="w-9 h-9 shrink-0" fill="none" aria-hidden="true">
          <rect x="1" y="1" width="36" height="36" rx="10" fill="#EEF4FF" stroke="#CBD9F5" stroke-width="1"/>
          <circle cx="19" cy="19" r="10" stroke="#1D4ED8" stroke-width="2.1"/>
          <circle cx="19" cy="19" r="3.8" fill="#2563EB"/>
          <path d="M19 9H28M15.6 20.9L10.8 13M22.4 20.9L17.4 28.8" stroke="#1D4ED8" stroke-width="1.8" stroke-linecap="round"/>
        </svg>
      `;
    case 'pdf':
      return `
        <svg viewBox="0 0 38 38" class="w-9 h-9 shrink-0" fill="none" aria-hidden="true">
          <rect x="1" y="1" width="36" height="36" rx="10" fill="#FEF2F2" stroke="#F8C4C4" stroke-width="1"/>
          <path d="M12 9.5H21.5L26 14V28.5H12V9.5Z" stroke="#B91C1C" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M21 9.5V14.5H26" stroke="#B91C1C" stroke-width="1.7" stroke-linejoin="round"/>
          <text x="19" y="24" text-anchor="middle" fill="#B91C1C" font-size="6.8" font-weight="800" font-family="Poppins, sans-serif">PDF</text>
        </svg>
      `;
    case 'design':
      return `
        <svg viewBox="0 0 38 38" class="w-9 h-9 shrink-0" fill="none" aria-hidden="true">
          <rect x="1" y="1" width="36" height="36" rx="10" fill="#FDF2F8" stroke="#F5C2DE" stroke-width="1"/>
          <path d="M11 26L15 16L25 10L28 13L22 23L11 26Z" stroke="#9D174D" stroke-width="1.8" stroke-linejoin="round"/>
          <circle cx="19" cy="19" r="1.8" fill="#BE185D"/>
        </svg>
      `;
    case 'media':
      return `
        <svg viewBox="0 0 38 38" class="w-9 h-9 shrink-0" fill="none" aria-hidden="true">
          <rect x="1" y="1" width="36" height="36" rx="10" fill="#EFF6FF" stroke="#BFDBFE" stroke-width="1"/>
          <rect x="9.5" y="11" width="19" height="16" rx="3" stroke="#1E40AF" stroke-width="1.8"/>
          <path d="M16.5 15.5L23 19L16.5 22.5V15.5Z" fill="#2563EB"/>
        </svg>
      `;
    case 'code':
      return `
        <svg viewBox="0 0 38 38" class="w-9 h-9 shrink-0" fill="none" aria-hidden="true">
          <rect x="1" y="1" width="36" height="36" rx="10" fill="#F0FDF4" stroke="#BBF7D0" stroke-width="1"/>
          <path d="M15 14L10 19L15 24M23 14L28 19L23 24M20.5 12.5L17.5 25.5" stroke="#166534" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `;
    case 'remote':
      return `
        <svg viewBox="0 0 38 38" class="w-9 h-9 shrink-0" fill="none" aria-hidden="true">
          <rect x="1" y="1" width="36" height="36" rx="10" fill="#FFF1F2" stroke="#FECDD3" stroke-width="1"/>
          <rect x="9" y="10" width="14" height="10" rx="2" stroke="#BE123C" stroke-width="1.7"/>
          <rect x="15" y="18" width="14" height="10" rx="2" fill="#FFF1F2" stroke="#BE123C" stroke-width="1.7"/>
        </svg>
      `;
    case 'app':
      return `
        <svg viewBox="0 0 38 38" class="w-9 h-9 shrink-0" fill="none" aria-hidden="true">
          <rect x="1" y="1" width="36" height="36" rx="10" fill="#ECFEFF" stroke="#A5F3FC" stroke-width="1"/>
          <rect x="13" y="8.5" width="12" height="21" rx="2.5" stroke="#0E7490" stroke-width="1.8"/>
          <circle cx="19" cy="25.5" r="1.2" fill="#0E7490"/>
        </svg>
      `;
    default:
      return `
        <svg viewBox="0 0 38 38" class="w-9 h-9 shrink-0" fill="none" aria-hidden="true">
          <rect x="1" y="1" width="36" height="36" rx="10" fill="#FEFCE8" stroke="#FDE68A" stroke-width="1"/>
          <circle cx="19" cy="19" r="9.5" stroke="#92400E" stroke-width="1.8"/>
          <ellipse cx="19" cy="19" rx="4.5" ry="9.5" stroke="#B45309" stroke-width="1.5"/>
          <line x1="9.5" y1="19" x2="28.5" y2="19" stroke="#B45309" stroke-width="1.5"/>
        </svg>
      `;
  }
}

function renderToolVisual(item: TeacherToolItem): string {
  if (item.visualId || item.visualDataUrl) {
    return `
      <img
        ${item.visualId ? `data-sw-visual-id="${escapeHtml(item.visualId)}"` : ''}
        src="${escapeHtml(item.visualDataUrl || defaultBannerArtworkUrl)}"
        alt="${escapeHtml(item.name)}"
        referrerpolicy="no-referrer"
        class="w-9 h-9 rounded-[10px] object-cover border border-[#D8C59A] shrink-0 bg-slate-100"
      />
    `;
  }
  return getToolIconSvg(item.icon);
}

function renderItemCard(item: TeacherToolItem, variant: 'core' | 'directory'): string {
  const primaryUrl = sanitizeHttpUrl(item.url);
  const secondaryUrl = sanitizeHttpUrl(item.secondaryUrl);
  if (!primaryUrl) return '';

  const isCore = variant === 'core';

  return `
    <div class="group rounded-2xl bg-white border ${
      isCore
        ? 'border-[#D9C698] hover:border-[#0A2463] shadow-sm hover:shadow-md'
        : 'border-[#E6DAC0] hover:border-[#C59D3C]'
    } p-4 flex flex-col justify-between gap-3 transition-all duration-150">
      <div class="flex items-start gap-3">
        ${renderToolVisual(item)}
        <div class="min-w-0 flex-1">
          <h4 class="text-sm sm:text-[15px] font-extrabold text-[#0A2463] leading-snug">
            ${escapeHtml(item.name)}
          </h4>
          ${
            item.description
              ? `<p class="text-xs text-slate-600 leading-relaxed mt-1">${escapeHtml(item.description)}</p>`
              : ''
          }
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-[#F1E8D5]">
        <a
          href="${escapeHtml(primaryUrl)}"
          target="_blank"
          rel="noopener noreferrer"
          class="whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg ${
            isCore
              ? 'bg-[#0A2463] hover:bg-[#103488] text-[#F3E5AB]'
              : 'bg-[#FAF5E8] hover:bg-[#0A2463] text-[#0A2463] hover:text-[#F3E5AB] border border-[#DFCE9F]'
          } text-xs font-bold transition-colors duration-150"
        >
          <span>${isCore ? 'இலவசமாகத் திற' : 'திற'}</span>
          <svg viewBox="0 0 20 20" class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 14L14 6M8 6h6v6"/>
          </svg>
        </a>

        ${
          secondaryUrl
            ? `
              <a
                href="${escapeHtml(secondaryUrl)}"
                target="_blank"
                rel="noopener noreferrer"
                class="whitespace-nowrap shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-[#EEF3FB] hover:border-[#0A2463]/30 text-[#0A2463] text-xs font-bold transition-colors duration-150"
              >
                <span>${escapeHtml(item.secondaryLabel || 'இரண்டாம் இணைப்பு')}</span>
                <span aria-hidden="true">↗</span>
              </a>
            `
            : `<span class="text-[11px] font-english text-slate-500 truncate max-w-[140px]">${escapeHtml(primaryUrl.replace(/^https?:\/\/(www\.)?/i, '').split('/')[0])}</span>`
        }
      </div>
    </div>
  `;
}

function matchesSearch(item: TeacherToolItem, q: string): boolean {
  if (!q) return true;
  const hay = `${item.name} ${item.description} ${item.secondaryLabel || ''} ${item.url}`.toLowerCase();
  return hay.includes(q);
}

function syncFolderExpandDom(): void {
  const drawer = document.getElementById('teacher-math-software-drawer');
  const toggleBtn = document.getElementById('teacher-math-software-toggle-btn');
  const chevron = document.getElementById('teacher-math-software-chevron');
  const label = document.getElementById('teacher-math-software-toggle-label');
  const bannerTrigger = document.getElementById('teacher-math-software-banner-trigger');

  if (drawer) {
    drawer.style.gridTemplateRows = isFolderExpanded ? '1fr' : '0fr';
    drawer.setAttribute('aria-hidden', isFolderExpanded ? 'false' : 'true');
  }
  if (toggleBtn) {
    toggleBtn.setAttribute('aria-expanded', isFolderExpanded ? 'true' : 'false');
  }
  if (bannerTrigger) {
    bannerTrigger.setAttribute('aria-expanded', isFolderExpanded ? 'true' : 'false');
  }
  if (chevron) {
    chevron.style.transform = isFolderExpanded ? 'rotate(180deg)' : 'rotate(0deg)';
  }
  if (label) {
    label.textContent = isFolderExpanded ? 'ஃபோல்டரை மூடு' : 'ஃபோல்டரைத் திற';
  }
}

function toggleFolder(): void {
  isFolderExpanded = !isFolderExpanded;
  syncFolderExpandDom();
}

function openFolder(): void {
  if (!isFolderExpanded) {
    isFolderExpanded = true;
    syncFolderExpandDom();
  }
  const sec = document.getElementById('teacher-math-software-folder');
  sec?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderFolder(): void {
  const root = document.getElementById('teacher-math-software-root');
  if (!root) return;

  const state = loadState();
  const q = searchQuery.trim().toLowerCase();

  const coreAll = getByCategory(state.items, 'CORE');
  const websitesAll = getByCategory(state.items, 'WEBSITE');
  const appsAll = getByCategory(state.items, 'APP');
  const extraAll = getByCategory(state.items, 'EXTRA');

  const coreFiltered = coreAll.filter((it) => matchesSearch(it, q));
  const websitesFiltered = websitesAll.filter((it) => matchesSearch(it, q));
  const appsFiltered = appsAll.filter((it) => matchesSearch(it, q));
  const extraFiltered = extraAll.filter((it) => matchesSearch(it, q));

  const adminUnlocked = isAdminUnlocked();
  const bannerSrc = state.bannerDataUrl || defaultBannerArtworkUrl;

  const extraGroupsToShow: { meta: CategoryMeta; items: TeacherToolItem[] }[] = [];
  if (activeExtraTab === 'ALL' || activeExtraTab === 'WEBSITE') {
    extraGroupsToShow.push({ meta: CATEGORY_MAP.WEBSITE, items: websitesFiltered });
  }
  if (activeExtraTab === 'ALL' || activeExtraTab === 'APP') {
    extraGroupsToShow.push({ meta: CATEGORY_MAP.APP, items: appsFiltered });
  }
  if (activeExtraTab === 'ALL' || activeExtraTab === 'EXTRA') {
    extraGroupsToShow.push({ meta: CATEGORY_MAP.EXTRA, items: extraFiltered });
  }

  const totalAdditionalMatched = extraGroupsToShow.reduce((acc, g) => acc + g.items.length, 0);

  const extraGroupsHtml =
    totalAdditionalMatched === 0
      ? `
        <div class="rounded-2xl border border-dashed border-[#D1C096] bg-[#FAF6EB] p-6 text-center text-sm font-semibold text-slate-600">
          தேடிய சொல்லுக்குப் பொருந்தும் இணையதளம், செயலி அல்லது மென்பொருள் இல்லை.
        </div>
      `
      : extraGroupsToShow
          .filter((g) => !q || g.items.length > 0)
          .map(
            (group) => `
              <div class="space-y-3.5">
                <div class="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-[#E8DEC5]">
                  <div>
                    <h4 class="text-base font-extrabold text-[#0A2463]">
                      ${escapeHtml(group.meta.tamilTitle)}
                      <span class="text-xs font-english font-semibold text-[#8A6818] ml-1">(${escapeHtml(group.meta.englishSubtitle)})</span>
                    </h4>
                    <p class="text-xs text-slate-600 mt-0.5">${escapeHtml(group.meta.description)}</p>
                  </div>
                  <span class="text-xs font-bold text-[#0A2463] tabular-nums whitespace-nowrap shrink-0">${group.items.length} இணைப்புகள்</span>
                </div>

                ${
                  group.items.length === 0
                    ? `<p class="text-xs text-slate-500 py-3">இந்தப் பிரிவில் தற்போது பதிவுகள் இல்லை.</p>`
                    : `
                      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                        ${group.items.map((it) => renderItemCard(it, 'directory')).join('')}
                      </div>
                    `
                }
              </div>
            `,
          )
          .join('');

  const corePreviewNames = coreAll
    .slice(0, 6)
    .map((it) => escapeHtml(it.name))
    .join(' · ');

  root.innerHTML = `
    <div class="relative">
      <!-- Top Folder Tab -->
      <div class="inline-flex items-center gap-2.5 px-5 py-2 rounded-t-2xl bg-[#06163D] border-t border-x border-[#D4AF37] text-[#F3E5AB]">
        <svg viewBox="0 0 24 24" class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z"/>
        </svg>
        <span class="text-xs font-extrabold tracking-wide">ஆசிரியர் கணித மென்பொருள் &amp; கருவிகள் பெட்டகம்</span>
      </div>

      <!-- Large Prominent Expandable Folder Card -->
      <div class="rounded-b-3xl rounded-tr-3xl bg-[#FFFDF8] border border-[#D8C59A] shadow-xl overflow-hidden">
        <!-- Clickable Rich Dark Navy & Gold Visual Folder Banner -->
        <div
          id="teacher-math-software-banner-trigger"
          role="button"
          tabindex="0"
          aria-expanded="${isFolderExpanded ? 'true' : 'false'}"
          aria-controls="teacher-math-software-drawer"
          class="group relative min-h-[250px] sm:min-h-[295px] bg-[#06163D] border-b-2 border-[#D4AF37]/80 overflow-hidden flex flex-col justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#E5C158]"
        >
          <img
            ${state.bannerVisualId ? `data-sw-visual-id="${escapeHtml(state.bannerVisualId)}"` : ''}
            src="${escapeHtml(bannerSrc)}"
            alt="வகுப்பறை கணித கற்பித்தல் மற்றும் கணிதக் குறியீடுகளுடன் ஆசிரியர் கணினி மென்பொருட்கள் பேனர்"
            referrerpolicy="no-referrer"
            class="absolute inset-0 w-full h-full object-cover object-right opacity-90 group-hover:scale-[1.015] transition-transform duration-300"
          />
          <!-- Measured contrast scrim so left Tamil typography has crisp readability while right classroom scene shines -->
          <div class="absolute inset-0 bg-gradient-to-r from-[#051233]/96 via-[#071A47]/84 to-[#06163D]/35 sm:to-[#06163D]/18"></div>

          <!-- Upper Banner Row -->
          <div class="relative z-10 w-full px-5 sm:px-8 pt-7 sm:pt-9 pb-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
            <div class="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5 max-w-3xl">
              ${getBannerLaptopMathEmblemSvg()}
              <div class="space-y-2">
                <h2 id="teacher-math-software-heading" class="text-xl sm:text-2xl lg:text-[29px] font-extrabold text-white leading-snug tracking-tight" style="text-wrap: balance;">
                  ${escapeHtml(FOLDER_TITLE)}
                </h2>
                <p class="text-xs sm:text-sm font-bold text-[#F3E5AB] flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span>இலவச அதிகாரப்பூர்வ இணைப்புகள்</span>
                  <span aria-hidden="true">•</span>
                  <span class="tabular-nums">${coreAll.length} மென்பொருட்கள்</span>
                  <span aria-hidden="true">·</span>
                  <span class="text-[#DCE8FC] font-semibold tabular-nums">+ ${websitesAll.length} இணையதளங்கள் · ${appsAll.length} செயலிகள் · ${extraAll.length} கூடுதல் மென்பொருட்கள்</span>
                </p>
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                id="teacher-math-software-toggle-btn"
                aria-expanded="${isFolderExpanded ? 'true' : 'false'}"
                aria-controls="teacher-math-software-drawer"
                class="whitespace-nowrap shrink-0 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-[#06163D] text-xs sm:text-sm font-extrabold shadow-lg transition-colors duration-150"
              >
                <span id="teacher-math-software-toggle-label">${isFolderExpanded ? 'ஃபோல்டரை மூடு' : 'ஃபோல்டரைத் திற'}</span>
                <svg
                  id="teacher-math-software-chevron"
                  viewBox="0 0 20 20"
                  class="w-4 h-4 shrink-0 transition-transform duration-200"
                  style="transform: ${isFolderExpanded ? 'rotate(180deg)' : 'rotate(0deg)'};"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.4"
                  aria-hidden="true"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" d="M5 7.5L10 12.5L15 7.5"/>
                </svg>
              </button>

              <button
                type="button"
                data-open-sw-admin="1"
                class="whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-white/12 hover:bg-white/22 border border-[#E5C158]/55 text-[#F3E5AB] text-xs sm:text-sm font-bold transition-colors duration-150"
              >
                <span>${adminUnlocked ? '+ சேர் / திருத்து (Admin)' : 'நிர்வாகம் (Admin)'}</span>
              </button>
            </div>
          </div>

          <!-- Clean Bottom Summary Strip inside Banner -->
          <div class="relative z-10 w-full px-5 sm:px-8 py-3 bg-[#040E27]/75 border-t border-[#D4AF37]/30 flex flex-wrap items-center justify-between gap-2 text-xs">
            <p class="text-[#E6ECF8] font-medium truncate">
              <span class="text-[#F3E5AB] font-bold">உள்ளே:</span> ${corePreviewNames}
            </p>
            <span class="text-[#F3E5AB] font-bold whitespace-nowrap shrink-0">
              ${isFolderExpanded ? 'அனைத்து மென்பொருட்களும் திறக்கப்பட்டுள்ளன' : 'திறந்து பார்க்க கிளிக் செய்க'}
            </span>
          </div>
        </div>

        <!-- Smooth Expandable Drawer Content -->
        <div
          id="teacher-math-software-drawer"
          aria-hidden="${isFolderExpanded ? 'false' : 'true'}"
          class="grid transition-[grid-template-rows] duration-300 ease-out"
          style="grid-template-rows: ${isFolderExpanded ? '1fr' : '0fr'};"
        >
          <div class="overflow-hidden min-h-0">
            <div class="p-4 sm:p-6 lg:p-7 space-y-8 bg-[#FAF6EC]/55">
              <!-- Search Bar + Core Section Heading -->
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 class="text-lg font-extrabold text-[#0A2463]">
                    1. ${escapeHtml(CATEGORY_MAP.CORE.tamilTitle)}
                    <span class="text-xs font-english font-semibold text-[#8A6818] ml-1">(${coreAll.length} Core Software)</span>
                  </h3>
                  <p class="text-xs text-slate-600 mt-0.5">${escapeHtml(CATEGORY_MAP.CORE.description)}</p>
                </div>

                <div class="relative w-full sm:w-72 shrink-0">
                  <label for="teacher-sw-search-input" class="sr-only">மென்பொருள் அல்லது இணையதளத்தைத் தேடு</label>
                  <input
                    id="teacher-sw-search-input"
                    type="search"
                    value="${escapeHtml(searchQuery)}"
                    placeholder="GeoGebra, Desmos, OBS தேடு..."
                    class="w-full rounded-xl border border-[#D8C59A] bg-white pl-9 pr-3 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                  />
                  <svg viewBox="0 0 20 20" class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <circle cx="9" cy="9" r="6"/>
                    <path stroke-linecap="round" d="M13.5 13.5L17 17"/>
                  </svg>
                </div>
              </div>

              <!-- 1. Core 6 Teacher Computer Software Grid -->
              ${
                coreFiltered.length === 0
                  ? `
                    <div class="rounded-2xl border border-dashed border-[#D1C096] bg-white p-6 text-center text-sm text-slate-600">
                      முதன்மை மென்பொருட்களில் தேடிய சொல்லுக்குப் பொருத்தமான பதிவு இல்லை.
                    </div>
                  `
                  : `
                    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      ${coreFiltered.map((it) => renderItemCard(it, 'core')).join('')}
                    </div>
                  `
              }

              <!-- 2. Additional Useful Websites, Apps & Extra Software -->
              <div class="rounded-2xl bg-white border border-[#DFD2B2] overflow-hidden shadow-sm">
                <div class="bg-gradient-to-r from-[#0A2463] via-[#103488] to-[#0A2463] px-4 sm:px-6 py-4 border-b border-[#D4AF37]/50 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3.5">
                  <div>
                    <h3 class="text-base sm:text-lg font-extrabold text-white">
                      2. ஆசிரியர்களுக்கான பயனுள்ள இணையதளங்கள், செயலிகள் &amp; கூடுதல் மென்பொருட்கள்
                    </h3>
                    <p class="text-xs text-[#E8D59C] mt-0.5">
                      Useful Websites, Apps &amp; Extra Free Software — அனைத்து இணைப்புகளும் புதிய தாவலில் திறக்கும்
                    </p>
                  </div>

                  <!-- Interactive Segmented Filter Tabs -->
                  <div class="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#06163D]/70 border border-[#D4AF37]/35">
                    ${(
                      [
                        ['ALL', `அனைத்தும் (${websitesAll.length + appsAll.length + extraAll.length})`],
                        ['WEBSITE', `இணையதளங்கள் (${websitesAll.length})`],
                        ['APP', `செயலிகள் (${appsAll.length})`],
                        ['EXTRA', `கூடுதல் மென்பொருள் (${extraAll.length})`],
                      ] as const
                    )
                      .map(
                        ([key, label]) => `
                          <button
                            type="button"
                            data-extra-tab="${key}"
                            aria-pressed="${activeExtraTab === key ? 'true' : 'false'}"
                            class="whitespace-nowrap shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors duration-150 ${
                              activeExtraTab === key
                                ? 'bg-[#D4AF37] text-[#06163D] shadow-sm'
                                : 'text-[#E6ECF8] hover:text-white hover:bg-white/10'
                            }"
                          >${label}</button>
                        `,
                      )
                      .join('')}
                  </div>
                </div>

                <div class="p-4 sm:p-6 space-y-7 bg-[#FFFDF9]">
                  ${extraGroupsHtml}
                </div>
              </div>

              <!-- Collapse Footer Bar -->
              <div class="flex justify-end">
                <button
                  type="button"
                  data-collapse-folder-bottom="1"
                  class="whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#D4C4A1] bg-white hover:bg-[#FAF5E8] text-[#0A2463] text-xs font-bold transition-colors"
                >
                  <span>ஃபோல்டரை மூடு ↑</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  // Bind banner click / keyboard toggle
  const bannerTrigger = root.querySelector<HTMLElement>('#teacher-math-software-banner-trigger');
  const toggleBtn = root.querySelector<HTMLElement>('#teacher-math-software-toggle-btn');

  bannerTrigger?.addEventListener('click', (e) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('[data-open-sw-admin]')) return;
    toggleFolder();
  });

  bannerTrigger?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      const target = e.target as HTMLElement | null;
      if (target?.closest('button')) return;
      e.preventDefault();
      toggleFolder();
    }
  });

  toggleBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleFolder();
  });

  root.querySelector('[data-collapse-folder-bottom]')?.addEventListener('click', () => {
    isFolderExpanded = false;
    syncFolderExpandDom();
    document.getElementById('teacher-math-software-folder')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  root.querySelector('[data-open-sw-admin]')?.addEventListener('click', (e) => {
    e.stopPropagation();
    openAdminForCategory('CORE');
  });

  root.querySelectorAll<HTMLElement>('[data-extra-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.getAttribute('data-extra-tab') as 'ALL' | 'WEBSITE' | 'APP' | 'EXTRA';
      if (next) {
        activeExtraTab = next;
        renderFolder();
      }
    });
  });

  const searchInput = root.querySelector<HTMLInputElement>('#teacher-sw-search-input');
  searchInput?.addEventListener('input', () => {
    const pos = searchInput.selectionStart ?? searchInput.value.length;
    searchQuery = searchInput.value;
    renderFolder();
    const restored = document.getElementById('teacher-sw-search-input') as HTMLInputElement | null;
    if (restored) {
      restored.focus();
      try {
        restored.setSelectionRange(pos, pos);
      } catch {
        // Ignore
      }
    }
  });

  void hydrateVisualImages(root);
}

// --- Admin CRUD Helpers ---
function resetForm(keepCategory = true): void {
  editingId = null;
  if (!keepCategory) formCategory = 'CORE';
  formName = '';
  formDesc = '';
  formUrl = '';
  formSecondaryLabel = '';
  formSecondaryUrl = '';
  formIcon = formCategory === 'WEBSITE' ? 'web' : formCategory === 'APP' ? 'app' : 'geogebra';
  stagedItemVisual = null;
}

function moveItem(id: string, dir: 'up' | 'down'): void {
  const state = loadState();
  const target = state.items.find((it) => it.id === id);
  if (!target) return;

  const siblings = getByCategory(state.items, target.category);
  const idx = siblings.findIndex((it) => it.id === id);
  if (idx < 0) return;

  const swapIdx = dir === 'up' ? idx - 1 : idx + 1;
  if (swapIdx < 0 || swapIdx >= siblings.length) return;

  const reordered = [...siblings];
  const [moved] = reordered.splice(idx, 1);
  reordered.splice(swapIdx, 0, moved);

  const orderMap = new Map<string, number>();
  reordered.forEach((it, i) => orderMap.set(it.id, i));

  state.items = normalizeItems(
    state.items.map((it) => (orderMap.has(it.id) ? { ...it, order: orderMap.get(it.id)! } : it)),
  );
  saveState(state);
  renderFolder();
  renderAdminManager();
}

async function deleteItem(id: string): Promise<void> {
  const state = loadState();
  const target = state.items.find((it) => it.id === id);
  if (target?.visualId) await deleteVisualBlob(target.visualId);
  state.items = normalizeItems(state.items.filter((it) => it.id !== id));
  saveState(state);
  if (editingId === id) resetForm(true);
  pendingDeleteId = null;
  feedbackTone = 'success';
  feedbackText = 'பதிவு வெற்றிகரமாக நீக்கப்பட்டது.';
  renderFolder();
  renderAdminManager();
}

async function resetDefaults(): Promise<void> {
  const current = loadState();
  if (current.bannerVisualId) await deleteVisualBlob(current.bannerVisualId);
  for (const it of current.items) {
    if (it.visualId) await deleteVisualBlob(it.visualId);
  }
  saveState({
    version: 2,
    items: DEFAULT_ITEMS.map((it) => ({ ...it })),
  });
  resetForm(false);
  pendingDeleteId = null;
  confirmResetPending = false;
  bannerFeedbackText = '';
  feedbackTone = 'success';
  feedbackText = 'இயல்புநிலை பேனர், 6 முதன்மை மென்பொருட்கள் மற்றும் கூடுதல் இணையதளங்கள்/செயலிகள் மீட்டமைக்கப்பட்டன.';
  renderFolder();
  renderAdminManager();
}

function startEditItem(id: string): void {
  const state = loadState();
  const item = state.items.find((it) => it.id === id);
  if (!item) return;
  editingId = item.id;
  formCategory = item.category;
  formName = item.name;
  formDesc = item.description;
  formUrl = item.url;
  formSecondaryLabel = item.secondaryLabel || '';
  formSecondaryUrl = item.secondaryUrl || '';
  formIcon = item.icon;
  stagedItemVisual =
    item.visualId || item.visualDataUrl
      ? {
          keepExistingVisualId: item.visualId,
          dataUrl: item.visualDataUrl,
          name: item.visualName || 'தனிப்பயன் சின்னம்',
        }
      : null;
  feedbackText = '';
  feedbackTone = '';
  renderAdminManager();
  document.getElementById('admin-teacher-sw-form')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function renderAdminManager(): void {
  const mount = document.getElementById('admin-teacher-software-mount');
  if (!mount) return;

  const state = loadState();
  const counts = {
    ALL: state.items.length,
    CORE: getByCategory(state.items, 'CORE').length,
    WEBSITE: getByCategory(state.items, 'WEBSITE').length,
    APP: getByCategory(state.items, 'APP').length,
    EXTRA: getByCategory(state.items, 'EXTRA').length,
  };

  const visibleItems =
    adminFilter === 'ALL'
      ? [
          ...getByCategory(state.items, 'CORE'),
          ...getByCategory(state.items, 'WEBSITE'),
          ...getByCategory(state.items, 'APP'),
          ...getByCategory(state.items, 'EXTRA'),
        ]
      : getByCategory(state.items, adminFilter);

  const hasCustomBanner = Boolean(state.bannerVisualId || state.bannerDataUrl);

  const listHtml =
    visibleItems.length === 0
      ? `<p class="text-xs text-slate-500 text-center py-5 bg-slate-50 rounded-xl border border-dashed border-slate-200">இந்தப் பிரிவில் பதிவுகள் இல்லை.</p>`
      : visibleItems
          .map((item) => {
            const catMeta = CATEGORY_MAP[item.category];
            const siblings = getByCategory(state.items, item.category);
            const idx = siblings.findIndex((s) => s.id === item.id);
            const isConfirmDel = pendingDeleteId === item.id;
            return `
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 rounded-xl bg-white border border-slate-200 hover:border-[#D4AF37] transition-colors">
                <div class="flex items-start gap-2.5 min-w-0">
                  ${renderToolVisual(item)}
                  <div class="min-w-0">
                    <p class="text-[11px] font-bold text-[#8A6818]">${escapeHtml(catMeta.shortLabel)} · #${idx + 1}</p>
                    <p class="text-sm font-bold text-[#0A2463] truncate">${escapeHtml(item.name)}</p>
                    ${
                      item.description
                        ? `<p class="text-xs text-slate-600 truncate">${escapeHtml(item.description)}</p>`
                        : ''
                    }
                    <p class="text-[11px] text-slate-500 font-english truncate">${escapeHtml(item.url)}</p>
                  </div>
                </div>

                <div class="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    data-sw-up="${escapeHtml(item.id)}"
                    ${idx <= 0 ? 'disabled' : ''}
                    title="மேலே நகர்த்து"
                    class="whitespace-nowrap shrink-0 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 text-slate-700 text-xs font-bold"
                  >↑</button>
                  <button
                    type="button"
                    data-sw-down="${escapeHtml(item.id)}"
                    ${idx >= siblings.length - 1 ? 'disabled' : ''}
                    title="கீழே நகர்த்து"
                    class="whitespace-nowrap shrink-0 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 text-slate-700 text-xs font-bold"
                  >↓</button>
                  <button
                    type="button"
                    data-sw-edit="${escapeHtml(item.id)}"
                    class="whitespace-nowrap shrink-0 px-3 py-1.5 rounded-lg bg-[#EEF3FB] hover:bg-[#DCE7F9] text-[#0A2463] text-xs font-bold"
                  >திருத்து</button>
                  ${
                    isConfirmDel
                      ? `
                        <button
                          type="button"
                          data-sw-confirm-del="${escapeHtml(item.id)}"
                          class="whitespace-nowrap shrink-0 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
                        >உறுதிப்படுத்து</button>
                        <button
                          type="button"
                          data-sw-cancel-del="1"
                          class="whitespace-nowrap shrink-0 px-2.5 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold"
                        >ரத்து</button>
                      `
                      : `
                        <button
                          type="button"
                          data-sw-del="${escapeHtml(item.id)}"
                          class="whitespace-nowrap shrink-0 px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold"
                        >நீக்கு</button>
                      `
                  }
                </div>
              </div>
            `;
          })
          .join('');

  mount.innerHTML = `
    <div id="admin-teacher-software-card" class="rounded-2xl border border-[#D8C59A] bg-[#FAF6EC] overflow-hidden shadow-sm">
      <div class="bg-[#0A2463] px-4 sm:px-5 py-3.5 border-b border-[#D4AF37]/60 flex items-center justify-between gap-2">
        <div class="min-w-0">
          <h4 class="text-sm sm:text-base font-extrabold text-white">${escapeHtml(FOLDER_TITLE)} — மேலாண்மை</h4>
          <p class="text-[11px] text-[#E9D396]">பேனர் படம், முதன்மை மென்பொருட்கள், பயனுள்ள இணையதளங்கள், செயலிகள் &amp; கூடுதல் மென்பொருட்களை எப்போது வேண்டுமானாலும் மாற்றலாம்.</p>
        </div>
        <span class="whitespace-nowrap shrink-0 text-xs font-extrabold text-[#F3E5AB] tabular-nums">${counts.ALL} பதிவுகள்</span>
      </div>

      <div class="p-4 sm:p-5 space-y-4">
        <!-- Folder Banner Visual Control -->
        <div class="bg-white rounded-xl border border-[#E4D7B9] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0">
            <img
              ${state.bannerVisualId ? `data-sw-visual-id="${escapeHtml(state.bannerVisualId)}"` : ''}
              src="${escapeHtml(state.bannerDataUrl || defaultBannerArtworkUrl)}"
              alt="ஃபோல்டர் பேனர் முன்னோட்டம்"
              referrerpolicy="no-referrer"
              class="w-20 h-12 rounded-lg object-cover border border-[#D8C59A] shrink-0 bg-[#06163D]"
            />
            <div class="min-w-0">
              <p class="text-xs font-extrabold text-[#0A2463]">ஃபோல்டர் பேனர் படம் (Folder Banner Visual)</p>
              <p class="text-[11px] text-slate-600 truncate">${hasCustomBanner ? escapeHtml(state.bannerName || 'தனிப்பயன் பேனர் படம்') : 'இயல்புநிலை வகுப்பறை கணித பேனர்'}</p>
              ${bannerFeedbackText ? `<p class="text-[11px] font-bold text-emerald-700 mt-0.5">${escapeHtml(bannerFeedbackText)}</p>` : ''}
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <label class="whitespace-nowrap shrink-0 cursor-pointer px-3 py-1.5 rounded-lg bg-[#0A2463] hover:bg-[#103488] text-[#F3E5AB] text-xs font-bold transition-colors">
              பேனர் படம் மாற்று
              <input id="admin-sw-banner-file" type="file" accept="image/*" class="hidden" />
            </label>
            ${
              hasCustomBanner
                ? `<button type="button" id="admin-sw-banner-reset" class="whitespace-nowrap shrink-0 px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold">இயல்புநிலை பேனர்</button>`
                : ''
            }
          </div>
        </div>

        <!-- Add / Edit Software / Website / App Form -->
        <form id="admin-teacher-sw-form" class="bg-white rounded-xl border border-[#E4D7B9] p-4 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <h5 class="text-xs sm:text-sm font-extrabold text-[#0A2463]">
              ${editingId ? 'மென்பொருள் / இணையதளப் பதிவைத் திருத்துக' : '+ புதிய மென்பொருள் / இணையதளம் / செயலி சேர்'}
            </h5>
            ${
              editingId
                ? `<button type="button" id="admin-sw-cancel-edit" class="whitespace-nowrap shrink-0 text-xs font-bold text-slate-600 hover:text-slate-900 underline">திருத்தத்தை ரத்து செய்</button>`
                : ''
            }
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="space-y-1">
              <label for="admin-sw-category" class="block text-xs font-bold text-[#0A2463]">பிரிவு தேர்வு (Category) *</label>
              <select
                id="admin-sw-category"
                class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-[#0A2463] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
              >
                ${CATEGORIES.map(
                  (c) =>
                    `<option value="${c.key}" ${formCategory === c.key ? 'selected' : ''}>${escapeHtml(c.tamilTitle)} (${escapeHtml(c.englishSubtitle)})</option>`,
                ).join('')}
              </select>
            </div>

            <div class="space-y-1">
              <label for="admin-sw-icon" class="block text-xs font-bold text-[#0A2463]">சின்னம் (Default Icon)</label>
              <select
                id="admin-sw-icon"
                class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-[#0A2463] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
              >
                ${ICON_OPTIONS.map(
                  (opt) =>
                    `<option value="${opt.key}" ${formIcon === opt.key ? 'selected' : ''}>${escapeHtml(opt.label)}</option>`,
                ).join('')}
              </select>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="space-y-1">
              <label for="admin-sw-name" class="block text-xs font-bold text-[#0A2463]">பெயர் (Software / Website / App Name) *</label>
              <input
                id="admin-sw-name"
                type="text"
                required
                value="${escapeHtml(formName)}"
                placeholder="எ.கா: GeoGebra / Desmos"
                class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
              />
            </div>

            <div class="space-y-1">
              <label for="admin-sw-desc" class="block text-xs font-bold text-[#0A2463]">தமிழ் விளக்கம் (Short Description)</label>
              <input
                id="admin-sw-desc"
                type="text"
                value="${escapeHtml(formDesc)}"
                placeholder="எ.கா: கணித வடிவியல் & வரைபட மென்பொருள்"
                class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div class="space-y-1">
              <label for="admin-sw-url" class="block text-xs font-bold text-[#0A2463]">அதிகாரப்பூர்வ இணைப்பு (Official URL) *</label>
              <input
                id="admin-sw-url"
                type="url"
                required
                value="${escapeHtml(formUrl)}"
                placeholder="https://www.geogebra.org/"
                class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
              />
            </div>

            <div class="space-y-1">
              <label for="admin-sw-sec-label" class="block text-xs font-bold text-[#0A2463]">2-வது இணைப்புப் பெயர் (Optional)</label>
              <input
                id="admin-sw-sec-label"
                type="text"
                value="${escapeHtml(formSecondaryLabel)}"
                placeholder="எ.கா: TN Schools"
                class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
              />
            </div>

            <div class="space-y-1">
              <label for="admin-sw-sec-url" class="block text-xs font-bold text-[#0A2463]">2-வது இணைப்பு URL (Optional)</label>
              <input
                id="admin-sw-sec-url"
                type="url"
                value="${escapeHtml(formSecondaryUrl)}"
                placeholder="https://..."
                class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
              />
            </div>
          </div>

          <!-- Optional Custom Visual Upload for Item -->
          <div class="space-y-1.5">
            <label for="admin-sw-item-visual" class="block text-xs font-bold text-[#0A2463]">தனிப்பயன் சின்னம் / படம் பதிவேற்று (Optional Custom Icon/Visual)</label>
            <div class="flex flex-wrap items-center gap-2.5">
              <input
                id="admin-sw-item-visual"
                type="file"
                accept="image/*"
                class="text-xs text-slate-700 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-[#EEF3FB] file:text-[#0A2463] hover:file:bg-[#DCE7F9] cursor-pointer border border-slate-300 rounded-xl p-1 bg-slate-50"
              />
              ${
                stagedItemVisual
                  ? `
                    <div class="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#FAF5E8] border border-[#DFCE9F]">
                      ${
                        stagedItemVisual.dataUrl
                          ? `<img src="${escapeHtml(stagedItemVisual.dataUrl)}" alt="முன்னோட்டம்" referrerpolicy="no-referrer" class="w-6 h-6 rounded object-cover" />`
                          : ''
                      }
                      <span class="text-xs font-semibold text-[#0A2463] max-w-[140px] truncate">${escapeHtml(stagedItemVisual.name)}</span>
                      <button type="button" id="admin-sw-clear-item-visual" class="text-[11px] font-bold text-red-700 hover:underline">நீக்கு</button>
                    </div>
                  `
                  : ''
              }
            </div>
          </div>

          ${
            feedbackText
              ? `
                <div role="status" class="rounded-xl px-3.5 py-2 text-xs font-bold ${
                  feedbackTone === 'error'
                    ? 'bg-red-50 border border-red-200 text-red-700'
                    : 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                }">
                  ${escapeHtml(feedbackText)}
                </div>
              `
              : ''
          }

          <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div>
              ${
                confirmResetPending
                  ? `
                    <div class="flex items-center gap-1.5">
                      <button type="button" id="admin-sw-confirm-reset" class="whitespace-nowrap shrink-0 px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold">இயல்புநிலை மீட்டமை உறுதி</button>
                      <button type="button" id="admin-sw-cancel-reset" class="whitespace-nowrap shrink-0 px-2.5 py-1.5 rounded-lg bg-slate-200 text-slate-700 text-xs font-bold">ரத்து</button>
                    </div>
                  `
                  : `<button type="button" id="admin-sw-reset-btn" class="text-xs font-semibold text-rose-700 hover:underline whitespace-nowrap">அனைத்து இயல்புநிலை இணைப்புகளையும் மீட்டமை</button>`
              }
            </div>
            <div class="flex items-center gap-2">
              ${
                editingId
                  ? `<button type="button" id="admin-sw-cancel-btn" class="whitespace-nowrap shrink-0 px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold">ரத்து செய்</button>`
                  : ''
              }
              <button
                type="submit"
                class="whitespace-nowrap shrink-0 px-5 py-2 rounded-xl bg-[#0A2463] hover:bg-[#103488] text-[#F3E5AB] text-xs sm:text-sm font-extrabold shadow-sm transition-colors"
              >
                ${editingId ? 'மாற்றங்களைச் சேமி' : '+ சேர் (Add Item)'}
              </button>
            </div>
          </div>
        </form>

        <!-- Category Filter Tabs for Manage List -->
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h5 class="text-xs sm:text-sm font-extrabold text-[#0A2463]">தற்போதுள்ள பதிவுகள் — திருத்தம் &amp; வரிசைப்படுத்தல்</h5>
          <div class="flex flex-wrap items-center gap-1.5">
            ${(
              [
                ['ALL', `அனைத்தும் (${counts.ALL})`],
                ['CORE', `முதன்மை (${counts.CORE})`],
                ['WEBSITE', `இணையதளங்கள் (${counts.WEBSITE})`],
                ['APP', `செயலிகள் (${counts.APP})`],
                ['EXTRA', `கூடுதல் (${counts.EXTRA})`],
              ] as const
            )
              .map(
                ([key, label]) => `
                  <button
                    type="button"
                    data-sw-adm-filter="${key}"
                    class="whitespace-nowrap shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      adminFilter === key
                        ? 'bg-[#0A2463] text-white'
                        : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                    }"
                  >${label}</button>
                `,
              )
              .join('')}
          </div>
        </div>

        <div class="space-y-2 max-h-80 overflow-y-auto pr-1">
          ${listHtml}
        </div>
      </div>
    </div>
  `;

  // Bind banner upload / reset
  const bannerInput = mount.querySelector<HTMLInputElement>('#admin-sw-banner-file');
  bannerInput?.addEventListener('change', async () => {
    const file = bannerInput.files?.[0];
    if (!file) return;
    const processed = await compressVisualFile(file, 1440);
    const current = loadState();
    if (current.bannerVisualId) await deleteVisualBlob(current.bannerVisualId);
    const newId = `sw-banner-${Date.now()}`;
    await putVisualBlob(newId, processed.blob);
    current.bannerVisualId = newId;
    current.bannerDataUrl = processed.dataUrl || undefined;
    current.bannerName = file.name;
    saveState(current);
    bannerFeedbackText = 'புதிய பேனர் படம் சேமிக்கப்பட்டது!';
    renderFolder();
    renderAdminManager();
  });

  mount.querySelector('#admin-sw-banner-reset')?.addEventListener('click', async () => {
    const current = loadState();
    if (current.bannerVisualId) await deleteVisualBlob(current.bannerVisualId);
    current.bannerVisualId = undefined;
    current.bannerDataUrl = undefined;
    current.bannerName = undefined;
    saveState(current);
    bannerFeedbackText = 'இயல்புநிலை பேனர் மீட்டமைக்கப்பட்டது.';
    renderFolder();
    renderAdminManager();
  });

  // Bind form inputs
  const catEl = mount.querySelector<HTMLSelectElement>('#admin-sw-category');
  const iconEl = mount.querySelector<HTMLSelectElement>('#admin-sw-icon');
  const nameEl = mount.querySelector<HTMLInputElement>('#admin-sw-name');
  const descEl = mount.querySelector<HTMLInputElement>('#admin-sw-desc');
  const urlEl = mount.querySelector<HTMLInputElement>('#admin-sw-url');
  const secLabelEl = mount.querySelector<HTMLInputElement>('#admin-sw-sec-label');
  const secUrlEl = mount.querySelector<HTMLInputElement>('#admin-sw-sec-url');
  const itemVisualInput = mount.querySelector<HTMLInputElement>('#admin-sw-item-visual');

  catEl?.addEventListener('change', () => {
    formCategory = catEl.value as TeacherToolCategory;
  });
  iconEl?.addEventListener('change', () => {
    formIcon = iconEl.value as SoftwareIconKey;
  });
  nameEl?.addEventListener('input', () => {
    formName = nameEl.value;
  });
  descEl?.addEventListener('input', () => {
    formDesc = descEl.value;
  });
  urlEl?.addEventListener('input', () => {
    formUrl = urlEl.value;
  });
  secLabelEl?.addEventListener('input', () => {
    formSecondaryLabel = secLabelEl.value;
  });
  secUrlEl?.addEventListener('input', () => {
    formSecondaryUrl = secUrlEl.value;
  });

  itemVisualInput?.addEventListener('change', async () => {
    const file = itemVisualInput.files?.[0];
    if (!file) return;
    const processed = await compressVisualFile(file, 256);
    stagedItemVisual = {
      blob: processed.blob,
      dataUrl: processed.dataUrl,
      name: file.name,
    };
    renderAdminManager();
  });

  mount.querySelector('#admin-sw-clear-item-visual')?.addEventListener('click', () => {
    stagedItemVisual = null;
    renderAdminManager();
  });

  const cancelEdit = () => {
    resetForm(true);
    feedbackText = '';
    feedbackTone = '';
    renderAdminManager();
  };
  mount.querySelector('#admin-sw-cancel-edit')?.addEventListener('click', cancelEdit);
  mount.querySelector('#admin-sw-cancel-btn')?.addEventListener('click', cancelEdit);

  mount.querySelector('#admin-sw-reset-btn')?.addEventListener('click', () => {
    confirmResetPending = true;
    renderAdminManager();
  });
  mount.querySelector('#admin-sw-cancel-reset')?.addEventListener('click', () => {
    confirmResetPending = false;
    renderAdminManager();
  });
  mount.querySelector('#admin-sw-confirm-reset')?.addEventListener('click', () => {
    void resetDefaults();
  });

  mount.querySelector('#admin-teacher-sw-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const cleanName = formName.trim();
    const cleanUrl = sanitizeHttpUrl(formUrl);
    const cleanSecUrl = sanitizeHttpUrl(formSecondaryUrl);
    if (!cleanName) {
      feedbackTone = 'error';
      feedbackText = 'தயவுசெய்து மென்பொருள் / இணையதளப் பெயரை உள்ளிடவும்.';
      renderAdminManager();
      return;
    }
    if (!cleanUrl) {
      feedbackTone = 'error';
      feedbackText = 'தயவுசெய்து சரியான இணைய முகவரியை (https://...) உள்ளிடவும்.';
      renderAdminManager();
      return;
    }

    let visualId: string | undefined;
    let visualDataUrl: string | undefined;
    let visualName: string | undefined;

    if (stagedItemVisual) {
      if (stagedItemVisual.blob) {
        visualId = `sw-item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        await putVisualBlob(visualId, stagedItemVisual.blob);
        visualDataUrl = stagedItemVisual.dataUrl || undefined;
        visualName = stagedItemVisual.name;
      } else if (stagedItemVisual.keepExistingVisualId || stagedItemVisual.dataUrl) {
        visualId = stagedItemVisual.keepExistingVisualId;
        visualDataUrl = stagedItemVisual.dataUrl;
        visualName = stagedItemVisual.name;
      }
    }

    const current = loadState();
    if (editingId) {
      const prev = current.items.find((it) => it.id === editingId);
      if (prev?.visualId && prev.visualId !== visualId) {
        await deleteVisualBlob(prev.visualId);
      }
      const changedCat = prev && prev.category !== formCategory;
      const nextOrder = changedCat
        ? getByCategory(current.items, formCategory).length
        : prev?.order ?? 0;

      current.items = normalizeItems(
        current.items.map((it) =>
          it.id === editingId
            ? {
                ...it,
                category: formCategory,
                name: cleanName,
                description: formDesc.trim(),
                url: cleanUrl,
                secondaryLabel: cleanSecUrl ? formSecondaryLabel.trim() || 'இரண்டாம் இணைப்பு' : undefined,
                secondaryUrl: cleanSecUrl || undefined,
                icon: formIcon,
                visualId,
                visualDataUrl,
                visualName,
                order: nextOrder,
              }
            : it,
        ),
      );
      saveState(current);
      resetForm(true);
      feedbackTone = 'success';
      feedbackText = 'பதிவு வெற்றிகரமாக புதுப்பிக்கப்பட்டது.';
    } else {
      const newItem: TeacherToolItem = {
        id: `tool-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        category: formCategory,
        name: cleanName,
        description: formDesc.trim(),
        url: cleanUrl,
        secondaryLabel: cleanSecUrl ? formSecondaryLabel.trim() || 'இரண்டாம் இணைப்பு' : undefined,
        secondaryUrl: cleanSecUrl || undefined,
        icon: formIcon,
        visualId,
        visualDataUrl,
        visualName,
        order: getByCategory(current.items, formCategory).length,
      };
      current.items = normalizeItems([...current.items, newItem]);
      saveState(current);
      resetForm(true);
      feedbackTone = 'success';
      feedbackText = `"${CATEGORY_MAP[formCategory].tamilTitle}" பிரிவில் புதிய இணைப்பு உடனடியாக சேர்க்கப்பட்டது!`;
    }

    renderFolder();
    renderAdminManager();
  });

  // Filter & row actions
  mount.querySelectorAll<HTMLElement>('[data-sw-adm-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      adminFilter = (btn.getAttribute('data-sw-adm-filter') as 'ALL' | TeacherToolCategory) || 'ALL';
      pendingDeleteId = null;
      renderAdminManager();
    });
  });

  mount.querySelectorAll<HTMLElement>('[data-sw-up]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-sw-up');
      if (id) moveItem(id, 'up');
    });
  });
  mount.querySelectorAll<HTMLElement>('[data-sw-down]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-sw-down');
      if (id) moveItem(id, 'down');
    });
  });
  mount.querySelectorAll<HTMLElement>('[data-sw-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-sw-edit');
      if (id) startEditItem(id);
    });
  });
  mount.querySelectorAll<HTMLElement>('[data-sw-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      pendingDeleteId = btn.getAttribute('data-sw-del');
      renderAdminManager();
    });
  });
  mount.querySelectorAll<HTMLElement>('[data-sw-cancel-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      pendingDeleteId = null;
      renderAdminManager();
    });
  });
  mount.querySelectorAll<HTMLElement>('[data-sw-confirm-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-sw-confirm-del');
      if (id) void deleteItem(id);
    });
  });

  void hydrateVisualImages(mount);
}

function focusAdmin(cat?: TeacherToolCategory): void {
  if (cat && CATEGORY_MAP[cat]) {
    formCategory = cat;
    adminFilter = cat;
  }
  renderAdminManager();
  setTimeout(() => {
    document.getElementById('admin-teacher-software-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    (document.getElementById('admin-sw-name') as HTMLInputElement | null)?.focus();
  }, 80);
}

function initTeacherMathSoftwareFolder(): void {
  window.skkTeacherSoftware = {
    focusAdmin,
    openFolder,
    toggleFolder,
    render: renderFolder,
    renderAdmin: renderAdminManager,
  };

  renderFolder();
  renderAdminManager();

  window.addEventListener('skk-admin-lock-change', () => {
    renderFolder();
    renderAdminManager();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initTeacherMathSoftwareFolder);
} else {
  initTeacherMathSoftwareFolder();
}
