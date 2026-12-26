import QRCode from 'qrcode';
import { downloadBrandedFile } from './download-branding';

export interface DailyMathsPoster {
    id: string;
    subtitle: string;
    imageDataUrl: string;
    originalImageDataUrl?: string;
    fileName: string;
    dateLabel: string;
    createdAt: number;
    qrStampVersion?: number;
}

declare global {
    interface Window {
        isSkkAdminUnlocked?: () => boolean;
        openSkkAdminPinModal?: (shouldScrollToPosters?: boolean) => void;
        lockSkkAdmin?: () => void;
    }
}

const DB_NAME = 'skk_daily_posters_db';
const DB_VERSION = 1;
const STORE_NAME = 'posters';
const LS_FALLBACK_KEY = 'skk_daily_posters_v1';
const PUBLIC_SITE_URL = 'https://senthil-kanitha-koodam-1.ai.studio/#daily-maths-posters';
const QR_TARGET_URL = 'https://senthil-kanitha-koodam-1.ai.studio/#daily-maths-posters';
const CURRENT_QR_STAMP_VERSION = 5;
const QR_INTERNAL_MIN_PX = 480; // >= 400x400px internal resolution for crisp print & zoom
const POSTER_ADMIN_PIN = '1971';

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
    'டிசம்பர்'
];

function formatTodayTamil(): string {
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = TAMIL_MONTHS[now.getMonth()] || '';
    return `${day} ${month} ${now.getFullYear()}`;
}

function openPostersDb(): Promise<IDBDatabase | null> {
    return new Promise((resolve) => {
        if (typeof indexedDB === 'undefined') {
            resolve(null);
            return;
        }
        try {
            const req = indexedDB.open(DB_NAME, DB_VERSION);
            req.onupgradeneeded = () => {
                const db = req.result;
                if (!db.objectStoreNames.contains(STORE_NAME)) {
                    db.createObjectStore(STORE_NAME, { keyPath: 'id' });
                }
            };
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => resolve(null);
        } catch {
            resolve(null);
        }
    });
}

