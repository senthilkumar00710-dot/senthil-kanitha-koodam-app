import dailySheetCrownUrl from './assets/images/daily_calendar_sheet_crown_1797422999287.jpg';
import dailyNewspaperCartoonUrl from './assets/images/daily_newspaper_cartoon_poster_1797425045602.jpg';
import hinduHeritageHdUrl from './assets/images/calendar_hindu_heritage_hd_1797326607022.jpg';
import islamicHeritageHdUrl from './assets/images/calendar_islamic_heritage_hd_1797326606451.jpg';
import christianHeritageHdUrl from './assets/images/calendar_christian_heritage_hd_1797326606854.jpg';
import tamilScholarsHdUrl from './assets/images/calendar_tamil_scholars_hd_1797326610471.jpg';
import {
  DEFAULT_FESTIVALS,
  DEFAULT_PERSONALITIES,
  TRADITION_LABELS,
  type CalendarFestival,
  type CalendarPersonality,
  type CalendarTraditionKey,
  type FestivalTraditionKey,
} from './daily-calendar-data';
import { computeDailyAlmanac, isNonPoliticalNewsLine } from './daily-calendar-almanac';

const CALENDAR_CREATOR_CREDIT =
  'உருவாக்கம்: அங்கையர் செந்தில் குமரன் மு, கணிதப் பட்டதாரி ஆசிரியர், வி.நி. அ. மேல் நிலைப் பள்ளி, பெரியகுளம், தேனி மாவட்டம்.';

export type CalendarYearMode = 'auto' | 'fixed';

export interface DailyCalendarEntry {
  id: string;
  dateKey: string; // YYYY-MM-DD
  highlight: string;
  note: string;
  reminder: string;
  importantDay?: string;
  moonNote?: string;
  nallaNeram?: string;
  kettaNeram?: string;
  otherGoodTimings?: string;
  keyEvents?: string;
  hinduNote?: string;
  islamicNote?: string;
  christianNote?: string;
  visualId?: string;
  visualDataUrl?: string;
  visualName?: string;
  updatedAt: string;
}

export interface DailyCalendarState {
  version: number;
  yearMode: CalendarYearMode;
  fixedYear: number;
  bannerVisualId?: string;
  bannerDataUrl?: string;
  bannerName?: string;
  defaultHighlight: string;
  defaultNote: string;
  defaultReminder: string;
  entries: DailyCalendarEntry[];
  personalities: CalendarPersonality[];
  festivals: CalendarFestival[];
}

interface DailyCalendarAPI {
  openFolder: () => void;
  toggleFolder: () => void;
  focusAdmin: () => void;
  render: () => void;
  renderAdmin: () => void;
}

declare global {
  interface Window {
    isSkkAdminUnlocked?: () => boolean;
    openSkkAdminPinModal?: (autoOpenAdmin?: boolean) => void;
    openAdminModal?: (focusSection?: string) => void;
    skkDailyCalendar?: DailyCalendarAPI;
  }
}

const STORAGE_KEY = 'skk_daily_calendar_folder_v2';
const LEGACY_STORAGE_KEY = 'skk_daily_calendar_folder_v1';
const HD_DB_NAME = 'skk_daily_calendar_hd_visuals_db';
const HD_STORE_NAME = 'visuals';
const HD_DB_VERSION = 1;

const TAMIL_MONTHS = [
  'ஜனவரி',
  'பிப்ரவரி',
  'மார்ச்',
  'ஏப்ரல்',
  'மே',
  'ஜூன்',
  'ஜூலை',
  'ஆகஸ்ட்',
  'செப்டம்பர்',
  'அக்டோபர்',
  'நவம்பர்',
  'டிசம்பர்',
];

const ENGLISH_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const TAMIL_WEEKDAYS = [
  'ஞாயிற்றுக்கிழமை',
  'திங்கட்கிழமை',
  'செவ்வாய்க்கிழமை',
  'புதன்கிழமை',
  'வியாழக்கிழமை',
  'வெள்ளிக்கிழமை',
  'சனிக்கிழமை',
];

const TAMIL_WEEKDAYS_SHORT = ['ஞா', 'தி', 'செ', 'பு', 'வி', 'வெ', 'ச'];

const ENGLISH_WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const DEFAULT_STATE: DailyCalendarState = {
  version: 2,
  yearMode: 'auto',
  fixedYear: 2026,
  defaultHighlight: 'தினமும் கணிதப் பயிற்சி & நற்பண்பு — வெற்றியின் முதல் படி',
  defaultNote:
    'இன்றைய பாடப்பகுதி சூத்திரங்கள் மற்றும் முக்கிய கணக்குகளைத் தெளிவாகப் பயிற்சி செய்யவும். அனைத்து மத நல்லிணக்க விழாக்களும் அறிஞர் வாழ்வியல் குறிப்புகளும் தினமும் தானாகப் புதுப்பிக்கப்படும்.',
  defaultReminder:
    'பள்ளித் தேர்வுகள், மாதிரி வினாத்தாள்கள் மற்றும் தினசரி கணிதப் போஸ்டர்களைத் தவறாமல் பார்வையிடவும்.',
  entries: [
    {
      id: 'cal-seed-dec-15',
      dateKey: '2026-12-15',
      highlight: 'அரையாண்டுத் தேர்வு சிறப்புக் கணிதப் பயிற்சி & அறிஞர்கள் நினைவு தினம்',
      note: '6 முதல் 12-ஆம் வகுப்பு மாணவர்கள் அரையாண்டுத் தேர்வு முக்கிய வினா வங்கிகள் மற்றும் ஒரு மதிப்பெண் வினாக்களை மீள்பார்வை செய்யவும்.',
      reminder: 'தேர்வு நேர மேலாண்மை & சூத்திரப் புத்தகம் (Maths Formula Book) சரிபார்க்கவும்.',
      updatedAt: '2026-12-15T00:00:00.000Z',
    },
    {
      id: 'cal-seed-dec-22',
      dateKey: '2026-12-22',
      highlight: 'தேசிய கணித தினம் — செந்தில் கணிதக் கூடம் சிறப்பு நாள்',
      note: 'தேசிய கணித தினத்தை முன்னிட்டு கணிதப் புதிர்கள், முக்கிய சூத்திரங்கள் மற்றும் வினா வங்கிகளைப் பயிற்சி செய்யவும்.',
      reminder: 'கணித சூத்திரப் புத்தகம் மற்றும் தினசரி கணிதக் குறியீடுகளை மீள்பார்வை செய்யவும்.',
      updatedAt: '2026-12-15T00:00:00.000Z',
    },
  ],
  personalities: DEFAULT_PERSONALITIES.map((p) => ({ ...p })),
  festivals: DEFAULT_FESTIVALS.map((f) => ({ ...f })),
};

// Runtime UI state
const hdBlobUrlCache = new Map<string, string>();
let isExpanded = false;
let selectedDateKey: string | null = null; // null => live Today
let viewMonthYear: { year: number; monthIndex: number } | null = null;
let personalityFilter: 'ALL' | CalendarTraditionKey = 'ALL';
let festivalFilter: 'ALL' | FestivalTraditionKey = 'ALL';
let lastRenderedTodayKey = '';
let midnightTimerId: number | null = null;
let minutePollId: number | null = null;
let hdLightboxOpen = false;

// Admin UI state
type AdminCalTab = 'SETTINGS' | 'NOTES' | 'PERSONALITIES' | 'FESTIVALS';
let activeAdminTab: AdminCalTab = 'SETTINGS';

// Notes form state
let editingEntryId: string | null = null;
let pendingDeleteEntryId: string | null = null;
let entryDateVal = '';
let entryHighlightVal = '';
let entryNoteVal = '';
let entryReminderVal = '';
let entryImportantDayVal = '';
let entryMoonNoteVal = '';
let entryNallaNeramVal = '';
let entryKettaNeramVal = '';
let entryOtherGoodTimingsVal = '';
let entryKeyEventsVal = '';
let entryHinduNoteVal = '';
let entryIslamicNoteVal = '';
let entryChristianNoteVal = '';
let stagedEntryVisual: { blob?: Blob; dataUrl?: string; name: string; keepId?: string } | null = null;

function resetEntryFormFields(defaultDateKey: string): void {
  editingEntryId = null;
  entryDateVal = defaultDateKey;
  entryHighlightVal = '';
  entryNoteVal = '';
  entryReminderVal = '';
  entryImportantDayVal = '';
  entryMoonNoteVal = '';
  entryNallaNeramVal = '';
  entryKettaNeramVal = '';
  entryOtherGoodTimingsVal = '';
  entryKeyEventsVal = '';
  entryHinduNoteVal = '';
  entryIslamicNoteVal = '';
  entryChristianNoteVal = '';
  stagedEntryVisual = null;
}

function loadEntryIntoForm(item: DailyCalendarEntry): void {
  editingEntryId = item.id;
  entryDateVal = item.dateKey;
  entryHighlightVal = item.highlight;
  entryNoteVal = item.note;
  entryReminderVal = item.reminder;
  entryImportantDayVal = item.importantDay || '';
  entryMoonNoteVal = item.moonNote || '';
  entryNallaNeramVal = item.nallaNeram || '';
  entryKettaNeramVal = item.kettaNeram || '';
  entryOtherGoodTimingsVal = item.otherGoodTimings || '';
  entryKeyEventsVal = item.keyEvents || '';
  entryHinduNoteVal = item.hinduNote || '';
  entryIslamicNoteVal = item.islamicNote || '';
  entryChristianNoteVal = item.christianNote || '';
  stagedEntryVisual =
    item.visualId || item.visualDataUrl
      ? { keepId: item.visualId, dataUrl: item.visualDataUrl, name: item.visualName || 'HD படம்' }
      : null;
}

// Personality form state
let editingPersId: string | null = null;
let pendingDeletePersId: string | null = null;
let persMonthDayVal = '';
let persNameVal = '';
let persTraditionVal: CalendarTraditionKey = 'HINDU';
let persContextVal = '';
let persNoteVal = '';
let stagedPersVisual: { blob?: Blob; dataUrl?: string; name: string; keepId?: string } | null = null;

// Festival form state
let editingFestId: string | null = null;
let pendingDeleteFestId: string | null = null;
let festMonthDayVal = '';
let festNameVal = '';
let festTraditionVal: FestivalTraditionKey = 'HINDU';
let festSigVal = '';
let stagedFestVisual: { blob?: Blob; dataUrl?: string; name: string; keepId?: string } | null = null;

let adminFeedback = '';
let adminFeedbackTone: 'success' | 'error' | '' = '';

// --- IndexedDB HD Visual Storage ---
function openHdDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(HD_DB_NAME, HD_DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(HD_STORE_NAME)) {
        db.createObjectStore(HD_STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function putHdVisualBlob(id: string, blob: Blob): Promise<void> {
  try {
    const db = await openHdDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(HD_STORE_NAME, 'readwrite');
      tx.objectStore(HD_STORE_NAME).put(blob, id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    const prev = hdBlobUrlCache.get(id);
    if (prev) URL.revokeObjectURL(prev);
    hdBlobUrlCache.set(id, URL.createObjectURL(blob));
  } catch {
    // Fallback to inline preview
  }
}

async function getHdVisualBlobUrl(id: string): Promise<string | null> {
  if (hdBlobUrlCache.has(id)) return hdBlobUrlCache.get(id) || null;
  try {
    const db = await openHdDb();
    const blob = await new Promise<Blob | undefined>((resolve, reject) => {
      const tx = db.transaction(HD_STORE_NAME, 'readonly');
      const req = tx.objectStore(HD_STORE_NAME).get(id);
      req.onsuccess = () => resolve(req.result as Blob | undefined);
      req.onerror = () => reject(req.error);
    });
    if (!blob) return null;
    const url = URL.createObjectURL(blob);
    hdBlobUrlCache.set(id, url);
    return url;
  } catch {
    return null;
  }
}

async function deleteHdVisualBlob(id?: string): Promise<void> {
  if (!id) return;
  const prev = hdBlobUrlCache.get(id);
  if (prev) {
    URL.revokeObjectURL(prev);
    hdBlobUrlCache.delete(id);
  }
  try {
    const db = await openHdDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(HD_STORE_NAME, 'readwrite');
      tx.objectStore(HD_STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore
  }
}

function processHdImage(file: File, maxDim: number): Promise<{ blob: Blob; dataUrl: string }> {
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
          resolve({ blob: file, dataUrl: '' });
          return;
        }
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);
        const previewDataUrl = canvas.toDataURL('image/jpeg', 0.88);
        canvas.toBlob(
          (blob) => {
            resolve({
              blob: blob || file,
              dataUrl: previewDataUrl.length <= 280_000 ? previewDataUrl : '',
            });
          },
          'image/jpeg',
          0.92,
        );
      };
      img.onerror = () => resolve({ blob: file, dataUrl: '' });
      img.src = original;
    };
    reader.onerror = () => resolve({ blob: file, dataUrl: '' });
    reader.readAsDataURL(file);
  });
}

async function hydrateHdImages(root: HTMLElement): Promise<void> {
  const imgs = root.querySelectorAll<HTMLImageElement>('img[data-cal-hd-id]');
  for (const img of Array.from(imgs)) {
    const id = img.getAttribute('data-cal-hd-id');
    if (!id) continue;
    const url = await getHdVisualBlobUrl(id);
    if (url) img.src = url;
  }
}

// --- Heritage Visual Resolver ---
function getTraditionHdImage(tradition: CalendarTraditionKey | FestivalTraditionKey): string {
  switch (tradition) {
    case 'HINDU':
      return hinduHeritageHdUrl;
    case 'MUSLIM':
      return islamicHeritageHdUrl;
    case 'CHRISTIAN':
      return christianHeritageHdUrl;
    case 'SCHOLAR':
    case 'GENERAL':
    default:
      return tamilScholarsHdUrl;
  }
}

function getTraditionAccentText(tradition: CalendarTraditionKey | FestivalTraditionKey): string {
  switch (tradition) {
    case 'HINDU':
      return 'text-[#9A4A0B]';
    case 'MUSLIM':
      return 'text-[#0F5A4A]';
    case 'CHRISTIAN':
      return 'text-[#28427B]';
    case 'SCHOLAR':
    case 'GENERAL':
    default:
      return 'text-[#7C5A12]';
  }
}

// --- Utilities ---
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

function formatDateKey(year: number, monthIndex: number, day: number): string {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

function formatMonthDayKey(monthIndex: number, day: number): string {
  return `${pad2(monthIndex + 1)}-${pad2(day)}`;
}

function formatTamilMonthDay(mmdd: string): string {
  const m = /^(\d{2})-(\d{2})$/.exec(mmdd.trim());
  if (!m) return mmdd;
  const mo = Number(m[1]) - 1;
  const d = Number(m[2]);
  if (mo < 0 || mo > 11) return mmdd;
  return `${pad2(d)} ${TAMIL_MONTHS[mo]}`;
}

function normalizeMonthDayInput(raw: string): string {
  const trimmed = raw.trim();
  const full = /^\d{4}-(\d{2})-(\d{2})$/.exec(trimmed);
  if (full) return `${full[1]}-${full[2]}`;
  const short = /^(\d{1,2})[-/](\d{1,2})$/.exec(trimmed);
  if (short) {
    const mo = Number(short[1]);
    const d = Number(short[2]);
    if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31) {
      return `${pad2(mo)}-${pad2(d)}`;
    }
  }
  return '';
}

function loadState(): DailyCalendarState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DailyCalendarState>;
      if (parsed && typeof parsed === 'object') {
        const hasRemovedName = (s?: string) => Boolean(s && /ராமானுஜ|இராமானுஜ|ramanuj/i.test(s));
        const cleanEntries = Array.isArray(parsed.entries)
          ? parsed.entries.map((entry) =>
              entry && (entry.id === 'cal-seed-dec-22' || hasRemovedName(entry.highlight) || hasRemovedName(entry.note) || hasRemovedName(entry.reminder))
                ? {
                    ...entry,
                    highlight: 'தேசிய கணித தினம் — செந்தில் கணிதக் கூடம் சிறப்பு நாள்',
                    note: 'தேசிய கணித தினத்தை முன்னிட்டு கணிதப் புதிர்கள், முக்கிய சூத்திரங்கள் மற்றும் வினா வங்கிகளைப் பயிற்சி செய்யவும்.',
                    reminder: 'கணித சூத்திரப் புத்தகம் மற்றும் தினசரி கணிதக் குறியீடுகளை மீள்பார்வை செய்யவும்.',
                  }
                : entry,
            )
          : DEFAULT_STATE.entries;
        const cleanPersonalities =
          Array.isArray(parsed.personalities) && parsed.personalities.length > 0
            ? parsed.personalities.filter(
                (p) => p && !hasRemovedName(p.name) && !hasRemovedName(p.note) && p.id !== 'pers-ramanujan' && p.id !== 'pers-ramanujar',
              )
            : DEFAULT_PERSONALITIES.map((p) => ({ ...p }));
        const cleanFestivals =
          Array.isArray(parsed.festivals) && parsed.festivals.length > 0
            ? parsed.festivals.map((f) =>
                f && (f.id === 'fest-national-maths-day' || hasRemovedName(f.significance))
                  ? {
                      ...f,
                      significance:
                        'மாணவர்களிடையே கணித ஆர்வத்தையும் சிந்தனைத் திறனையும் வளர்க்கும் தேசிய கணிதத் திருவிழா — செந்தில் கணிதக் கூடம்.',
                    }
                  : f,
              )
            : DEFAULT_FESTIVALS.map((f) => ({ ...f }));
        return {
          version: 2,
          yearMode: parsed.yearMode === 'fixed' ? 'fixed' : 'auto',
          fixedYear:
            typeof parsed.fixedYear === 'number' && parsed.fixedYear >= 2000 && parsed.fixedYear <= 2100
              ? Math.round(parsed.fixedYear)
              : 2026,
          bannerVisualId: parsed.bannerVisualId,
          bannerDataUrl: parsed.bannerDataUrl,
          bannerName: parsed.bannerName,
          defaultHighlight: parsed.defaultHighlight || DEFAULT_STATE.defaultHighlight,
          defaultNote: parsed.defaultNote || DEFAULT_STATE.defaultNote,
          defaultReminder: parsed.defaultReminder || DEFAULT_STATE.defaultReminder,
          entries: cleanEntries,
          personalities: cleanPersonalities,
          festivals: cleanFestivals,
        };
      }
    }

    // Migrate any user-edited v1 entries seamlessly
    const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw) as Partial<DailyCalendarState>;
      const migrated: DailyCalendarState = {
        ...DEFAULT_STATE,
        yearMode: legacy.yearMode === 'fixed' ? 'fixed' : 'auto',
        fixedYear: typeof legacy.fixedYear === 'number' ? legacy.fixedYear : 2026,
        defaultHighlight: legacy.defaultHighlight || DEFAULT_STATE.defaultHighlight,
        defaultNote: legacy.defaultNote || DEFAULT_STATE.defaultNote,
        defaultReminder: legacy.defaultReminder || DEFAULT_STATE.defaultReminder,
        entries: Array.isArray(legacy.entries) ? legacy.entries : DEFAULT_STATE.entries,
        personalities: DEFAULT_PERSONALITIES.map((p) => ({ ...p })),
        festivals: DEFAULT_FESTIVALS.map((f) => ({ ...f })),
      };
      saveState(migrated);
      return migrated;
    }
  } catch {
    // Fall through
  }
  const fresh: DailyCalendarState = {
    ...DEFAULT_STATE,
    entries: DEFAULT_STATE.entries.map((e) => ({ ...e })),
    personalities: DEFAULT_PERSONALITIES.map((p) => ({ ...p })),
    festivals: DEFAULT_FESTIVALS.map((f) => ({ ...f })),
  };
  saveState(fresh);
  return fresh;
}

