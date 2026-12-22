/* ============================================================================
 * செந்தில் கணித கூடம் — கணிதக் குறியீட்டு போஸ்டர் உருவாக்கி & பதிவேற்றம்
 * (Symbol Poster Creator & Upload — New Interactive Folder Option)
 *
 * Features:
 * 1. Symbol Selection: Clickable 26-symbol math palette (Σ, π, √, ∞, ∫, θ, ≠, ≤, ≥,
 *    =, +, −, ×, ÷, ∈, ⊂, Δ, ∠, ⊥, ∥, ≈, ∝, ∑, ∏, log, lim) + custom symbol typing,
 *    with simple Tamil & English name, explanation, usage, and example inputs.
 * 2. Live Educational Poster Preview: Clean top-to-bottom layout (Title -> Large
 *    Centerpiece Symbol -> Explanation, Usage & Example) updated in real time.
 * 3. Upload as Poster: Renders a crisp HD 1080×1350 educational poster PNG and
 *    saves to the shared authenticated /api/math-symbols/posters store so it
 *    instantly appears in BOTH this new folder AND the existing Mathematical
 *    Symbols folder counter, list, and symbol viewer.
 * 4. Public Student Gallery + Admin Pin/Unpin & Delete (protected by existing
 *    Admin Username/Password Login).
 * ============================================================================ */

import { downloadBrandedFile } from './download-branding';
import {
  getMathSymbolsAdminUsername,
  isMathSymbolsAdminLoggedIn,
  logoutMathSymbolsAdmin,
  onMathSymbolsAuthChange,
  openMathSymbolsLoginModal,
} from './math-symbols-auth';
import {
  deletePosterById,
  formatPosterHeading,
  getAllUploadedPosters,
  getPostersCount,
  getSafePosterImageSrc,
  isPosterPdf,
  MathSymbolPoster,
  openPosterLightbox,
  PosterThemeId,
  subscribePosterChanges,
  togglePinPosterById,
  uploadCreatedPoster,
} from './math-symbol-posters';

declare global {
  interface Window {
    skkSymbolPosterCreator?: {
      openFolder: (tab?: 'gallery' | 'creator') => void;
      openCreator: () => void;
      closeFolder: () => void;
      render: () => void;
    };
  }
}

interface PresetMathSymbol {
  glyph: string;
  tamilName: string;
  englishName: string;
}

const CREATOR_SYMBOL_PALETTE: PresetMathSymbol[] = [
  { glyph: 'Σ', tamilName: 'சிக்மா / கூட்டுத்தொகை', englishName: 'Capital Sigma / Summation' },
  { glyph: 'π', tamilName: 'பை', englishName: 'Pi' },
  { glyph: '√', tamilName: 'வர்க்கமூலம்', englishName: 'Square Root' },
  { glyph: '∞', tamilName: 'முடிவிலி', englishName: 'Infinity' },
  { glyph: '∫', tamilName: 'தொகையீடு', englishName: 'Integral' },
  { glyph: 'θ', tamilName: 'தீட்டா / கோணம்', englishName: 'Theta / Angle' },
  { glyph: '≠', tamilName: 'சமமல்ல', englishName: 'Not Equal To' },
  { glyph: '≤', tamilName: 'சிறியது அல்லது சமம்', englishName: 'Less Than or Equal To' },
  { glyph: '≥', tamilName: 'பெரியது அல்லது சமம்', englishName: 'Greater Than or Equal To' },
  { glyph: '=', tamilName: 'சமம்', englishName: 'Equals' },
  { glyph: '+', tamilName: 'கூட்டல்', englishName: 'Plus / Addition' },
  { glyph: '−', tamilName: 'கழித்தல்', englishName: 'Minus / Subtraction' },
  { glyph: '×', tamilName: 'பெருக்கல்', englishName: 'Multiplication' },
  { glyph: '÷', tamilName: 'வகுத்தல்', englishName: 'Division' },
  { glyph: '∈', tamilName: 'உறுப்பு', englishName: 'Element Of' },
  { glyph: '⊂', tamilName: 'உட்கணம்', englishName: 'Subset Of' },
  { glyph: 'Δ', tamilName: 'டெல்டா / மாற்றம்', englishName: 'Delta / Change' },
  { glyph: '∠', tamilName: 'கோணம்', englishName: 'Angle' },
  { glyph: '⊥', tamilName: 'செங்குத்து', englishName: 'Perpendicular' },
  { glyph: '∥', tamilName: 'இணை', englishName: 'Parallel' },
  { glyph: '≈', tamilName: 'தோராயமாகச் சமம்', englishName: 'Approximately Equal' },
  { glyph: '∝', tamilName: 'நேர்விகிதம்', englishName: 'Proportional To' },
  { glyph: '∑', tamilName: 'கூட்டுத்தொகை குறியீடு', englishName: 'N-ary Summation' },
  { glyph: '∏', tamilName: 'பெருக்குத்தொகை குறியீடு', englishName: 'N-ary Product' },
  { glyph: 'log', tamilName: 'மடக்கை', englishName: 'Logarithm' },
  { glyph: 'lim', tamilName: 'எல்லை', englishName: 'Limit' },
];

interface PosterThemePalette {
  id: PosterThemeId;
  labelTa: string;
  headerFrom: string;
  headerMid: string;
  headerTo: string;
  stageBgStart: string;
  stageBgEnd: string;
  accentGold: string;
  accentSoft: string;
  badgeText: string;
  cardBorder: string;
}

const POSTER_THEMES: Record<PosterThemeId, PosterThemePalette> = {
  navy: {
    id: 'navy',
    labelTa: 'அரச நீலம் & தங்கம்',
    headerFrom: '#061539',
    headerMid: '#0c2459',
    headerTo: '#163578',
    stageBgStart: '#071842',
    stageBgEnd: '#102c66',
    accentGold: '#D4AF37',
    accentSoft: '#FDE68A',
    badgeText: '#FEF3C7',
    cardBorder: '#D4AF37',
  },
  emerald: {
    id: 'emerald',
    labelTa: 'மரகதப் பச்சை & தங்கம்',
    headerFrom: '#063329',
    headerMid: '#0b4f40',
    headerTo: '#116955',
    stageBgStart: '#052b22',
    stageBgEnd: '#0e5243',
    accentGold: '#EAB308',
    accentSoft: '#FEF08A',
    badgeText: '#FEF9C3',
    cardBorder: '#CA8A04',
  },
  crimson: {
    id: 'crimson',
    labelTa: 'அரச அரக்கு & தங்கம்',
    headerFrom: '#450a1a',
    headerMid: '#6b122b',
    headerTo: '#8a1c3a',
    stageBgStart: '#380816',
    stageBgEnd: '#63122a',
    accentGold: '#EAB308',
    accentSoft: '#FDE68A',
    badgeText: '#FEF3C7',
    cardBorder: '#D97706',
  },
};

// --- Module UI State ---
let modalOpen = false;
let activeTab: 'gallery' | 'creator' = 'gallery';
let galleryFilter: 'all' | 'creator' | 'pinned' = 'all';
let gallerySearch = '';
let confirmDeleteId: string | null = null;
let statusMessage: string | null = null;
let errorMessage: string | null = null;
let uploadingPoster = false;

// Draft Creator Form State (preserved smoothly during live editing)
let draftSymbol = 'π';
let draftTamilName = 'பை';
let draftEnglishName = 'Pi';
let draftExplanation = '';
let draftUsage = '';
let draftExample = '';
let draftTheme: PosterThemeId = 'navy';
let draftPinned = false;
let lastAutoHintGlyph: string | null = 'π';
let lastSuccessfullyUploadedPoster: {
  symbol: string;
  tamilName: string;
  englishName: string;
  explanation: string;
  usage: string;
  example: string;
  themeId: PosterThemeId;
} | null = null;

function escapeHtml(raw: string): string {
  return String(raw)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getDisplayTitle(tamilName: string, englishName: string): string {
  const ta = tamilName.trim();
  const en = englishName.trim();
  if (ta && en) return `${ta} (${en})`;
  return ta || en || 'குறியீட்டின் பெயர் (Symbol Name)';
}

function getCreatedPosters(): MathSymbolPoster[] {
  return getAllUploadedPosters().filter((p) => p.source === 'creator');
}

function getFilteredGalleryPosters(): MathSymbolPoster[] {
  const all = getAllUploadedPosters();
  const q = gallerySearch.trim().toLowerCase();
  return all.filter((p) => {
    if (galleryFilter === 'creator' && p.source !== 'creator') return false;
    if (galleryFilter === 'pinned' && !p.pinned) return false;
    if (!q) return true;
    const hay = `${p.symbol} ${p.title} ${p.tamilName || ''} ${p.englishName || ''} ${p.explanation} ${p.usage || ''} ${p.example || ''}`.toLowerCase();
    return hay.includes(q);
  });
}

// --- High-Resolution Educational Poster Canvas Renderer (1080 × 1350 PNG) ---
function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const paragraphs = text.replace(/\r/g, '').split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) continue;
    const words = trimmed.split(/\s+/);
    let current = '';

    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) {
          lines.push(current);
          if (lines.length >= maxLines) return lines;
        }
        // Handle extra-long unbroken tokens safely
        if (ctx.measureText(word).width > maxWidth) {
          let chunk = '';
          for (const ch of Array.from(word)) {
            if (ctx.measureText(chunk + ch).width > maxWidth && chunk) {
              lines.push(chunk);
              if (lines.length >= maxLines) return lines;
              chunk = ch;
            } else {
              chunk += ch;
            }
          }
          current = chunk;
        } else {
          current = word;
        }
      }
    }
    if (current) {
      lines.push(current);
      if (lines.length >= maxLines) return lines;
    }
  }

  return lines.slice(0, maxLines);
}