function readFallbackLocalStorage(): DailyMathsPoster[] {
    try {
        const raw = localStorage.getItem(LS_FALLBACK_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function writeFallbackLocalStorage(posters: DailyMathsPoster[]): void {
    try {
        localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(posters));
    } catch {
        // ignore storage quota errors on fallback
    }
}

function generateSamplePosterCanvasDataUrl(title: string, subtitleText: string): string {
    const canvas = document.createElement('canvas');
    canvas.width = 1600;
    canvas.height = 1200;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    const grad = ctx.createLinearGradient(0, 0, 1600, 1200);
    grad.addColorStop(0, '#06163D');
    grad.addColorStop(0.5, '#0A2463');
    grad.addColorStop(1, '#103488');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1600, 1200);

    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 16;
    ctx.strokeRect(32, 32, 1536, 1136);

    ctx.strokeStyle = 'rgba(212, 175, 55, 0.4)';
    ctx.lineWidth = 4;
    ctx.strokeRect(48, 48, 1504, 1104);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 52px "Noto Sans Tamil", Poppins, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('செந்தில் கணிதக் கூடம் (Senthil Kanitha Koodam)', 800, 140);

    ctx.strokeStyle = '#E5C158';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(300, 180);
    ctx.lineTo(1300, 180);
    ctx.stroke();

    ctx.fillStyle = '#F3E5AB';
    ctx.font = 'bold 46px "Noto Sans Tamil", Poppins, sans-serif';
    ctx.fillText(title, 800, 260);

    ctx.fillStyle = '#FFFFFF';
    const rx = 120, ry = 330, rw = 1360, rh = 720, rc = 24;
    ctx.beginPath();
    ctx.moveTo(rx + rc, ry);
    ctx.lineTo(rx + rw - rc, ry);
    ctx.quadraticCurveTo(rx + rw, ry, rx + rw, ry + rc);
    ctx.lineTo(rx + rw, ry + rh - rc);
    ctx.quadraticCurveTo(rx + rw, ry + rh, rx + rw - rc, ry + rh);
    ctx.lineTo(rx + rc, ry + rh);
    ctx.quadraticCurveTo(rx, ry + rh, rx, ry + rh - rc);
    ctx.lineTo(rx, ry + rc);
    ctx.quadraticCurveTo(rx, ry, rx + rc, ry);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#06163D';
    ctx.font = 'bold 40px "Noto Sans Tamil", Poppins, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('📌 முக்கிய கணிதக் கருத்துக்கள் & சூத்திரங்கள்:', 180, 420);

    ctx.font = '36px "Noto Sans Tamil", Poppins, sans-serif';
    ctx.fillStyle = '#1e293b';
    ctx.fillText('1. இரட்டை மூலங்கள் காணும் சூத்திரம்: x = [-b ± √(b² - 4ac)] / 2a', 180, 510);
    ctx.fillText('2. பித்தகோரஸ் தேற்றம்: AC² = AB² + BC²', 180, 590);
    ctx.fillText('3. முக்கோணத்தின் பரப்பளவு = ½ × அடிமானம் × உயரம்', 180, 670);
    ctx.fillText('4. கூட்டுவட்டி சூத்திரம்: A = P(1 + r/100)ⁿ', 180, 750);
    ctx.fillText('5. இயற்கணித முற்றொருமை: (a + b)² = a² + 2ab + b²', 180, 830);

    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 32px "Noto Sans Tamil", Poppins, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(subtitleText, 800, 960);

    ctx.fillStyle = '#64748b';
    ctx.font = '28px Poppins, sans-serif';
    ctx.fillText('M. Angayar Senthil Kumaran, BT Asst (Maths), Periyakulam, Theni Dt.', 800, 1010);

    return canvas.toDataURL('image/png');
}

function createDefaultSamplePosters(): DailyMathsPoster[] {
    const now = Date.now();
    return [
        {
            id: 'poster-6th-tm',
            subtitle: '6th Maths TM - 6-ஆம் வகுப்பு கணிதம் (தமிழ் வழி) - முக்கியமான வினாக்கள் & குறிப்புகள்',
            imageDataUrl: '',
            fileName: '6th_maths_tm.png',
            dateLabel: formatTodayTamil(),
            createdAt: now - 3600000 * 18,
            qrStampVersion: CURRENT_QR_STAMP_VERSION
        },
        {
            id: 'poster-6th-em',
            subtitle: '6th Maths EM - Class 6 Mathematics (English Medium) - Important Notes & Questions',
            imageDataUrl: '',
            fileName: '6th_maths_em.png',
            dateLabel: formatTodayTamil(),
            createdAt: now - 3600000 * 17,
            qrStampVersion: CURRENT_QR_STAMP_VERSION
        },
        {
            id: 'poster-7th-tm',
            subtitle: '7th Maths TM - 7-ஆம் வகுப்பு கணிதம் (தமிழ் வழி) - முழுப் பாடக்குறிப்புகள் & தீர்வுகள்',
            imageDataUrl: '',
            fileName: '7th_maths_tm.png',
            dateLabel: formatTodayTamil(),
            createdAt: now - 3600000 * 16,
            qrStampVersion: CURRENT_QR_STAMP_VERSION
        },
        {
            id: 'poster-7th-em',
            subtitle: '7th Maths EM - Class 7 Mathematics (English Medium) - Comprehensive Study Notes',
            imageDataUrl: '',
            fileName: '7th_maths_em.png',
            dateLabel: formatTodayTamil(),
            createdAt: now - 3600000 * 15,
            qrStampVersion: CURRENT_QR_STAMP_VERSION
        },
        {
            id: 'poster-8th-tm',
            subtitle: '8th Maths TM - 8-ஆம் வகுப்பு கணிதம் (தமிழ் வழி) - இயற்கணிதம் & வடிவியல் பயிற்சி',
            imageDataUrl: '',
            fileName: '8th_maths_tm.png',
            dateLabel: formatTodayTamil(),
            createdAt: now - 3600000 * 14,
            qrStampVersion: CURRENT_QR_STAMP_VERSION
        },
        {
            id: 'poster-8th-em',
            subtitle: '8th Maths EM - Class 8 Mathematics (English Medium) - Algebra & Geometry Practice',
            imageDataUrl: '',
            fileName: '8th_maths_em.png',
            dateLabel: formatTodayTamil(),
            createdAt: now - 3600000 * 13,
            qrStampVersion: CURRENT_QR_STAMP_VERSION
        },
        {
            id: 'poster-9th-tm',
            subtitle: '9th Maths TM - 9-ஆம் வகுப்பு கணிதம் (தமிழ் வழி) - முக்கோணவியல் & ஆயத்தொலை வடிவியல்',
            imageDataUrl: '',
            fileName: '9th_maths_tm.png',
            dateLabel: formatTodayTamil(),
            createdAt: now - 3600000 * 12,
            qrStampVersion: CURRENT_QR_STAMP_VERSION
        },
        {
            id: 'poster-9th-em',
            subtitle: '9th Maths EM - Class 9 Mathematics (English Medium) - Trigonometry & Coordinate Geometry',
            imageDataUrl: '',
            fileName: '9th_maths_em.png',
            dateLabel: formatTodayTamil(),
            createdAt: now - 3600000 * 11,
            qrStampVersion: CURRENT_QR_STAMP_VERSION
        },
        {
            id: 'poster-10th-tm',
            subtitle: '10th Maths TM - 10-ஆம் வகுப்பு கணிதம் (தமிழ் வழி) - தேர்வுக்கான 2 & 5 மதிப்பெண் வினா வங்கி',
            imageDataUrl: '',
            fileName: '10th_maths_tm.png',
            dateLabel: formatTodayTamil(),
            createdAt: now - 3600000 * 10,
            qrStampVersion: CURRENT_QR_STAMP_VERSION
        },
        {
            id: 'poster-10th-em',
            subtitle: '10th Maths EM - Class 10 Mathematics (English Medium) - Public Exam Question Bank',
            imageDataUrl: '',
            fileName: '10th_maths_em.png',
            dateLabel: formatTodayTamil(),
            createdAt: now - 3600000 * 9,
            qrStampVersion: CURRENT_QR_STAMP_VERSION
        },
        {
            id: 'poster-11th-tm',
            subtitle: '11th Maths TM - 11-ஆம் வகுப்பு கணிதம் (தமிழ் வழி - தொகுதி 1 & 2) - முக்கிய சூத்திரங்கள்',
            imageDataUrl: '',
            fileName: '11th_maths_tm.png',
            dateLabel: formatTodayTamil(),
            createdAt: now - 3600000 * 8,
            qrStampVersion: CURRENT_QR_STAMP_VERSION
        },
        {
            id: 'poster-11th-em',
            subtitle: '11th Maths EM - Class 11 Mathematics (English Medium - Vol 1 & 2) - Formula Book & Notes',
            imageDataUrl: '',
            fileName: '11th_maths_em.png',
            dateLabel: formatTodayTamil(),
            createdAt: now - 3600000 * 7,
            qrStampVersion: CURRENT_QR_STAMP_VERSION
        },
        {
            id: 'poster-12th-tm',
            subtitle: '12th Maths TM - 12-ஆம் வகுப்பு கணிதம் (தமிழ் வழி - முழுமையான வினா வங்கி) - பொதுத்தேர்வு வழிகாட்டி',
            imageDataUrl: '',
            fileName: '12th_maths_tm.png',
            dateLabel: formatTodayTamil(),
            createdAt: now - 3600000 * 6,
            qrStampVersion: CURRENT_QR_STAMP_VERSION
        },
        {
            id: 'poster-12th-em',
            subtitle: '12th Maths EM - Class 12 Mathematics (English Medium - Complete Question Bank & Solutions)',
            imageDataUrl: '',
            fileName: '12th_maths_em.png',
            dateLabel: formatTodayTamil(),
            createdAt: now - 3600000 * 5,
            qrStampVersion: CURRENT_QR_STAMP_VERSION
        },
        {
            id: 'poster-tet1-psy',
            subtitle: 'TET Paper 1 - Psychology - TN TET Paper 1 குழந்தை மேம்பாடு மற்றும் கற்பித்தல் முறைகள் (CDP)',
            imageDataUrl: '',
            fileName: 'tet1_psychology.png',
            dateLabel: formatTodayTamil(),
            createdAt: now - 3600000 * 4,
            qrStampVersion: CURRENT_QR_STAMP_VERSION
        },
        {
            id: 'poster-tet2-psy',
            subtitle: 'TET Paper 2 - Psychology - TN TET Paper 2 Child Development & Pedagogy',
            imageDataUrl: '',
            fileName: 'tet2_psychology.png',
            dateLabel: formatTodayTamil(),
            createdAt: now - 3600000 * 3,
            qrStampVersion: CURRENT_QR_STAMP_VERSION
        },
        {
            id: 'poster-tet1-maths',
            subtitle: 'TET Paper 1 - Maths - TN TET Paper 1 கணித வினா வங்கி & தீர்வுகள்',
            imageDataUrl: '',
            fileName: 'tet1_maths.png',
            dateLabel: formatTodayTamil(),
            createdAt: now - 3600000 * 2,
            qrStampVersion: CURRENT_QR_STAMP_VERSION
        },
        {
            id: 'poster-tet2-maths',
            subtitle: 'TET Paper 2 - Maths - TN TET Paper 2 Mathematics Solved Paper Guide',
            imageDataUrl: '',
            fileName: 'tet2_maths.png',
            dateLabel: formatTodayTamil(),
            createdAt: now - 3600000 * 1,
            qrStampVersion: CURRENT_QR_STAMP_VERSION
        }
  },
  {
    id: 'poster-2026-12-23',
    subtitle: 'கூட்டுத் தொடர் (Arithmetic Progression - AP) - 10-ஆம் வகுப்பு, TN TET, TNPSC',
    imageDataUrl: '',
    fileName: 'poster_23_12_2026.png',
    dateLabel: '23.12.2026',
    createdAt: now - 3600000 * 5,
    qrStampVersion: CURRENT_QR_STAMP_VERSION
  },
  {
    id: 'poster-2026-12-24',
    subtitle: 'சதவீதம் (Percentage) - 7 & 8-ஆம் வகுப்பு, TN TET, TNPSC',
    imageDataUrl: '',
    fileName: 'poster_24_12_2026.png',
    dateLabel: '24.12.2026',
    createdAt: now - 3600000 * 4,
    qrStampVersion: CURRENT_QR_STAMP_VERSION
  },
  {
    id: 'poster-2026-12-25',
    subtitle: 'தனிவட்டி (Simple Interest) - 7 & 8-ஆம் வகுப்பு, TN TET, TNPSC',
    imageDataUrl: '',
    fileName: 'poster_25_12_2026.png',
    dateLabel: '25.12.2026',
    createdAt: now - 3600000 * 3,
    qrStampVersion: CURRENT_QR_STAMP_VERSION
  },
  {
    id: 'poster-2026-12-26',
    subtitle: 'வட்டத்தின் பரப்பளவு மற்றும் சுற்றளவு (Area & Circumference of a Circle) - 6 & 9-ஆம் வகுப்பு, TN TET, TNPSC',
    imageDataUrl: '',
    fileName: 'poster_26_12_2026.png',
    dateLabel: '26.12.2026',
    createdAt: now - 3600000 * 2,
    qrStampVersion: CURRENT_QR_STAMP_VERSION
  },
  {
    id: 'poster-2026-12-27',
    subtitle: 'விகிதம் மற்றும் விகிதாசாரம் (Ratio & Proportion) - 6 முதல் 8-ஆம் வகுப்பு, TN TET, TNPSC',
    imageDataUrl: '',
    fileName: 'poster_27_12_2026.png',
    dateLabel: '27.12.2026',
    createdAt: now - 3600000,
    qrStampVersion: CURRENT_QR_STAMP_VERSION
  }
];
 ];
}