function saveState(state: DailyCalendarState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    try {
      const slim: DailyCalendarState = {
        ...state,
        bannerDataUrl: state.bannerVisualId ? undefined : state.bannerDataUrl,
        entries: state.entries.map((e) => (e.visualId ? { ...e, visualDataUrl: undefined } : e)),
        personalities: state.personalities.map((p) =>
          p.visualId ? { ...p, visualDataUrl: undefined } : p,
        ),
        festivals: state.festivals.map((f) => (f.visualId ? { ...f, visualDataUrl: undefined } : f)),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(slim));
    } catch {
      // Best effort
    }
  }
}

interface ResolvedDateInfo {
  year: number;
  monthIndex: number;
  day: number;
  weekdayIndex: number;
  dateKey: string;
  monthDayKey: string;
  tamilMonth: string;
  englishMonth: string;
  tamilWeekday: string;
  englishWeekday: string;
  fullTamilDate: string;
}

function resolveDateInfo(year: number, monthIndex: number, day: number): ResolvedDateInfo {
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const safeDay = Math.min(Math.max(1, day), daysInMonth);
  const dt = new Date(year, monthIndex, safeDay);
  const weekdayIndex = dt.getDay();
  const tamilMonth = TAMIL_MONTHS[monthIndex] || '';
  const englishMonth = ENGLISH_MONTHS[monthIndex] || '';
  const tamilWeekday = TAMIL_WEEKDAYS[weekdayIndex] || '';
  const englishWeekday = ENGLISH_WEEKDAYS[weekdayIndex] || '';

  return {
    year,
    monthIndex,
    day: safeDay,
    weekdayIndex,
    dateKey: formatDateKey(year, monthIndex, safeDay),
    monthDayKey: formatMonthDayKey(monthIndex, safeDay),
    tamilMonth,
    englishMonth,
    tamilWeekday,
    englishWeekday,
    fullTamilDate: `${pad2(safeDay)} ${tamilMonth} ${year}`,
  };
}

function getEffectiveToday(state: DailyCalendarState): ResolvedDateInfo {
  const now = new Date();
  // Visitors always receive live perpetual auto-updating system date/year (never frozen)
  const displayYear =
    isAdminUnlocked() && state.yearMode === 'fixed' ? state.fixedYear : now.getFullYear();
  return resolveDateInfo(displayYear, now.getMonth(), now.getDate());
}

function shiftDateKey(info: ResolvedDateInfo, deltaDays: number): string {
  const dt = new Date(info.year, info.monthIndex, info.day + deltaDays, 12, 0, 0);
  return formatDateKey(dt.getFullYear(), dt.getMonth(), dt.getDate());
}

function parseDateKey(key: string): ResolvedDateInfo | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1;
  const d = Number(m[3]);
  if (mo < 0 || mo > 11 || d < 1 || d > 31) return null;
  return resolveDateInfo(y, mo, d);
}

function getFestivalsMatchingYear(all: CalendarFestival[], targetYear: number): CalendarFestival[] {
  return all.filter((f) => f.year === undefined || f.year === targetYear);
}

/** Days until a given MM-DD from activeInfo (0 = today, 1..365 = upcoming) */
function daysUntilMonthDay(active: ResolvedDateInfo, mmdd: string): number {
  const m = /^(\d{2})-(\d{2})$/.exec(mmdd);
  if (!m) return 999;
  const mo = Number(m[1]) - 1;
  const d = Number(m[2]);
  const baseMs = new Date(active.year, active.monthIndex, active.day).getTime();
  let targetMs = new Date(active.year, mo, d).getTime();
  if (targetMs < baseMs) {
    targetMs = new Date(active.year + 1, mo, d).getTime();
  }
  return Math.round((targetMs - baseMs) / 86_400_000);
}

/** Select balanced Hindu, Muslim, Christian & Scholar personalities for the active date/period */
function selectFeaturedPersonalities(
  all: CalendarPersonality[],
  active: ResolvedDateInfo,
  filter: 'ALL' | CalendarTraditionKey,
): { exactToday: CalendarPersonality[]; featured: CalendarPersonality[] } {
  const filtered = filter === 'ALL' ? all : all.filter((p) => p.tradition === filter);
  const exactToday = filtered.filter((p) => p.monthDay === active.monthDayKey);

  if (filter !== 'ALL') {
    const rest = filtered
      .filter((p) => p.monthDay !== active.monthDayKey)
      .sort((a, b) => daysUntilMonthDay(active, a.monthDay) - daysUntilMonthDay(active, b.monthDay));
    return { exactToday, featured: [...exactToday, ...rest].slice(0, 6) };
  }

  // Ensure balanced multi-faith + scholar representation every single day of the year
  const picked: CalendarPersonality[] = [...exactToday];
  const seenIds = new Set(picked.map((p) => p.id));
  const traditions: CalendarTraditionKey[] = ['HINDU', 'MUSLIM', 'CHRISTIAN', 'SCHOLAR'];

  for (const tr of traditions) {
    const alreadyHas = picked.some((p) => p.tradition === tr);
    if (!alreadyHas) {
      const candidates = filtered
        .filter((p) => p.tradition === tr && !seenIds.has(p.id))
        .sort((a, b) => daysUntilMonthDay(active, a.monthDay) - daysUntilMonthDay(active, b.monthDay));
      if (candidates.length > 0) {
        picked.push(candidates[0]);
        seenIds.add(candidates[0].id);
      }
    }
  }

  // Fill up to 6 with nearest upcoming figures
  const remaining = filtered
    .filter((p) => !seenIds.has(p.id))
    .sort((a, b) => daysUntilMonthDay(active, a.monthDay) - daysUntilMonthDay(active, b.monthDay));
  for (const item of remaining) {
    if (picked.length >= 6) break;
    picked.push(item);
    seenIds.add(item.id);
  }

  return { exactToday, featured: picked };
}

function selectFestivalsForDate(
  all: CalendarFestival[],
  active: ResolvedDateInfo,
  filter: 'ALL' | FestivalTraditionKey,
): { todayMatches: CalendarFestival[]; upcoming: { fest: CalendarFestival; daysAway: number }[] } {
  const yearScoped = getFestivalsMatchingYear(all, active.year);
  const filtered = filter === 'ALL' ? yearScoped : yearScoped.filter((f) => f.tradition === filter);
  const withDistance = filtered
    .map((fest) => ({ fest, daysAway: daysUntilMonthDay(active, fest.monthDay) }))
    .sort((a, b) => a.daysAway - b.daysAway);

  const todayMatches = withDistance.filter((x) => x.daysAway === 0).map((x) => x.fest);
  const upcoming = withDistance.filter((x) => x.daysAway > 0).slice(0, 8);
  return { todayMatches, upcoming };
}

function isAdminUnlocked(): boolean {
  return Boolean(window.isSkkAdminUnlocked?.());
}

function openCalendarAdmin(): void {
  if (!isAdminUnlocked()) {
    window.openSkkAdminPinModal?.(true);
    return;
  }
  window.openAdminModal?.('daily-calendar');
}

// --- HD Lightbox Viewer ---
function closeHdLightbox(): void {
  hdLightboxOpen = false;
  const el = document.getElementById('skk-cal-hd-lightbox');
  if (el) {
    el.classList.add('hidden');
    el.classList.remove('flex');
    el.innerHTML = '';
  }
}

async function openHdLightbox(opts: {
  title: string;
  subtitle: string;
  note: string;
  src: string;
  hdId?: string;
}): Promise<void> {
  let modal = document.getElementById('skk-cal-hd-lightbox');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'skk-cal-hd-lightbox';
    modal.className = 'fixed inset-0 z-[130] hidden items-center justify-center bg-[#040E27]/85 backdrop-blur-sm p-3 sm:p-6';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    document.body.appendChild(modal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeHdLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && hdLightboxOpen) closeHdLightbox();
    });
  }

  let resolvedSrc = opts.src;
  if (opts.hdId) {
    const blobUrl = await getHdVisualBlobUrl(opts.hdId);
    if (blobUrl) resolvedSrc = blobUrl;
  }

  hdLightboxOpen = true;
  modal.innerHTML = `
    <div class="bg-[#FFFDF8] border border-[#D8C59A] rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
      <div class="bg-[#06163D] px-5 py-3.5 border-b border-[#D4AF37]/60 flex items-center justify-between gap-3">
        <div class="min-w-0">
          <p class="text-[11px] font-bold text-[#F3E5AB] truncate">${escapeHtml(opts.subtitle)}</p>
          <h3 class="text-base font-extrabold text-white truncate">${escapeHtml(opts.title)}</h3>
        </div>
        <button type="button" data-close-cal-hd="1" class="whitespace-nowrap shrink-0 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-bold">✕ மூடு</button>
      </div>
      <div class="p-4 sm:p-6 space-y-4">
        <div class="rounded-xl overflow-hidden border border-[#E2D6BA] bg-[#06163D]">
          <img src="${escapeHtml(resolvedSrc)}" alt="${escapeHtml(opts.title)}" referrerpolicy="no-referrer" class="w-full max-h-[62vh] object-contain mx-auto" />
        </div>
        ${
          opts.note
            ? `<p class="text-sm text-slate-800 leading-relaxed whitespace-pre-line bg-[#FAF6EC] border border-[#E8DEC5] rounded-xl p-4">${escapeHtml(opts.note)}</p>`
            : ''
        }
      </div>
    </div>
  `;

  modal.classList.remove('hidden');
  modal.classList.add('flex');
  modal.querySelector('[data-close-cal-hd]')?.addEventListener('click', closeHdLightbox);
}

// --- Smooth Expand/Collapse for Secondary Explorer (Month Grid, Personalities & Upcoming Festivals) ---
function syncExpandDom(): void {
  const drawer = document.getElementById('daily-calendar-drawer');
  const toggleBtn = document.getElementById('daily-calendar-toggle-btn');
  const chevron = document.getElementById('daily-calendar-chevron');
  const label = document.getElementById('daily-calendar-toggle-label');

  if (drawer) {
    drawer.style.gridTemplateRows = isExpanded ? '1fr' : '0fr';
    drawer.setAttribute('aria-hidden', isExpanded ? 'false' : 'true');
  }
  if (toggleBtn) toggleBtn.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
  if (chevron) chevron.style.transform = isExpanded ? 'rotate(180deg)' : 'rotate(0deg)';
  if (label) {
    label.textContent = isExpanded
      ? 'மாத நாட்காட்டி & ஆளுமைகள் பகுதியை மூடு'
      : 'மாத நாட்காட்டி, ஆளுமைகள் & வரவிருக்கும் விழாக்களைக் காண்க';
  }
}

function toggleFolder(): void {
  isExpanded = !isExpanded;
  syncExpandDom();
}

function openFolder(): void {
  document.getElementById('daily-calendar-folder-section')?.scrollIntoView({
    behavior: 'smooth',
    block: 'start',
  });
}

// --- Canvas Helpers for Poster-Sized Daily Calendar Sheet Download ---
function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 4,
): string[] {
  const paragraphs = text.split(/\r?\n/);
  const lines: string[] = [];
  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
        if (lines.length >= maxLines) break;
      }
    }
    if (current && lines.length < maxLines) lines.push(current);
    if (lines.length >= maxLines) break;
  }
  return lines.slice(0, maxLines);
}

function drawRoundedBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  stroke?: string,
  lineWidth = 2,
): void {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
  ctx.restore();
}