function renderPosterToCanvasDataUrl(opts: {
  symbol: string;
  tamilName: string;
  englishName: string;
  explanation: string;
  usage: string;
  example: string;
  themeId: PosterThemeId;
}): string {
  const theme = POSTER_THEMES[opts.themeId] || POSTER_THEMES.navy;
  const W = 1080;
  const H = 1350;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Outer Poster Background
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, theme.headerFrom);
  bgGrad.addColorStop(0.5, theme.headerMid);
  bgGrad.addColorStop(1, theme.headerFrom);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle academic radial glow behind centerpiece
  const radial = ctx.createRadialGradient(W / 2, 435, 30, W / 2, 435, 360);
  radial.addColorStop(0, 'rgba(212, 175, 55, 0.28)');
  radial.addColorStop(1, 'rgba(212, 175, 55, 0)');
  ctx.fillStyle = radial;
  ctx.fillRect(0, 140, W, 620);

  // Ornamental Double Gold Border
  ctx.strokeStyle = theme.accentGold;
  ctx.lineWidth = 8;
  drawRoundedRect(ctx, 26, 26, W - 52, H - 52, 34);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(253, 230, 138, 0.45)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 42, 42, W - 84, H - 84, 24);
  ctx.stroke();

  // --- TOP SECTION: School Branding + Symbol Name Title ---
  ctx.fillStyle = theme.accentSoft;
  ctx.font = '700 24px "Noto Sans Tamil", "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText('செந்தில் கணித கூடம்  ·  கணிதக் குறியீட்டு போஸ்டர்', W / 2, 68);

  // Divider line under crest
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(220, 112);
  ctx.lineTo(W - 220, 112);
  ctx.stroke();

  // Main Tamil Title
  const mainTitle = opts.tamilName.trim() || opts.englishName.trim() || 'கணிதக் குறியீடு';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 44px "Noto Sans Tamil", "Plus Jakarta Sans", sans-serif';
  const titleLines = wrapCanvasText(ctx, mainTitle, W - 160, 2);
  let titleY = 132;
  for (const line of titleLines) {
    ctx.fillText(line, W / 2, titleY);
    titleY += 56;
  }

  // English Subtitle (when both Tamil & English are provided)
  if (opts.tamilName.trim() && opts.englishName.trim()) {
    ctx.fillStyle = theme.accentSoft;
    ctx.font = '700 28px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
    ctx.fillText(opts.englishName.trim(), W / 2, titleY + 4);
    titleY += 42;
  }

  // --- MIDDLE SECTION: Large Framed Mathematical Symbol Centerpiece ---
  const boxTop = Math.max(255, titleY + 20);
  const boxH = 310;
  const boxW = 460;
  const boxX = (W - boxW) / 2;

  const boxGrad = ctx.createLinearGradient(boxX, boxTop, boxX + boxW, boxTop + boxH);
  boxGrad.addColorStop(0, theme.stageBgStart);
  boxGrad.addColorStop(1, theme.stageBgEnd);
  drawRoundedRect(ctx, boxX, boxTop, boxW, boxH, 36);
  ctx.fillStyle = boxGrad;
  ctx.fill();

  ctx.strokeStyle = theme.accentGold;
  ctx.lineWidth = 5;
  ctx.stroke();

  // Inner subtle sheen line
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, boxX + 14, boxTop + 14, boxW - 28, boxH - 28, 24);
  ctx.stroke();

  // Draw Centered Large Symbol
  const sym = opts.symbol.trim() || '?';
  const symLen = Array.from(sym).length;
  const symFontSize = symLen <= 1 ? 186 : symLen <= 2 ? 150 : symLen <= 4 ? 116 : 86;
  ctx.fillStyle = '#FDE68A';
  ctx.font = `800 ${symFontSize}px "Georgia", "Times New Roman", "Noto Serif", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(sym, W / 2, boxTop + boxH / 2 + 6);

  // --- BOTTOM SECTION: Clean High-Contrast Academic Reading Card ---
  const cardTop = boxTop + boxH + 34;
  const cardX = 72;
  const cardW = W - 144;
  const cardH = H - cardTop - 92;

  drawRoundedRect(ctx, cardX, cardTop, cardW, cardH, 28);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = theme.accentGold;
  ctx.lineWidth = 3;
  ctx.stroke();

  let cursorY = cardTop + 34;
  const textX = cardX + 42;
  const textMaxW = cardW - 84;
  const cardBottomLimit = cardTop + cardH - 24;

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  const drawInfoBlock = (
    heading: string,
    body: string,
    maxLines: number,
    highlightBox = false,
  ): void => {
    const cleanBody = body.trim();
    if (!cleanBody || cursorY > cardBottomLimit - 50) return;

    ctx.font = '600 26px "Noto Sans Tamil", "Plus Jakarta Sans", sans-serif';
    const wrapped = wrapCanvasText(ctx, cleanBody, highlightBox ? textMaxW - 36 : textMaxW, maxLines);
    const blockHeight = 36 + wrapped.length * 38 + (highlightBox ? 28 : 16);

    if (highlightBox) {
      const boxDrawH = Math.min(blockHeight, Math.max(88, cardBottomLimit - cursorY));
      drawRoundedRect(ctx, textX - 12, cursorY - 10, textMaxW + 24, boxDrawH, 16);
      ctx.fillStyle = '#FFFBEB';
      ctx.fill();
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.fillStyle = theme.headerMid;
    ctx.font = '800 24px "Noto Sans Tamil", "Plus Jakarta Sans", sans-serif';
    ctx.fillText(heading, highlightBox ? textX + 8 : textX, cursorY + (highlightBox ? 4 : 0));
    cursorY += 36 + (highlightBox ? 4 : 0);

    ctx.fillStyle = '#1E293B';
    ctx.font = '600 25px "Noto Sans Tamil", "Plus Jakarta Sans", sans-serif';
    for (const line of wrapped) {
      if (cursorY > cardBottomLimit - 24) break;
      ctx.fillText(line, highlightBox ? textX + 8 : textX, cursorY);
      cursorY += 37;
    }

    cursorY += highlightBox ? 22 : 20;
  };

  drawInfoBlock('விளக்கம் (Explanation)', opts.explanation, 5, false);

  if (opts.usage.trim()) {
    // Subtle hairline divider
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(textX, cursorY - 10);
    ctx.lineTo(textX + textMaxW, cursorY - 10);
    ctx.stroke();
    drawInfoBlock('பயன்பாடு (Usage)', opts.usage, 4, false);
  }

  if (opts.example.trim()) {
    drawInfoBlock('எடுத்துக்காட்டு (Example)', opts.example, 3, true);
  }

  // Footer Brand Strip & Social Handles + Website URL Badge
  ctx.fillStyle = theme.accentSoft;
  ctx.font = '700 22px "Noto Sans Tamil", "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('செந்தில் கணித கூடம்  ·  Senthil Kanitha Koodam', W / 2, H - 76);

  // Social handles & Website URL badge strip
  ctx.font = '700 17px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  const socialText = '📸 Instagram   |   ▶️ YouTube   |   🌐 https://senthil-kanitha-koodam-1.ai.studio/';
  ctx.fillText(socialText, W / 2, H - 34);

  return canvas.toDataURL('image/png');
}

// --- Live Poster Card Preview HTML (Updates smoothly on every keystroke) ---
function buildLivePosterPreviewHtml(): string {
  const theme = POSTER_THEMES[draftTheme] || POSTER_THEMES.navy;
  const sym = draftSymbol.trim() || '?';
  const mainTitle = draftTamilName.trim() || draftEnglishName.trim() || 'குறியீட்டின் பெயர்';
  const subTitle = draftTamilName.trim() && draftEnglishName.trim() ? draftEnglishName.trim() : '';
  const symLen = Array.from(sym).length;
  const symSizeClass =
    symLen <= 1
      ? 'text-7xl sm:text-8xl'
      : symLen <= 2
        ? 'text-6xl sm:text-7xl'
        : 'text-5xl sm:text-6xl';

  return `
    <div
      class="rounded-3xl overflow-hidden shadow-xl border-2 transition-all"
      style="border-color: ${theme.cardBorder}; background: linear-gradient(155deg, ${theme.headerFrom} 0%, ${theme.headerMid} 52%, ${theme.headerFrom} 100%);"
    >
      <div class="p-4 sm:p-6 space-y-4">
        <!-- Top Section: Academic Header & Bold Symbol Title -->
        <div class="text-center space-y-1.5 border-b border-amber-300/30 pb-3.5">
          <p class="text-[11px] font-extrabold tracking-wide" style="color: ${theme.accentSoft};">
            செந்தில் கணித கூடம் · கணிதக் குறியீட்டு போஸ்டர்
          </p>
          <h4 class="text-xl sm:text-2xl font-extrabold text-white leading-snug break-words">
            ${escapeHtml(mainTitle)}
          </h4>
          ${
            subTitle
              ? `<p class="text-xs sm:text-sm font-english font-bold tracking-wide" style="color: ${theme.accentSoft};">${escapeHtml(subTitle)}</p>`
              : ''
          }
        </div>

        <!-- Middle Section: Featured Large Mathematical Symbol -->
        <div class="flex justify-center py-1">
          <div
            class="w-full max-w-[270px] min-h-[156px] rounded-2xl border-2 px-6 py-5 flex items-center justify-center shadow-lg"
            style="border-color: ${theme.accentGold}; background: linear-gradient(145deg, ${theme.stageBgStart}, ${theme.stageBgEnd});"
          >
            <span
              class="font-serif font-extrabold leading-none select-all tracking-tight text-center break-all"
              style="color: ${theme.accentSoft};"
            >
              <span class="${symSizeClass}">${escapeHtml(sym)}</span>
            </span>
          </div>
        </div>

        <!-- Bottom Section: Clean Explanation, Usage & Example Reading Area -->
        <div class="rounded-2xl bg-white border border-amber-300/70 p-4 sm:p-5 space-y-3 text-left shadow-sm">
          <div>
            <p class="text-[11px] font-extrabold tracking-wide" style="color: ${theme.headerMid};">
              விளக்கம் (Explanation)
            </p>
            <p class="mt-1 text-xs sm:text-sm font-semibold text-slate-800 leading-relaxed whitespace-pre-line">
              ${
                draftExplanation.trim()
                  ? escapeHtml(draftExplanation.trim())
                  : '<span class="text-slate-400 font-normal">இடதுபுறம் விளக்கத்தை உள்ளிடும்போது அது இங்கே மாணவர்களுக்குத் தெளிவாகத் தோன்றும்...</span>'
              }
            </p>
          </div>

          ${
            draftUsage.trim()
              ? `
            <div class="pt-2.5 border-t border-slate-200">
              <p class="text-[11px] font-extrabold tracking-wide" style="color: ${theme.headerMid};">
                பயன்பாடு (Usage)
              </p>
              <p class="mt-1 text-xs sm:text-sm font-semibold text-slate-800 leading-relaxed whitespace-pre-line">
                ${escapeHtml(draftUsage.trim())}
              </p>
            </div>
          `
              : ''
          }

          ${
            draftExample.trim()
              ? `
            <div class="rounded-xl bg-amber-50/90 border border-amber-300/90 px-3.5 py-2.5">
              <p class="text-[11px] font-extrabold text-amber-900">
                எடுத்துக்காட்டு (Example)
              </p>
              <p class="mt-0.5 text-xs sm:text-sm font-bold text-royal-950 leading-relaxed whitespace-pre-line">
                ${escapeHtml(draftExample.trim())}
              </p>
            </div>
          `
              : ''
          }
        </div>

        <p class="text-center text-[11px] font-bold tracking-wide" style="color: ${theme.accentSoft};">
          செந்தில் கணித கூடம் · Senthil Kanitha Koodam
        </p>
        <div class="pt-1.5 border-t border-amber-300/30 flex items-center justify-center gap-3 text-[10px] font-extrabold text-white/90">
          <span class="inline-flex items-center gap-1"><i class="fa-brands fa-instagram text-pink-400" aria-hidden="true"></i> Instagram</span>
          <span>·</span>
          <span class="inline-flex items-center gap-1"><i class="fa-brands fa-youtube text-rose-400" aria-hidden="true"></i> YouTube</span>
          <span>·</span>
          <span class="inline-flex items-center gap-1"><i class="fa-solid fa-globe text-gold-300" aria-hidden="true"></i> senthil-kanitha-koodam-1.ai.studio</span>
        </div>
      </div>
    </div>
  `;
}

function updateLivePreviewOnly(): void {
  const previewEl = document.getElementById('spc-live-preview-container');
  if (previewEl) {
    previewEl.innerHTML = buildLivePosterPreviewHtml();
  }
}

// --- 1. Sidebar Folder Card (Right Below Existing Mathematical Symbols Folder) ---
function renderSidebarCreatorFolderCard(): void {
  const root = document.getElementById('symbol-poster-creator-root');
  if (!root) return;

  const allPosters = getAllUploadedPosters();
  const createdPosters = getCreatedPosters();
  const totalCount = allPosters.length;
  const createdCount = createdPosters.length;
  const adminUnlocked = isMathSymbolsAdminLoggedIn();
  const adminUser = getMathSymbolsAdminUsername();

  root.innerHTML = `
    <article
      class="group relative bg-white rounded-3xl shadow-lg border-2 border-gold-500/85 overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl"
      aria-labelledby="symbol-poster-creator-heading"
    >
      <!-- Header -->
      <div
        id="spc-card-trigger"
        role="button"
        tabindex="0"
        aria-label="கணிதக் குறியீட்டு போஸ்டர் உருவாக்கி & பதிவேற்றம் பெட்டகத்தைத் திற"
        class="relative bg-gradient-to-br from-[#061539] via-[#0d2760] to-[#17397d] px-5 py-4.5 border-b-2 border-gold-500 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold-400"
      >
        <div class="flex items-center justify-between gap-2 mb-3">
          <span class="text-[11px] font-extrabold text-gold-300 tracking-wide inline-flex items-center gap-1.5">
            <i class="fa-solid fa-wand-magic-sparkles text-gold-400" aria-hidden="true"></i>
            <span>புதிய போஸ்டர் பெட்டகம் · Symbol Poster Studio</span>
          </span>
          <button
            type="button"
            id="spc-card-admin-btn"
            class="min-h-[34px] px-2.5 py-1 rounded-lg bg-white/10 hover:bg-gold-500 text-gold-300 hover:text-royal-950 border border-gold-400/45 font-bold text-[11px] transition-colors inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            title="${adminUnlocked ? `உள்நுழைந்துள்ளது: ${escapeHtml(adminUser || 'Admin')} — பூட்ட கிளிக் செய்` : 'ஆசிரியர் உள்நுழைவு (Admin Login)'}"
          >
            <i class="fa-solid ${adminUnlocked ? 'fa-right-from-bracket' : 'fa-lock'} text-[10px]" aria-hidden="true"></i>
            <span>${adminUnlocked ? 'பூட்டு' : 'Admin'}</span>
          </button>
        </div>

        <div class="flex items-start gap-3.5">
          <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-300 via-gold-500 to-amber-600 p-[2.5px] shadow-md shrink-0">
            <div class="w-full h-full rounded-[13px] bg-[#061539] flex flex-col items-center justify-center text-gold-300 font-serif font-extrabold leading-none select-none">
              <span class="text-2xl">Σ π</span>
              <span class="text-[10px] font-sans font-bold text-amber-200 mt-1">POSTER</span>
            </div>
          </div>
          <div class="min-w-0 flex-1">
            <h3 id="symbol-poster-creator-heading" class="text-white font-extrabold text-base sm:text-[17px] leading-snug">
              கணிதக் குறியீட்டு போஸ்டர் உருவாக்கி &amp; பதிவேற்றம்
            </h3>
            <p class="mt-0.5 text-xs font-english font-bold text-gold-300">
              Symbol Poster Creator &amp; Upload
            </p>
            <p class="mt-1.5 text-[11px] font-semibold text-slate-200/90 tabular-nums">
              <span>${totalCount} மொத்த போஸ்டர்கள்</span>
              <span aria-hidden="true" class="mx-1.5 text-gold-400">·</span>
              <span class="text-gold-300">${createdCount} உருவாக்கியவை</span>
            </p>
          </div>
        </div>
      </div>

      <!-- Body -->
      <div class="p-4 sm:p-5 bg-gradient-to-b from-amber-50/35 via-white to-slate-50/60 space-y-3.5">
        <p class="text-xs text-slate-600 font-medium leading-relaxed">
          கணிதக் குறியீட்டைத் தேர்ந்தெடுத்து, தமிழ் &amp; ஆங்கில விளக்கத்துடன் தெளிவான கல்விப் போஸ்டராக உருவாக்கி மாணவர்களுக்காகப் பதிவேற்றலாம்.
        </p>

        ${
          allPosters.length > 0
            ? `
          <div class="grid grid-cols-2 gap-2">
            ${allPosters
              .slice(0, 4)
              .map((poster) => {
                const isPdf = isPosterPdf(poster);
                const src = getSafePosterImageSrc(poster);
                return `
                <button
                  type="button"
                  data-spc-card-lightbox="${escapeHtml(poster.id)}"
                  class="group/p rounded-xl border border-slate-200 hover:border-gold-500 bg-[#061539] overflow-hidden text-left shadow-2xs transition-all cursor-pointer"
                  title="${escapeHtml(formatPosterHeading(poster.symbol, poster.title))}"
                >
                  <div class="aspect-[4/3] w-full overflow-hidden flex items-center justify-center bg-[#061539]">
                    ${
                      isPdf
                        ? `<div class="flex flex-col items-center justify-center gap-1 p-2 text-center">
                            <i class="fa-solid fa-file-pdf text-2xl text-rose-400" aria-hidden="true"></i>
                            <span class="px-1.5 py-0.5 rounded bg-rose-600 text-white text-[9px] font-extrabold">PDF</span>
                          </div>`
                        : src
                          ? `<img src="${escapeHtml(src)}" alt="${escapeHtml(poster.title)}" referrerpolicy="no-referrer" class="w-full h-full object-cover group-hover/p:scale-105 transition-transform duration-200" />`
                          : `<span class="font-serif text-3xl font-extrabold text-gold-300">${escapeHtml(poster.symbol)}</span>`
                    }
                  </div>
                  <div class="px-2 py-1.5 bg-white flex items-center gap-1.5">
                    <span class="px-1.5 py-0.5 rounded bg-royal-900 text-gold-300 font-serif font-extrabold text-[11px] shrink-0">${escapeHtml(poster.symbol)}</span>
                    <span class="text-[11px] font-bold text-royal-950 truncate">${escapeHtml(poster.title)}</span>
                  </div>
                </button>
              `;
              })
              .join('')}
          </div>
        `
            : `
          <div class="rounded-xl bg-slate-50 border border-dashed border-slate-300 px-3.5 py-3 text-center text-xs text-slate-600 font-semibold">
            இன்னும் போஸ்டர்கள் பதிவேற்றப்படவில்லை. Admin உள்நுழைவு மூலம் புதிய குறியீட்டு போஸ்டரை உருவாக்கலாம்.
          </div>
        `
        }

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            id="spc-open-gallery-btn"
            class="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-[#071842] via-royal-900 to-[#0e2d6d] hover:from-royal-900 hover:to-[#133a8a] text-gold-300 hover:text-amber-200 border border-gold-500/75 font-extrabold text-xs shadow-sm transition-all inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <i class="fa-solid fa-images text-gold-400" aria-hidden="true"></i>
            <span>போஸ்டர்கள் (${totalCount})</span>
          </button>
          <button
            type="button"
            id="spc-open-creator-btn"
            class="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-amber-50 via-gold-100 to-amber-100 hover:from-gold-400 hover:to-amber-400 text-royal-950 border border-gold-500/80 font-extrabold text-xs shadow-xs transition-all inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <i class="fa-solid fa-wand-magic-sparkles text-royal-900" aria-hidden="true"></i>
            <span>போஸ்டர் உருவாக்கு</span>
          </button>
        </div>
      </div>
    </article>
  `;

  root.querySelector('#spc-card-trigger')?.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    if (target.closest('#spc-card-admin-btn')) return;
    openCreatorFolderModal('gallery');
  });

  root.querySelector('#spc-card-trigger')?.addEventListener('keydown', (e) => {
    const ke = e as KeyboardEvent;
    if (ke.key === 'Enter' || ke.key === ' ') {
      ke.preventDefault();
      openCreatorFolderModal('gallery');
    }
  });

  root.querySelector('#spc-open-gallery-btn')?.addEventListener('click', () => {
    openCreatorFolderModal('gallery');
  });

  root.querySelector('#spc-open-creator-btn')?.addEventListener('click', () => {
    openCreatorFolderModal('creator');
  });

  root.querySelector('#spc-card-admin-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (isMathSymbolsAdminLoggedIn()) {
      void logoutMathSymbolsAdmin();
    } else {
      openMathSymbolsLoginModal(() => {
        openCreatorFolderModal('creator');
      });
    }
  });

  root.querySelectorAll<HTMLElement>('[data-spc-card-lightbox]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pid = btn.getAttribute('data-spc-card-lightbox');
      if (pid) openPosterLightbox(pid);
    });
  });
}

// --- 2. Full Interactive Modal: Published Gallery + Live Symbol Poster Creator Studio ---
function ensureCreatorModalHost(): HTMLElement {
  let host = document.getElementById('skk-symbol-poster-creator-modal');
  if (!host) {
    host = document.createElement('div');
    host.id = 'skk-symbol-poster-creator-modal';
    host.className =
      'hidden fixed inset-0 z-[120] bg-[#040E27]/82 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-5 overflow-y-auto';
    host.setAttribute('role', 'dialog');
    host.setAttribute('aria-modal', 'true');
    host.setAttribute('aria-labelledby', 'spc-modal-title');
    document.body.appendChild(host);

    host.addEventListener('click', (e) => {
      if (e.target === host) {
        closeCreatorFolderModal();
      }
    });
  }
  return host;
}

export function openCreatorFolderModal(tab?: 'gallery' | 'creator'): void {
  if (tab) {
    activeTab = tab;
  }
  modalOpen = true;
  errorMessage = null;
  confirmDeleteId = null;
  const host = ensureCreatorModalHost();
  host.classList.remove('hidden');
  host.classList.add('flex');
  document.body.classList.add('overflow-hidden');
  renderCreatorFolderModal();
}

export function closeCreatorFolderModal(): void {
  modalOpen = false;
  confirmDeleteId = null;
  const host = document.getElementById('skk-symbol-poster-creator-modal');
  if (host) {
    host.classList.add('hidden');
    host.classList.remove('flex');
    host.innerHTML = '';
  }
  document.body.classList.remove('overflow-hidden');
}

function renderGalleryTabHtml(adminUnlocked: boolean): string {
  const filtered = getFilteredGalleryPosters();
  const totalAll = getPostersCount();
  const totalCreated = getCreatedPosters().length;
  const totalPinned = getAllUploadedPosters().filter((p) => p.pinned).length;

  return `
    <div class="space-y-5">
      <!-- Search & Filter Bar -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white rounded-2xl border border-slate-200 p-3.5 shadow-2xs">
        <div class="relative flex-1 min-w-0">
          <i class="fa-solid fa-magnifying-glass text-slate-400 text-xs absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true"></i>
          <input
            type="text"
            id="spc-gallery-search"
            value="${escapeHtml(gallerySearch)}"
            placeholder="குறியீடு, பெயர் அல்லது விளக்கம் தேடு... (π, சிக்மா, Root)"
            class="w-full min-h-[40px] pl-9 pr-8 py-1.5 rounded-xl border border-slate-200 focus:border-royal-900 focus:ring-2 focus:ring-royal-900/15 outline-none text-xs sm:text-sm font-semibold text-royal-950 bg-slate-50/70"
          />
          ${
            gallerySearch
              ? `<button type="button" id="spc-gallery-search-clear" aria-label="தேடலை அழி" class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-rose-600 text-xs font-extrabold px-1 cursor-pointer">✕</button>`
              : ''
          }
        </div>

        <div class="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl text-xs font-bold shrink-0">
          <button
            type="button"
            data-spc-filter="all"
            class="min-h-[34px] px-3 py-1 rounded-lg transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
              galleryFilter === 'all' ? 'bg-royal-900 text-gold-300 shadow-xs' : 'text-slate-700 hover:text-royal-950'
            }"
          >அனைத்தும் (${totalAll})</button>
          <button
            type="button"
            data-spc-filter="creator"
            class="min-h-[34px] px-3 py-1 rounded-lg transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
              galleryFilter === 'creator' ? 'bg-royal-900 text-gold-300 shadow-xs' : 'text-slate-700 hover:text-royal-950'
            }"
          >உருவாக்கியவை (${totalCreated})</button>
          <button
            type="button"
            data-spc-filter="pinned"
            class="min-h-[34px] px-3 py-1 rounded-lg transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
              galleryFilter === 'pinned' ? 'bg-royal-900 text-gold-300 shadow-xs' : 'text-slate-700 hover:text-royal-950'
            }"
          >பின் செய்தவை (${totalPinned})</button>
        </div>
      </div>

      ${
        filtered.length === 0
          ? `
        <div class="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-8 sm:p-10 text-center space-y-3">
          <div class="w-14 h-14 mx-auto rounded-2xl bg-royal-900/10 text-royal-900 flex items-center justify-center text-2xl">
            <i class="fa-solid fa-image" aria-hidden="true"></i>
          </div>
          <h4 class="text-base font-extrabold text-royal-950">
            ${totalAll === 0 ? 'இன்னும் கணிதக் குறியீட்டு போஸ்டர்கள் பதிவேற்றப்படவில்லை' : 'தேடிய போஸ்டர் கிடைக்கவில்லை'}
          </h4>
          <p class="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
            ${
              totalAll === 0
                ? 'ஆசிரியர் "போஸ்டர் உருவாக்கு" பிரிவில் குறியீட்டைத் தேர்ந்தெடுத்து போஸ்டராகப் பதிவேற்றியவுடன் அவை இங்கே மாணவர்களுக்குத் தோன்றும்.'
                : 'வேறு குறியீடு அல்லது வடிகட்டியைத் தேர்ந்தெடுத்துப் பார்க்கவும்.'
            }
          </p>
          <button
            type="button"
            id="spc-empty-go-creator"
            class="min-h-[42px] px-5 py-2 rounded-xl bg-royal-900 hover:bg-royal-800 text-gold-300 font-extrabold text-xs sm:text-sm shadow inline-flex items-center gap-2 cursor-pointer"
          >
            <i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i>
            <span>புதிய குறியீட்டு போஸ்டர் உருவாக்கு</span>
          </button>
        </div>
      `
          : `
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          ${filtered
            .map((poster) => {
              const isPdf = isPosterPdf(poster);
              const imgSrc = getSafePosterImageSrc(poster);
              const heading = formatPosterHeading(poster.symbol, poster.title);
              const isConfirmingDel = confirmDeleteId === poster.id;
              return `
              <article class="rounded-2xl bg-white border-2 ${
                poster.pinned ? 'border-gold-500 shadow-md' : 'border-slate-200 hover:border-gold-500/80 shadow-sm'
              } overflow-hidden flex flex-col transition-all">
                <!-- Top Heading -->
                <div class="bg-gradient-to-r from-[#061539] to-[#122e6b] px-4 py-3 border-b border-gold-500/60 flex items-center justify-between gap-2">
                  <div class="min-w-0">
                    <p class="text-[11px] font-bold text-gold-300 truncate">
                      ${poster.pinned ? 'பின் செய்யப்பட்டது · ' : ''}${isPdf ? 'PDF ஆவணம்' : poster.source === 'creator' ? 'போஸ்டர் உருவாக்கி' : 'பதிவேற்றிய போஸ்டர்'}
                    </p>
                    <h4 class="text-sm font-extrabold text-white truncate mt-0.5">${escapeHtml(heading)}</h4>
                  </div>
                  <span class="min-w-[38px] h-[38px] px-2 rounded-xl bg-white/12 border border-gold-400/60 text-gold-300 font-serif font-extrabold text-xl flex items-center justify-center shrink-0">
                    ${escapeHtml(poster.symbol)}
                  </span>
                </div>

                <!-- Poster Visual (Clickable Full-View Lightbox / PDF Viewer) -->
                <button
                  type="button"
                  data-spc-open-lightbox="${escapeHtml(poster.id)}"
                  class="group/img relative w-full bg-[#061539] p-2.5 flex items-center justify-center aspect-[4/5] overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold-400"
                >
                  ${
                    isPdf
                      ? `
                    <div class="flex flex-col items-center justify-center gap-3 px-4 text-center">
                      <div class="w-16 h-16 rounded-2xl bg-rose-600/25 border border-rose-400/60 text-rose-300 flex items-center justify-center text-3xl shadow-md">
                        <i class="fa-solid fa-file-pdf" aria-hidden="true"></i>
                      </div>
                      <span class="px-2.5 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-extrabold tracking-wide">PDF ஆவணம்</span>
                      <p class="text-xs font-bold text-slate-200 line-clamp-2 break-all">${escapeHtml(poster.fileName || `${poster.title}.pdf`)}</p>
                    </div>
                  `
                      : imgSrc
                        ? `<img
                            src="${escapeHtml(imgSrc)}"
                            alt="${escapeHtml(heading)}"
                            referrerpolicy="no-referrer"
                            class="w-full h-full object-contain rounded-lg transition-transform duration-200 group-hover/img:scale-[1.02]"
                          />`
                        : `<span class="font-serif text-6xl font-extrabold text-gold-300">${escapeHtml(poster.symbol)}</span>`
                  }
                  <span class="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-[#040E27]/85 group-hover/img:bg-gold-500 text-gold-300 group-hover/img:text-royal-950 border border-gold-400/60 text-[11px] font-extrabold inline-flex items-center gap-1 shadow">
                    <i class="fa-solid ${isPdf ? 'fa-file-pdf' : 'fa-magnifying-glass-plus'}" aria-hidden="true"></i>
                    <span>${isPdf ? 'PDF திற' : 'முழுப் பார்வை'}</span>
                  </span>
                </button>

                <!-- Bottom Info + Actions -->
                <div class="p-3.5 flex-1 flex flex-col justify-between gap-3 bg-white">
                  <p class="text-xs text-slate-700 font-medium leading-relaxed line-clamp-3 whitespace-pre-line">
                    ${escapeHtml(poster.explanation)}
                  </p>

                  <div class="pt-2.5 border-t border-slate-100 space-y-2">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        data-spc-open-lightbox="${escapeHtml(poster.id)}"
                        class="min-h-[34px] px-3 py-1 rounded-lg bg-slate-100 hover:bg-royal-900 text-royal-950 hover:text-gold-300 font-extrabold text-[11px] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <i class="fa-solid fa-expand" aria-hidden="true"></i>
                        <span>திற / பதிவிறக்கு</span>
                      </button>

                      ${
                        adminUnlocked
                          ? isConfirmingDel
                            ? `
                          <div class="inline-flex items-center gap-1.5">
                            <span class="text-[11px] font-extrabold text-rose-700">நீக்கவா?</span>
                            <button
                              type="button"
                              data-spc-confirm-del="${escapeHtml(poster.id)}"
                              class="min-h-[32px] px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-[11px] cursor-pointer"
                            >ஆம்</button>
                            <button
                              type="button"
                              data-spc-cancel-del
                              class="min-h-[32px] px-2.5 py-1 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-[11px] cursor-pointer"
                            >இல்லை</button>
                          </div>
                        `
                            : `
                          <div class="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              data-spc-pin="${escapeHtml(poster.id)}"
                              title="${poster.pinned ? 'பின் நீக்கு (Unpin)' : 'மேலே பின் செய் (Pin)'}"
                              class="min-h-[34px] px-2.5 py-1 rounded-lg ${
                                poster.pinned
                                  ? 'bg-amber-100 text-amber-900 border border-amber-400'
                                  : 'bg-slate-100 hover:bg-amber-50 text-slate-700 border border-slate-200'
                              } font-extrabold text-[11px] inline-flex items-center gap-1 transition-colors cursor-pointer"
                            >
                              <i class="fa-solid fa-thumbtack" aria-hidden="true"></i>
                              <span>${poster.pinned ? 'பின் நீக்கு' : 'பின்'}</span>
                            </button>
                            <button
                              type="button"
                              data-spc-ask-del="${escapeHtml(poster.id)}"
                              title="போஸ்டரை நீக்கு (Delete)"
                              class="min-h-[34px] px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 font-extrabold text-[11px] inline-flex items-center gap-1 transition-colors cursor-pointer"
                            >
                              <i class="fa-solid fa-trash-can" aria-hidden="true"></i>
                              <span>நீக்கு</span>
                            </button>
                          </div>
                        `
                          : ''
                      }
                    </div>

                    <!-- Social Action Buttons inside Poster Card -->
                    <div class="grid grid-cols-3 gap-1.5 pt-1">
                      <a
                        href="https://chat.whatsapp.com/CSvby7b0Q0V0G2cc1XIVj9"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="min-h-[32px] px-2 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-[10.5px] inline-flex items-center justify-center gap-1 shadow-2xs transition-colors"
                        title="WhatsApp குழு"
                      >
                        <i class="fa-brands fa-whatsapp text-xs" aria-hidden="true"></i>
                        <span class="truncate">WhatsApp</span>
                      </a>
                      <a
                        href="https://youtube.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="min-h-[32px] px-2 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-[10.5px] inline-flex items-center justify-center gap-1 shadow-2xs transition-colors"
                        title="YouTube சேனல்"
                      >
                        <i class="fa-brands fa-youtube text-xs" aria-hidden="true"></i>
                        <span class="truncate">YouTube</span>
                      </a>
                      <a
                        href="https://instagram.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="min-h-[32px] px-2 py-1.5 rounded-lg bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500 hover:opacity-95 text-white font-extrabold text-[10.5px] inline-flex items-center justify-center gap-1 shadow-2xs transition-colors"
                        title="Instagram பக்கம்"
                      >
                        <i class="fa-brands fa-instagram text-xs" aria-hidden="true"></i>
                        <span class="truncate">Instagram</span>
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            `;
            })
            .join('')}
        </div>
      `
      }
    </div>
  `;
}

function renderCreatorTabHtml(adminUnlocked: boolean): string {
  if (!adminUnlocked) {
    return `
      <div class="rounded-2xl bg-white border-2 border-gold-500/80 p-7 sm:p-10 text-center max-w-xl mx-auto my-4 space-y-4 shadow-md">
        <div class="w-16 h-16 mx-auto rounded-2xl bg-royal-900 text-gold-300 flex items-center justify-center text-2xl shadow">
          <i class="fa-solid fa-user-lock" aria-hidden="true"></i>
        </div>
        <h4 class="text-lg font-extrabold text-royal-950">
          ஆசிரியர் உள்நுழைவு தேவை (Admin Login Required)
        </h4>
        <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
          புதிய கணிதக் குறியீட்டு போஸ்டர்களை உருவாக்கிப் பதிவேற்ற உங்கள் Admin பயனர்பெயர் மற்றும் கடவுச்சொல் மூலம் உள்நுழையவும். மாணவர்கள் "போஸ்டர் பட்டியல்" பிரிவில் அனைத்துப் போஸ்டர்களையும் உள்நுழைவின்றி பார்க்கலாம்.
        </p>
        <div class="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <button
            type="button"
            id="spc-unlock-admin-btn"
            class="min-h-[44px] px-6 py-2.5 rounded-xl bg-royal-900 hover:bg-royal-800 text-gold-300 font-extrabold text-sm shadow inline-flex items-center gap-2 cursor-pointer"
          >
            <i class="fa-solid fa-right-to-bracket" aria-hidden="true"></i>
            <span>Admin உள்நுழைவு (Login)</span>
          </button>
          <button
            type="button"
            id="spc-switch-to-gallery-btn"
            class="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-royal-950 font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <i class="fa-solid fa-images" aria-hidden="true"></i>
            <span>போஸ்டர்களைப் பார்</span>
          </button>
        </div>
      </div>
    `;
  }

  return `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <!-- Left Zone (7 cols): Symbol Selector + Clean Tamil & English Form -->
      <form id="spc-creator-form" class="lg:col-span-7 rounded-2xl bg-white border border-slate-200 shadow-sm p-4 sm:p-5 space-y-4">
        <!-- Step 1: Select Common Math Symbol or Type Custom -->
        <div class="space-y-2.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <label class="text-xs sm:text-sm font-extrabold text-royal-950 inline-flex items-center gap-1.5">
              <i class="fa-solid fa-shapes text-amber-600" aria-hidden="true"></i>
              <span>1. கணிதக் குறியீட்டைத் தேர்ந்தெடுக்கவும் (Select Math Symbol) *</span>
            </label>
            <span class="text-[11px] font-bold text-slate-500">26 பொதுவான குறியீடுகள்</span>
          </div>

          <div class="grid grid-cols-6 sm:grid-cols-9 gap-1.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
            ${CREATOR_SYMBOL_PALETTE.map((item) => {
              const isSelected = draftSymbol.trim() === item.glyph;
              return `
                <button
                  type="button"
                  data-spc-select-glyph="${escapeHtml(item.glyph)}"
                  title="${escapeHtml(`${item.tamilName} (${item.englishName})`)}"
                  class="min-h-[42px] px-1.5 rounded-xl font-serif font-extrabold ${
                    item.glyph.length > 2 ? 'text-xs sm:text-sm' : 'text-lg sm:text-xl'
                  } border transition-all flex items-center justify-center cursor-pointer ${
                    isSelected
                      ? 'bg-royal-900 text-gold-300 border-gold-500 shadow-md ring-2 ring-gold-400/60 scale-[1.03]'
                      : 'bg-white hover:bg-royal-900 text-royal-950 hover:text-gold-300 border-slate-200 hover:border-gold-500'
                  }"
                >
                  ${escapeHtml(item.glyph)}
                </button>
              `;
            }).join('')}
          </div>

          <!-- Custom Symbol Input -->
          <div class="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-1">
            <div class="sm:col-span-4">
              <label for="spc-symbol-input" class="block text-xs font-extrabold text-royal-950 mb-1">
                தேர்ந்தெடுத்த / வேறு குறியீடு *
              </label>
              <input
                type="text"
                id="spc-symbol-input"
                required
                maxlength="20"
                value="${escapeHtml(draftSymbol)}"
                placeholder="π, Σ, ±, f(x)..."
                class="w-full min-h-[44px] px-3 py-2 rounded-xl border-2 border-gold-500/80 focus:border-royal-900 focus:ring-2 focus:ring-royal-900/15 outline-none text-2xl font-serif font-extrabold text-center text-royal-950 bg-amber-50/50"
              />
            </div>

            <div class="sm:col-span-8">
              <label class="block text-xs font-extrabold text-royal-950 mb-1">
                போஸ்டர் வண்ண அமைப்பு (Poster Color Theme)
              </label>
              <div class="grid grid-cols-3 gap-1.5">
                {THEME_BUTTONS}
              </div>
            </div>
          </div>
        </div>

        <!-- Step 2: Tamil & English Name -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
          <div>
            <label for="spc-tamil-name" class="block text-xs font-extrabold text-royal-950 mb-1">
              2. குறியீட்டின் பெயர் — தமிழில் *
            </label>
            <input
              type="text"
              id="spc-tamil-name"
              maxlength="120"
              value="${escapeHtml(draftTamilName)}"
              placeholder="எ.கா: பை / வர்க்கமூலம் / கூட்டுத்தொகை"
              class="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-300 focus:border-royal-900 focus:ring-2 focus:ring-royal-900/15 outline-none text-xs sm:text-sm font-bold text-royal-950 bg-white"
            />
          </div>
          <div>
            <label for="spc-english-name" class="block text-xs font-extrabold text-royal-950 mb-1">
              Symbol Name — In English
            </label>
            <input
              type="text"
              id="spc-english-name"
              maxlength="120"
              value="${escapeHtml(draftEnglishName)}"
              placeholder="e.g., Pi / Square Root / Summation"
              class="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-300 focus:border-royal-900 focus:ring-2 focus:ring-royal-900/15 outline-none text-xs sm:text-sm font-bold text-royal-950 bg-white"
            />
          </div>
        </div>

        <!-- Step 3: Explanation, Usage, Example -->
        <div class="space-y-3">
          <div>
            <label for="spc-explanation" class="block text-xs font-extrabold text-royal-950 mb-1">
              3. விளக்கம் (Explanation) *
            </label>
            <textarea
              id="spc-explanation"
              rows="3"
              required
              maxlength="1200"
              placeholder="மாணவர்கள் எளிதாகப் புரிந்துகொள்ளும் வகையில் குறியீட்டின் விளக்கத்தைத் தமிழ் / ஆங்கிலத்தில் எழுதவும்..."
              class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 focus:ring-2 focus:ring-royal-900/15 outline-none text-xs sm:text-sm font-medium text-slate-900 bg-white leading-relaxed"
            >${escapeHtml(draftExplanation)}</textarea>
          </div>

          <div>
            <label for="spc-usage" class="block text-xs font-extrabold text-royal-950 mb-1">
              4. பயன்பாடு (Practical Usage / Where It Is Used)
            </label>
            <textarea
              id="spc-usage"
              rows="2"
              maxlength="800"
              placeholder="எ.கா: வட்டத்தின் சுற்றளவு, பரப்பளவு மற்றும் வடிவியல் கணக்குகளில் பயன்படுகிறது."
              class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-royal-900 focus:ring-2 focus:ring-royal-900/15 outline-none text-xs sm:text-sm font-medium text-slate-900 bg-white leading-relaxed"
            >${escapeHtml(draftUsage)}</textarea>
          </div>

          <div>
            <label for="spc-example" class="block text-xs font-extrabold text-royal-950 mb-1">
              5. எடுத்துக்காட்டு (Example)
            </label>
            <input
              type="text"
              id="spc-example"
              maxlength="400"
              value="${escapeHtml(draftExample)}"
              placeholder="எ.கா: வட்டத்தின் பரப்பளவு A = πr², π ≈ 3.14"
              class="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-300 focus:border-royal-900 focus:ring-2 focus:ring-royal-900/15 outline-none text-xs sm:text-sm font-semibold text-royal-950 bg-amber-50/40"
            />
          </div>
        </div>

        <!-- Pin & Reset Row -->
        <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <label class="inline-flex items-center gap-2 text-xs font-extrabold text-royal-950 cursor-pointer select-none">
            <input
              type="checkbox"
              id="spc-pinned-checkbox"
              ${draftPinned ? 'checked' : ''}
              class="w-4 h-4 rounded border-slate-300 text-royal-900 focus:ring-royal-900"
            />
            <span>முக்கியமானதாக மேலே பின் செய் (Pin Poster)</span>
          </label>

          <button
            type="button"
            id="spc-clear-form-btn"
            class="min-h-[36px] px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <i class="fa-solid fa-rotate-left" aria-hidden="true"></i>
            <span>படிவத்தைத் துடை</span>
          </button>
        </div>

        ${
          errorMessage
            ? `<div class="px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 text-xs font-bold flex items-center gap-2">
                <i class="fa-solid fa-triangle-exclamation text-rose-600 shrink-0" aria-hidden="true"></i>
                <span>${escapeHtml(errorMessage)}</span>
              </div>`
            : ''
        }
      </form>

      <!-- Right Zone (5 cols): Live Educational Poster Preview + Upload Poster CTA -->
      <div class="lg:col-span-5 space-y-3.5 lg:sticky lg:top-0">
        <div class="flex items-center justify-between gap-2">
          <p class="text-xs font-extrabold text-royal-950 inline-flex items-center gap-1.5">
            <i class="fa-solid fa-eye text-amber-600" aria-hidden="true"></i>
            <span>நேரடி போஸ்டர் முன்னோட்டம் (Live Poster Preview)</span>
          </p>
          <span class="text-[11px] font-bold text-slate-500">HD PNG</span>
        </div>

        <div id="spc-live-preview-container">
          ${buildLivePosterPreviewHtml()}
        </div>

        <div class="space-y-2 pt-1">
          <button
            type="button"
            id="spc-upload-poster-btn"
            ${uploadingPoster ? 'disabled' : ''}
            class="w-full min-h-[48px] px-5 py-3 rounded-xl bg-gradient-to-r from-[#061539] via-royal-900 to-[#113175] hover:from-royal-900 hover:to-[#184196] disabled:opacity-60 text-gold-300 hover:text-amber-200 border-2 border-gold-500 font-extrabold text-sm shadow-lg transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <i class="fa-solid ${uploadingPoster ? 'fa-spinner fa-spin' : 'fa-cloud-arrow-up'}" aria-hidden="true"></i>
            <span>${uploadingPoster ? 'போஸ்டர் பதிவேற்றப்படுகிறது...' : 'போஸ்டராகப் பதிவேற்று (Upload Poster)'}</span>
          </button>

          <button
            type="button"
            id="spc-download-preview-btn"
            ${!lastSuccessfullyUploadedPoster ? 'disabled' : ''}
            class="w-full min-h-[40px] px-4 py-2 rounded-xl ${
              !lastSuccessfullyUploadedPoster
                ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed opacity-75'
                : 'bg-white hover:bg-amber-50 text-royal-950 border border-slate-300 hover:border-gold-500 cursor-pointer'
            } font-bold text-xs inline-flex items-center justify-center gap-2 transition-colors"
            title="${!lastSuccessfullyUploadedPoster ? 'முதலில் போஸ்டரைப் பதிவேற்றவும் (Upload Poster first)' : 'வெற்றிகரமாகப் பதிவேற்றப்பட்ட போஸ்டரைப் PNG படமாகப் பதிவிறக்கு'}"
          >
            <i class="fa-solid fa-download ${!lastSuccessfullyUploadedPoster ? 'text-slate-400' : 'text-royal-800'}" aria-hidden="true"></i>
            <span>${!lastSuccessfullyUploadedPoster ? 'முதலில் பதிவேற்றவும் (Upload First)' : 'பதிவேற்றிய போஸ்டரை PNG படமாகப் பதிவிறக்கு'}</span>
          </button>

          <!-- Social Buttons: WhatsApp, YouTube, Instagram -->
          <div class="grid grid-cols-3 gap-2 pt-1.5">
            <a
              href="https://chat.whatsapp.com/CSvby7b0Q0V0G2cc1XIVj9"
              target="_blank"
              rel="noopener noreferrer"
              class="min-h-[38px] px-2.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-[11px] inline-flex items-center justify-center gap-1.5 shadow-xs transition-colors"
              title="WhatsApp குழுவில் இணைய"
            >
              <i class="fa-brands fa-whatsapp text-sm" aria-hidden="true"></i>
              <span class="truncate">WhatsApp</span>
            </a>
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noopener noreferrer"
              class="min-h-[38px] px-2.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-[11px] inline-flex items-center justify-center gap-1.5 shadow-xs transition-colors"
              title="YouTube சேனல்"
            >
              <i class="fa-brands fa-youtube text-sm" aria-hidden="true"></i>
              <span class="truncate">YouTube</span>
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              class="min-h-[38px] px-2.5 py-2 rounded-xl bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500 hover:opacity-95 text-white font-extrabold text-[11px] inline-flex items-center justify-center gap-1.5 shadow-xs transition-colors"
              title="Instagram பக்கம்"
            >
              <i class="fa-brands fa-instagram text-sm" aria-hidden="true"></i>
              <span class="truncate">Instagram</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  `.replace(
    '{THEME_BUTTONS}',
    (['navy', 'emerald', 'crimson'] as PosterThemeId[])
      .map((tid) => {
        const t = POSTER_THEMES[tid];
        const active = draftTheme === tid;
        return `
          <button
            type="button"
            data-spc-theme="${tid}"
            class="min-h-[44px] px-2 py-1.5 rounded-xl border-2 text-[11px] font-extrabold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              active
                ? 'border-gold-500 bg-amber-50 text-royal-950 shadow-xs'
                : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
            }"
          >
            <span class="w-3.5 h-3.5 rounded-full shrink-0 border border-amber-400" style="background: ${t.headerMid};"></span>
            <span class="truncate">${escapeHtml(t.labelTa.split(' ')[0])}</span>
          </button>
        `;
      })
      .join(''),
  );
}

function renderCreatorFolderModal(): void {
  if (!modalOpen) return;
  const host = ensureCreatorModalHost();
  const adminUnlocked = isMathSymbolsAdminLoggedIn();
  const adminUser = getMathSymbolsAdminUsername();
  const totalPosters = getPostersCount();

  host.innerHTML = `
    <div class="relative w-full max-w-6xl max-h-[93vh] bg-slate-50 rounded-3xl shadow-2xl border-2 border-gold-500 overflow-hidden flex flex-col my-auto">
      <!-- Modal Top Header -->
      <div class="bg-gradient-to-r from-[#061539] via-[#0c2459] to-[#153475] px-5 sm:px-7 py-4 border-b-2 border-gold-500 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div class="flex items-center gap-3.5 min-w-0">
          <div class="w-12 h-12 rounded-2xl bg-gold-500/20 border-2 border-gold-400/80 text-gold-300 font-serif font-extrabold text-2xl flex items-center justify-center shrink-0">
            Σπ
          </div>
          <div class="min-w-0">
            <p class="text-[11px] font-extrabold text-gold-300 tracking-wide">
              செந்தில் கணித கூடம் · Symbol Poster Creator &amp; Upload
            </p>
            <h3 id="spc-modal-title" class="text-base sm:text-xl font-extrabold text-white leading-snug">
              கணிதக் குறியீட்டு போஸ்டர் உருவாக்கி &amp; பதிவேற்றம்
            </h3>
          </div>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <button
            type="button"
            id="spc-modal-admin-btn"
            class="min-h-[40px] px-3.5 py-1.5 rounded-xl ${
              adminUnlocked
                ? 'bg-emerald-500/20 hover:bg-rose-500/25 text-emerald-200 hover:text-rose-100 border border-emerald-400/50'
                : 'bg-white/12 hover:bg-gold-500 text-gold-300 hover:text-royal-950 border border-gold-400/50'
            } font-extrabold text-xs inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
          >
            <i class="fa-solid ${adminUnlocked ? 'fa-right-from-bracket' : 'fa-lock'}" aria-hidden="true"></i>
            <span>${adminUnlocked ? `${escapeHtml(adminUser || 'Admin')} · பூட்டு` : 'Admin Login'}</span>
          </button>

          <button
            type="button"
            id="spc-modal-close"
            aria-label="மூடு (Close)"
            class="min-w-[40px] min-h-[40px] rounded-xl bg-white/12 hover:bg-gold-500 text-white hover:text-royal-950 border border-white/25 flex items-center justify-center text-lg transition-colors cursor-pointer"
          >
            <i class="fa-solid fa-xmark" aria-hidden="true"></i>
          </button>
        </div>
      </div>

      <!-- Segmented Navigation Bar -->
      <div class="bg-white px-5 sm:px-7 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div class="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
          <button
            type="button"
            data-spc-tab="gallery"
            class="min-h-[38px] px-4 py-1.5 rounded-lg text-xs sm:text-sm font-extrabold transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer tabular-nums ${
              activeTab === 'gallery'
                ? 'bg-royal-900 text-gold-300 shadow-xs'
                : 'text-slate-700 hover:text-royal-950'
            }"
          >
            <i class="fa-solid fa-images" aria-hidden="true"></i>
            <span>போஸ்டர் பட்டியல் (${totalPosters})</span>
          </button>
          <button
            type="button"
            data-spc-tab="creator"
            class="min-h-[38px] px-4 py-1.5 rounded-lg text-xs sm:text-sm font-extrabold transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'creator'
                ? 'bg-royal-900 text-gold-300 shadow-xs'
                : 'text-slate-700 hover:text-royal-950'
            }"
          >
            <i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i>
            <span>புதிய போஸ்டர் உருவாக்கி &amp; பதிவேற்றம்</span>
          </button>
        </div>

        <p class="text-[11px] font-semibold text-slate-500">
          பதிவேற்றும் போஸ்டர்கள் ஏற்கனவே உள்ள கணிதக் குறியீடுகள் ஃபோல்டரிலும் தானாகவே இணையும்
        </p>
      </div>

      <!-- Scrollable Modal Body -->
      <div class="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
        ${
          statusMessage
            ? `
          <div class="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs sm:text-sm font-bold flex items-center justify-between gap-2">
            <span class="inline-flex items-center gap-2">
              <i class="fa-solid fa-circle-check text-emerald-600 shrink-0" aria-hidden="true"></i>
              <span>${escapeHtml(statusMessage)}</span>
            </span>
            <button type="button" id="spc-dismiss-status" class="text-emerald-700 hover:text-emerald-950 font-extrabold text-xs px-2 cursor-pointer">✕</button>
          </div>
        `
            : ''
        }

        ${activeTab === 'gallery' ? renderGalleryTabHtml(adminUnlocked) : renderCreatorTabHtml(adminUnlocked)}
      </div>
    </div>
  `;

  wireCreatorModalEvents(host);
}

function wireCreatorModalEvents(host: HTMLElement): void {
  host.querySelector('#spc-modal-close')?.addEventListener('click', closeCreatorFolderModal);
  host.querySelector('#spc-dismiss-status')?.addEventListener('click', () => {
    statusMessage = null;
    renderCreatorFolderModal();
  });

  host.querySelector('#spc-modal-admin-btn')?.addEventListener('click', () => {
    if (isMathSymbolsAdminLoggedIn()) {
      void logoutMathSymbolsAdmin();
    } else {
      openMathSymbolsLoginModal(() => {
        renderCreatorFolderModal();
      });
    }
  });

  host.querySelectorAll<HTMLButtonElement>('[data-spc-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.getAttribute('data-spc-tab') as 'gallery' | 'creator';
      if (next && next !== activeTab) {
        activeTab = next;
        errorMessage = null;
        renderCreatorFolderModal();
      }
    });
  });

  // --- Gallery Tab Events ---
  if (activeTab === 'gallery') {
    const searchEl = host.querySelector<HTMLInputElement>('#spc-gallery-search');
    searchEl?.addEventListener('input', () => {
      const pos = searchEl.selectionStart ?? searchEl.value.length;
      gallerySearch = searchEl.value;
      renderCreatorFolderModal();
      const nextInput = document.getElementById('spc-gallery-search') as HTMLInputElement | null;
      if (nextInput) {
        nextInput.focus();
        try {
          nextInput.setSelectionRange(pos, pos);
        } catch {
          // Ignore
        }
      }
    });

    host.querySelector('#spc-gallery-search-clear')?.addEventListener('click', () => {
      gallerySearch = '';
      renderCreatorFolderModal();
    });

    host.querySelectorAll<HTMLButtonElement>('[data-spc-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const f = btn.getAttribute('data-spc-filter') as 'all' | 'creator' | 'pinned';
        if (f) {
          galleryFilter = f;
          renderCreatorFolderModal();
        }
      });
    });

    host.querySelector('#spc-empty-go-creator')?.addEventListener('click', () => {
      activeTab = 'creator';
      renderCreatorFolderModal();
    });

    host.querySelectorAll<HTMLElement>('[data-spc-open-lightbox]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pid = btn.getAttribute('data-spc-open-lightbox');
        if (pid) openPosterLightbox(pid);
      });
    });

    host.querySelectorAll<HTMLButtonElement>('[data-spc-pin]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const pid = btn.getAttribute('data-spc-pin');
        if (pid) {
          await togglePinPosterById(pid);
        }
      });
    });

    host.querySelectorAll<HTMLButtonElement>('[data-spc-ask-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        confirmDeleteId = btn.getAttribute('data-spc-ask-del');
        renderCreatorFolderModal();
      });
    });

    host.querySelectorAll<HTMLButtonElement>('[data-spc-cancel-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        confirmDeleteId = null;
        renderCreatorFolderModal();
      });
    });

    host.querySelectorAll<HTMLButtonElement>('[data-spc-confirm-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const pid = btn.getAttribute('data-spc-confirm-del');
        if (!pid) return;
        const ok = await deletePosterById(pid);
        confirmDeleteId = null;
        if (ok) {
          statusMessage = 'கணிதக் குறியீட்டு போஸ்டர் நீக்கப்பட்டது.';
        }
        renderCreatorFolderModal();
      });
    });
    return;
  }

  // --- Creator Tab Events ---
  host.querySelector('#spc-unlock-admin-btn')?.addEventListener('click', () => {
    openMathSymbolsLoginModal(() => {
      renderCreatorFolderModal();
    });
  });

  host.querySelector('#spc-switch-to-gallery-btn')?.addEventListener('click', () => {
    activeTab = 'gallery';
    renderCreatorFolderModal();
  });

  // Symbol Palette Selection
  host.querySelectorAll<HTMLButtonElement>('[data-spc-select-glyph]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const glyph = btn.getAttribute('data-spc-select-glyph') || '';
      const preset = CREATOR_SYMBOL_PALETTE.find((p) => p.glyph === glyph);
      const prevPreset = lastAutoHintGlyph
        ? CREATOR_SYMBOL_PALETTE.find((p) => p.glyph === lastAutoHintGlyph)
        : null;

      draftSymbol = glyph;
      if (preset) {
        const taWasEmptyOrHint =
          !draftTamilName.trim() || (prevPreset && draftTamilName.trim() === prevPreset.tamilName);
        const enWasEmptyOrHint =
          !draftEnglishName.trim() ||
          (prevPreset && draftEnglishName.trim() === prevPreset.englishName);
        if (taWasEmptyOrHint) draftTamilName = preset.tamilName;
        if (enWasEmptyOrHint) draftEnglishName = preset.englishName;
        lastAutoHintGlyph = glyph;
      }
      errorMessage = null;
      renderCreatorFolderModal();
    });
  });

  // Theme Buttons
  host.querySelectorAll<HTMLButtonElement>('[data-spc-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tid = btn.getAttribute('data-spc-theme') as PosterThemeId;
      if (tid && POSTER_THEMES[tid]) {
        draftTheme = tid;
        renderCreatorFolderModal();
      }
    });
  });

  // Live Input Listeners (update preview smoothly without rebuilding form inputs)
  const symInput = host.querySelector<HTMLInputElement>('#spc-symbol-input');
  symInput?.addEventListener('input', () => {
    draftSymbol = symInput.value;
    updateLivePreviewOnly();
  });

  const taInput = host.querySelector<HTMLInputElement>('#spc-tamil-name');
  taInput?.addEventListener('input', () => {
    draftTamilName = taInput.value;
    updateLivePreviewOnly();
  });

  const enInput = host.querySelector<HTMLInputElement>('#spc-english-name');
  enInput?.addEventListener('input', () => {
    draftEnglishName = enInput.value;
    updateLivePreviewOnly();
  });

  const expInput = host.querySelector<HTMLTextAreaElement>('#spc-explanation');
  expInput?.addEventListener('input', () => {
    draftExplanation = expInput.value;
    updateLivePreviewOnly();
  });

  const usageInput = host.querySelector<HTMLTextAreaElement>('#spc-usage');
  usageInput?.addEventListener('input', () => {
    draftUsage = usageInput.value;
    updateLivePreviewOnly();
  });

  const exampleInput = host.querySelector<HTMLInputElement>('#spc-example');
  exampleInput?.addEventListener('input', () => {
    draftExample = exampleInput.value;
    updateLivePreviewOnly();
  });

  const pinCheckbox = host.querySelector<HTMLInputElement>('#spc-pinned-checkbox');
  pinCheckbox?.addEventListener('change', () => {
    draftPinned = Boolean(pinCheckbox.checked);
  });

  host.querySelector('#spc-clear-form-btn')?.addEventListener('click', () => {
    draftSymbol = 'π';
    draftTamilName = 'பை';
    draftEnglishName = 'Pi';
    draftExplanation = '';
    draftUsage = '';
    draftExample = '';
    draftPinned = false;
    lastAutoHintGlyph = 'π';
    errorMessage = null;
    renderCreatorFolderModal();
  });

  // Download Live Poster Preview as PNG (with subtle transparent SKK header & footer)
  host.querySelector('#spc-download-preview-btn')?.addEventListener('click', () => {
    const targetPoster = lastSuccessfullyUploadedPoster || {
      symbol: draftSymbol,
      tamilName: draftTamilName,
      englishName: draftEnglishName,
      explanation: draftExplanation || 'கணிதக் குறியீட்டின் விளக்கம்',
      usage: draftUsage,
      example: draftExample,
      themeId: draftTheme,
    };
    const dataUrl = renderPosterToCanvasDataUrl({
      symbol: targetPoster.symbol,
      tamilName: targetPoster.tamilName,
      englishName: targetPoster.englishName,
      explanation: targetPoster.explanation,
      usage: targetPoster.usage,
      example: targetPoster.example,
      themeId: targetPoster.themeId,
    });
    if (!dataUrl) return;
    const safeName =
      getDisplayTitle(targetPoster.tamilName, targetPoster.englishName)
        .replace(/[^a-zA-Z0-9\u0B80-\u0BFF]+/g, '_')
        .slice(0, 42) || 'math_symbol_poster';
    void downloadBrandedFile(dataUrl, `${safeName}.png`, { fallbackHref: dataUrl, silent: true });
  });

  // Upload Generated Educational Poster
  const handleUploadSubmit = async () => {
    if (uploadingPoster) return;

    // Sync input values from DOM directly
    const symEl = host.querySelector<HTMLInputElement>('#spc-symbol-input');
    if (symEl) draftSymbol = symEl.value;
    const taEl = host.querySelector<HTMLInputElement>('#spc-tamil-name');
    if (taEl) draftTamilName = taEl.value;
    const enEl = host.querySelector<HTMLInputElement>('#spc-english-name');
    if (enEl) draftEnglishName = enEl.value;
    const expEl = host.querySelector<HTMLTextAreaElement>('#spc-explanation');
    if (expEl) draftExplanation = expEl.value;
    const usageEl = host.querySelector<HTMLTextAreaElement>('#spc-usage');
    if (usageEl) draftUsage = usageEl.value;
    const exEl = host.querySelector<HTMLInputElement>('#spc-example');
    if (exEl) draftExample = exEl.value;

    if (!draftSymbol.trim()) {
      errorMessage = 'தயவுசெய்து ஒரு கணிதக் குறியீட்டைத் தேர்ந்தெடுக்கவும் அல்லது டைப் செய்யவும்.';
      renderCreatorFolderModal();
      return;
    }
    if (!draftTamilName.trim() && !draftEnglishName.trim()) {
      errorMessage = 'தயவுசெய்து குறியீட்டின் பெயரை (தமிழ் அல்லது ஆங்கிலத்தில்) உள்ளிடவும்.';
      renderCreatorFolderModal();
      return;
    }
    if (!draftExplanation.trim()) {
      errorMessage = 'தயவுசெய்து குறியீட்டின் விளக்கத்தை (Explanation) உள்ளிடவும் — இந்த விவரம் கட்டாயமானது.';
      renderCreatorFolderModal();
      return;
    }

    uploadingPoster = true;
    errorMessage = null;
    renderCreatorFolderModal();

    const imageDataUrl = renderPosterToCanvasDataUrl({
      symbol: draftSymbol,
      tamilName: draftTamilName,
      englishName: draftEnglishName,
      explanation: draftExplanation,
      usage: draftUsage,
      example: draftExample,
      themeId: draftTheme,
    });

    const result = await uploadCreatedPoster({
      symbol: draftSymbol,
      tamilName: draftTamilName,
      englishName: draftEnglishName,
      explanation: draftExplanation,
      usage: draftUsage,
      example: draftExample,
      posterTheme: draftTheme,
      imageDataUrl,
      pinned: draftPinned,
    });

    uploadingPoster = false;

    if (!result.ok) {
      errorMessage = result.error || 'போஸ்டரைப் பதிவேற்ற முடியவில்லை.';
      renderCreatorFolderModal();
      return;
    }

    // Success! Save last successfully uploaded poster so download button is enabled
    lastSuccessfullyUploadedPoster = {
      symbol: draftSymbol,
      tamilName: draftTamilName,
      englishName: draftEnglishName,
      explanation: draftExplanation || 'கணிதக் குறியீட்டின் விளக்கம்',
      usage: draftUsage,
      example: draftExample,
      themeId: draftTheme,
    };

    statusMessage =
      'சக்சஸ்! புதிய கணிதக் குறியீட்டு போஸ்டர் வெற்றிகரமாகப் பதிவேற்றப்பட்டது! இது கணிதக் குறியீடுகள் பட்டியலிலும் சேர்க்கப்பட்டுள்ளது. இப்போது நீங்கள் PNG படமாகப் பதிவிறக்கலாம்.';
    renderCreatorFolderModal();
  };

  host.querySelector('#spc-upload-poster-btn')?.addEventListener('click', () => {
    void handleUploadSubmit();
  });

  host.querySelector<HTMLFormElement>('#spc-creator-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    void handleUploadSubmit();
  });
}

function syncCreatorViews(): void {
  renderSidebarCreatorFolderCard();
  if (modalOpen) {
    renderCreatorFolderModal();
  }
}

function initSymbolPosterCreator(): void {
  subscribePosterChanges(syncCreatorViews);
  onMathSymbolsAuthChange(syncCreatorViews);
  renderSidebarCreatorFolderCard();

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOpen) {
      // Only close if lightbox & auth modal are not currently on top
      const lightbox = document.getElementById('skk-math-poster-lightbox');
      const authModal = document.getElementById('skk-math-auth-modal');
      const lightboxOpen = lightbox && !lightbox.classList.contains('hidden');
      const authOpen = authModal && !authModal.classList.contains('hidden');
      if (!lightboxOpen && !authOpen) {
        closeCreatorFolderModal();
      }
    }
  });

  window.skkSymbolPosterCreator = {
    openFolder: openCreatorFolderModal,
    openCreator: () => openCreatorFolderModal('creator'),
    closeFolder: closeCreatorFolderModal,
    render: syncCreatorViews,
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSymbolPosterCreator);
} else {
  initSymbolPosterCreator();
}