const GLOBAL_SHARED_POSTERS_KEY = 'skk_global_shared_posters_v1';

function readGlobalSharedPosters(): DailyMathsPoster[] {
    try {
        const raw = localStorage.getItem(GLOBAL_SHARED_POSTERS_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function writeGlobalSharedPosters(posters: DailyMathsPoster[]): void {
    try {
        localStorage.setItem(GLOBAL_SHARED_POSTERS_KEY, JSON.stringify(posters));
    } catch {
        // ignore
    }
}

async function loadAllPosters(): Promise<DailyMathsPoster[]> {
    try {
        const res = await fetch('/api/posters');
        if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data) && data.length > 0) {
                writeGlobalSharedPosters(data);
                writeFallbackLocalStorage(data);
                data.sort((a, b) => b.createdAt - a.createdAt);
                return data;
            }
        }
    } catch {
        // Fallback to local / indexeddb
    }

    let stored: DailyMathsPoster[] = readGlobalSharedPosters();
    if (stored.length === 0) {
        const db = await openPostersDb();
        if (!db) {
            stored = readFallbackLocalStorage();
        } else {
            stored = await new Promise<DailyMathsPoster[]>((resolve) => {
                try {
                    const tx = db.transaction(STORE_NAME, 'readonly');
                    const store = tx.objectStore(STORE_NAME);
                    const req = store.getAll();
                    req.onsuccess = () => resolve(Array.isArray(req.result) ? (req.result as DailyMathsPoster[]) : []);
                    req.onerror = () => resolve(readFallbackLocalStorage());
                } catch {
                    resolve(readFallbackLocalStorage());
                }
            });
        }
    }

    stored.sort((a, b) => b.createdAt - a.createdAt);
    if (stored.length === 0) {
        const samples = createDefaultSamplePosters();
        for (const s of samples) {
            if (!s.imageDataUrl) {
                const rawCanvasUrl = generateSamplePosterCanvasDataUrl('செந்தில் கணிதக் கூடம் - பிரத்யேகப் பயிற்சிப் போஸ்டர்', s.subtitle);
                s.imageDataUrl = await stampUltraHdQrOnPoster(rawCanvasUrl);
                s.originalImageDataUrl = rawCanvasUrl;
            }
        }
        stored = samples;
        writeGlobalSharedPosters(stored);
        writeFallbackLocalStorage(stored);
    }
    return stored;
}

function createUltraHdQrSquareCanvas(desiredDrawSize: number): {
    canvas: HTMLCanvasElement;
    exactDrawSize: number;
} {
    const qrData = QRCode.create(QR_TARGET_URL, {
        errorCorrectionLevel: 'H'
    });
    const moduleCount = qrData.modules.size;
    const quietZoneModules = 4;
    const totalModules = moduleCount + quietZoneModules * 2;

    const drawModulePx = Math.max(4, Math.floor(desiredDrawSize / totalModules));
    const exactDrawSize = totalModules * drawModulePx;

    const upscaleFactor = Math.max(2, Math.ceil(QR_INTERNAL_MIN_PX / exactDrawSize));
    const modulePx = drawModulePx * upscaleFactor;
    const canvasSize = totalModules * modulePx;

    const qrCanvas = document.createElement('canvas');
    qrCanvas.width = canvasSize;
    qrCanvas.height = canvasSize;

    const ctx = qrCanvas.getContext('2d');
    if (!ctx) return { canvas: qrCanvas, exactDrawSize };

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvasSize, canvasSize);

    ctx.fillStyle = '#000000';
    for (let row = 0; row < moduleCount; row++) {
        for (let col = 0; col < moduleCount; col++) {
            if (qrData.modules.get(row, col)) {
                ctx.fillRect(
                    (col + quietZoneModules) * modulePx,
                    (row + quietZoneModules) * modulePx,
                    modulePx,
                    modulePx
                );
            }
        }
    }

    return { canvas: qrCanvas, exactDrawSize };
}

function loadLogoImage(): Promise<HTMLImageElement | null> {
    return new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = '/logo.png';
    });
}

/**
 * Generates an ultra-HD merged poster PNG with SKK Logo at top-left
 * and scannable QR code at top-right pointing strictly to https://senthil-kanitha-koodam-1.ai.studio/#daily-maths-posters.
 */