async function downloadCalendarSheetPoster(opts: {
  activeInfo: ResolvedDateInfo;
  highlight: string;
  newsLines: string[];
  nallaMorning: string;
  nallaEvening: string;
  gowriMorning: string;
  rahuKalam: string;
  yamagandam: string;
  festLines: string[];
  otherNoteLines: string[];
  hijriLabel: string;
  tamilSolarLabel: string;
}): Promise<void> {
  try {
    if (document.fonts && document.fonts.ready) {
      await Promise.race([document.fonts.ready, new Promise<void>((r) => setTimeout(r, 700))]);
    }
  } catch {
    // Proceed cleanly
  }

  const W = 1400;
  const H = 1820;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Outer parchment sheet backdrop
  ctx.fillStyle = '#06163D';
  ctx.fillRect(0, 0, W, H);
  drawRoundedBox(ctx, 26, 26, W - 52, H - 52, 28, '#FFFDF8', '#D4AF37', 5);

  // Header Crown Banner
  drawRoundedBox(ctx, 48, 48, W - 96, 200, 22, '#06163D', '#D4AF37', 3);

  // Small crown image on left of poster header if loaded
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('load fail'));
      el.src = dailySheetCrownUrl;
    });
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(74, 68, 260, 160, 16);
    ctx.clip();
    ctx.drawImage(img, 74, 68, 260, 160);
    ctx.restore();
    ctx.strokeStyle = '#E5C158';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(74, 68, 260, 160, 16);
    ctx.stroke();
  } catch {
    // Skip artwork if blocked
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = '#F3E5AB';
  ctx.font = '700 24px "Noto Sans Tamil", "Poppins", sans-serif';
  ctx.fillText('செந்தில் கணித கூடம் · Senthil Kanitha Koodam', 366, 108);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 54px "Noto Sans Tamil", "Poppins", sans-serif';
  ctx.fillText('தினசரி காலண்டர்', 366, 174);

  ctx.fillStyle = '#D6E3FA';
  ctx.font = '600 22px "Noto Sans Tamil", "Poppins", sans-serif';
  ctx.fillText(`${opts.tamilSolarLabel}  ·  ${opts.hijriLabel}`, 366, 218);

  // Giant Tear-Off Date Band
  drawRoundedBox(ctx, 48, 268, W - 96, 225, 22, '#FAF3E1', '#D4AF37', 2.5);
  drawRoundedBox(ctx, 70, 290, 220, 180, 18, '#06163D', '#D4AF37', 3);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#F3E5AB';
  ctx.font = '800 24px "Noto Sans Tamil", sans-serif';
  ctx.fillText(opts.activeInfo.tamilMonth, 180, 332);

  ctx.fillStyle = opts.activeInfo.weekdayIndex === 0 ? '#FDA4AF' : '#FFFFFF';
  ctx.font = '800 88px "Poppins", sans-serif';
  ctx.fillText(pad2(opts.activeInfo.day), 180, 418);

  ctx.fillStyle = '#E5C158';
  ctx.font = '700 24px "Poppins", sans-serif';
  ctx.fillText(String(opts.activeInfo.year), 180, 454);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#0A2463';
  ctx.font = '800 38px "Noto Sans Tamil", "Poppins", sans-serif';
  ctx.fillText(
    `${opts.activeInfo.tamilWeekday} (${opts.activeInfo.englishWeekday})`,
    320,
    342,
  );
  ctx.fillStyle = '#714D08';
  ctx.font = '700 25px "Noto Sans Tamil", "Poppins", sans-serif';
  ctx.fillText(
    `${opts.activeInfo.fullTamilDate} · ${opts.activeInfo.englishMonth} ${pad2(opts.activeInfo.day)}, ${opts.activeInfo.year}`,
    320,
    384,
  );
  ctx.fillStyle = '#1E293B';
  ctx.font = '700 24px "Noto Sans Tamil", sans-serif';
  const hiLines = wrapCanvasText(ctx, `சிறப்பு: ${opts.highlight}`, 990, 2);
  hiLines.forEach((ln, idx) => ctx.fillText(ln, 320, 430 + idx * 32));

  // Draw the 4 Structured Cards (2x2 Grid)
  const cardW = (W - 120) / 2;
  const drawCard = (
    x: number,
    y: number,
    h: number,
    title: string,
    accentBg: string,
    accentBorder: string,
    lines: string[],
  ) => {
    drawRoundedBox(ctx, x, y, cardW, h, 20, '#FFFFFF', accentBorder, 2.5);
    drawRoundedBox(ctx, x, y, cardW, 56, 20, accentBg);
    ctx.fillStyle = accentBg;
    ctx.fillRect(x, y + 32, cardW, 24);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 25px "Noto Sans Tamil", sans-serif';
    ctx.fillText(title, x + 22, y + 38);

    ctx.fillStyle = '#1E293B';
    ctx.font = '600 21px "Noto Sans Tamil", "Poppins", sans-serif';
    let curY = y + 92;
    for (const item of lines) {
      if (curY > y + h - 28) break;
      const wrapped = wrapCanvasText(ctx, `• ${item}`, cardW - 44, 3);
      for (const wl of wrapped) {
        if (curY > y + h - 22) break;
        ctx.fillText(wl, x + 22, curY);
        curY += 31;
      }
      curY += 10;
    }
  };

  drawCard(48, 514, 540, '1. அன்றைய முக்கிய செய்திகள்', '#0A2463', '#CBD5E1', opts.newsLines);
  drawCard(
    48 + cardW + 24,
    514,
    540,
    '2. நல்ல நேரம் & பஞ்சாங்கம்',
    '#14532D',
    '#BBF7D0',
    [
      `நல்ல நேரம் (காலை): ${opts.nallaMorning}`,
      `நல்ல நேரம் (மாலை): ${opts.nallaEvening}`,
      `கௌரி நல்ல நேரம் (காலை): ${opts.gowriMorning}`,
      `ராகு காலம் (தவிர்க்க): ${opts.rahuKalam}`,
      `எமகண்டம் (தவிர்க்க): ${opts.yamagandam}`,
    ],
  );
  drawCard(
    48,
    1074,
    540,
    '3. அனைத்து மதப் பண்டிகைகள் & விவரம்',
    '#7C3A08',
    '#FDE68A',
    opts.festLines,
  );
  drawCard(
    48 + cardW + 24,
    1074,
    540,
    '4. பிற குறிப்புகள் & நினைவூட்டல்',
    '#1E3A8A',
    '#BFDBFE',
    opts.otherNoteLines,
  );

  // Mandatory Creator Attribution Footer inside Sheet
  drawRoundedBox(ctx, 48, 1636, W - 96, 126, 18, '#06163D', '#D4AF37', 2.5);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#F3E5AB';
  ctx.font = '800 23px "Noto Sans Tamil", sans-serif';
  const creditLines = wrapCanvasText(ctx, CALENDAR_CREATOR_CREDIT, W - 160, 2);
  creditLines.forEach((ln, idx) => ctx.fillText(ln, W / 2, 1688 + idx * 36));

  const rawBlob = await new Promise<Blob | null>((res) => canvas.toBlob((b) => res(b), 'image/png'));
  if (!rawBlob) return;
  const filename = `Senthil_Kanitha_Koodam_Daily_Calendar_${opts.activeInfo.dateKey}.png`;

  const branded = (window as unknown as {
    skkBrandedDownload?: {
      download: (src: string | Blob, name?: string) => Promise<boolean>;
    };
  }).skkBrandedDownload;

  if (branded?.download) {
    await branded.download(rawBlob, filename);
  } else {
    const url = URL.createObjectURL(rawBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
}

// --- Month Grid Renderer ---
function buildMonthGridHtml(
  state: DailyCalendarState,
  todayInfo: ResolvedDateInfo,
  activeInfo: ResolvedDateInfo,
  displayYear: number,
  displayMonth: number,
): string {
  const firstWeekday = new Date(displayYear, displayMonth, 1).getDay();
  const totalDays = new Date(displayYear, displayMonth + 1, 0).getDate();

  const noteDates = new Set(state.entries.map((e) => e.dateKey));
  const yearFests = getFestivalsMatchingYear(state.festivals, displayYear);
  const festMmdd = new Set(yearFests.map((f) => f.monthDay));
  const persMmdd = new Set(state.personalities.map((p) => p.monthDay));

  const cells: string[] = [];
  for (let i = 0; i < firstWeekday; i++) {
    cells.push(`<div class="h-9" aria-hidden="true"></div>`);
  }

  for (let d = 1; d <= totalDays; d++) {
    const key = formatDateKey(displayYear, displayMonth, d);
    const mmdd = formatMonthDayKey(displayMonth, d);
    const isToday = key === todayInfo.dateKey;
    const isSelected = key === activeInfo.dateKey;
    const hasSpecial = noteDates.has(key) || festMmdd.has(mmdd) || persMmdd.has(mmdd);
    const isSunday = (firstWeekday + d - 1) % 7 === 0;

    let cls =
      'relative h-9 rounded-lg text-xs font-bold tabular-nums flex flex-col items-center justify-center transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]';

    if (isSelected && isToday) {
      cls += ' bg-[#0A2463] text-[#F3E5AB] ring-2 ring-[#D4AF37] shadow-sm';
    } else if (isSelected) {
      cls += ' bg-[#103488] text-white ring-2 ring-[#D4AF37]';
    } else if (isToday) {
      cls += ' bg-[#FAF0D0] text-[#0A2463] border border-[#D4AF37]';
    } else if (isSunday) {
      cls += ' text-rose-700 hover:bg-rose-50';
    } else {
      cls += ' text-slate-800 hover:bg-[#FAF5E8]';
    }

    cells.push(`
      <button
        type="button"
        data-cal-pick-date="${key}"
        aria-pressed="${isSelected ? 'true' : 'false'}"
        title="${pad2(d)} ${TAMIL_MONTHS[displayMonth]} ${displayYear}${hasSpecial ? ' (விழா / ஆளுமை / குறிப்பு உள்ளது)' : ''}"
        class="${cls}"
      >
        <span>${d}</span>
        ${
          hasSpecial
            ? `<span class="w-4 h-0.5 rounded-full mt-0.5 ${isSelected ? 'bg-[#F3E5AB]' : 'bg-[#C59D3C]'}" aria-hidden="true"></span>`
            : ''
        }
      </button>
    `);
  }

  return `
    <div class="rounded-2xl bg-white border border-[#E2D6BA] p-4 space-y-3">
      <div class="flex items-center justify-between gap-2 pb-2 border-b border-[#EFE6D2]">
        <div class="flex items-center gap-1.5">
          <button type="button" data-cal-prev-month="1" aria-label="முந்தைய மாதம்" class="w-8 h-8 rounded-lg border border-[#E2D6BA] bg-[#FAF6EC] hover:bg-[#F2E6C8] text-[#0A2463] text-xs font-extrabold flex items-center justify-center transition-colors">←</button>
          <div class="px-1.5">
            <p class="text-sm font-extrabold text-[#0A2463] leading-tight">${escapeHtml(TAMIL_MONTHS[displayMonth])} <span class="tabular-nums">${displayYear}</span></p>
            <p class="text-[11px] font-english font-semibold text-slate-500">${escapeHtml(ENGLISH_MONTHS[displayMonth])} ${displayYear}</p>
          </div>
          <button type="button" data-cal-next-month="1" aria-label="அடுத்த மாதம்" class="w-8 h-8 rounded-lg border border-[#E2D6BA] bg-[#FAF6EC] hover:bg-[#F2E6C8] text-[#0A2463] text-xs font-extrabold flex items-center justify-center transition-colors">→</button>
        </div>

        <button type="button" data-cal-jump-today="1" class="whitespace-nowrap shrink-0 px-2.5 py-1.5 rounded-lg bg-[#0A2463] hover:bg-[#103488] text-[#F3E5AB] text-[11px] font-bold transition-colors">
          இன்று (${todayInfo.day})
        </button>
      </div>

      <div class="grid grid-cols-7 gap-1 text-center">
        ${TAMIL_WEEKDAYS_SHORT.map(
          (w, idx) => `<div class="text-[11px] font-extrabold py-1 ${idx === 0 ? 'text-rose-700' : 'text-[#0A2463]'}">${w}</div>`,
        ).join('')}
      </div>

      <div class="grid grid-cols-7 gap-1">${cells.join('')}</div>

      <p class="text-[11px] text-slate-500 pt-1 border-t border-[#F2EADA]">
        தங்கக் கோடு உள்ள நாட்களில் விழா / ஆளுமை / சிறப்புக் குறிப்பு உள்ளது · எந்த நாளையும் கிளிக் செய்து பார்க்கலாம் (பல ஆண்டுகளுக்குத் தொடர்ச்சி).
      </p>
    </div>
  `;
}

// --- Main Frontend Renderer (Poster-Sized Daily Calendar Sheet + Expandable Multi-Month Drawer) ---
function renderFolder(): void {
  const root = document.getElementById('daily-calendar-folder-root');
  if (!root) return;

  const state = loadState();
  const todayInfo = getEffectiveToday(state);
  lastRenderedTodayKey = todayInfo.dateKey;

  const activeInfo = (selectedDateKey ? parseDateKey(selectedDateKey) : null) || todayInfo;
  const isViewingToday = activeInfo.dateKey === todayInfo.dateKey;
  const gridMonth = viewMonthYear ?? { year: activeInfo.year, monthIndex: activeInfo.monthIndex };

  const activeEntry = state.entries.find((e) => e.dateKey === activeInfo.dateKey);

  const { exactToday: exactTodayPers, featured: featuredPersonalities } = selectFeaturedPersonalities(
    state.personalities,
    activeInfo,
    personalityFilter,
  );
  const { todayMatches: activeFestMatches, upcoming: upcomingFestivals } = selectFestivalsForDate(
    state.festivals,
    activeInfo,
    festivalFilter,
  );

  const activeFestAll = getFestivalsMatchingYear(state.festivals, activeInfo.year).filter(
    (f) => f.monthDay === activeInfo.monthDayKey,
  );
  const almanac = computeDailyAlmanac(
    activeInfo.year,
    activeInfo.monthIndex,
    activeInfo.day,
    activeFestAll,
  );

  // Strictly non-political news items for Card 1 ("அன்றைய முக்கிய செய்திகள்")
  const adminSafeEvents = activeEntry?.keyEvents
    ? activeEntry.keyEvents
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line.length > 0 && isNonPoliticalNewsLine(line))
    : [];

  const newsCardItems: Array<{ category: string; text: string }> =
    adminSafeEvents.length > 0
      ? adminSafeEvents.map((txt) => ({ category: 'முக்கிய செய்தி', text: txt }))
      : almanac.newsItems;

  const resolvedKeyEvents =
    adminSafeEvents.length > 0 ? adminSafeEvents : almanac.keyEvents;

  const shownHighlight =
    activeEntry?.highlight ||
    (activeFestMatches[0] ? activeFestMatches[0].name : almanac.importantDayTitle || state.defaultHighlight);
  const shownNote =
    activeEntry?.note ||
    (activeFestMatches[0] ? activeFestMatches[0].significance : state.defaultNote);
  const shownReminder = activeEntry?.reminder || state.defaultReminder;

  // Determine optional HD visual for lightbox preview
  const primaryFest = activeFestMatches[0];
  const primaryPers = exactTodayPers[0] || featuredPersonalities[0];
  const featureVisualId =
    activeEntry?.visualId || primaryFest?.visualId || primaryPers?.visualId || undefined;
  const featureVisualSrc =
    activeEntry?.visualDataUrl ||
    primaryFest?.visualDataUrl ||
    (primaryFest ? getTraditionHdImage(primaryFest.tradition) : null) ||
    primaryPers?.visualDataUrl ||
    (primaryPers ? getTraditionHdImage(primaryPers.tradition) : tamilScholarsHdUrl);
  const featureVisualCaption = primaryFest
    ? `${TRADITION_LABELS[primaryFest.tradition].ta} · ${primaryFest.name}`
    : primaryPers
      ? `${TRADITION_LABELS[primaryPers.tradition].ta} · ${primaryPers.name}`
      : `${activeInfo.fullTamilDate} · ${activeInfo.tamilWeekday}`;

  const crownVisualSrc = state.bannerDataUrl || dailyNewspaperCartoonUrl;
  const adminUnlocked = isAdminUnlocked();
  const isRedHoliday =
    activeInfo.weekdayIndex === 0 || activeFestMatches.length > 0;
  const tamilSolarLabel = `தமிழ் மாதம்: ${almanac.tamilSolar.monthTa} ${pad2(almanac.tamilSolar.approxDay)} · திருவள்ளுவர் ஆண்டு ${almanac.tamilSolar.thiruvalluvarYear}`;
  const hijriLabel = almanac.faithNotes.islamic.subLabel || '';

  // Category color map for Card 1
  const getNewsBadgeClass = (cat: string) => {
    switch (cat) {
      case 'கல்வி':
        return 'bg-[#EEF3FB] text-[#0A2463] border-[#C7D6F2]';
      case 'அறிவியல்':
        return 'bg-sky-50 text-sky-900 border-sky-200';
      case 'விளையாட்டு':
        return 'bg-emerald-50 text-emerald-900 border-emerald-200';
      case 'பொது அறிவு':
        return 'bg-amber-50 text-amber-900 border-amber-200';
      default:
        return 'bg-[#FAF3E1] text-[#714D08] border-[#DFC996]';
    }
  };

  // Personalities HTML (in drawer)
  const personalitiesHtml =
    featuredPersonalities.length === 0
      ? `<p class="text-xs text-slate-500 py-5 text-center">இந்தப் பிரிவில் தற்போது ஆளுமைப் பதிவுகள் இல்லை.</p>`
      : `
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          ${featuredPersonalities
            .map((p) => {
              const isExact = p.monthDay === activeInfo.monthDayKey;
              const imgSrc = p.visualDataUrl || getTraditionHdImage(p.tradition);
              const trLabel = TRADITION_LABELS[p.tradition];
              return `
                <article class="group rounded-2xl bg-white border ${
                  isExact ? 'border-[#C59D3C] ring-1 ring-[#D4AF37]/50 shadow-md' : 'border-[#E5D9BD] shadow-xs hover:shadow-md'
                } overflow-hidden flex flex-col transition-all duration-150">
                  <button
                    type="button"
                    data-cal-open-hd="1"
                    data-hd-title="${escapeHtml(p.name)}"
                    data-hd-sub="${escapeHtml(trLabel.ta)} · ${escapeHtml(formatTamilMonthDay(p.monthDay))}"
                    data-hd-note="${escapeHtml(`${p.context}\n\n${p.note}`)}"
                    data-hd-src="${escapeHtml(imgSrc)}"
                    ${p.visualId ? `data-hd-id="${escapeHtml(p.visualId)}"` : ''}
                    class="relative w-full aspect-[4/3] overflow-hidden bg-[#06163D] text-left cursor-pointer"
                  >
                    <img
                      ${p.visualId ? `data-cal-hd-id="${escapeHtml(p.visualId)}"` : ''}
                      src="${escapeHtml(imgSrc)}"
                      alt="${escapeHtml(p.name)}"
                      referrerpolicy="no-referrer"
                      class="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#05102C]/92 via-[#05102C]/45 to-transparent px-3.5 pt-8 pb-2.5 flex items-end justify-between gap-2">
                      <span class="text-[11px] font-bold text-[#F3E5AB] truncate">${escapeHtml(trLabel.ta)}</span>
                      <span class="text-[11px] font-extrabold text-white tabular-nums whitespace-nowrap shrink-0">
                        ${isExact ? 'இன்றைய தினம்' : escapeHtml(formatTamilMonthDay(p.monthDay))}
                      </span>
                    </div>
                  </button>

                  <div class="p-4 flex-1 flex flex-col justify-between gap-2">
                    <div class="space-y-1.5">
                      <h4 class="text-sm sm:text-[15px] font-extrabold text-[#0A2463] leading-snug">
                        ${escapeHtml(p.name)}
                      </h4>
                      <p class="text-[11.5px] font-bold ${getTraditionAccentText(p.tradition)} leading-snug">
                        ${escapeHtml(p.context)}
                      </p>
                      <p class="text-xs text-slate-700 leading-relaxed pt-0.5">
                        ${escapeHtml(p.note)}
                      </p>
                    </div>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      `;

  // Upcoming Festivals HTML (in drawer)
  const upcomingFestHtml =
    upcomingFestivals.length === 0
      ? `<p class="text-xs text-slate-500 py-4 text-center">இந்தப் பிரிவில் பண்டிகைப் பதிவுகள் இல்லை.</p>`
      : `
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          ${upcomingFestivals
            .map(({ fest, daysAway }) => {
              const imgSrc = fest.visualDataUrl || getTraditionHdImage(fest.tradition);
              const trLabel = TRADITION_LABELS[fest.tradition];
              const countdownText =
                daysAway === 1 ? 'நாளை' : `இன்னும் ${daysAway} நாட்களில்`;
              return `
                <article class="group rounded-2xl bg-white border border-[#E5D9BD] hover:border-[#C59D3C] overflow-hidden flex flex-col transition-all duration-150 shadow-xs hover:shadow-md">
                  <button
                    type="button"
                    data-cal-open-hd="1"
                    data-hd-title="${escapeHtml(fest.name)}"
                    data-hd-sub="${escapeHtml(trLabel.ta)} · ${escapeHtml(formatTamilMonthDay(fest.monthDay))}"
                    data-hd-note="${escapeHtml(fest.significance)}"
                    data-hd-src="${escapeHtml(imgSrc)}"
                    ${fest.visualId ? `data-hd-id="${escapeHtml(fest.visualId)}"` : ''}
                    class="relative w-full aspect-[4/3] bg-[#06163D] overflow-hidden text-left cursor-pointer"
                  >
                    <img
                      ${fest.visualId ? `data-cal-hd-id="${escapeHtml(fest.visualId)}"` : ''}
                      src="${escapeHtml(imgSrc)}"
                      alt="${escapeHtml(fest.name)}"
                      referrerpolicy="no-referrer"
                      class="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#05102C]/92 via-[#05102C]/45 to-transparent px-3 pt-7 pb-2 flex items-end justify-between gap-2">
                      <span class="text-[11px] font-extrabold text-[#F3E5AB] tabular-nums">${escapeHtml(formatTamilMonthDay(fest.monthDay))}</span>
                      <span class="text-[10.5px] font-bold text-white/95 tabular-nums whitespace-nowrap shrink-0">${countdownText}</span>
                    </div>
                  </button>
                  <div class="p-3.5 flex-1 flex flex-col gap-1.5">
                    <p class="text-[11px] font-bold ${getTraditionAccentText(fest.tradition)}">${escapeHtml(trLabel.ta)}</p>
                    <h4 class="text-sm font-extrabold text-[#0A2463] leading-snug">${escapeHtml(fest.name)}</h4>
                    <p class="text-xs text-slate-600 leading-relaxed line-clamp-3">${escapeHtml(fest.significance)}</p>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      `;

  const nallaPreview = activeEntry?.nallaNeram
    ? activeEntry.nallaNeram.replace(/\s+/g, ' ').trim()
    : `காலை ${almanac.timings.nallaNeramMorning}, மாலை ${almanac.timings.nallaNeramEvening}`;
  const waCalendarText = encodeURIComponent(
    `📅 செந்தில் கணித கூடம் — தினசரி காலண்டர்\n` +
      `🗓️ ${activeInfo.fullTamilDate} (${activeInfo.tamilWeekday})\n` +
      `✨ சிறப்பு: ${shownHighlight}\n` +
      `🟢 நல்ல நேரம்: ${nallaPreview}\n` +
      `🔴 ராகு காலம்: ${almanac.timings.rahuKalam}\n` +
      `🔗 முழு விவரம்: https://senthil-kanitha-koodam-1.ai.studio/#daily-calendar-folder-section`,
  );

  root.innerHTML = `
    <div class="relative max-w-6xl mx-auto">
      <!-- Top Poster Folder Label -->
      <div class="flex flex-wrap items-center justify-between gap-2 mb-0">
        <div class="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-t-2xl bg-[#06163D] border-t-2 border-x-2 border-[#D4AF37] text-[#F3E5AB] shadow-sm">
          <i class="fa-solid fa-calendar-days text-sm text-[#E5C158]" aria-hidden="true"></i>
          <span class="text-xs sm:text-sm font-extrabold tracking-wide">தினசரி காலண்டர் · போஸ்டர் நாட்காட்டித் தாள் (Daily Sheet)</span>
        </div>
        <div class="hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-t-xl bg-[#FAF3E1] border-t border-x border-[#D4AF37]/70 text-[#0A2463] text-[11px] font-bold">
          <i class="fa-solid fa-lock text-[#8A6818]" aria-hidden="true"></i>
          <span>${adminUnlocked ? 'Admin கட்டுப்பாடு திறக்கப்பட்டுள்ளது' : 'பாதுகாக்கப்பட்டது · பார்வையாளர்கள் மாற்ற முடியாது'}</span>
        </div>
      </div>

      <!-- POSTER-SIZED DAILY CALENDAR SHEET -->
      <div class="rounded-b-3xl rounded-tr-3xl bg-[#FFFDF8] border-2 border-[#D4AF37] shadow-[0_20px_50px_rgba(6,22,61,0.16)] overflow-hidden">

        <!-- 1. Ornate Royal Crown Header with Crisp Typo-Free "தினசரி காலண்டர்" + High-Res Sheet Illustration -->
        <div class="relative bg-gradient-to-r from-[#040E27] via-[#071B4A] to-[#040E27] border-b-4 border-[#D4AF37] px-4 sm:px-7 py-5 sm:py-6">
          <!-- Subtle brass hanging rings decorative strip at very top -->
          <div class="hidden sm:flex items-center justify-center gap-28 mb-4 opacity-90" aria-hidden="true">
            <span class="w-4 h-4 rounded-full border-2 border-[#F3E5AB] bg-[#040E27] shadow-inner"></span>
            <span class="w-4 h-4 rounded-full border-2 border-[#F3E5AB] bg-[#040E27] shadow-inner"></span>
            <span class="w-4 h-4 rounded-full border-2 border-[#F3E5AB] bg-[#040E27] shadow-inner"></span>
          </div>

          <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <!-- Left: Framed HD Daily Calendar Sheet Artwork + Crisp Tamil Title -->
            <div class="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 min-w-0">
              <button
                type="button"
                data-cal-open-hd="1"
                data-hd-title="தினசரி காலண்டர் — செந்தில் கணித கூடம்"
                data-hd-sub="${escapeHtml(activeInfo.fullTamilDate)} · ${escapeHtml(activeInfo.tamilWeekday)}"
                data-hd-note="${escapeHtml(`${shownHighlight}\n\n${CALENDAR_CREATOR_CREDIT}`)}"
                data-hd-src="${escapeHtml(crownVisualSrc)}"
                ${state.bannerVisualId ? `data-hd-id="${escapeHtml(state.bannerVisualId)}"` : ''}
                class="group relative w-full sm:w-52 aspect-[16/9] rounded-2xl overflow-hidden border-2 border-[#E5C158] bg-[#06163D] shadow-[0_10px_28px_rgba(0,0,0,0.45)] shrink-0 cursor-pointer text-left"
                title="நாட்காட்டித் தாள் படத்தைப் பெரிதாக்கிப் பார்க்க"
              >
                <img
                  ${state.bannerVisualId ? `data-cal-hd-id="${escapeHtml(state.bannerVisualId)}"` : ''}
                  src="${escapeHtml(crownVisualSrc)}"
                  alt="தினசரி காலண்டர் — பாரம்பரிய தமிழ் நாட்காட்டித் தாள் வடிவமைப்பு"
                  referrerpolicy="no-referrer"
                  class="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-300"
                />
                <span class="absolute bottom-1.5 right-2 px-2 py-0.5 rounded bg-[#040E27]/85 border border-[#D4AF37]/60 text-[#F3E5AB] text-[10px] font-bold">
                  HD தாள் பார்வை
                </span>
              </button>

              <div class="space-y-1.5 min-w-0">
                <p class="text-xs sm:text-sm font-extrabold text-[#F3E5AB] tracking-wide">
                  செந்தில் கணித கூடம் <span class="font-english text-[#D6E3FA] font-semibold">· senthil-kanitha-koodam-1.ai.studio</span>
                </p>
                <h2 id="daily-calendar-heading" class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white leading-tight tracking-tight">
                  தினசரி காலண்டர்
                </h2>
                <p class="text-xs sm:text-[13px] text-[#E6ECF8] font-medium flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <span class="inline-flex items-center gap-1.5 text-[#F3E5AB] font-bold">
                    <i class="fa-solid fa-rotate text-[11px]" aria-hidden="true"></i>
                    <span>தினமும் &amp; ஆண்டுதோறும் தானியங்கித் தேதிப் புதுப்பிப்பு</span>
                  </span>
                  <span aria-hidden="true" class="text-[#D4AF37]">|</span>
                  <span class="inline-flex items-center gap-1.5 text-emerald-300 font-bold">
                    <i class="fa-solid fa-shield-halved text-[11px]" aria-hidden="true"></i>
                    <span>${adminUnlocked ? 'Admin திருத்த அனுமதி உண்டு' : 'Locked · வாசிக்க மட்டும் (Read-Only)'}</span>
                  </span>
                </p>
              </div>
            </div>

            <!-- Right: Poster Toolbar (Read-Only Browsing + Branded Poster Download + Print + Admin PIN Gate) -->
            <div class="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                id="daily-cal-download-poster-btn"
                class="whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-[#06163D] text-xs font-extrabold shadow-md transition-colors cursor-pointer"
                title="இன்றைய தினசரி காலண்டர் போஸ்டரைப் படமாகப் பதிவிறக்க"
              >
                <i class="fa-solid fa-download" aria-hidden="true"></i>
                <span>போஸ்டர் பதிவிறக்கம்</span>
              </button>

              <button
                type="button"
                id="daily-cal-print-poster-btn"
                class="whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/12 hover:bg-white/22 border border-white/25 text-white text-xs font-bold transition-colors cursor-pointer"
                title="தினசரி காலண்டரை அச்சிட"
              >
                <i class="fa-solid fa-print" aria-hidden="true"></i>
                <span>அச்சிடு</span>
              </button>

              <a
                href="https://api.whatsapp.com/send?text=${waCalendarText}"
                target="_blank"
                rel="noopener noreferrer"
                class="whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-400/60 text-xs font-extrabold transition-colors"
                title="WhatsApp-இல் பகிர்க"
              >
                <i class="fa-brands fa-whatsapp text-sm" aria-hidden="true"></i>
                <span>பகிர்க</span>
              </a>

              <button
                type="button"
                data-open-cal-admin="1"
                class="whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#0F2C6F] hover:bg-[#163B8F] border border-[#E5C158]/70 text-[#F3E5AB] text-xs font-extrabold transition-colors cursor-pointer"
                title="${adminUnlocked ? 'Admin திருத்தப் பலகத்தைத் திறக்க' : 'மாற்றங்கள் செய்ய Admin PIN உள்ளிடவும்'}"
              >
                <i class="fa-solid ${adminUnlocked ? 'fa-pen-to-square' : 'fa-lock'}" aria-hidden="true"></i>
                <span>${adminUnlocked ? 'Admin திருத்து' : 'Admin PIN'}</span>
              </button>
            </div>
          </div>
        </div>

        <!-- 2. Perpetual Date Masthead & Tear-Off Daily Calendar Hero Sheet -->
        <div class="p-4 sm:p-6 lg:p-8 bg-gradient-to-b from-[#FAF5E6] via-[#FFFDF8] to-[#FFFDF8] space-y-6">
          <!-- Day Step Strip (Read-Only Day Inspection without modifying stored data) -->
          <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E8D8B0]">
            <div class="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                data-cal-step-day="-1"
                class="px-3 py-1.5 rounded-lg bg-white hover:bg-[#FAF0D0] border border-[#D8C59A] text-[#0A2463] text-xs font-bold transition-colors cursor-pointer"
              >
                ◀ முந்தைய நாள்
              </button>
              <button
                type="button"
                data-cal-jump-today="1"
                class="px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                  isViewingToday
                    ? 'bg-[#0A2463] text-[#F3E5AB] border border-[#0A2463]'
                    : 'bg-[#D4AF37] hover:bg-[#E5C158] text-[#06163D] border border-[#B8891E]'
                }"
              >
                ${isViewingToday ? `● இன்று (Live Auto: ${pad2(todayInfo.day)}-${pad2(todayInfo.monthIndex + 1)}-${todayInfo.year})` : `↺ இன்றைய தேதிக்குத் திரும்புக (${pad2(todayInfo.day)}-${pad2(todayInfo.monthIndex + 1)}-${todayInfo.year})`}
              </button>
              <button
                type="button"
                data-cal-step-day="1"
                class="px-3 py-1.5 rounded-lg bg-white hover:bg-[#FAF0D0] border border-[#D8C59A] text-[#0A2463] text-xs font-bold transition-colors cursor-pointer"
              >
                அடுத்த நாள் ▶
              </button>
            </div>

            <p class="text-[11px] sm:text-xs font-bold text-[#714D08] tabular-nums">
              ${escapeHtml(tamilSolarLabel)} · ${escapeHtml(hijriLabel)}
            </p>
          </div>

          <!-- Hero Date Sheet Block -->
          <div class="rounded-3xl bg-white border-2 border-[#DFC996] shadow-md overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            <!-- Left 5 Cols: Classic Giant Tear-Off Sheet Date Numeral Block -->
            <div class="lg:col-span-5 bg-gradient-to-br from-[#FFFDF9] to-[#FAF1D8] border-b lg:border-b-0 lg:border-r-2 border-[#DFC996] p-5 sm:p-6 flex flex-col justify-between gap-4">
              <div class="flex items-center justify-between gap-2 pb-2 border-b border-[#E5D3A3]">
                <span class="text-xs font-extrabold uppercase tracking-wide text-[#8A6818]">
                  ${isViewingToday ? 'இன்றைய தேதித் தாள் (TODAY)' : 'தேர்ந்தெடுக்கப்பட்ட நாள்'}
                </span>
                <span class="text-xs font-english font-extrabold text-[#0A2463] tabular-nums">
                  ${pad2(activeInfo.day)} / ${pad2(activeInfo.monthIndex + 1)} / ${activeInfo.year}
                </span>
              </div>

              <div class="flex items-center gap-5">
                <!-- Tear-off Big Number Sheet -->
                <div class="w-28 sm:w-32 rounded-2xl overflow-hidden border-2 border-[#0A2463] bg-white shadow-md shrink-0 text-center">
                  <div class="bg-[#0A2463] px-2 py-1.5 text-xs font-extrabold text-[#F3E5AB] truncate">
                    ${escapeHtml(activeInfo.tamilMonth)}
                  </div>
                  <div class="py-2.5 px-2 bg-white">
                    <div class="text-5xl sm:text-[58px] font-extrabold leading-none tabular-nums ${
                      isRedHoliday ? 'text-rose-700' : 'text-[#06163D]'
                    }">
                      ${pad2(activeInfo.day)}
                    </div>
                  </div>
                  <div class="bg-[#D4AF37] px-2 py-1 text-xs font-extrabold text-[#06163D] tabular-nums">
                    ${activeInfo.year}
                  </div>
                </div>

                <!-- Weekday, Month & Year Structured Breakdown -->
                <div class="min-w-0 space-y-1.5">
                  <p class="text-lg sm:text-2xl font-extrabold leading-snug ${
                    isRedHoliday ? 'text-rose-700' : 'text-[#0A2463]'
                  }">
                    ${escapeHtml(activeInfo.tamilWeekday)}
                  </p>
                  <p class="text-xs sm:text-sm font-english font-bold text-slate-600">
                    ${escapeHtml(activeInfo.englishWeekday)} · ${escapeHtml(activeInfo.englishMonth)} ${pad2(activeInfo.day)}, ${activeInfo.year}
                  </p>
                  <div class="grid grid-cols-2 gap-2 pt-1 text-[11px]">
                    <div class="rounded-lg bg-white/90 border border-[#E5D3A3] px-2.5 py-1.5">
                      <span class="block text-slate-500 font-semibold">தமிழ் மாதம்</span>
                      <span class="font-extrabold text-[#0A2463]">${escapeHtml(almanac.tamilSolar.monthTa)} ${pad2(almanac.tamilSolar.approxDay)}</span>
                    </div>
                    <div class="rounded-lg bg-white/90 border border-[#E5D3A3] px-2.5 py-1.5">
                      <span class="block text-slate-500 font-semibold">ஆண்டு</span>
                      <span class="font-extrabold text-[#0A2463] tabular-nums">${activeInfo.year} (தி.ஆ ${almanac.tamilSolar.thiruvalluvarYear})</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Right 7 Cols: Today's Special Highlight + Lunar Almanac Widget -->
            <div class="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-4 bg-white">
              <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div class="space-y-2 min-w-0">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="text-[11px] font-extrabold text-[#0A2463] bg-[#EEF3FB] border border-[#C7D6F2] px-2.5 py-0.5 rounded-md">
                      ${escapeHtml(almanac.importantDayCategory)}
                    </span>
                    <span class="text-[11px] font-bold text-[#8A6818] tabular-nums">
                      ${escapeHtml(almanac.lunar.phaseTa)} · ${escapeHtml(almanac.lunar.tithiTa)}
                    </span>
                  </div>
                  <h3 class="text-lg sm:text-xl font-extrabold text-[#06163D] leading-snug">
                    ${escapeHtml(shownHighlight)}
                  </h3>
                  <p class="text-xs sm:text-[13.5px] text-slate-700 leading-relaxed">
                    ${escapeHtml(
                      activeEntry?.importantDay
                        ? activeEntry.importantDay
                        : almanac.importantDayDetails,
                    )}
                  </p>
                </div>

                <!-- Compact Moon Phase Crest -->
                <div class="rounded-2xl bg-[#071A46] text-white border border-[#D4AF37]/75 px-3.5 py-3 flex items-center gap-3 shrink-0 self-start">
                  ${almanac.lunar.iconSvg}
                  <div class="text-xs leading-tight space-y-0.5">
                    <p class="font-extrabold text-[#F3E5AB]">${escapeHtml(almanac.lunar.isWaxing ? 'வளர்பிறை' : 'தேய்பிறை')}</p>
                    <p class="font-bold text-white">${escapeHtml(almanac.lunar.tithiTa)}</p>
                    <p class="text-[11px] text-[#CBD9F5] tabular-nums">ஒளி: ${almanac.lunar.illuminationPct}%</p>
                  </div>
                </div>
              </div>

              <div class="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  data-cal-open-hd="1"
                  data-hd-title="${escapeHtml(shownHighlight)}"
                  data-hd-sub="${escapeHtml(activeInfo.fullTamilDate)} · ${escapeHtml(activeInfo.tamilWeekday)}"
                  data-hd-note="${escapeHtml(`${shownNote}\n\nநினைவூட்டல்: ${shownReminder}`)}"
                  data-hd-src="${escapeHtml(featureVisualSrc)}"
                  ${featureVisualId ? `data-hd-id="${escapeHtml(featureVisualId)}"` : ''}
                  class="inline-flex items-center gap-1.5 text-[#0A2463] hover:text-[#103488] font-extrabold underline cursor-pointer"
                >
                  <i class="fa-solid fa-image text-xs text-[#B8891E]" aria-hidden="true"></i>
                  <span>${escapeHtml(featureVisualCaption)} — HD படம் காண்க</span>
                </button>
                <span class="text-[11px] font-semibold text-slate-500">
                  <i class="fa-solid fa-lock text-[#B8891E] mr-1" aria-hidden="true"></i>
                  நிரந்தர தானியங்கி நாட்காட்டி
                </span>
              </div>
            </div>
          </div>

          <!-- 3. FOUR STRUCTURED CALENDAR POSTER CARDS -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">

            <!-- CARD 1: அன்றைய முக்கிய செய்திகள் (Strictly NON-POLITICAL: Education, GK, Science, Sports, Key Events) -->
            <article class="rounded-2xl bg-white border border-[#D4DFEE] shadow-xs overflow-hidden flex flex-col">
              <div class="bg-gradient-to-r from-[#06163D] to-[#0E3178] px-4 sm:px-5 py-3.5 border-b border-[#D4AF37]/60 flex items-center justify-between gap-2">
                <div>
                  <h3 class="text-sm sm:text-base font-extrabold text-white flex items-center gap-2">
                    <i class="fa-solid fa-newspaper text-[#F3E5AB]" aria-hidden="true"></i>
                    <span>1. அன்றைய முக்கிய செய்திகள்</span>
                  </h3>
                  <p class="text-[11px] text-[#DCE6FA] mt-0.5">
                    கல்வி · பொது அறிவு · அறிவியல் · விளையாட்டு · முக்கிய நிகழ்வுகள்
                  </p>
                </div>
                <span class="text-[10.5px] font-bold text-[#06163D] bg-[#F3E5AB] px-2 py-0.5 rounded shrink-0">
                  அரசியல் சாராதது
                </span>
              </div>
              <div class="p-4 sm:p-5 space-y-2.5 flex-1">
                ${newsCardItems
                  .map(
                    (item) => `
                      <div class="rounded-xl bg-[#F9FBFF] border border-[#E3EBF6] px-3.5 py-2.5 space-y-1">
                        <span class="inline-block text-[10.5px] font-extrabold px-2 py-0.5 rounded border ${getNewsBadgeClass(item.category)}">
                          ${escapeHtml(item.category)}
                        </span>
                        <p class="text-xs sm:text-[13px] text-slate-800 leading-relaxed font-medium">
                          ${escapeHtml(item.text)}
                        </p>
                      </div>
                    `,
                  )
                  .join('')}
              </div>
            </article>

            <!-- CARD 2: நல்ல நேரம் (Good Timings & Auspicious Panchangam + Avoidable Timings) -->
            <article class="rounded-2xl bg-white border border-[#BFE2CD] shadow-xs overflow-hidden flex flex-col">
              <div class="bg-gradient-to-r from-[#14532D] to-[#166534] px-4 sm:px-5 py-3.5 border-b border-[#86EFAC]/50 flex items-center justify-between gap-2">
                <div>
                  <h3 class="text-sm sm:text-base font-extrabold text-white flex items-center gap-2">
                    <i class="fa-solid fa-clock text-[#FDE68A]" aria-hidden="true"></i>
                    <span>2. நல்ல நேரம்</span>
                  </h3>
                  <p class="text-[11px] text-emerald-100 mt-0.5">
                    ${escapeHtml(activeInfo.tamilWeekday)} சுப நேர அட்டவணை &amp; பஞ்சாங்க நேரங்கள்
                  </p>
                </div>
                <span class="text-[10.5px] font-english font-bold text-[#14532D] bg-emerald-100 px-2 py-0.5 rounded shrink-0">
                  Nalla Neram
                </span>
              </div>
              <div class="p-4 sm:p-5 space-y-3.5 flex-1 flex flex-col justify-between">
                ${
                  activeEntry?.nallaNeram
                    ? `
                      <div class="rounded-xl bg-[#F2FAF5] border border-[#BFE2CD] p-3.5">
                        <p class="text-xs font-extrabold text-[#14532D] mb-1">சிறப்பு நல்ல நேரம் (Admin):</p>
                        <p class="text-xs sm:text-[13px] font-semibold text-[#14532D] leading-relaxed whitespace-pre-line tabular-nums">${escapeHtml(activeEntry.nallaNeram)}</p>
                      </div>
                    `
                    : `
                      <dl class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-[13px]">
                        <div class="rounded-xl bg-[#F2FAF5] border border-[#C6E8D3] px-3.5 py-2.5">
                          <dt class="text-[11px] font-bold text-slate-600">நல்ல நேரம் — காலை</dt>
                          <dd class="font-extrabold text-[#14532D] text-sm tabular-nums mt-0.5">${escapeHtml(almanac.timings.nallaNeramMorning)}</dd>
                        </div>
                        <div class="rounded-xl bg-[#F2FAF5] border border-[#C6E8D3] px-3.5 py-2.5">
                          <dt class="text-[11px] font-bold text-slate-600">நல்ல நேரம் — மாலை</dt>
                          <dd class="font-extrabold text-[#14532D] text-sm tabular-nums mt-0.5">${escapeHtml(almanac.timings.nallaNeramEvening)}</dd>
                        </div>
                        <div class="rounded-xl bg-[#FFF9EC] border border-[#E8D09A] px-3.5 py-2.5">
                          <dt class="text-[11px] font-bold text-slate-600">கௌரி நல்ல நேரம் (காலை / மாலை)</dt>
                          <dd class="font-extrabold text-[#714D08] text-xs tabular-nums mt-0.5">${escapeHtml(almanac.timings.gowriMorning)} · ${escapeHtml(almanac.timings.gowriEvening)}</dd>
                        </div>
                        <div class="rounded-xl bg-[#FFF9EC] border border-[#E8D09A] px-3.5 py-2.5">
                          <dt class="text-[11px] font-bold text-slate-600">அபிஜித் / பிரம்ம முகூர்த்தம்</dt>
                          <dd class="font-extrabold text-[#0A2463] text-xs tabular-nums mt-0.5">${escapeHtml(almanac.timings.abhijitSuba)} · ${escapeHtml(almanac.timings.brahmaMuhurtham)}</dd>
                        </div>
                      </dl>
                    `
                }

                <!-- Avoidable Timings Reference Box -->
                <div class="rounded-xl bg-[#FEF5F5] border border-[#F3C6C6] p-3.5 space-y-2">
                  <p class="text-[11px] font-extrabold text-[#7F1D1D]">தவிர்க்க வேண்டிய நேரங்கள் (ராகு · எமகண்டம் · குளிகை)</p>
                  ${
                    activeEntry?.kettaNeram
                      ? `<p class="text-xs font-semibold text-[#7F1D1D] whitespace-pre-line tabular-nums">${escapeHtml(activeEntry.kettaNeram)}</p>`
                      : `
                        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                          <div class="bg-white/90 rounded-lg px-2.5 py-1.5 border border-[#F6D5D5]">
                            <span class="block text-[10.5px] font-bold text-slate-500">ராகு காலம்</span>
                            <span class="font-extrabold text-[#991B1B] tabular-nums">${escapeHtml(almanac.timings.rahuKalam)}</span>
                          </div>
                          <div class="bg-white/90 rounded-lg px-2.5 py-1.5 border border-[#F6D5D5]">
                            <span class="block text-[10.5px] font-bold text-slate-500">எமகண்டம்</span>
                            <span class="font-extrabold text-[#991B1B] tabular-nums">${escapeHtml(almanac.timings.yamagandam)}</span>
                          </div>
                          <div class="bg-white/90 rounded-lg px-2.5 py-1.5 border border-[#F6D5D5]">
                            <span class="block text-[10.5px] font-bold text-slate-500">குளிகை</span>
                            <span class="font-extrabold text-[#7F1D1D] tabular-nums">${escapeHtml(almanac.timings.kuligai)}</span>
                          </div>
                        </div>
                      `
                  }
                </div>
              </div>
            </article>

            <!-- CARD 3: அனைத்து மதப் பண்டிகைகள் மற்றும் விவரங்கள் (Hindu, Muslim, Christian & General Details) -->
            <article class="rounded-2xl bg-white border border-[#E8D09A] shadow-xs overflow-hidden flex flex-col">
              <div class="bg-gradient-to-r from-[#7C3A08] to-[#9A4A0B] px-4 sm:px-5 py-3.5 border-b border-[#F3E5AB]/50 flex items-center justify-between gap-2">
                <div>
                  <h3 class="text-sm sm:text-base font-extrabold text-white flex items-center gap-2">
                    <i class="fa-solid fa-star-and-crescent text-[#F3E5AB]" aria-hidden="true"></i>
                    <span>3. அனைத்து மதப் பண்டிகைகள் மற்றும் விவரங்கள்</span>
                  </h3>
                  <p class="text-[11px] text-amber-100 mt-0.5">
                    இந்து · இஸ்லாமிய · கிறிஸ்தவப் பண்டிகைகள் &amp; கல்வி சிறப்பு நாட்கள்
                  </p>
                </div>
              </div>
              <div class="p-4 sm:p-5 space-y-3 flex-1">
                ${
                  activeFestAll.length > 0
                    ? `
                      <div class="space-y-2">
                        ${activeFestAll
                          .map((f) => {
                            const tr = TRADITION_LABELS[f.tradition];
                            return `
                              <div class="rounded-xl bg-[#FFF8E7] border border-[#D4AF37] px-3.5 py-2.5 space-y-1">
                                <p class="text-[11px] font-extrabold ${getTraditionAccentText(f.tradition)}">${escapeHtml(tr.ta)} · இன்றைய விழா</p>
                                <p class="text-sm font-extrabold text-[#06163D]">${escapeHtml(f.name)}</p>
                                <p class="text-xs text-slate-700 leading-relaxed">${escapeHtml(f.significance)}</p>
                              </div>
                            `;
                          })
                          .join('')}
                      </div>
                    `
                    : ''
                }

                <div class="space-y-2">
                  <div class="rounded-xl bg-[#FFF9F2] border border-[#EED3B3] px-3.5 py-2.5">
                    <p class="text-[11px] font-extrabold text-[#9A4A0B]">இந்து விசேஷம் / குறிப்பு: ${escapeHtml(activeEntry?.hinduNote ? 'சிறப்புக் குறிப்பு' : almanac.faithNotes.hindu.badge)}</p>
                    <p class="text-xs text-slate-700 leading-relaxed mt-0.5">${escapeHtml(activeEntry?.hinduNote || almanac.faithNotes.hindu.text)}</p>
                  </div>
                  <div class="rounded-xl bg-[#F2FAF7] border border-[#BEE0D5] px-3.5 py-2.5">
                    <p class="text-[11px] font-extrabold text-[#0F5A4A]">இஸ்லாம் விசேஷம் / குறிப்பு: ${escapeHtml(activeEntry?.islamicNote ? 'சிறப்புக் குறிப்பு' : almanac.faithNotes.islamic.badge)} (${escapeHtml(hijriLabel)})</p>
                    <p class="text-xs text-slate-700 leading-relaxed mt-0.5">${escapeHtml(activeEntry?.islamicNote || almanac.faithNotes.islamic.text)}</p>
                  </div>
                  <div class="rounded-xl bg-[#F4F7FD] border border-[#C7D6F2] px-3.5 py-2.5">
                    <p class="text-[11px] font-extrabold text-[#1E3A8A]">கிறிஸ்தவ விசேஷம் / குறிப்பு: ${escapeHtml(activeEntry?.christianNote ? 'சிறப்புக் குறிப்பு' : almanac.faithNotes.christian.badge)}</p>
                    <p class="text-xs text-slate-700 leading-relaxed mt-0.5">${escapeHtml(activeEntry?.christianNote || almanac.faithNotes.christian.text)}</p>
                  </div>
                </div>

                ${
                  upcomingFestivals[0]
                    ? `
                      <div class="pt-2 border-t border-slate-100 text-[11.5px] text-slate-600 flex items-center justify-between gap-2">
                        <span class="truncate"><strong class="text-[#0A2463]">அடுத்த விழா:</strong> ${escapeHtml(upcomingFestivals[0].fest.name)}</span>
                        <span class="font-extrabold text-[#8A6818] shrink-0 tabular-nums">${escapeHtml(formatTamilMonthDay(upcomingFestivals[0].fest.monthDay))}</span>
                      </div>
                    `
                    : ''
                }
              </div>
            </article>

            <!-- CARD 4: பிற குறிப்புகள் (Other Notes, Academic Reminder & Lunar Summary) -->
            <article class="rounded-2xl bg-white border border-[#C7D6F2] shadow-xs overflow-hidden flex flex-col">
              <div class="bg-gradient-to-r from-[#1E3A8A] to-[#28489C] px-4 sm:px-5 py-3.5 border-b border-[#93C5FD]/50 flex items-center justify-between gap-2">
                <div>
                  <h3 class="text-sm sm:text-base font-extrabold text-white flex items-center gap-2">
                    <i class="fa-solid fa-book-open-reader text-[#F3E5AB]" aria-hidden="true"></i>
                    <span>4. பிற குறிப்புகள்</span>
                  </h3>
                  <p class="text-[11px] text-blue-100 mt-0.5">
                    கணிதக் கூடம் குறிப்பு · மாணவர் நினைவூட்டல் · வானியல் தகவல்
                  </p>
                </div>
              </div>
              <div class="p-4 sm:p-5 space-y-3 flex-1 flex flex-col justify-between">
                <div class="space-y-2.5">
                  <div class="rounded-xl bg-[#F8FAFE] border border-[#D4DFEE] p-3.5">
                    <p class="text-xs font-extrabold text-[#0A2463] mb-1">தினசரி கற்றல் குறிப்பு:</p>
                    <p class="text-xs sm:text-[13px] text-slate-700 leading-relaxed whitespace-pre-line">${escapeHtml(shownNote)}</p>
                  </div>
                  <div class="rounded-xl bg-[#FAF4E3] border border-[#D8C188] p-3.5">
                    <p class="text-xs font-extrabold text-[#714D08] mb-1">இன்றைய நினைவூட்டல்:</p>
                    <p class="text-xs sm:text-[13px] font-semibold text-[#1E3356] leading-relaxed whitespace-pre-line">${escapeHtml(shownReminder)}</p>
                  </div>
                  <div class="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
                    <p class="text-xs font-extrabold text-[#0A2463] mb-1">நிலவு &amp; வானியல் குறிப்பு (${escapeHtml(almanac.lunar.phaseEn)}):</p>
                    <p class="text-xs text-slate-700 leading-relaxed">${escapeHtml(activeEntry?.moonNote || almanac.lunar.summaryTa)}</p>
                  </div>
                </div>

                ${
                  resolvedKeyEvents.length > 0
                    ? `
                      <div class="pt-2 border-t border-slate-100 text-[11.5px] text-slate-600">
                        <strong class="text-[#0A2463]">கூடுதல் தகவல்:</strong> ${escapeHtml(resolvedKeyEvents[0])}
                      </div>
                    `
                    : ''
                }
              </div>
            </article>
          </div>

          <!-- 4. MANDATORY CREATOR ATTRIBUTION FOOTER ON THE SHEET -->
          <div class="rounded-2xl bg-gradient-to-r from-[#06163D] via-[#0A2463] to-[#06163D] border-2 border-[#D4AF37] px-4 sm:px-7 py-4 text-center shadow-md">
            <p class="text-xs sm:text-sm lg:text-[15px] font-extrabold text-[#F3E5AB] leading-relaxed">
              ${escapeHtml(CALENDAR_CREATOR_CREDIT)}
            </p>
          </div>

          <!-- 5. ONLY THE TWO REQUESTED BUTTONS BELOW THE POSTER -->
          <div class="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <a
              href="https://senthil-kanitha-koodam-1.ai.studio/"
              target="_blank"
              rel="noopener noreferrer"
              class="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-xl bg-[#0A2463] hover:bg-[#103488] border border-[#D4AF37] text-[#F3E5AB] text-sm font-extrabold shadow-md transition-all hover:scale-[1.02]"
            >
              <i class="fa-solid fa-globe text-base text-[#E5C158]" aria-hidden="true"></i>
              <span>செந்தில் கணித கூடம் இணையதளம்</span>
            </a>
            <a
              href="https://chat.whatsapp.com/CSvby7b0Q0V0G2cc1XIVj9"
              target="_blank"
              rel="noopener noreferrer"
              class="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 border border-emerald-400 text-white text-sm font-extrabold shadow-md transition-all hover:scale-[1.02]"
            >
              <i class="fa-brands fa-whatsapp text-lg" aria-hidden="true"></i>
              <span>WhatsApp குழுவில் இணைய</span>
            </a>
          </div>

          <!-- 5. Expandable Monthly Grid, Personalities & Upcoming Festivals Trigger Bar -->
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <p class="text-xs text-slate-600 font-medium">
              மாத வாரியான நாட்காட்டி, அனைத்து மத ஆளுமைகள் மற்றும் வரவிருக்கும் விழாக்களின் முழுப் பட்டியலைப் பார்க்க:
            </p>
            <button
              type="button"
              id="daily-calendar-toggle-btn"
              aria-expanded="${isExpanded ? 'true' : 'false'}"
              aria-controls="daily-calendar-drawer"
              class="whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A2463] hover:bg-[#103488] border border-[#D4AF37]/80 text-[#F3E5AB] text-xs font-extrabold shadow-sm transition-colors cursor-pointer"
            >
              <span id="daily-calendar-toggle-label">${isExpanded ? 'மாத நாட்காட்டி & ஆளுமைகள் பகுதியை மூடு' : 'மாத நாட்காட்டி, ஆளுமைகள் & வரவிருக்கும் விழாக்களைக் காண்க'}</span>
              <svg
                id="daily-calendar-chevron"
                viewBox="0 0 20 20"
                class="w-4 h-4 shrink-0 transition-transform duration-200"
                style="transform: ${isExpanded ? 'rotate(180deg)' : 'rotate(0deg)'};"
                fill="none"
                stroke="currentColor"
                stroke-width="2.4"
                aria-hidden="true"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M5 7.5L10 12.5L15 7.5"/>
              </svg>
            </button>
          </div>
        </div>

        <!-- Secondary Collapsible Drawer: Full Month Grid + Personalities + Upcoming Festivals -->
        <div
          id="daily-calendar-drawer"
          aria-hidden="${isExpanded ? 'false' : 'true'}"
          class="grid transition-[grid-template-rows] duration-300 ease-out"
          style="grid-template-rows: ${isExpanded ? '1fr' : '0fr'};"
        >
          <div class="overflow-hidden min-h-0">
            <div class="p-4 sm:p-6 lg:p-8 bg-[#FAF6EC]/70 border-t-2 border-[#E4D5B0] space-y-7">

              <!-- Interactive Perpetual Month & Year Grid + Spotlight Card -->
              <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                <div class="lg:col-span-5">
                  ${buildMonthGridHtml(state, todayInfo, activeInfo, gridMonth.year, gridMonth.monthIndex)}
                </div>

                <div class="lg:col-span-7 space-y-4">
                  <button
                    type="button"
                    data-cal-open-hd="1"
                    data-hd-title="${escapeHtml(shownHighlight)}"
                    data-hd-sub="${escapeHtml(activeInfo.fullTamilDate)} · ${escapeHtml(activeInfo.tamilWeekday)}"
                    data-hd-note="${escapeHtml(`${shownNote}\n\nநினைவூட்டல்: ${shownReminder}`)}"
                    data-hd-src="${escapeHtml(featureVisualSrc)}"
                    ${featureVisualId ? `data-hd-id="${escapeHtml(featureVisualId)}"` : ''}
                    class="group relative block w-full aspect-[16/9] rounded-2xl overflow-hidden border border-[#D8C59A] bg-[#06163D] shadow-md text-left cursor-pointer"
                  >
                    <img
                      ${featureVisualId ? `data-cal-hd-id="${escapeHtml(featureVisualId)}"` : ''}
                      src="${escapeHtml(featureVisualSrc)}"
                      alt="${escapeHtml(featureVisualCaption)}"
                      referrerpolicy="no-referrer"
                      class="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-300"
                    />
                    <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#040E27]/95 via-[#040E27]/55 to-transparent p-4 sm:p-5 space-y-1">
                      <p class="text-[11px] font-bold text-[#F3E5AB]">${escapeHtml(featureVisualCaption)}</p>
                      <p class="text-base sm:text-lg font-extrabold text-white leading-snug">${escapeHtml(shownHighlight)}</p>
                    </div>
                    <span class="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-[#06163D]/80 border border-[#D4AF37]/60 text-[#F3E5AB] text-[11px] font-bold">
                      HD முழுப் பார்வை
                    </span>
                  </button>
                </div>
              </div>

              <!-- Section 2: Important Personalities & Historical/Cultural Figures -->
              <div class="rounded-2xl bg-white border border-[#DFD2B2] overflow-hidden shadow-sm">
                <div class="bg-gradient-to-r from-[#0A2463] via-[#103488] to-[#0A2463] px-4 sm:px-6 py-4 border-b border-[#D4AF37]/50 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                  <div>
                    <h3 class="text-base sm:text-lg font-extrabold text-white">
                      முக்கிய ஆளுமைகள் <span class="text-xs sm:text-sm font-english font-semibold text-[#F3E5AB]">(Personalities &amp; Cultural Figures)</span>
                    </h3>
                    <p class="text-xs text-[#E8D59C] mt-0.5">
                      இந்து, இஸ்லாமிய, கிறிஸ்தவ பாரம்பரிய ஆளுமைகள் மற்றும் தமிழ் / இந்திய அறிஞர்கள் &amp; கல்வியாளர்கள்
                    </p>
                  </div>

                  <div class="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#06163D]/70 border border-[#D4AF37]/35">
                    ${(
                      [
                        ['ALL', 'அனைத்தும்'],
                        ['HINDU', 'இந்து'],
                        ['MUSLIM', 'இஸ்லாம்'],
                        ['CHRISTIAN', 'கிறிஸ்தவம்'],
                        ['SCHOLAR', 'அறிஞர்கள்'],
                      ] as const
                    )
                      .map(
                        ([key, lbl]) => `
                          <button
                            type="button"
                            data-pers-filter="${key}"
                            aria-pressed="${personalityFilter === key ? 'true' : 'false'}"
                            class="whitespace-nowrap shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                              personalityFilter === key
                                ? 'bg-[#D4AF37] text-[#06163D]'
                                : 'text-[#E6ECF8] hover:text-white hover:bg-white/10'
                            }"
                          >${lbl}</button>
                        `,
                      )
                      .join('')}
                  </div>
                </div>

                <div class="p-4 sm:p-6 bg-[#FFFDF9]">
                  ${personalitiesHtml}
                </div>
              </div>

              <!-- Section 3: Upcoming Festivals & Observances -->
              <div class="rounded-2xl bg-white border border-[#DFD2B2] overflow-hidden shadow-sm">
                <div class="bg-gradient-to-r from-[#0A2463] via-[#103488] to-[#0A2463] px-4 sm:px-6 py-4 border-b border-[#D4AF37]/50 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                  <div>
                    <h3 class="text-base sm:text-lg font-extrabold text-white">
                      வரவிருக்கும் பண்டிகைகள் &amp; சிறப்பு நாட்கள் <span class="text-xs sm:text-sm font-english font-semibold text-[#F3E5AB]">(Upcoming Festivals)</span>
                    </h3>
                    <p class="text-xs text-[#E8D59C] mt-0.5">
                      இந்து, இஸ்லாமிய, கிறிஸ்தவப் பெருவிழாக்கள் மற்றும் கல்வி சிறப்பு நாட்கள்
                    </p>
                  </div>

                  <div class="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#06163D]/70 border border-[#D4AF37]/35">
                    ${(
                      [
                        ['ALL', 'அனைத்தும்'],
                        ['HINDU', 'இந்து'],
                        ['MUSLIM', 'இஸ்லாம்'],
                        ['CHRISTIAN', 'கிறிஸ்தவம்'],
                        ['GENERAL', 'பொது & கல்வி'],
                      ] as const
                    )
                      .map(
                        ([key, lbl]) => `
                          <button
                            type="button"
                            data-fest-filter="${key}"
                            aria-pressed="${festivalFilter === key ? 'true' : 'false'}"
                            class="whitespace-nowrap shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                              festivalFilter === key
                                ? 'bg-[#D4AF37] text-[#06163D]'
                                : 'text-[#E6ECF8] hover:text-white hover:bg-white/10'
                            }"
                          >${lbl}</button>
                        `,
                      )
                      .join('')}
                  </div>
                </div>

                <div class="p-4 sm:p-6 space-y-4 bg-[#FFFDF9]">
                  ${upcomingFestHtml}
                </div>
              </div>

              <!-- Drawer Footer -->
              <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E6DAC0]">
                <p class="text-[11px] text-slate-600 font-medium">
                  கணினி / மொபைல் தேதிக்கேற்ப தினமும் நள்ளிரவு மற்றும் ஆண்டுதோறும் தானாகவே தேதிப் புதுப்பிப்பு நடைபெறும்.
                </p>
                <button
                  type="button"
                  data-cal-collapse-bottom="1"
                  class="whitespace-nowrap shrink-0 px-4 py-2 rounded-xl border border-[#D4C4A1] bg-white hover:bg-[#FAF5E8] text-[#0A2463] text-xs font-bold transition-colors cursor-pointer"
                >
                  மாத நாட்காட்டியை மூடு ↑
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  // Bind Poster & Drawer Events
  root.querySelector('#daily-calendar-toggle-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleFolder();
  });

  root.querySelectorAll<HTMLElement>('[data-open-cal-admin]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openCalendarAdmin();
    });
  });

  root.querySelector('#daily-cal-download-poster-btn')?.addEventListener('click', () => {
    void downloadCalendarSheetPoster({
      activeInfo,
      highlight: shownHighlight,
      newsLines: newsCardItems.map((n) => `${n.category}: ${n.text}`),
      nallaMorning: activeEntry?.nallaNeram || almanac.timings.nallaNeramMorning,
      nallaEvening: activeEntry?.nallaNeram ? 'பார்க்க' : almanac.timings.nallaNeramEvening,
      gowriMorning: almanac.timings.gowriMorning,
      rahuKalam: almanac.timings.rahuKalam,
      yamagandam: almanac.timings.yamagandam,
      festLines: [
        ...activeFestAll.map((f) => `${f.name}: ${f.significance}`),
        `இந்து: ${activeEntry?.hinduNote || almanac.faithNotes.hindu.badge}`,
        `இஸ்லாம்: ${activeEntry?.islamicNote || almanac.faithNotes.islamic.badge} (${hijriLabel})`,
        `கிறிஸ்தவம்: ${activeEntry?.christianNote || almanac.faithNotes.christian.badge}`,
      ],
      otherNoteLines: [
        shownNote,
        `நினைவூட்டல்: ${shownReminder}`,
        `நிலவு: ${almanac.lunar.phaseTa} (${almanac.lunar.tithiTa})`,
      ],
      hijriLabel,
      tamilSolarLabel,
    });
  });

  root.querySelector('#daily-cal-print-poster-btn')?.addEventListener('click', () => {
    window.print();
  });

  root.querySelectorAll<HTMLElement>('[data-cal-step-day]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const delta = Number(btn.getAttribute('data-cal-step-day') || 0);
      if (!delta) return;
      const nextKey = shiftDateKey(activeInfo, delta);
      selectedDateKey = nextKey === todayInfo.dateKey ? null : nextKey;
      const parsed = parseDateKey(nextKey);
      if (parsed) viewMonthYear = { year: parsed.year, monthIndex: parsed.monthIndex };
      renderFolder();
    });
  });

  root.querySelector('[data-cal-collapse-bottom]')?.addEventListener('click', () => {
    isExpanded = false;
    syncExpandDom();
    document.getElementById('daily-calendar-folder-section')?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
    });
  });

  root.querySelector('[data-cal-prev-month]')?.addEventListener('click', () => {
    const cur = viewMonthYear ?? { year: activeInfo.year, monthIndex: activeInfo.monthIndex };
    const prevMo = cur.monthIndex === 0 ? 11 : cur.monthIndex - 1;
    const prevYr = cur.monthIndex === 0 ? cur.year - 1 : cur.year;
    viewMonthYear = { year: prevYr, monthIndex: prevMo };
    renderFolder();
  });

  root.querySelector('[data-cal-next-month]')?.addEventListener('click', () => {
    const cur = viewMonthYear ?? { year: activeInfo.year, monthIndex: activeInfo.monthIndex };
    const nextMo = cur.monthIndex === 11 ? 0 : cur.monthIndex + 1;
    const nextYr = cur.monthIndex === 11 ? cur.year + 1 : cur.year;
    viewMonthYear = { year: nextYr, monthIndex: nextMo };
    renderFolder();
  });

  root.querySelectorAll<HTMLElement>('[data-cal-pick-date]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-cal-pick-date');
      if (key) {
        selectedDateKey = key === todayInfo.dateKey ? null : key;
        const parsed = parseDateKey(key);
        if (parsed) viewMonthYear = { year: parsed.year, monthIndex: parsed.monthIndex };
        renderFolder();
      }
    });
  });

  root.querySelectorAll<HTMLElement>('[data-cal-jump-today]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedDateKey = null;
      viewMonthYear = null;
      renderFolder();
    });
  });

  root.querySelectorAll<HTMLElement>('[data-pers-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-pers-filter') as 'ALL' | CalendarTraditionKey;
      if (val) {
        personalityFilter = val;
        renderFolder();
      }
    });
  });

  root.querySelectorAll<HTMLElement>('[data-fest-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-fest-filter') as 'ALL' | FestivalTraditionKey;
      if (val) {
        festivalFilter = val;
        renderFolder();
      }
    });
  });

  root.querySelectorAll<HTMLElement>('[data-cal-open-hd]').forEach((btn) => {
    btn.addEventListener('click', () => {
      void openHdLightbox({
        title: btn.getAttribute('data-hd-title') || 'தினசரி காலண்டர்',
        subtitle: btn.getAttribute('data-hd-sub') || '',
        note: btn.getAttribute('data-hd-note') || '',
        src: btn.getAttribute('data-hd-src') || crownVisualSrc,
        hdId: btn.getAttribute('data-hd-id') || undefined,
      });
    });
  });

  void hydrateHdImages(root);
}

// --- Admin Panel Renderer (Strictly Gated by Existing Admin PIN) ---
function ensureAdminMutationAllowed(): boolean {
  if (!isAdminUnlocked()) {
    window.openSkkAdminPinModal?.(true);
    renderAdminManager();
    return false;
  }
  return true;
}

function renderAdminManager(): void {
  const mount = document.getElementById('admin-daily-calendar-mount');
  if (!mount) return;

  if (!isAdminUnlocked()) {
    mount.innerHTML = `
      <div id="admin-daily-calendar-card" class="rounded-2xl border-2 border-[#D8C59A] bg-[#FAF6EC] overflow-hidden shadow-sm p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="space-y-1">
          <div class="inline-flex items-center gap-2 text-xs font-extrabold text-[#8A6818]">
            <i class="fa-solid fa-lock" aria-hidden="true"></i>
            <span>பார்வையாளர்களுக்கு மாற்றம் பூட்டப்பட்டுள்ளது (Locked Read-Only)</span>
          </div>
          <h4 class="text-sm sm:text-base font-extrabold text-[#0A2463]">
            தினசரி காலண்டர் — Admin PIN பாதுகாப்பு
          </h4>
          <p class="text-xs text-slate-600 leading-relaxed">
            நாட்காட்டியின் தேதி, நேரங்கள் மற்றும் குறிப்புகளைப் பார்வையாளர்கள் மாற்றவோ நீக்கவோ முடியாது. திருத்தங்கள் செய்ய Admin PIN உள்ளிட்டுத் திறக்கவும்.
          </p>
        </div>
        <button
          type="button"
          id="admin-cal-unlock-pin-btn"
          class="whitespace-nowrap shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0A2463] hover:bg-[#103488] text-[#F3E5AB] text-xs font-extrabold shadow-sm transition-colors cursor-pointer"
        >
          <i class="fa-solid fa-key" aria-hidden="true"></i>
          <span>Admin PIN உள்ளிட்டுத் திறக்க</span>
        </button>
      </div>
    `;
    mount.querySelector('#admin-cal-unlock-pin-btn')?.addEventListener('click', () => {
      window.openSkkAdminPinModal?.(true);
    });
    return;
  }

  const state = loadState();
  const todayInfo = getEffectiveToday(state);
  if (!entryDateVal) entryDateVal = todayInfo.dateKey;
  if (!persMonthDayVal) persMonthDayVal = todayInfo.monthDayKey;
  if (!festMonthDayVal) festMonthDayVal = todayInfo.monthDayKey;

  const feedbackBanner = adminFeedback
    ? `
      <div role="status" class="rounded-xl px-3.5 py-2 text-xs font-bold ${
        adminFeedbackTone === 'error'
          ? 'bg-red-50 border border-red-200 text-red-700'
          : 'bg-emerald-50 border border-emerald-200 text-emerald-800'
      }">
        ${escapeHtml(adminFeedback)}
      </div>
    `
    : '';

  let tabBodyHtml = '';

  if (activeAdminTab === 'SETTINGS') {
    const hasCustomBanner = Boolean(state.bannerVisualId || state.bannerDataUrl);
    tabBodyHtml = `
      <div class="space-y-4">
        <!-- Custom HD Sheet Crown Artwork Upload -->
        <div class="bg-white rounded-xl border border-[#E4D7B9] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0">
            <img
              ${state.bannerVisualId ? `data-cal-hd-id="${escapeHtml(state.bannerVisualId)}"` : ''}
              src="${escapeHtml(state.bannerDataUrl || dailySheetCrownUrl)}"
              alt="தினசரி காலண்டர் தாள் படம் முன்னோட்டம்"
              referrerpolicy="no-referrer"
              class="w-24 h-14 rounded-lg object-cover border border-[#D8C59A] shrink-0 bg-[#06163D]"
            />
            <div class="min-w-0">
              <p class="text-xs font-extrabold text-[#0A2463]">நாட்காட்டித் தாள் HD முகப்புப் படம் (Calendar Sheet Artwork)</p>
              <p class="text-[11px] text-slate-600 truncate">${hasCustomBanner ? escapeHtml(state.bannerName || 'தனிப்பயன் HD தாள் படம்') : 'இயல்புநிலை தினசரி காலண்டர் தாள் வடிவமைப்பு'}</p>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <label class="whitespace-nowrap shrink-0 cursor-pointer px-3 py-1.5 rounded-lg bg-[#0A2463] hover:bg-[#103488] text-[#F3E5AB] text-xs font-bold">
              HD படம் பதிவேற்று
              <input id="admin-cal-banner-upload" type="file" accept="image/*" class="hidden" />
            </label>
            ${
              hasCustomBanner
                ? `<button type="button" id="admin-cal-banner-reset" class="whitespace-nowrap shrink-0 px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 text-slate-700 text-xs font-bold">இயல்புநிலை</button>`
                : ''
            }
          </div>
        </div>

        <form id="admin-cal-settings-form" class="bg-white rounded-xl border border-[#E4D7B9] p-4 space-y-3">
          <div class="rounded-lg bg-[#EEF3FB] border border-[#C7D6F2] px-3 py-2 text-[11px] font-semibold text-[#0A2463]">
            குறிப்பு: பொதுப் பார்வையாளர்களுக்கு எப்போதும் தானியங்கி நிகழ்நேரத் தேதி &amp; பல ஆண்டுப் புதுப்பிப்பே காண்பிக்கப்படும். "நிலையான ஆண்டு" என்பது Admin முன்னோட்டத்திற்கு மட்டுமே பொருந்தும்.
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="space-y-1">
              <label for="admin-cal-year-mode" class="block text-xs font-bold text-[#0A2463]">ஆண்டு காட்சி முறை (Year Mode)</label>
              <select id="admin-cal-year-mode" class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-[#0A2463]">
                <option value="auto" ${state.yearMode === 'auto' ? 'selected' : ''}>தானியங்கி கணினி தேதி &amp; ஆண்டு (Auto System Date)</option>
                <option value="fixed" ${state.yearMode === 'fixed' ? 'selected' : ''}>நிலையான ஆண்டு — Admin முன்னோட்டம் (Fixed Year)</option>
              </select>
            </div>
            <div class="space-y-1">
              <label for="admin-cal-fixed-year" class="block text-xs font-bold text-[#0A2463]">நிலையான ஆண்டு எண் (Fixed Year)</label>
              <input id="admin-cal-fixed-year" type="number" min="2020" max="2100" value="${state.fixedYear}" class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold tabular-nums text-slate-900" />
            </div>
          </div>

          <div class="space-y-1">
            <label for="admin-cal-default-highlight" class="block text-xs font-bold text-[#0A2463]">இயல்புநிலை இன்றைய சிறப்பு (Default Highlight)</label>
            <input id="admin-cal-default-highlight" type="text" value="${escapeHtml(state.defaultHighlight)}" class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900" />
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="space-y-1">
              <label for="admin-cal-default-note" class="block text-xs font-bold text-[#0A2463]">இயல்புநிலை தினசரி குறிப்பு (Default Note)</label>
              <textarea id="admin-cal-default-note" rows="2" class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900">${escapeHtml(state.defaultNote)}</textarea>
            </div>
            <div class="space-y-1">
              <label for="admin-cal-default-reminder" class="block text-xs font-bold text-[#0A2463]">இயல்புநிலை நினைவூட்டல் (Default Reminder)</label>
              <textarea id="admin-cal-default-reminder" rows="2" class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900">${escapeHtml(state.defaultReminder)}</textarea>
            </div>
          </div>

          ${feedbackBanner}

          <div class="flex justify-end">
            <button type="submit" class="whitespace-nowrap shrink-0 px-5 py-2 rounded-xl bg-[#0A2463] hover:bg-[#103488] text-[#F3E5AB] text-xs font-extrabold">அமைப்புகளைச் சேமி</button>
          </div>
        </form>
      </div>
    `;
  } else if (activeAdminTab === 'NOTES') {
    const sorted = [...state.entries].sort((a, b) => b.dateKey.localeCompare(a.dateKey));
    tabBodyHtml = `
      <div class="space-y-4">
        <form id="admin-cal-entry-form" class="bg-white rounded-xl border border-[#E4D7B9] p-4 space-y-3.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h5 class="text-xs sm:text-sm font-extrabold text-[#0A2463]">${editingEntryId ? 'தினசரி குறிப்பு & பஞ்சாங்க விவரங்களைத் திருத்துக' : '+ குறிப்பிட்ட தேதிக்கான குறிப்பு, நேரங்கள் & மதக் குறிப்புகள் சேர்'}</h5>
            <div class="flex items-center gap-2">
              <button type="button" id="admin-cal-prefill-almanac" class="whitespace-nowrap shrink-0 px-2.5 py-1 rounded-lg bg-[#FAF3E1] hover:bg-[#F3E4BE] border border-[#DFC996] text-[#714D08] text-[11px] font-extrabold transition-colors">
                தானியங்கி விவரங்களை நிரப்பு
              </button>
              ${editingEntryId ? `<button type="button" id="admin-cal-entry-cancel" class="text-xs font-bold text-slate-600 underline">ரத்து</button>` : ''}
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div class="space-y-1">
              <label for="adm-en-date" class="block text-xs font-bold text-[#0A2463]">தேதி *</label>
              <input id="adm-en-date" type="date" required value="${escapeHtml(entryDateVal)}" class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold tabular-nums" />
            </div>
            <div class="space-y-1 sm:col-span-2">
              <label for="adm-en-hi" class="block text-xs font-bold text-[#0A2463]">இன்றைய சிறப்புத் தலைப்பு (விருப்பம்)</label>
              <input id="adm-en-hi" type="text" value="${escapeHtml(entryHighlightVal)}" placeholder="சிறப்புத் தலைப்பு (காலியாக விட்டால் அன்றைய தானியங்கித் தலைப்பு சேமிக்கப்படும்)..." class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </div>
          </div>

          <!-- Dedicated Prominent Date-wise Faith Notes Box (Hindu, Christian, Islamic) -->
          <div class="rounded-xl bg-white border border-[#D8C59A] p-3.5 space-y-3">
            <p class="text-xs font-extrabold text-[#0A2463]">
              தேதிவாரி மதக் குறிப்புகள் — இந்து, கிறிஸ்தவ &amp; இஸ்லாம் (காலியாக விட்டால் அன்றைய தானியங்கி நல்வாழ்த்துக் குறிப்பு காட்டும்)
            </p>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div class="space-y-1">
                <label for="adm-en-hindu" class="block text-xs font-bold text-[#9A4A0B]">1. இந்து விசேஷம் / குறிப்பு</label>
                <textarea id="adm-en-hindu" rows="3" placeholder="விரதம் / திருநாள் / ஆன்மிக குறிப்பு..." class="w-full rounded-xl border border-[#EED3B3] bg-[#FFFDF9] px-3 py-2 text-xs">${escapeHtml(entryHinduNoteVal)}</textarea>
              </div>
              <div class="space-y-1">
                <label for="adm-en-christian" class="block text-xs font-bold text-[#1E3A8A]">2. கிறிஸ்தவ விசேஷம் / குறிப்பு</label>
                <textarea id="adm-en-christian" rows="3" placeholder="திருநாள் / ஆராதனை / அமைதிச் சிந்தனை..." class="w-full rounded-xl border border-[#C7D6F2] bg-[#FAFBFD] px-3 py-2 text-xs">${escapeHtml(entryChristianNoteVal)}</textarea>
              </div>
              <div class="space-y-1">
                <label for="adm-en-islamic" class="block text-xs font-bold text-[#0F5A4A]">3. இஸ்லாம் விசேஷம் / குறிப்பு</label>
                <textarea id="adm-en-islamic" rows="3" placeholder="பெருநாள் / ஹிஜ்ரி / ஜும்ஆ / நற்சிந்தனை..." class="w-full rounded-xl border border-[#BEE0D5] bg-[#F8FCFA] px-3 py-2 text-xs">${escapeHtml(entryIslamicNoteVal)}</textarea>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="space-y-1">
              <label for="adm-en-note" class="block text-xs font-bold text-[#0A2463]">தினசரி குறிப்பு</label>
              <textarea id="adm-en-note" rows="2" class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">${escapeHtml(entryNoteVal)}</textarea>
            </div>
            <div class="space-y-1">
              <label for="adm-en-rem" class="block text-xs font-bold text-[#0A2463]">நினைவூட்டல்</label>
              <textarea id="adm-en-rem" rows="2" class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">${escapeHtml(entryReminderVal)}</textarea>
            </div>
          </div>

          <!-- Optional Detailed Almanac Overrides -->
          <div class="rounded-xl bg-[#FAF7EF] border border-[#E5D7B6] p-3.5 space-y-3">
            <p class="text-[11px] font-extrabold text-[#0A2463]">
              கூடுதல் நாள் விவரங்கள் — நேரங்கள், நிலவு &amp; நிகழ்வுகள் (விருப்பத்திற்கேற்ப திருத்தலாம்)
            </p>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div class="space-y-1">
                <label for="adm-en-impday" class="block text-xs font-bold text-[#0A2463]">முக்கிய தினம் &amp; சிறப்பு</label>
                <textarea id="adm-en-impday" rows="2" placeholder="முதல் வரி: தலைப்பு&#10;அடுத்த வரி: விளக்கம்..." class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm">${escapeHtml(entryImportantDayVal)}</textarea>
              </div>
              <div class="space-y-1">
                <label for="adm-en-moon" class="block text-xs font-bold text-[#0A2463]">நிலவு &amp; வானியல் குறிப்பு</label>
                <textarea id="adm-en-moon" rows="2" placeholder="அமாவாசை / பௌர்ணமி / வளர்பிறை குறிப்பு..." class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm">${escapeHtml(entryMoonNoteVal)}</textarea>
              </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div class="space-y-1">
                <label for="adm-en-nalla" class="block text-xs font-bold text-[#14532D]">நல்ல நேரம் (Nalla Neram)</label>
                <textarea id="adm-en-nalla" rows="2" placeholder="காலை 7:30 – 8:30&#10;மாலை 4:30 – 5:30" class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs tabular-nums">${escapeHtml(entryNallaNeramVal)}</textarea>
              </div>
              <div class="space-y-1">
                <label for="adm-en-ketta" class="block text-xs font-bold text-[#991B1B]">கெட்ட நேரம் (ராகு / எம / குளிகை)</label>
                <textarea id="adm-en-ketta" rows="2" placeholder="ராகு காலம்: ...&#10;எமகண்டம்: ...&#10;குளிகை: ..." class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs tabular-nums">${escapeHtml(entryKettaNeramVal)}</textarea>
              </div>
              <div class="space-y-1">
                <label for="adm-en-othergood" class="block text-xs font-bold text-[#714D08]">மற்ற நல்ல நேரங்கள் (கௌரி / சுப)</label>
                <textarea id="adm-en-othergood" rows="2" placeholder="கௌரி காலை: ...&#10;கௌரி மாலை: ..." class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs tabular-nums">${escapeHtml(entryOtherGoodTimingsVal)}</textarea>
              </div>
            </div>
            <div class="space-y-1">
              <label for="adm-en-events" class="block text-xs font-bold text-[#0A2463]">முக்கிய நிகழ்வுகள் &amp; பொது அறிவிப்புகள் (ஒவ்வொரு வரியிலும் ஒரு நிகழ்வு)</label>
              <textarea id="adm-en-events" rows="2" placeholder="நிகழ்வு 1...&#10;நிகழ்வு 2..." class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm">${escapeHtml(entryKeyEventsVal)}</textarea>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2.5">
            <label class="whitespace-nowrap shrink-0 cursor-pointer px-3 py-1.5 rounded-lg bg-[#EEF3FB] hover:bg-[#DCE7F9] text-[#0A2463] text-xs font-bold">
              HD படம் இணை (Optional)
              <input id="adm-en-file" type="file" accept="image/*" class="hidden" />
            </label>
            ${
              stagedEntryVisual
                ? `<span class="text-xs font-semibold text-[#0A2463] truncate max-w-[180px]">${escapeHtml(stagedEntryVisual.name)}</span>
                   <button type="button" id="adm-en-clear-file" class="text-xs font-bold text-red-700 underline">நீக்கு</button>`
                : ''
            }
          </div>
          ${feedbackBanner}
          <div class="flex justify-end">
            <button type="submit" class="whitespace-nowrap shrink-0 px-5 py-2 rounded-xl bg-[#0A2463] hover:bg-[#103488] text-[#F3E5AB] text-xs font-extrabold">${editingEntryId ? 'மாற்றங்களைச் சேமி' : '+ தேதிவாரிக் குறிப்பு சேர்'}</button>
          </div>
        </form>

        <div class="space-y-2 max-h-60 overflow-y-auto pr-1">
          ${sorted
            .map((e) => {
              const confirmDel = pendingDeleteEntryId === e.id;
              const faithTags = [
                e.hinduNote ? 'இந்து' : '',
                e.christianNote ? 'கிறிஸ்தவம்' : '',
                e.islamicNote ? 'இஸ்லாம்' : '',
              ].filter(Boolean);
              return `
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-white border border-slate-200">
                  <div class="min-w-0">
                    <div class="flex flex-wrap items-center gap-2">
                      <p class="text-xs font-extrabold text-[#8A6818] tabular-nums">${escapeHtml(e.dateKey)}</p>
                      ${
                        faithTags.length > 0
                          ? `<span class="text-[10.5px] font-bold text-[#0A2463] bg-[#EEF3FB] px-2 py-0.5 rounded-md">${escapeHtml(faithTags.join(' · '))}</span>`
                          : ''
                      }
                    </div>
                    <p class="text-sm font-bold text-[#0A2463] truncate">${escapeHtml(e.highlight)}</p>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <button type="button" data-en-edit="${escapeHtml(e.id)}" class="px-3 py-1.5 rounded-lg bg-[#EEF3FB] text-[#0A2463] text-xs font-bold">திருத்து</button>
                    ${
                      confirmDel
                        ? `<button type="button" data-en-confirm-del="${escapeHtml(e.id)}" class="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold">உறுதி</button>
                           <button type="button" data-en-cancel-del="1" class="px-2.5 py-1.5 rounded-lg bg-slate-200 text-slate-700 text-xs font-bold">ரத்து</button>`
                        : `<button type="button" data-en-del="${escapeHtml(e.id)}" class="px-3 py-1.5 rounded-lg bg-red-50 text-red-700 text-xs font-bold">நீக்கு</button>`
                    }
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>
    `;
  } else if (activeAdminTab === 'PERSONALITIES') {
    const sortedP = [...state.personalities].sort((a, b) => a.monthDay.localeCompare(b.monthDay));
    tabBodyHtml = `
      <div class="space-y-4">
        <form id="admin-cal-pers-form" class="bg-white rounded-xl border border-[#E4D7B9] p-4 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <h5 class="text-xs sm:text-sm font-extrabold text-[#0A2463]">${editingPersId ? 'ஆளுமைப் பதிவைத் திருத்துக' : '+ புதிய ஆளுமை (இந்து / இஸ்லாம் / கிறிஸ்தவம் / அறிஞர்) சேர்'}</h5>
            ${editingPersId ? `<button type="button" id="admin-pers-cancel" class="text-xs font-bold text-slate-600 underline">ரத்து</button>` : ''}
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div class="space-y-1">
              <label for="adm-p-mmdd" class="block text-xs font-bold text-[#0A2463]">மாதம்-தேதி (MM-DD) *</label>
              <input id="adm-p-mmdd" type="text" required value="${escapeHtml(persMonthDayVal)}" placeholder="12-22" class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold tabular-nums" />
            </div>
            <div class="space-y-1">
              <label for="adm-p-trad" class="block text-xs font-bold text-[#0A2463]">பாரம்பரியம் (Tradition) *</label>
              <select id="adm-p-trad" class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-[#0A2463]">
                <option value="HINDU" ${persTraditionVal === 'HINDU' ? 'selected' : ''}>இந்து பாரம்பரியம்</option>
                <option value="MUSLIM" ${persTraditionVal === 'MUSLIM' ? 'selected' : ''}>இஸ்லாமிய பாரம்பரியம்</option>
                <option value="CHRISTIAN" ${persTraditionVal === 'CHRISTIAN' ? 'selected' : ''}>கிறிஸ்தவ பாரம்பரியம்</option>
                <option value="SCHOLAR" ${persTraditionVal === 'SCHOLAR' ? 'selected' : ''}>தமிழ் &amp; இந்திய அறிஞர்</option>
              </select>
            </div>
            <div class="space-y-1">
              <label for="adm-p-name" class="block text-xs font-bold text-[#0A2463]">பெயர் (Name) *</label>
              <input id="adm-p-name" type="text" required value="${escapeHtml(persNameVal)}" placeholder="ஆளுமையின் பெயர்..." class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="space-y-1">
              <label for="adm-p-ctx" class="block text-xs font-bold text-[#0A2463]">அறிமுகம் / சிறப்பு (Context)</label>
              <input id="adm-p-ctx" type="text" value="${escapeHtml(persContextVal)}" placeholder="எ.கா: தமிழ் கணித மேதை" class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div class="space-y-1">
              <label for="adm-p-note" class="block text-xs font-bold text-[#0A2463]">சுருக்கக் குறிப்பு (Brief Note) *</label>
              <input id="adm-p-note" type="text" required value="${escapeHtml(persNoteVal)}" placeholder="அவரின் பங்களிப்பு..." class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2.5">
            <label class="whitespace-nowrap shrink-0 cursor-pointer px-3 py-1.5 rounded-lg bg-[#EEF3FB] hover:bg-[#DCE7F9] text-[#0A2463] text-xs font-bold">
              HD படம் பதிவேற்று (Optional)
              <input id="adm-p-file" type="file" accept="image/*" class="hidden" />
            </label>
            ${
              stagedPersVisual
                ? `<span class="text-xs font-semibold text-[#0A2463] truncate max-w-[180px]">${escapeHtml(stagedPersVisual.name)}</span>
                   <button type="button" id="adm-p-clear-file" class="text-xs font-bold text-red-700 underline">நீக்கு</button>`
                : ''
            }
          </div>
          ${feedbackBanner}
          <div class="flex justify-end">
            <button type="submit" class="whitespace-nowrap shrink-0 px-5 py-2 rounded-xl bg-[#0A2463] hover:bg-[#103488] text-[#F3E5AB] text-xs font-extrabold">${editingPersId ? 'மாற்றங்களைச் சேமி' : '+ ஆளுமை சேர்'}</button>
          </div>
        </form>

        <div class="space-y-2 max-h-64 overflow-y-auto pr-1">
          ${sortedP
            .map((p) => {
              const confirmDel = pendingDeletePersId === p.id;
              return `
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-slate-200">
                  <div class="min-w-0">
                    <p class="text-[11px] font-bold text-[#8A6818] tabular-nums">${escapeHtml(formatTamilMonthDay(p.monthDay))} · ${escapeHtml(TRADITION_LABELS[p.tradition].ta)}</p>
                    <p class="text-sm font-bold text-[#0A2463] truncate">${escapeHtml(p.name)}</p>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <button type="button" data-p-edit="${escapeHtml(p.id)}" class="px-3 py-1.5 rounded-lg bg-[#EEF3FB] text-[#0A2463] text-xs font-bold">திருத்து</button>
                    ${
                      confirmDel
                        ? `<button type="button" data-p-confirm-del="${escapeHtml(p.id)}" class="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold">உறுதி</button>
                           <button type="button" data-p-cancel-del="1" class="px-2.5 py-1.5 rounded-lg bg-slate-200 text-slate-700 text-xs font-bold">ரத்து</button>`
                        : `<button type="button" data-p-del="${escapeHtml(p.id)}" class="px-3 py-1.5 rounded-lg bg-red-50 text-red-700 text-xs font-bold">நீக்கு</button>`
                    }
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>
    `;
  } else {
    const sortedF = [...state.festivals].sort((a, b) => a.monthDay.localeCompare(b.monthDay));
    tabBodyHtml = `
      <div class="space-y-4">
        <form id="admin-cal-fest-form" class="bg-white rounded-xl border border-[#E4D7B9] p-4 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <h5 class="text-xs sm:text-sm font-extrabold text-[#0A2463]">${editingFestId ? 'பண்டிகைப் பதிவைத் திருத்துக' : '+ புதிய பண்டிகை / சிறப்பு நாள் சேர்'}</h5>
            ${editingFestId ? `<button type="button" id="admin-fest-cancel" class="text-xs font-bold text-slate-600 underline">ரத்து</button>` : ''}
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div class="space-y-1">
              <label for="adm-f-mmdd" class="block text-xs font-bold text-[#0A2463]">மாதம்-தேதி (MM-DD) *</label>
              <input id="adm-f-mmdd" type="text" required value="${escapeHtml(festMonthDayVal)}" placeholder="12-25" class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold tabular-nums" />
            </div>
            <div class="space-y-1">
              <label for="adm-f-trad" class="block text-xs font-bold text-[#0A2463]">பிரிவு (Tradition) *</label>
              <select id="adm-f-trad" class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-[#0A2463]">
                <option value="HINDU" ${festTraditionVal === 'HINDU' ? 'selected' : ''}>இந்து பண்டிகை</option>
                <option value="MUSLIM" ${festTraditionVal === 'MUSLIM' ? 'selected' : ''}>இஸ்லாமியப் பெருவிழா</option>
                <option value="CHRISTIAN" ${festTraditionVal === 'CHRISTIAN' ? 'selected' : ''}>கிறிஸ்தவப் பெருவிழா</option>
                <option value="GENERAL" ${festTraditionVal === 'GENERAL' ? 'selected' : ''}>பொது &amp; கல்வி சிறப்பு நாள்</option>
              </select>
            </div>
            <div class="space-y-1">
              <label for="adm-f-name" class="block text-xs font-bold text-[#0A2463]">விழாப் பெயர் *</label>
              <input id="adm-f-name" type="text" required value="${escapeHtml(festNameVal)}" placeholder="விழாப் பெயர்..." class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </div>
          </div>
          <div class="space-y-1">
            <label for="adm-f-sig" class="block text-xs font-bold text-[#0A2463]">விழாச் சிறப்பு / விளக்கம் *</label>
            <textarea id="adm-f-sig" rows="2" required class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">${escapeHtml(festSigVal)}</textarea>
          </div>
          <div class="flex flex-wrap items-center gap-2.5">
            <label class="whitespace-nowrap shrink-0 cursor-pointer px-3 py-1.5 rounded-lg bg-[#EEF3FB] hover:bg-[#DCE7F9] text-[#0A2463] text-xs font-bold">
              HD படம் பதிவேற்று (Optional)
              <input id="adm-f-file" type="file" accept="image/*" class="hidden" />
            </label>
            ${
              stagedFestVisual
                ? `<span class="text-xs font-semibold text-[#0A2463] truncate max-w-[180px]">${escapeHtml(stagedFestVisual.name)}</span>
                   <button type="button" id="adm-f-clear-file" class="text-xs font-bold text-red-700 underline">நீக்கு</button>`
                : ''
            }
          </div>
          ${feedbackBanner}
          <div class="flex justify-end">
            <button type="submit" class="whitespace-nowrap shrink-0 px-5 py-2 rounded-xl bg-[#0A2463] hover:bg-[#103488] text-[#F3E5AB] text-xs font-extrabold">${editingFestId ? 'மாற்றங்களைச் சேமி' : '+ பண்டிகை சேர்'}</button>
          </div>
        </form>

        <div class="space-y-2 max-h-64 overflow-y-auto pr-1">
          ${sortedF
            .map((f) => {
              const confirmDel = pendingDeleteFestId === f.id;
              return `
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-slate-200">
                  <div class="min-w-0">
                    <p class="text-[11px] font-bold text-[#8A6818] tabular-nums">${escapeHtml(formatTamilMonthDay(f.monthDay))} · ${escapeHtml(TRADITION_LABELS[f.tradition].ta)}</p>
                    <p class="text-sm font-bold text-[#0A2463] truncate">${escapeHtml(f.name)}</p>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <button type="button" data-f-edit="${escapeHtml(f.id)}" class="px-3 py-1.5 rounded-lg bg-[#EEF3FB] text-[#0A2463] text-xs font-bold">திருத்து</button>
                    ${
                      confirmDel
                        ? `<button type="button" data-f-confirm-del="${escapeHtml(f.id)}" class="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold">உறுதி</button>
                           <button type="button" data-f-cancel-del="1" class="px-2.5 py-1.5 rounded-lg bg-slate-200 text-slate-700 text-xs font-bold">ரத்து</button>`
                        : `<button type="button" data-f-del="${escapeHtml(f.id)}" class="px-3 py-1.5 rounded-lg bg-red-50 text-red-700 text-xs font-bold">நீக்கு</button>`
                    }
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>
    `;
  }

  mount.innerHTML = `
    <div id="admin-daily-calendar-card" class="rounded-2xl border border-[#D8C59A] bg-[#FAF6EC] overflow-hidden shadow-sm">
      <div class="bg-[#0A2463] px-4 sm:px-5 py-3.5 border-b border-[#D4AF37]/60 flex flex-wrap items-center justify-between gap-2">
        <div class="min-w-0">
          <h4 class="text-sm sm:text-base font-extrabold text-white">தினசரி நாட்காட்டி (HD Daily Calendar) — முழு மேலாண்மை</h4>
          <p class="text-[11px] text-[#E9D396]">HD பேனர், தினசரி குறிப்புகள், இந்து/இஸ்லாமிய/கிறிஸ்தவ ஆளுமைகள் மற்றும் பண்டிகைகளை உடனுக்குடன் திருத்தலாம்.</p>
        </div>
        <span class="whitespace-nowrap shrink-0 text-xs font-extrabold text-[#F3E5AB] tabular-nums">${escapeHtml(todayInfo.fullTamilDate)}</span>
      </div>

      <!-- Admin Sub-Tabs -->
      <div class="px-4 sm:px-5 pt-3.5 flex flex-wrap items-center gap-1.5">
        ${(
          [
            ['SETTINGS', 'அமைப்புகள் & HD பேனர்'],
            ['NOTES', `தினசரி குறிப்புகள் (${state.entries.length})`],
            ['PERSONALITIES', `ஆளுமைகள் (${state.personalities.length})`],
            ['FESTIVALS', `பண்டிகைகள் (${state.festivals.length})`],
          ] as const
        )
          .map(
            ([key, label]) => `
              <button
                type="button"
                data-cal-adm-tab="${key}"
                class="whitespace-nowrap shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  activeAdminTab === key
                    ? 'bg-[#0A2463] text-[#F3E5AB]'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }"
              >${label}</button>
            `,
          )
          .join('')}
      </div>

      <div class="p-4 sm:p-5">
        ${tabBodyHtml}
      </div>
    </div>
  `;

  // Bind Admin Sub-Tabs
  mount.querySelectorAll<HTMLElement>('[data-cal-adm-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.getAttribute('data-cal-adm-tab') as AdminCalTab;
      if (next) {
        activeAdminTab = next;
        adminFeedback = '';
        adminFeedbackTone = '';
        renderAdminManager();
      }
    });
  });

  // Bind SETTINGS tab
  mount.querySelector<HTMLInputElement>('#admin-cal-banner-upload')?.addEventListener('change', async (e) => {
    if (!ensureAdminMutationAllowed()) return;
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const processed = await processHdImage(file, 1920);
    const cur = loadState();
    if (cur.bannerVisualId) await deleteHdVisualBlob(cur.bannerVisualId);
    const newId = `cal-banner-hd-${Date.now()}`;
    await putHdVisualBlob(newId, processed.blob);
    cur.bannerVisualId = newId;
    cur.bannerDataUrl = processed.dataUrl || undefined;
    cur.bannerName = file.name;
    saveState(cur);
    adminFeedbackTone = 'success';
    adminFeedback = 'புதிய HD நாட்காட்டித் தாள் படம் சேமிக்கப்பட்டது!';
    renderFolder();
    renderAdminManager();
  });

  mount.querySelector('#admin-cal-banner-reset')?.addEventListener('click', async () => {
    if (!ensureAdminMutationAllowed()) return;
    const cur = loadState();
    if (cur.bannerVisualId) await deleteHdVisualBlob(cur.bannerVisualId);
    cur.bannerVisualId = undefined;
    cur.bannerDataUrl = undefined;
    cur.bannerName = undefined;
    saveState(cur);
    adminFeedbackTone = 'success';
    adminFeedback = 'இயல்புநிலை HD நாட்காட்டித் தாள் மீட்டமைக்கப்பட்டது.';
    renderFolder();
    renderAdminManager();
  });

  mount.querySelector('#admin-cal-settings-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!ensureAdminMutationAllowed()) return;
    const cur = loadState();
    const modeVal = (mount.querySelector('#admin-cal-year-mode') as HTMLSelectElement)?.value;
    const yrVal = Number((mount.querySelector('#admin-cal-fixed-year') as HTMLInputElement)?.value || cur.fixedYear);
    const hiVal = (mount.querySelector('#admin-cal-default-highlight') as HTMLInputElement)?.value.trim();
    const ntVal = (mount.querySelector('#admin-cal-default-note') as HTMLTextAreaElement)?.value.trim();
    const rmVal = (mount.querySelector('#admin-cal-default-reminder') as HTMLTextAreaElement)?.value.trim();

    cur.yearMode = modeVal === 'fixed' ? 'fixed' : 'auto';
    if (!Number.isNaN(yrVal) && yrVal >= 2000 && yrVal <= 2100) cur.fixedYear = Math.round(yrVal);
    if (hiVal) cur.defaultHighlight = hiVal;
    if (ntVal) cur.defaultNote = ntVal;
    if (rmVal) cur.defaultReminder = rmVal;
    saveState(cur);
    selectedDateKey = null;
    viewMonthYear = null;
    adminFeedbackTone = 'success';
    adminFeedback = 'நாட்காட்டி அமைப்புகள் உடனடியாகப் புதுப்பிக்கப்பட்டன!';
    renderFolder();
    renderAdminManager();
  });

  // Bind NOTES tab
  mount.querySelector<HTMLInputElement>('#adm-en-date')?.addEventListener('input', (e) => {
    entryDateVal = (e.target as HTMLInputElement).value;
  });
  mount.querySelector<HTMLInputElement>('#adm-en-hi')?.addEventListener('input', (e) => {
    entryHighlightVal = (e.target as HTMLInputElement).value;
  });
  mount.querySelector<HTMLTextAreaElement>('#adm-en-note')?.addEventListener('input', (e) => {
    entryNoteVal = (e.target as HTMLTextAreaElement).value;
  });
  mount.querySelector<HTMLTextAreaElement>('#adm-en-rem')?.addEventListener('input', (e) => {
    entryReminderVal = (e.target as HTMLTextAreaElement).value;
  });
  mount.querySelector<HTMLTextAreaElement>('#adm-en-impday')?.addEventListener('input', (e) => {
    entryImportantDayVal = (e.target as HTMLTextAreaElement).value;
  });
  mount.querySelector<HTMLTextAreaElement>('#adm-en-moon')?.addEventListener('input', (e) => {
    entryMoonNoteVal = (e.target as HTMLTextAreaElement).value;
  });
  mount.querySelector<HTMLTextAreaElement>('#adm-en-nalla')?.addEventListener('input', (e) => {
    entryNallaNeramVal = (e.target as HTMLTextAreaElement).value;
  });
  mount.querySelector<HTMLTextAreaElement>('#adm-en-ketta')?.addEventListener('input', (e) => {
    entryKettaNeramVal = (e.target as HTMLTextAreaElement).value;
  });
  mount.querySelector<HTMLTextAreaElement>('#adm-en-othergood')?.addEventListener('input', (e) => {
    entryOtherGoodTimingsVal = (e.target as HTMLTextAreaElement).value;
  });
  mount.querySelector<HTMLTextAreaElement>('#adm-en-events')?.addEventListener('input', (e) => {
    entryKeyEventsVal = (e.target as HTMLTextAreaElement).value;
  });
  mount.querySelector<HTMLTextAreaElement>('#adm-en-hindu')?.addEventListener('input', (e) => {
    entryHinduNoteVal = (e.target as HTMLTextAreaElement).value;
  });
  mount.querySelector<HTMLTextAreaElement>('#adm-en-islamic')?.addEventListener('input', (e) => {
    entryIslamicNoteVal = (e.target as HTMLTextAreaElement).value;
  });
  mount.querySelector<HTMLTextAreaElement>('#adm-en-christian')?.addEventListener('input', (e) => {
    entryChristianNoteVal = (e.target as HTMLTextAreaElement).value;
  });
  mount.querySelector('#admin-cal-prefill-almanac')?.addEventListener('click', () => {
    const parsed = parseDateKey(entryDateVal) || todayInfo;
    const curState = loadState();
    const fests = curState.festivals.filter((f) => f.monthDay === parsed.monthDayKey);
    const auto = computeDailyAlmanac(parsed.year, parsed.monthIndex, parsed.day, fests);
    if (!entryHighlightVal.trim()) entryHighlightVal = auto.importantDayTitle;
    entryImportantDayVal = `${auto.importantDayTitle}\n${auto.importantDayDetails}`;
    entryMoonNoteVal = auto.lunar.summaryTa;
    entryNallaNeramVal = `காலை: ${auto.timings.nallaNeramMorning}\nமாலை: ${auto.timings.nallaNeramEvening}`;
    entryKettaNeramVal = `ராகு காலம்: ${auto.timings.rahuKalam}\nஎமகண்டம்: ${auto.timings.yamagandam}\nகுளிகை: ${auto.timings.kuligai}`;
    entryOtherGoodTimingsVal = `கௌரி காலை: ${auto.timings.gowriMorning}\nகௌரி மாலை: ${auto.timings.gowriEvening}\nஅபிஜித் சுப நேரம்: ${auto.timings.abhijitSuba}`;
    entryKeyEventsVal = auto.keyEvents.join('\n');
    entryHinduNoteVal = auto.faithNotes.hindu.text;
    entryIslamicNoteVal = auto.faithNotes.islamic.text;
    entryChristianNoteVal = auto.faithNotes.christian.text;
    adminFeedbackTone = 'success';
    adminFeedback = `${parsed.fullTamilDate} தேதிக்கான தானியங்கி விவரங்கள் நிரப்பப்பட்டன — தேவையானவற்றைத் திருத்திச் சேமிக்கவும்.`;
    renderAdminManager();
  });
  mount.querySelector<HTMLInputElement>('#adm-en-file')?.addEventListener('change', async (e) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const processed = await processHdImage(file, 1440);
    stagedEntryVisual = { blob: processed.blob, dataUrl: processed.dataUrl, name: file.name };
    renderAdminManager();
  });
  mount.querySelector('#adm-en-clear-file')?.addEventListener('click', () => {
    stagedEntryVisual = null;
    renderAdminManager();
  });
  mount.querySelector('#admin-cal-entry-cancel')?.addEventListener('click', () => {
    resetEntryFormFields(todayInfo.dateKey);
    renderAdminManager();
  });
  mount.querySelector('#admin-cal-entry-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!ensureAdminMutationAllowed()) return;
    const parsedDate = parseDateKey(entryDateVal);
    if (!parsedDate) {
      adminFeedbackTone = 'error';
      adminFeedback = 'சரியான தேதியைத் தேர்ந்தெடுக்கவும்.';
      renderAdminManager();
      return;
    }

    const cur = loadState();
    const resolvedHighlight =
      entryHighlightVal.trim() ||
      computeDailyAlmanac(
        parsedDate.year,
        parsedDate.monthIndex,
        parsedDate.day,
        cur.festivals.filter((f) => f.monthDay === parsedDate.monthDayKey),
      ).importantDayTitle;

    let visualId: string | undefined;
    let visualDataUrl: string | undefined;
    let visualName: string | undefined;
    if (stagedEntryVisual?.blob) {
      visualId = `cal-en-hd-${Date.now()}`;
      await putHdVisualBlob(visualId, stagedEntryVisual.blob);
      visualDataUrl = stagedEntryVisual.dataUrl || undefined;
      visualName = stagedEntryVisual.name;
    } else if (stagedEntryVisual) {
      visualId = stagedEntryVisual.keepId;
      visualDataUrl = stagedEntryVisual.dataUrl;
      visualName = stagedEntryVisual.name;
    }

    const optText = (s: string) => (s.trim() ? s.trim() : undefined);
    const almanacFields = {
      importantDay: optText(entryImportantDayVal),
      moonNote: optText(entryMoonNoteVal),
      nallaNeram: optText(entryNallaNeramVal),
      kettaNeram: optText(entryKettaNeramVal),
      otherGoodTimings: optText(entryOtherGoodTimingsVal),
      keyEvents: optText(entryKeyEventsVal),
      hinduNote: optText(entryHinduNoteVal),
      islamicNote: optText(entryIslamicNoteVal),
      christianNote: optText(entryChristianNoteVal),
    };

    const nowIso = new Date().toISOString();
    if (editingEntryId) {
      const prev = cur.entries.find((x) => x.id === editingEntryId);
      if (prev?.visualId && prev.visualId !== visualId) await deleteHdVisualBlob(prev.visualId);
      cur.entries = cur.entries.map((x) =>
        x.id === editingEntryId
          ? {
              ...x,
              dateKey: entryDateVal.trim(),
              highlight: resolvedHighlight,
              note: entryNoteVal.trim(),
              reminder: entryReminderVal.trim(),
              ...almanacFields,
              visualId,
              visualDataUrl,
              visualName,
              updatedAt: nowIso,
            }
          : x,
      );
      editingEntryId = null;
    } else {
      cur.entries = cur.entries.filter((x) => x.dateKey !== entryDateVal.trim());
      cur.entries.push({
        id: `cal-en-${Date.now()}`,
        dateKey: entryDateVal.trim(),
        highlight: resolvedHighlight,
        note: entryNoteVal.trim(),
        reminder: entryReminderVal.trim(),
        ...almanacFields,
        visualId,
        visualDataUrl,
        visualName,
        updatedAt: nowIso,
      });
    }
    saveState(cur);
    resetEntryFormFields(entryDateVal.trim() || todayInfo.dateKey);
    adminFeedbackTone = 'success';
    adminFeedback = 'தினசரி குறிப்பு மற்றும் முழு நாள் விவரங்கள் சேமிக்கப்பட்டன!';
    renderFolder();
    renderAdminManager();
  });

  mount.querySelectorAll<HTMLElement>('[data-en-edit]').forEach((b) =>
    b.addEventListener('click', () => {
      const id = b.getAttribute('data-en-edit');
      const item = loadState().entries.find((x) => x.id === id);
      if (!item) return;
      loadEntryIntoForm(item);
      renderAdminManager();
    }),
  );
  mount.querySelectorAll<HTMLElement>('[data-en-del]').forEach((b) =>
    b.addEventListener('click', () => {
      pendingDeleteEntryId = b.getAttribute('data-en-del');
      renderAdminManager();
    }),
  );
  mount.querySelectorAll<HTMLElement>('[data-en-cancel-del]').forEach((b) =>
    b.addEventListener('click', () => {
      pendingDeleteEntryId = null;
      renderAdminManager();
    }),
  );
  mount.querySelectorAll<HTMLElement>('[data-en-confirm-del]').forEach((b) =>
    b.addEventListener('click', async () => {
      if (!ensureAdminMutationAllowed()) return;
      const id = b.getAttribute('data-en-confirm-del');
      const cur = loadState();
      const target = cur.entries.find((x) => x.id === id);
      if (target?.visualId) await deleteHdVisualBlob(target.visualId);
      cur.entries = cur.entries.filter((x) => x.id !== id);
      saveState(cur);
      pendingDeleteEntryId = null;
      adminFeedbackTone = 'success';
      adminFeedback = 'குறிப்பு நீக்கப்பட்டது.';
      renderFolder();
      renderAdminManager();
    }),
  );

  // Bind PERSONALITIES tab
  mount.querySelector<HTMLInputElement>('#adm-p-mmdd')?.addEventListener('input', (e) => {
    persMonthDayVal = (e.target as HTMLInputElement).value;
  });
  mount.querySelector<HTMLSelectElement>('#adm-p-trad')?.addEventListener('change', (e) => {
    persTraditionVal = (e.target as HTMLSelectElement).value as CalendarTraditionKey;
  });
  mount.querySelector<HTMLInputElement>('#adm-p-name')?.addEventListener('input', (e) => {
    persNameVal = (e.target as HTMLInputElement).value;
  });
  mount.querySelector<HTMLInputElement>('#adm-p-ctx')?.addEventListener('input', (e) => {
    persContextVal = (e.target as HTMLInputElement).value;
  });
  mount.querySelector<HTMLInputElement>('#adm-p-note')?.addEventListener('input', (e) => {
    persNoteVal = (e.target as HTMLInputElement).value;
  });
  mount.querySelector<HTMLInputElement>('#adm-p-file')?.addEventListener('change', async (e) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const processed = await processHdImage(file, 1200);
    stagedPersVisual = { blob: processed.blob, dataUrl: processed.dataUrl, name: file.name };
    renderAdminManager();
  });
  mount.querySelector('#adm-p-clear-file')?.addEventListener('click', () => {
    stagedPersVisual = null;
    renderAdminManager();
  });
  mount.querySelector('#admin-pers-cancel')?.addEventListener('click', () => {
    editingPersId = null;
    persMonthDayVal = todayInfo.monthDayKey;
    persNameVal = '';
    persContextVal = '';
    persNoteVal = '';
    stagedPersVisual = null;
    renderAdminManager();
  });
  mount.querySelector('#admin-cal-pers-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!ensureAdminMutationAllowed()) return;
    const mmdd = normalizeMonthDayInput(persMonthDayVal);
    if (!mmdd || !persNameVal.trim() || !persNoteVal.trim()) {
      adminFeedbackTone = 'error';
      adminFeedback = 'சரியான MM-DD தேதி (எ.கா: 12-22), பெயர் மற்றும் குறிப்பை உள்ளிடவும்.';
      renderAdminManager();
      return;
    }
    let visualId: string | undefined;
    let visualDataUrl: string | undefined;
    let visualName: string | undefined;
    if (stagedPersVisual?.blob) {
      visualId = `cal-pers-hd-${Date.now()}`;
      await putHdVisualBlob(visualId, stagedPersVisual.blob);
      visualDataUrl = stagedPersVisual.dataUrl || undefined;
      visualName = stagedPersVisual.name;
    } else if (stagedPersVisual) {
      visualId = stagedPersVisual.keepId;
      visualDataUrl = stagedPersVisual.dataUrl;
      visualName = stagedPersVisual.name;
    }

    const cur = loadState();
    if (editingPersId) {
      const prev = cur.personalities.find((x) => x.id === editingPersId);
      if (prev?.visualId && prev.visualId !== visualId) await deleteHdVisualBlob(prev.visualId);
      cur.personalities = cur.personalities.map((x) =>
        x.id === editingPersId
          ? {
              ...x,
              monthDay: mmdd,
              name: persNameVal.trim(),
              tradition: persTraditionVal,
              context: persContextVal.trim() || TRADITION_LABELS[persTraditionVal].ta,
              note: persNoteVal.trim(),
              visualId,
              visualDataUrl,
              visualName,
              isCustom: true,
            }
          : x,
      );
      editingPersId = null;
    } else {
      cur.personalities.push({
        id: `pers-custom-${Date.now()}`,
        monthDay: mmdd,
        name: persNameVal.trim(),
        tradition: persTraditionVal,
        context: persContextVal.trim() || TRADITION_LABELS[persTraditionVal].ta,
        note: persNoteVal.trim(),
        visualId,
        visualDataUrl,
        visualName,
        isCustom: true,
      });
    }
    saveState(cur);
    persNameVal = '';
    persContextVal = '';
    persNoteVal = '';
    stagedPersVisual = null;
    adminFeedbackTone = 'success';
    adminFeedback = 'ஆளுமைப் பதிவு வெற்றிகரமாகச் சேமிக்கப்பட்டது!';
    renderFolder();
    renderAdminManager();
  });

  mount.querySelectorAll<HTMLElement>('[data-p-edit]').forEach((b) =>
    b.addEventListener('click', () => {
      const id = b.getAttribute('data-p-edit');
      const item = loadState().personalities.find((x) => x.id === id);
      if (!item) return;
      editingPersId = item.id;
      persMonthDayVal = item.monthDay;
      persTraditionVal = item.tradition;
      persNameVal = item.name;
      persContextVal = item.context;
      persNoteVal = item.note;
      stagedPersVisual =
        item.visualId || item.visualDataUrl
          ? { keepId: item.visualId, dataUrl: item.visualDataUrl, name: item.visualName || 'HD படம்' }
          : null;
      renderAdminManager();
    }),
  );
  mount.querySelectorAll<HTMLElement>('[data-p-del]').forEach((b) =>
    b.addEventListener('click', () => {
      pendingDeletePersId = b.getAttribute('data-p-del');
      renderAdminManager();
    }),
  );
  mount.querySelectorAll<HTMLElement>('[data-p-cancel-del]').forEach((b) =>
    b.addEventListener('click', () => {
      pendingDeletePersId = null;
      renderAdminManager();
    }),
  );
  mount.querySelectorAll<HTMLElement>('[data-p-confirm-del]').forEach((b) =>
    b.addEventListener('click', async () => {
      if (!ensureAdminMutationAllowed()) return;
      const id = b.getAttribute('data-p-confirm-del');
      const cur = loadState();
      const target = cur.personalities.find((x) => x.id === id);
      if (target?.visualId) await deleteHdVisualBlob(target.visualId);
      cur.personalities = cur.personalities.filter((x) => x.id !== id);
      saveState(cur);
      pendingDeletePersId = null;
      adminFeedbackTone = 'success';
      adminFeedback = 'ஆளுமைப் பதிவு நீக்கப்பட்டது.';
      renderFolder();
      renderAdminManager();
    }),
  );

  // Bind FESTIVALS tab
  mount.querySelector<HTMLInputElement>('#adm-f-mmdd')?.addEventListener('input', (e) => {
    festMonthDayVal = (e.target as HTMLInputElement).value;
  });
  mount.querySelector<HTMLSelectElement>('#adm-f-trad')?.addEventListener('change', (e) => {
    festTraditionVal = (e.target as HTMLSelectElement).value as FestivalTraditionKey;
  });
  mount.querySelector<HTMLInputElement>('#adm-f-name')?.addEventListener('input', (e) => {
    festNameVal = (e.target as HTMLInputElement).value;
  });
  mount.querySelector<HTMLTextAreaElement>('#adm-f-sig')?.addEventListener('input', (e) => {
    festSigVal = (e.target as HTMLTextAreaElement).value;
  });
  mount.querySelector<HTMLInputElement>('#adm-f-file')?.addEventListener('change', async (e) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const processed = await processHdImage(file, 1200);
    stagedFestVisual = { blob: processed.blob, dataUrl: processed.dataUrl, name: file.name };
    renderAdminManager();
  });
  mount.querySelector('#adm-f-clear-file')?.addEventListener('click', () => {
    stagedFestVisual = null;
    renderAdminManager();
  });
  mount.querySelector('#admin-fest-cancel')?.addEventListener('click', () => {
    editingFestId = null;
    festMonthDayVal = todayInfo.monthDayKey;
    festNameVal = '';
    festSigVal = '';
    stagedFestVisual = null;
    renderAdminManager();
  });
  mount.querySelector('#admin-cal-fest-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!ensureAdminMutationAllowed()) return;
    const mmdd = normalizeMonthDayInput(festMonthDayVal);
    if (!mmdd || !festNameVal.trim() || !festSigVal.trim()) {
      adminFeedbackTone = 'error';
      adminFeedback = 'சரியான MM-DD தேதி (எ.கா: 12-25), விழாப் பெயர் மற்றும் விளக்கத்தை உள்ளிடவும்.';
      renderAdminManager();
      return;
    }
    let visualId: string | undefined;
    let visualDataUrl: string | undefined;
    let visualName: string | undefined;
    if (stagedFestVisual?.blob) {
      visualId = `cal-fest-hd-${Date.now()}`;
      await putHdVisualBlob(visualId, stagedFestVisual.blob);
      visualDataUrl = stagedFestVisual.dataUrl || undefined;
      visualName = stagedFestVisual.name;
    } else if (stagedFestVisual) {
      visualId = stagedFestVisual.keepId;
      visualDataUrl = stagedFestVisual.dataUrl;
      visualName = stagedFestVisual.name;
    }

    const cur = loadState();
    if (editingFestId) {
      const prev = cur.festivals.find((x) => x.id === editingFestId);
      if (prev?.visualId && prev.visualId !== visualId) await deleteHdVisualBlob(prev.visualId);
      cur.festivals = cur.festivals.map((x) =>
        x.id === editingFestId
          ? {
              ...x,
              monthDay: mmdd,
              name: festNameVal.trim(),
              tradition: festTraditionVal,
              significance: festSigVal.trim(),
              visualId,
              visualDataUrl,
              visualName,
              isCustom: true,
            }
          : x,
      );
      editingFestId = null;
    } else {
      cur.festivals.push({
        id: `fest-custom-${Date.now()}`,
        monthDay: mmdd,
        name: festNameVal.trim(),
        tradition: festTraditionVal,
        significance: festSigVal.trim(),
        visualId,
        visualDataUrl,
        visualName,
        isCustom: true,
      });
    }
    saveState(cur);
    festNameVal = '';
    festSigVal = '';
    stagedFestVisual = null;
    adminFeedbackTone = 'success';
    adminFeedback = 'பண்டிகைப் பதிவு வெற்றிகரமாகச் சேமிக்கப்பட்டது!';
    renderFolder();
    renderAdminManager();
  });

  mount.querySelectorAll<HTMLElement>('[data-f-edit]').forEach((b) =>
    b.addEventListener('click', () => {
      const id = b.getAttribute('data-f-edit');
      const item = loadState().festivals.find((x) => x.id === id);
      if (!item) return;
      editingFestId = item.id;
      festMonthDayVal = item.monthDay;
      festTraditionVal = item.tradition;
      festNameVal = item.name;
      festSigVal = item.significance;
      stagedFestVisual =
        item.visualId || item.visualDataUrl
          ? { keepId: item.visualId, dataUrl: item.visualDataUrl, name: item.visualName || 'HD படம்' }
          : null;
      renderAdminManager();
    }),
  );
  mount.querySelectorAll<HTMLElement>('[data-f-del]').forEach((b) =>
    b.addEventListener('click', () => {
      pendingDeleteFestId = b.getAttribute('data-f-del');
      renderAdminManager();
    }),
  );
  mount.querySelectorAll<HTMLElement>('[data-f-cancel-del]').forEach((b) =>
    b.addEventListener('click', () => {
      pendingDeleteFestId = null;
      renderAdminManager();
    }),
  );
  mount.querySelectorAll<HTMLElement>('[data-f-confirm-del]').forEach((b) =>
    b.addEventListener('click', async () => {
      if (!ensureAdminMutationAllowed()) return;
      const id = b.getAttribute('data-f-confirm-del');
      const cur = loadState();
      const target = cur.festivals.find((x) => x.id === id);
      if (target?.visualId) await deleteHdVisualBlob(target.visualId);
      cur.festivals = cur.festivals.filter((x) => x.id !== id);
      saveState(cur);
      pendingDeleteFestId = null;
      adminFeedbackTone = 'success';
      adminFeedback = 'பண்டிகைப் பதிவு நீக்கப்பட்டது.';
      renderFolder();
      renderAdminManager();
    }),
  );

  void hydrateHdImages(mount);
}

function focusAdmin(): void {
  renderAdminManager();
  setTimeout(() => {
    document.getElementById('admin-daily-calendar-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 80);
}

// --- Automatic Midnight Rollover ---
function checkAndRolloverDate(): void {
  const state = loadState();
  const nowKey = getEffectiveToday(state).dateKey;
  if (nowKey !== lastRenderedTodayKey) {
    if (selectedDateKey === lastRenderedTodayKey) {
      selectedDateKey = null;
      viewMonthYear = null;
    }
    entryDateVal = nowKey;
    renderFolder();
    renderAdminManager();
  }
}

function scheduleNextMidnightRollover(): void {
  if (midnightTimerId !== null) window.clearTimeout(midnightTimerId);
  const now = new Date();
  const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 2);
  const delayMs = Math.max(1000, nextMidnight.getTime() - now.getTime());
  midnightTimerId = window.setTimeout(() => {
    checkAndRolloverDate();
    scheduleNextMidnightRollover();
  }, delayMs);
}

function initDailyCalendarFolder(): void {
  window.skkDailyCalendar = {
    openFolder,
    toggleFolder,
    focusAdmin,
    render: renderFolder,
    renderAdmin: renderAdminManager,
  };

  renderFolder();
  renderAdminManager();
  scheduleNextMidnightRollover();

  if (minutePollId !== null) window.clearInterval(minutePollId);
  minutePollId = window.setInterval(checkAndRolloverDate, 60_000);

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') checkAndRolloverDate();
  });
  window.addEventListener('focus', checkAndRolloverDate);
  window.addEventListener('skk-admin-lock-change', () => {
    renderFolder();
    renderAdminManager();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initDailyCalendarFolder);
} else {
  initDailyCalendarFolder();
}