async function stampUltraHdQrOnPoster(rawDataUrl: string): Promise<string> {
    const logoImg = await loadLogoImage();
    return new Promise((resolve) => {
        const img = new Image();
        img.onerror = () => resolve(rawDataUrl);
        img.onload = () => {
            try {
                const maxSide = 2400;
                const minRecommendedSide = 1600;
                let targetW = img.naturalWidth || img.width;
                let targetH = img.naturalHeight || img.height;

                const largestSide = Math.max(targetW, targetH);
                if (largestSide > maxSide) {
                    const scale = maxSide / largestSide;
                    targetW = Math.max(1, Math.round(targetW * scale));
                    targetH = Math.max(1, Math.round(targetH * scale));
                } else if (largestSide > 0 && largestSide < minRecommendedSide) {
                    const upscale = minRecommendedSide / largestSide;
                    targetW = Math.round(targetW * upscale);
                    targetH = Math.round(targetH * upscale);
                }

                const canvas = document.createElement('canvas');
                canvas.width = targetW;
                canvas.height = targetH;
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    resolve(rawDataUrl);
                    return;
                }

                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(0, 0, targetW, targetH);
                ctx.imageSmoothingEnabled = true;
                ctx.imageSmoothingQuality = 'high';
                ctx.drawImage(img, 0, 0, targetW, targetH);

                const minDim = Math.min(targetW, targetH);
                const desiredBoxSize = Math.round(Math.max(140, Math.min(210, minDim * 0.12)));
                const { canvas: qrCanvas, exactDrawSize } = createUltraHdQrSquareCanvas(desiredBoxSize);

                const edgeMargin = Math.round(Math.max(16, minDim * 0.016));
                const outerPad = Math.round(Math.max(8, exactDrawSize * 0.04));
                const boxSize = exactDrawSize;
                const totalBoxW = boxSize + outerPad * 2;
                const totalBoxH = boxSize + outerPad * 2;

                // --- 1. TOP-LEFT CORNER: SKK Logo Box ---
                const topLeftX = edgeMargin;
                const topLeftY = edgeMargin;

                ctx.save();
                ctx.shadowColor = 'rgba(0, 0, 0, 0.22)';
                ctx.shadowBlur = Math.round(Math.max(8, minDim * 0.008));
                ctx.shadowOffsetX = 0;
                ctx.shadowOffsetY = Math.round(Math.max(2, minDim * 0.002));
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(topLeftX, topLeftY, totalBoxW, totalBoxH);
                ctx.restore();

                ctx.save();
                ctx.lineWidth = Math.max(1.5, Math.round(minDim * 0.0012));
                ctx.strokeStyle = '#E2E8F0';
                ctx.strokeRect(topLeftX, topLeftY, totalBoxW, totalBoxH);
                ctx.restore();

                if (logoImg) {
                    ctx.save();
                    ctx.imageSmoothingEnabled = true;
                    ctx.imageSmoothingQuality = 'high';
                    ctx.drawImage(logoImg, topLeftX + outerPad, topLeftY + outerPad, boxSize, boxSize);
                    ctx.restore();
                } else {
                    ctx.save();
                    ctx.fillStyle = '#0A2463';
                    ctx.fillRect(topLeftX + outerPad, topLeftY + outerPad, boxSize, boxSize);
                    ctx.fillStyle = '#D4AF37';
                    ctx.font = `bold ${Math.round(boxSize * 0.32)}px Poppins, sans-serif`;
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText('SKK', topLeftX + outerPad + boxSize / 2, topLeftY + outerPad + boxSize / 2);
                    ctx.restore();
                }

                // --- 2. TOP-RIGHT CORNER: Scannable QR Code Box ---
                const topRightX = targetW - edgeMargin - totalBoxW;
                const topRightY = edgeMargin;

                ctx.save();
                ctx.shadowColor = 'rgba(0, 0, 0, 0.22)';
                ctx.shadowBlur = Math.round(Math.max(8, minDim * 0.008));
                ctx.shadowOffsetX = 0;
                ctx.shadowOffsetY = Math.round(Math.max(2, minDim * 0.002));
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(topRightX, topRightY, totalBoxW, totalBoxH);
                ctx.restore();

                ctx.save();
                ctx.lineWidth = Math.max(1.5, Math.round(minDim * 0.0012));
                ctx.strokeStyle = '#E2E8F0';
                ctx.strokeRect(topRightX, topRightY, totalBoxW, totalBoxH);
                ctx.restore();

                ctx.save();
                ctx.imageSmoothingEnabled = false;
                ctx.drawImage(qrCanvas, topRightX + outerPad, topRightY + outerPad, exactDrawSize, exactDrawSize);
                ctx.restore();

                resolve(canvas.toDataURL('image/png'));
            } catch {
                resolve(rawDataUrl);
            }
        };
        img.src = rawDataUrl;
    });
}

async function savePosterRecord(poster: DailyMathsPoster): Promise<void> {
    const currentShared = readGlobalSharedPosters().filter((p) => p.id !== poster.id);
    currentShared.unshift(poster);
    writeGlobalSharedPosters(currentShared);
    writeFallbackLocalStorage(currentShared);

    try {
        await fetch('/api/posters', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(poster)
        });
    } catch {
        // server error ignored, local storage updated
    }

    const db = await openPostersDb();
    if (!db) return;
    return new Promise((resolve, reject) => {
        try {
            const tx = db.transaction(STORE_NAME, 'readwrite');
            const store = tx.objectStore(STORE_NAME);
            store.put(poster);
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error || new Error('IndexedDB write failed'));
        } catch (err) {
            reject(err);
        }
    });
}

async function deletePosterRecord(id: string): Promise<void> {
    const currentShared = readGlobalSharedPosters().filter((p) => p.id !== id);
    writeGlobalSharedPosters(currentShared);
    writeFallbackLocalStorage(currentShared);

    try {
        await fetch(`/api/posters/${id}`, {
            method: 'DELETE'
        });
    } catch {
        // server error ignored
    }

    const db = await openPostersDb();
    if (!db) return;
    return new Promise((resolve) => {
        try {
            const tx = db.transaction(STORE_NAME, 'readwrite');
            tx.objectStore(STORE_NAME).delete(id);
            tx.oncomplete = () => resolve();
            tx.onerror = () => resolve();
        } catch {
            resolve();
        }
    });
}



function readAndProcessPosterFile(file: File): Promise<{ originalDataUrl: string; stampedDataUrl: string }> {
    return new Promise((resolve, reject) => {
        if (!file.type || !file.type.startsWith('image/')) {
            reject(new Error('சரியான படக் கோப்பை (PNG/JPG/WebP) மட்டும் தேர்ந்தெடுக்கவும்.'));
            return;
        }
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('படத்தைப் படிப்பதில் பிழை ஏற்பட்டது.'));
        reader.onload = async () => {
            const originalDataUrl = String(reader.result || '');
            const stampedDataUrl = await stampUltraHdQrOnPoster(originalDataUrl);
            resolve({ originalDataUrl, stampedDataUrl });
        };
        reader.readAsDataURL(file);
    });
}

function sanitizeDownloadFilename(subtitle: string): string {
    const clean = subtitle
        .replace(/[\\/:*?"<>|]+/g, '')
        .trim()
        .slice(0, 60);
    return `${clean || 'SKK-Daily-Maths-Poster'}.png`;
}

function buildPosterWhatsAppHref(poster: DailyMathsPoster): string {
    const message =
        `🧮 *தினசரி கணிதப் பயிற்சி போஸ்டர்கள் (Daily Maths Posters)*\n` +
        `📌 ${poster.subtitle}\n\n` +
        `மேலும் கணிதப் போஸ்டர்கள் மற்றும் பாடக்குறிப்புகளுக்கு:\n` +
        `${PUBLIC_SITE_URL}`;
    return `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
}

async function triggerPosterDownload(poster: DailyMathsPoster): Promise<void> {
    let finalDataUrl = poster.imageDataUrl;
    if (poster.qrStampVersion !== CURRENT_QR_STAMP_VERSION && poster.originalImageDataUrl) {
        finalDataUrl = await stampUltraHdQrOnPoster(poster.originalImageDataUrl);
    }
    const filename = sanitizeDownloadFilename(poster.subtitle);
    await downloadBrandedFile(finalDataUrl, filename, { fallbackHref: finalDataUrl, silent: true });
}

export function initDailyMathsPosters(): void {
    const sectionEl = document.getElementById('daily-maths-posters');
    if (window.location.hash === '#daily-maths-posters' && sectionEl) {
        setTimeout(() => {
            sectionEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 350);
    }
    const gridEl = document.getElementById('daily-posters-grid');
    const emptyEl = document.getElementById('daily-posters-empty');
    const countBadge = document.getElementById('daily-posters-count-badge');

    const headerAdminControls = document.getElementById('daily-posters-admin-controls');
    const headerLockBtn = document.getElementById('daily-posters-lock-btn');
    const emptyUploadWrap = document.getElementById('daily-posters-empty-upload-wrap');
    const adminLockNotice = document.getElementById('daily-posters-admin-lock-notice');
    const adminUnlockBtn = document.getElementById('daily-posters-admin-unlock-btn');
    const waAdminForm = document.getElementById('whatsapp-settings-form');
    const waAdminLockNotice = document.getElementById('whatsapp-admin-lock-notice');
    const waAdminUnlockBtn = document.getElementById('whatsapp-admin-unlock-btn');
    const headerWaEditBtn = document.getElementById('header-wa-edit-btn');
    const footerWaEditBtn = document.getElementById('footer-wa-edit-btn');
    const waToastAdminBtn = document.getElementById('wa-toast-admin-btn');
    const footerAdminBtn = document.getElementById('poster-admin-footer-btn');
    const footerAdminIcon = document.getElementById('poster-admin-footer-icon');

    const pinModal = document.getElementById('poster-pin-modal');
    const pinForm = document.getElementById('poster-pin-form') as HTMLFormElement | null;
    const pinInput = document.getElementById('poster-pin-input') as HTMLInputElement | null;
    const pinErrorEl = document.getElementById('poster-pin-error');
    const pinCloseBtn = document.getElementById('poster-pin-close');
    const pinCancelBtn = document.getElementById('poster-pin-cancel');

    const adminForm = document.getElementById('daily-posters-admin-form') as HTMLFormElement | null;
    const subtitleInput = document.getElementById('poster-subtitle-input') as HTMLInputElement | null;
    const fileInput = document.getElementById('poster-file-input') as HTMLInputElement | null;
    const previewWrap = document.getElementById('poster-upload-preview-wrap');
    const previewImg = document.getElementById('poster-upload-preview-img') as HTMLImageElement | null;
    const previewName = document.getElementById('poster-upload-preview-name');
    const adminStatusEl = document.getElementById('poster-admin-status');
    const adminListEl = document.getElementById('admin-posters-manage-list');
    const submitBtn = document.getElementById('poster-submit-btn') as HTMLButtonElement | null;

    const lightboxModal = document.getElementById('poster-lightbox-modal');
    const lightboxImg = document.getElementById('poster-lightbox-img') as HTMLImageElement | null;
    const lightboxSubtitle = document.getElementById('poster-lightbox-subtitle');
    const lightboxMeta = document.getElementById('poster-lightbox-meta');
    const lightboxDownloadBtn = document.getElementById('poster-lightbox-download') as HTMLButtonElement | null;
    const lightboxWaLink = document.getElementById('poster-lightbox-whatsapp') as HTMLAnchorElement | null;
    const lightboxCloseBtn = document.getElementById('poster-lightbox-close');
    const lightboxPrevBtn = document.getElementById('poster-lightbox-prev');
    const lightboxNextBtn = document.getElementById('poster-lightbox-next');

    if (!gridEl) return;

    let posters: DailyMathsPoster[] = [];
    let isAdminUnlocked = false;
    let scrollToPostersAfterUnlock = false;
    let pendingOriginalDataUrl = '';
    let pendingStampedDataUrl = '';
    let pendingFileName = '';
    let activeLightboxIndex = -1;

    function syncAdminLockUi(): void {
        if (headerAdminControls) {
            headerAdminControls.classList.toggle('hidden', !isAdminUnlocked);
            headerAdminControls.classList.toggle('flex', isAdminUnlocked);
        }
        if (emptyUploadWrap) {
            emptyUploadWrap.classList.toggle('hidden', !isAdminUnlocked);
        }
        if (adminForm) {
            adminForm.classList.toggle('hidden', !isAdminUnlocked);
        }
        if (adminLockNotice) {
            adminLockNotice.classList.toggle('hidden', isAdminUnlocked);
        }
        if (waAdminForm) {
            waAdminForm.classList.toggle('hidden', !isAdminUnlocked);
        }
        if (waAdminLockNotice) {
            waAdminLockNotice.classList.toggle('hidden', isAdminUnlocked);
        }
        if (headerWaEditBtn) {
            headerWaEditBtn.classList.toggle('hidden', !isAdminUnlocked);
            headerWaEditBtn.classList.toggle('inline-flex', isAdminUnlocked);
        }
        if (footerWaEditBtn) {
            footerWaEditBtn.classList.toggle('hidden', !isAdminUnlocked);
            footerWaEditBtn.classList.toggle('inline-flex', isAdminUnlocked);
        }
        if (waToastAdminBtn) {
            waToastAdminBtn.classList.toggle('hidden', !isAdminUnlocked);
        }
        if (footerAdminBtn) {
            footerAdminBtn.title = isAdminUnlocked
                ? 'Admin Unlocked — Click to Lock (Posters & WhatsApp)'
                : 'Admin Login (Posters & WhatsApp)';
            footerAdminBtn.setAttribute(
                'aria-label',
                isAdminUnlocked ? 'Lock Admin Controls' : 'Admin Login'
            );
            footerAdminBtn.classList.toggle('text-slate-500/80', !isAdminUnlocked);
            footerAdminBtn.classList.toggle('hover:text-gold-400', !isAdminUnlocked);
            footerAdminBtn.classList.toggle('text-emerald-400', isAdminUnlocked);
            footerAdminBtn.classList.toggle('hover:text-amber-300', isAdminUnlocked);
        }
        if (footerAdminIcon) {
            footerAdminIcon.className = isAdminUnlocked
                ? 'fa-solid fa-lock-open text-xs'
                : 'fa-solid fa-key text-xs';
        }
        renderGallery();
        renderAdminManageList();
        window.dispatchEvent(
            new CustomEvent('skk-admin-lock-change', { detail: { unlocked: isAdminUnlocked } })
        );
    }

    function openPinModal(shouldScrollToPosters: boolean): void {
        if (!pinModal) return;
        scrollToPostersAfterUnlock = shouldScrollToPosters;
        if (pinErrorEl) {
            pinErrorEl.textContent = '';
            pinErrorEl.classList.add('hidden');
        }
        if (pinInput) {
            pinInput.value = '';
        }
        pinModal.classList.remove('hidden');
        setTimeout(() => pinInput?.focus(), 60);
    }

    function closePinModal(): void {
        if (!pinModal) return;
        pinModal.classList.add('hidden');
        if (pinInput) pinInput.value = '';
        if (pinErrorEl) {
            pinErrorEl.textContent = '';
            pinErrorEl.classList.add('hidden');
        }
    }

    async function handleDeletePoster(posterId: string): Promise<void> {
        if (!isAdminUnlocked) return;
        await deletePosterRecord(posterId);
        posters = posters.filter((item) => item.id !== posterId);
        renderGallery();
        renderAdminManageList();
        setAdminStatus('போஸ்டர் நீக்கப்பட்டது.');
    }

    function setAdminStatus(text: string, isError = false): void {
        if (!adminStatusEl) return;
        adminStatusEl.textContent = text;
        adminStatusEl.classList.remove('hidden', 'text-emerald-800', 'bg-emerald-50', 'border-emerald-200', 'text-rose-800', 'bg-rose-50', 'border-rose-200');
        if (isError) {
            adminStatusEl.classList.add('text-rose-800', 'bg-rose-50', 'border-rose-200');
        } else {
            adminStatusEl.classList.add('text-emerald-800', 'bg-emerald-50', 'border-emerald-200');
        }
    }

    function openLightbox(index: number): void {
        if (!lightboxModal || !lightboxImg || index < 0 || index >= posters.length) return;
        activeLightboxIndex = index;
        const poster = posters[index];
        lightboxImg.src = poster.imageDataUrl;
        lightboxImg.alt = poster.subtitle;
        if (lightboxSubtitle) lightboxSubtitle.textContent = poster.subtitle;
        if (lightboxMeta) lightboxMeta.textContent = `${poster.dateLabel} • போஸ்டர் ${index + 1} / ${posters.length}`;
        if (lightboxWaLink) lightboxWaLink.href = buildPosterWhatsAppHref(poster);

        const showNav = posters.length > 1;
        if (lightboxPrevBtn) lightboxPrevBtn.classList.toggle('hidden', !showNav);
        if (lightboxNextBtn) lightboxNextBtn.classList.toggle('hidden', !showNav);

        lightboxModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }

    function closeLightbox(): void {
        if (!lightboxModal) return;
        lightboxModal.classList.add('hidden');
        document.body.style.overflow = '';
        activeLightboxIndex = -1;
    }

    function renderAdminManageList(): void {
        if (!adminListEl) return;
        adminListEl.textContent = '';

        if (posters.length === 0) {
            const p = document.createElement('p');
            p.className = 'text-[11px] text-slate-500 italic';
            p.textContent = 'இதுவரை போஸ்டர்கள் எதுவும் பதிவேற்றப்படவில்லை.';
            adminListEl.appendChild(p);
            return;
        }

        posters.forEach((poster) => {
            const row = document.createElement('div');
            row.className = 'flex items-center justify-between gap-2.5 p-2 rounded-xl bg-white border border-purple-200/80 shadow-xs';

            const left = document.createElement('div');
            left.className = 'flex items-center gap-2.5 min-w-0';

            const thumb = document.createElement('img');
            thumb.src = poster.imageDataUrl;
            thumb.alt = poster.subtitle;
            thumb.className = 'w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0';

            const meta = document.createElement('div');
            meta.className = 'min-w-0';
            const titleEl = document.createElement('p');
            titleEl.className = 'text-xs font-bold text-royal-950 truncate';
            titleEl.textContent = poster.subtitle;
            const dateEl = document.createElement('p');
            dateEl.className = 'text-[10px] text-slate-500';
            dateEl.textContent = poster.dateLabel;
            meta.appendChild(titleEl);
            meta.appendChild(dateEl);

            left.appendChild(thumb);
            left.appendChild(meta);

            if (isAdminUnlocked) {
                const delBtn = document.createElement('button');
                delBtn.type = 'button';
                delBtn.className = 'px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 text-[11px] font-bold transition-colors shrink-0 inline-flex items-center gap-1';
                delBtn.innerHTML = '<i class="fa-solid fa-trash-can"></i><span>நீக்கு</span>';
                delBtn.addEventListener('click', () => {
                    void handleDeletePoster(poster.id);
                });
                row.appendChild(left);
                row.appendChild(delBtn);
            } else {
                row.appendChild(left);
            }
            adminListEl.appendChild(row);
        });
    }

    function renderGallery(): void {
        if (!gridEl) return;
        gridEl.textContent = '';

        if (countBadge) {
            countBadge.textContent = `${posters.length} போஸ்டர்${posters.length === 1 ? '' : 'கள்'}`;
        }

        if (posters.length === 0) {
            if (emptyEl) emptyEl.classList.remove('hidden');
            gridEl.classList.add('hidden');
            gridEl.classList.remove('grid');
            return;
        }

        if (emptyEl) emptyEl.classList.add('hidden');
        gridEl.classList.remove('hidden');
        gridEl.classList.add('grid');

        posters.forEach((poster, idx) => {
            const card = document.createElement('article');
            card.className = 'group bg-white rounded-2xl border border-slate-200 hover:border-gold-500 shadow-sm hover:shadow-xl transition-all overflow-hidden flex flex-col cursor-pointer';
            card.addEventListener('click', (e) => {
                const target = e.target as HTMLElement;
                if (!target.closest('button') && !target.closest('a')) {
                    openLightbox(idx);
                }
            });

            // Clickable image preview area (object-contain ensures full poster + top-right HD QR stay uncropped)
            const imgBtn = document.createElement('button');
            imgBtn.type = 'button';
            imgBtn.className = 'relative w-full aspect-[4/3] bg-slate-100/95 p-1.5 overflow-hidden text-left focus:outline-none focus:ring-2 focus:ring-gold-500 flex items-center justify-center';
            imgBtn.title = `${poster.subtitle} — முழுத் திரையில் காண்க`;

            const imgEl = document.createElement('img');
            imgEl.src = poster.imageDataUrl;
            imgEl.alt = poster.subtitle;
            imgEl.loading = 'lazy';
            imgEl.className = 'w-full h-full object-contain rounded-lg group-hover:scale-[1.02] transition-transform duration-300';

            const overlayBadge = document.createElement('span');
            overlayBadge.className = 'absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-royal-950/85 text-gold-300 text-[11px] font-extrabold shadow backdrop-blur-xs inline-flex items-center gap-1.5';
            overlayBadge.innerHTML = '<i class="fa-solid fa-expand"></i><span>முழுத் திரை</span>';

            if (idx < 3) {
                const newTag = document.createElement('span');
                newTag.className = 'skk-new-badge absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-gradient-to-r from-rose-600 to-amber-500 text-white text-[10px] font-extrabold tracking-wide shadow';
                newTag.textContent = 'NEW';
                imgBtn.appendChild(newTag);
            }

            imgBtn.appendChild(imgEl);
            imgBtn.appendChild(overlayBadge);
            imgBtn.addEventListener('click', () => openLightbox(idx));

            // Card details + actions
            const body = document.createElement('div');
            body.className = 'p-4 flex-1 flex flex-col justify-between gap-3';

            const info = document.createElement('div');
            info.className = 'space-y-1';

            const dateRow = document.createElement('p');
            dateRow.className = 'text-[11px] font-semibold text-slate-500 flex items-center gap-1.5';
            const calIcon = document.createElement('i');
            calIcon.className = 'fa-regular fa-calendar text-gold-600';
            const dateText = document.createElement('span');
            dateText.textContent = poster.dateLabel;
            dateRow.appendChild(calIcon);
            dateRow.appendChild(dateText);

            const titleEl = document.createElement('h4');
            titleEl.className = 'text-sm sm:text-base font-extrabold text-royal-900 leading-snug break-words';
            titleEl.textContent = poster.subtitle;

            info.appendChild(dateRow);
            info.appendChild(titleEl);

            const actions = document.createElement('div');
            actions.className = 'grid grid-cols-3 gap-1.5 pt-2 border-t border-slate-100';

            const viewBtn = document.createElement('button');
            viewBtn.type = 'button';
            viewBtn.className = 'px-2 py-2 rounded-xl bg-royal-900 hover:bg-royal-800 text-gold-400 font-extrabold text-[11px] sm:text-xs shadow-xs transition-all inline-flex items-center justify-center gap-1';
            viewBtn.innerHTML = '<i class="fa-solid fa-expand"></i><span>பார்</span>';
            viewBtn.title = 'முழுத் திரையில் பார் (View Full Screen)';
            viewBtn.addEventListener('click', () => openLightbox(idx));

            const downloadBtn = document.createElement('button');
            downloadBtn.type = 'button';
            downloadBtn.className = 'px-2 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-[11px] sm:text-xs shadow-xs transition-all inline-flex items-center justify-center gap-1';
            downloadBtn.innerHTML = '<i class="fa-solid fa-download"></i><span>சேமி</span>';
            downloadBtn.title = 'HD QR Code உடன் பதிவிறக்கம் (Download PNG)';
            downloadBtn.addEventListener('click', () => {
                void triggerPosterDownload(poster);
            });

            const waLink = document.createElement('a');
            waLink.href = buildPosterWhatsAppHref(poster);
            waLink.target = '_blank';
            waLink.rel = 'noopener noreferrer';
            waLink.className = 'px-2 py-2 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-royal-950 font-extrabold text-[11px] sm:text-xs shadow-xs transition-all inline-flex items-center justify-center gap-1';
            waLink.innerHTML = '<i class="fa-brands fa-whatsapp text-sm"></i><span>பகிர்</span>';
            waLink.title = 'வாட்ஸ்அப்பில் பகிர் (Share on WhatsApp)';

            actions.appendChild(viewBtn);
            actions.appendChild(downloadBtn);
            actions.appendChild(waLink);

            body.appendChild(info);
            body.appendChild(actions);

            if (isAdminUnlocked) {
                const cardDeleteBtn = document.createElement('button');
                cardDeleteBtn.type = 'button';
                cardDeleteBtn.className = 'w-full px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 font-extrabold text-[11px] sm:text-xs transition-colors inline-flex items-center justify-center gap-1.5';
                cardDeleteBtn.innerHTML = '<i class="fa-solid fa-trash-can"></i><span>நீக்கு (Delete)</span>';
                cardDeleteBtn.title = 'போஸ்டரை நீக்கு (Delete Poster)';
                cardDeleteBtn.addEventListener('click', () => {
                    void handleDeletePoster(poster.id);
                });
                body.appendChild(cardDeleteBtn);
            }

            card.appendChild(imgBtn);
            card.appendChild(body);
            gridEl.appendChild(card);
        });
    }

    // Handle file selection preview in Admin Panel (immediately merges ultra-HD top-right QR square)
    if (fileInput) {
        fileInput.addEventListener('change', async () => {
            if (!isAdminUnlocked) {
                fileInput.value = '';
                return;
            }
            const file = fileInput.files && fileInput.files[0];
            if (!file) {
                pendingOriginalDataUrl = '';
                pendingStampedDataUrl = '';
                pendingFileName = '';
                if (previewWrap) previewWrap.classList.add('hidden');
                return;
            }
            try {
                if (adminStatusEl) adminStatusEl.classList.add('hidden');
                if (submitBtn) submitBtn.disabled = true;
                const processed = await readAndProcessPosterFile(file);
                pendingOriginalDataUrl = processed.originalDataUrl;
                pendingStampedDataUrl = processed.stampedDataUrl;
                pendingFileName = file.name;
                if (previewImg) previewImg.src = pendingStampedDataUrl;
                if (previewName) previewName.textContent = `${file.name} • HD QR Code இணைக்கப்பட்டது`;
                if (previewWrap) previewWrap.classList.remove('hidden');
            } catch (err) {
                pendingOriginalDataUrl = '';
                pendingStampedDataUrl = '';
                pendingFileName = '';
                if (previewWrap) previewWrap.classList.add('hidden');
                setAdminStatus(err instanceof Error ? err.message : 'படத்தைப் பதிவேற்றுவதில் பிழை.', true);
            } finally {
                if (submitBtn) submitBtn.disabled = false;
            }
        });
    }

    // Handle Admin Panel poster publish submit
    if (adminForm) {
        adminForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!isAdminUnlocked) {
                openPinModal(false);
                return;
            }
            const subtitle = (subtitleInput?.value || '').trim();
            if (!subtitle) {
                setAdminStatus('போஸ்டர் துணைத் தலைப்பை உள்ளிடவும் (எ.கா: எண் தொடர் - பாகம் 1).', true);
                subtitleInput?.focus();
                return;
            }
            if (!pendingStampedDataUrl) {
                setAdminStatus('உங்கள் சாதனத்திலிருந்து ஒரு போஸ்டர் படத்தைத் தேர்ந்தெடுக்கவும்.', true);
                fileInput?.focus();
                return;
            }

            if (submitBtn) submitBtn.disabled = true;
            try {
                const newPoster: DailyMathsPoster = {
                    id: `poster-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                    subtitle,
                    imageDataUrl: pendingStampedDataUrl,
                    originalImageDataUrl: pendingOriginalDataUrl,
                    fileName: pendingFileName || 'poster.png',
                    dateLabel: formatTodayTamil(),
                    createdAt: Date.now(),
                    qrStampVersion: CURRENT_QR_STAMP_VERSION
                };
                await savePosterRecord(newPoster);
                posters = [newPoster, ...posters];
                renderGallery();
                renderAdminManageList();

                adminForm.reset();
                pendingOriginalDataUrl = '';
                pendingStampedDataUrl = '';
                pendingFileName = '';
                if (previewWrap) previewWrap.classList.add('hidden');
                setAdminStatus(`"${subtitle}" போஸ்டர் HD QR Code உடன் வெற்றிகரமாகக் கேலரியில் பதிவேற்றப்பட்டது!`);
            } catch {
                setAdminStatus('போஸ்டரைச் சேமிப்பதில் பிழை ஏற்பட்டது. சிறிய அளவுள்ள படத்தை முயற்சிக்கவும்.', true);
            } finally {
                if (submitBtn) submitBtn.disabled = false;
            }
        });
    }

    // Lightbox controls
    if (lightboxCloseBtn) {
        lightboxCloseBtn.addEventListener('click', closeLightbox);
    }
    if (lightboxModal) {
        lightboxModal.addEventListener('click', (e) => {
            if (e.target === lightboxModal) closeLightbox();
        });
    }
    if (lightboxDownloadBtn) {
        lightboxDownloadBtn.addEventListener('click', () => {
            if (activeLightboxIndex >= 0 && posters[activeLightboxIndex]) {
                void triggerPosterDownload(posters[activeLightboxIndex]);
            }
        });
    }
    if (lightboxPrevBtn) {
        lightboxPrevBtn.addEventListener('click', () => {
            if (posters.length < 2 || activeLightboxIndex < 0) return;
            const prevIdx = (activeLightboxIndex - 1 + posters.length) % posters.length;
            openLightbox(prevIdx);
        });
    }
    if (lightboxNextBtn) {
        lightboxNextBtn.addEventListener('click', () => {
            if (posters.length < 2 || activeLightboxIndex < 0) return;
            const nextIdx = (activeLightboxIndex + 1) % posters.length;
            openLightbox(nextIdx);
        });
    }
    // Admin Lock & 4-digit PIN controls
    if (footerAdminBtn) {
        footerAdminBtn.addEventListener('click', () => {
            if (isAdminUnlocked) {
                isAdminUnlocked = false;
                syncAdminLockUi();
            } else {
                openPinModal(true);
            }
        });
    }
    if (headerLockBtn) {
        headerLockBtn.addEventListener('click', () => {
            isAdminUnlocked = false;
            syncAdminLockUi();
        });
    }
    if (adminUnlockBtn) {
        adminUnlockBtn.addEventListener('click', () => {
            openPinModal(false);
        });
    }
    if (waAdminUnlockBtn) {
        waAdminUnlockBtn.addEventListener('click', () => {
            openPinModal(false);
        });
    }
    let autoLockTimer: number | null = null;
    const AUTO_LOCK_TIMEOUT_MS = 3 * 60 * 1000; // 3 minutes inactivity auto-lock

    function resetAutoLockTimer() {
        if (autoLockTimer) window.clearTimeout(autoLockTimer);
        if (isAdminUnlocked) {
            autoLockTimer = window.setTimeout(() => {
                if (isAdminUnlocked) {
                    isAdminUnlocked = false;
                    syncAdminLockUi();
                }
            }, AUTO_LOCK_TIMEOUT_MS);
        }
    }

    ['click', 'keydown', 'mousemove', 'touchstart'].forEach(evt => {
        window.addEventListener(evt, () => {
            if (isAdminUnlocked) resetAutoLockTimer();
        }, { passive: true });
    });

    window.isSkkAdminUnlocked = () => isAdminUnlocked;
    window.openSkkAdminPinModal = (shouldScrollToPosters = false) => {
        openPinModal(shouldScrollToPosters);
    };
    window.lockSkkAdmin = () => {
        isAdminUnlocked = false;
        syncAdminLockUi();
        if (autoLockTimer) window.clearTimeout(autoLockTimer);
    };
    if (pinInput) {
        pinInput.addEventListener('input', () => {
            pinInput.value = pinInput.value.replace(/\D/g, '').slice(0, 4);
            if (pinErrorEl && !pinErrorEl.classList.contains('hidden')) {
                pinErrorEl.classList.add('hidden');
            }
        });
    }
    if (pinCloseBtn) {
        pinCloseBtn.addEventListener('click', closePinModal);
    }
    if (pinCancelBtn) {
        pinCancelBtn.addEventListener('click', closePinModal);
    }
    if (pinModal) {
        pinModal.addEventListener('click', (e) => {
            if (e.target === pinModal) closePinModal();
        });
    }
    if (pinForm) {
        pinForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const enteredPin = (pinInput?.value || '').trim();
            if (enteredPin === POSTER_ADMIN_PIN) {
                isAdminUnlocked = true;
                resetAutoLockTimer();
                const shouldScroll = scrollToPostersAfterUnlock;
                closePinModal();
                syncAdminLockUi();
                if (shouldScroll && sectionEl) {
                    sectionEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            } else {
                if (pinErrorEl) {
                    pinErrorEl.textContent = 'தவறான 4-இலக்க PIN! மீண்டும் முயற்சிக்கவும். (Incorrect PIN)';
                    pinErrorEl.classList.remove('hidden');
                }
                if (pinInput) {
                    pinInput.value = '';
                    pinInput.focus();
                }
            }
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && pinModal && !pinModal.classList.contains('hidden')) {
            closePinModal();
            return;
        }
        if (!lightboxModal || lightboxModal.classList.contains('hidden')) return;
        if (e.key === 'Escape') {
            closeLightbox();
        } else if (e.key === 'ArrowLeft' && posters.length > 1 && activeLightboxIndex >= 0) {
            openLightbox((activeLightboxIndex - 1 + posters.length) % posters.length);
        } else if (e.key === 'ArrowRight' && posters.length > 1 && activeLightboxIndex >= 0) {
            openLightbox((activeLightboxIndex + 1) % posters.length);
        }
    });

    // Enforce locked state by default on initial render
    syncAdminLockUi();

    // Initial load from IndexedDB — cleanly upgrades posters from originalImageDataUrl (never double-stamps)
    loadAllPosters().then(async (loaded) => {
        const processed: DailyMathsPoster[] = [];
        for (const item of loaded) {
            if (!item) continue;
            const legacyStamped = Boolean((item as DailyMathsPoster & { qrStamped?: boolean }).qrStamped);
            const canReStampCleanly = Boolean(item.originalImageDataUrl);
            const neverStampedYet = !item.qrStampVersion && !legacyStamped && Boolean(item.imageDataUrl);

            if (item.qrStampVersion !== CURRENT_QR_STAMP_VERSION && (canReStampCleanly || neverStampedYet)) {
                const sourceUrl = item.originalImageDataUrl || item.imageDataUrl;
                const stampedUrl = await stampUltraHdQrOnPoster(sourceUrl);
                const upgraded: DailyMathsPoster = {
                    ...item,
                    originalImageDataUrl: sourceUrl,
                    imageDataUrl: stampedUrl,
                    qrStampVersion: CURRENT_QR_STAMP_VERSION
                };
                try {
                    await savePosterRecord(upgraded);
                } catch {
                    // keep upgraded poster in memory if storage update fails
                }
                processed.push(upgraded);
            } else {
                processed.push(item);
            }
        }
        posters = processed;
        renderGallery();
        renderAdminManageList();
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDailyMathsPosters);
} else {
    initDailyMathsPosters();
}
