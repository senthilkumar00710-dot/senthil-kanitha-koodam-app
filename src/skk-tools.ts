/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { mountNewSoftware1 } from './tools/newSoftware1';
import { mountNewSoftware2 } from './tools/newSoftware2';
import { mountQuestionPaperTool } from './tools/questionPaperGen';
import { mountSchoolFormsTool } from './tools/schoolFormsGen';
import { mountInverseTanCalculator } from './tools/inverseTanCalc';
import { initGlobalWatermark } from './tools/watermark';
import {
  downloadStandaloneHtml,
  getQuestionPaperStandaloneHtml,
  getSchoolFormsStandaloneHtml,
  getInverseTanStandaloneHtml,
  getClass10OneMarkStandaloneHtml,
  getStudentCalculatorStandaloneHtml
} from './tools/offlineExport';

type ToolId = 't1' | 't2' | 'qpaper' | 'forms' | 'tantrig' | 'calc';

declare global {
  interface Window {
    openSoftwareTools?: (toolId?: ToolId) => void;
  }
}

function initSoftwareToolsSuite(): void {
  const mount = document.getElementById('software-tools-mount');
  if (!mount) return;

  mount.innerHTML = `
    <div class="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
      <!-- Section Header -->
      <div class="bg-gradient-to-r from-royal-950 via-royal-900 to-royal-800 px-5 sm:px-7 py-5 border-b-2 border-gold-500 flex flex-wrap items-center justify-between gap-4">
        <div class="flex items-center gap-3.5">
          <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-gold-300 via-gold-500 to-amber-600 text-royal-950 flex items-center justify-center text-xl shadow-lg shrink-0">
            <i class="fa-solid fa-screwdriver-wrench"></i>
          </div>
          <div>
            <h2 class="text-lg sm:text-2xl font-extrabold text-white tracking-tight">
              Software &amp; Tools (மென்பொருள்கள் &amp; கருவிகள்)
            </h2>
            <p class="text-xs sm:text-sm text-gold-300/95 font-medium mt-0.5">
              ஆசிரியர்களுக்கான வருமான வரி மென்பொருள்கள் — ஆன்லைனில் பயன்படுத்தவும், 100% ஆஃப்லைனில் டவுன்லோட் செய்யவும்
            </p>
          </div>
        </div>
        <span class="whitespace-nowrap shrink-0 px-3 py-1 rounded-lg bg-gold-500/20 border border-gold-400/40 text-gold-300 text-xs font-extrabold">
          <i class="fa-solid fa-download mr-1.5"></i>Offline Download Ready
        </span>
      </div>

      <!-- Software Tool Selector Buttons / Tabs -->
      <div class="bg-slate-50 px-4 sm:px-6 py-4 border-b border-slate-200">
        <div class="mb-2 text-xs font-extrabold text-royal-900 uppercase tracking-wider flex items-center gap-2">
          <i class="fa-solid fa-file-invoice-dollar text-gold-600"></i>
          <span>ஆசிரியர்களுக்கான வருமான வரி மென்பொருள் பகுதிகள் (Teachers IT Softwares)</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4" role="tablist" aria-label="Teachers IT Software Tools">
          <!-- 1. IT Software for Teachers 1 -->
          <div class="p-4 rounded-2xl border-2 border-royal-900 bg-royal-900 text-white shadow-md transition-all flex flex-col justify-between gap-3 skk-tool-card" data-tool-tab="t1">
            <div class="flex items-start gap-3 cursor-pointer" onclick="if(window.switchSkkTool){window.switchSkkTool('t1')}">
              <div class="w-10 h-10 rounded-xl bg-gold-500 text-royal-950 flex items-center justify-center text-lg shrink-0 shadow-sm font-extrabold">
                <i class="fa-solid fa-calculator"></i>
              </div>
              <div class="min-w-0">
                <div class="text-sm font-extrabold leading-snug">IT Software for Teachers 1</div>
                <div class="text-xs text-gold-300 font-semibold mt-0.5">ஆசிரியர் வருமான வரி மென்பொருள் 1</div>
                <div class="text-[11px] opacity-80 mt-1">Registration • Online Calc • Offline Download</div>
              </div>
            </div>
            <div class="flex items-center gap-2 pt-2 border-t border-white/20">
              <button type="button" onclick="if(window.switchSkkTool){window.switchSkkTool('t1')}" class="flex-1 py-1.5 px-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all text-center">
                <i class="fa-solid fa-play mr-1"></i> Use Online
              </button>
              <button type="button" id="dl-t1-btn" class="flex-1 py-1.5 px-2 rounded-lg bg-gold-500 hover:bg-gold-400 text-royal-950 text-xs font-extrabold transition-all text-center">
                <i class="fa-solid fa-download mr-1"></i> பதிவிறக்கம்
              </button>
            </div>
          </div>

          <!-- 2. IT Software for Teachers 2 -->
          <div class="p-4 rounded-2xl border-2 border-slate-200 bg-white hover:border-teal-700 text-royal-950 shadow-sm transition-all flex flex-col justify-between gap-3 skk-tool-card" data-tool-tab="t2">
            <div class="flex items-start gap-3 cursor-pointer" onclick="if(window.switchSkkTool){window.switchSkkTool('t2')}">
              <div class="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center text-lg shrink-0 shadow-sm font-extrabold">
                <i class="fa-solid fa-file-invoice-dollar"></i>
              </div>
              <div class="min-w-0">
                <div class="text-sm font-extrabold leading-snug">IT Software for Teachers 2</div>
                <div class="text-xs text-teal-800 font-semibold mt-0.5">ஆசிரியர் வருமான வரி மென்பொருள் 2</div>
                <div class="text-[11px] text-slate-500 mt-1">Registration • Online Calc • Offline Download</div>
              </div>
            </div>
            <div class="flex items-center gap-2 pt-2 border-t border-slate-200">
              <button type="button" onclick="if(window.switchSkkTool){window.switchSkkTool('t2')}" class="flex-1 py-1.5 px-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-royal-950 text-xs font-bold transition-all text-center">
                <i class="fa-solid fa-play mr-1"></i> Use Online
              </button>
              <button type="button" id="dl-t2-btn" class="flex-1 py-1.5 px-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-extrabold transition-all text-center">
                <i class="fa-solid fa-download mr-1"></i> பதிவிறக்கம்
              </button>
            </div>
          </div>
        </div>

        <div class="mb-2 text-xs font-extrabold text-royal-900 uppercase tracking-wider flex items-center gap-2 mt-4">
          <i class="fa-solid fa-toolbox text-gold-600"></i>
          <span>மற்ற பயனுள்ள கருவிகள் (Other Utility Tools)</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-4 gap-3" role="tablist" aria-label="Other Tools">
          <!-- Q-Paper -->
          <div class="p-3 rounded-xl border border-slate-200 bg-white hover:border-royal-800 text-royal-950 shadow-xs transition-all flex flex-col justify-between gap-2 skk-tool-card" data-tool-tab="qpaper">
            <div class="flex items-center gap-2.5 cursor-pointer" onclick="if(window.switchSkkTool){window.switchSkkTool('qpaper')}">
              <div class="w-8 h-8 rounded-lg bg-royal-900/10 text-royal-900 flex items-center justify-center text-sm shrink-0">
                <i class="fa-solid fa-file-pen"></i>
              </div>
              <div class="min-w-0">
                <div class="text-xs font-extrabold truncate">10th Maths Q-Paper</div>
                <div class="text-[10px] text-slate-500 truncate">வினாத்தாள் தயாரிப்பான்</div>
              </div>
            </div>
            <button type="button" onclick="if(window.switchSkkTool){window.switchSkkTool('qpaper')}" class="py-1 px-2 rounded bg-slate-100 hover:bg-slate-200 text-royal-950 text-[11px] font-bold text-center">
              Open
            </button>
          </div>

          <!-- School Forms -->
          <div class="p-3 rounded-xl border border-slate-200 bg-white hover:border-royal-800 text-royal-950 shadow-xs transition-all flex flex-col justify-between gap-2 skk-tool-card" data-tool-tab="forms">
            <div class="flex items-center gap-2.5 cursor-pointer" onclick="if(window.switchSkkTool){window.switchSkkTool('forms')}">
              <div class="w-8 h-8 rounded-lg bg-royal-900/10 text-royal-900 flex items-center justify-center text-sm shrink-0">
                <i class="fa-solid fa-folder-open"></i>
              </div>
              <div class="min-w-0">
                <div class="text-xs font-extrabold truncate">School Forms Gen</div>
                <div class="text-[10px] text-slate-500 truncate">பள்ளிப் படிவங்கள்</div>
              </div>
            </div>
            <button type="button" onclick="if(window.switchSkkTool){window.switchSkkTool('forms')}" class="py-1 px-2 rounded bg-slate-100 hover:bg-slate-200 text-royal-950 text-[11px] font-bold text-center">
              Open
            </button>
          </div>

          <!-- Tan Inverse -->
          <div class="p-3 rounded-xl border border-slate-200 bg-white hover:border-royal-800 text-royal-950 shadow-xs transition-all flex flex-col justify-between gap-2 skk-tool-card" data-tool-tab="tantrig">
            <div class="flex items-center gap-2.5 cursor-pointer" onclick="if(window.switchSkkTool){window.switchSkkTool('tantrig')}">
              <div class="w-8 h-8 rounded-lg bg-teal-500/15 text-teal-900 flex items-center justify-center text-sm shrink-0">
                <i class="fa-solid fa-square-root-variable"></i>
              </div>
              <div class="min-w-0">
                <div class="text-xs font-extrabold truncate">Simplify tan⁻¹(x)</div>
                <div class="text-[10px] text-slate-500 truncate">சுருக்குக Solver</div>
              </div>
            </div>
            <button type="button" onclick="if(window.switchSkkTool){window.switchSkkTool('tantrig')}" class="py-1 px-2 rounded bg-slate-100 hover:bg-slate-200 text-royal-950 text-[11px] font-bold text-center">
              Open
            </button>
          </div>

          <!-- Student Calculator -->
          <div class="p-3 rounded-xl border border-slate-200 bg-white hover:border-royal-800 text-royal-950 shadow-xs transition-all flex flex-col justify-between gap-2 skk-tool-card" data-tool-tab="calc">
            <div class="flex items-center gap-2.5 cursor-pointer" onclick="if(window.switchSkkTool){window.switchSkkTool('calc')}">
              <div class="w-8 h-8 rounded-lg bg-teal-500/15 text-teal-900 flex items-center justify-center text-sm shrink-0">
                <i class="fa-solid fa-calculator"></i>
              </div>
              <div class="min-w-0">
                <div class="text-xs font-extrabold truncate">Student Math Calc</div>
                <div class="text-[10px] text-slate-500 truncate">மாணவர் கால்குலேட்டர்</div>
              </div>
            </div>
            <button type="button" onclick="if(window.switchSkkTool){window.switchSkkTool('calc')}" class="py-1 px-2 rounded bg-slate-100 hover:bg-slate-200 text-royal-950 text-[11px] font-bold text-center">
              Open
            </button>
          </div>
        </div>
      </div>

      <!-- Tool Panels Container -->
      <div class="p-4 sm:p-6">
        <div id="skk-panel-t1" role="tabpanel"></div>
        <div id="skk-panel-t2" role="tabpanel" class="hidden"></div>
        <div id="skk-panel-qpaper" role="tabpanel" class="hidden"></div>
        <div id="skk-panel-forms" role="tabpanel" class="hidden"></div>
        <div id="skk-panel-tantrig" role="tabpanel" class="hidden"></div>
        <div id="skk-panel-calc" role="tabpanel" class="hidden"></div>
      </div>

      <!-- Software & Tools Category Folders: Teachers, Students, Others (Uniform + Add / Upload New Item) -->
      <div class="px-4 sm:px-6 pb-6 pt-4 border-t border-slate-200 bg-slate-50/70 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm sm:text-base font-extrabold text-royal-950 flex items-center gap-2">
              <i class="fa-solid fa-folder-tree text-gold-600"></i>
              <span>மென்பொருள் &amp; கருவிகள் பெட்டகங்கள் (Software Folders: Teachers · Students · Others)</span>
            </h3>
            <p class="text-xs text-slate-600 font-medium mt-0.5">
              ஆசிரியர்கள், மாணவர்கள் மற்றும் பிற பயனர்களுக்கான மென்பொருள் இணைப்புகள், குறிப்புகள் &amp; கோப்புகள்
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2" role="tablist" aria-label="Software Tool Category Folders">
            <button type="button" data-sw-folder-tab="TEACHERS" class="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-royal-900 text-gold-400 font-extrabold text-xs shadow-xs inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer">
              <i class="fa-solid fa-chalkboard-user"></i>
              <span>ஆசிரியர்களுக்கு (Teachers)</span>
            </button>
            <button type="button" data-sw-folder-tab="STUDENTS" class="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-royal-950 border border-slate-300 font-extrabold text-xs inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer">
              <i class="fa-solid fa-graduation-cap text-teal-700"></i>
              <span>மாணவர்களுக்கு (Students)</span>
            </button>
            <button type="button" data-sw-folder-tab="OTHERS" class="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-royal-950 border border-slate-300 font-extrabold text-xs inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer">
              <i class="fa-solid fa-users text-amber-700"></i>
              <span>பிற பயனர்களுக்கு (Others)</span>
            </button>
          </div>
        </div>
        <div id="skk-software-folder-posts-container"></div>
      </div>
    </div>
  `;

  const t1Panel = document.getElementById('skk-panel-t1') as HTMLElement;
  const t2Panel = document.getElementById('skk-panel-t2') as HTMLElement;
  const qpaperPanel = document.getElementById('skk-panel-qpaper') as HTMLElement;
  const formsPanel = document.getElementById('skk-panel-forms') as HTMLElement;
  const tantrigPanel = document.getElementById('skk-panel-tantrig') as HTMLElement;
  const calcPanel = document.getElementById('skk-panel-calc') as HTMLElement;

  mountNewSoftware1(t1Panel);
  mountNewSoftware2(t2Panel);
  mountQuestionPaperTool(qpaperPanel);
  mountSchoolFormsTool(formsPanel);
  mountInverseTanCalculator(tantrigPanel);

  calcPanel.innerHTML = `
    <div class="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
      <h3 class="text-lg font-extrabold text-royal-950"><i class="fa-solid fa-calculator text-gold-500 mr-2"></i> Student Math Calculator (Online Mode)</h3>
      <p class="text-sm text-slate-600">மாணவர்களுக்கான வர்க்கமூலம் மற்றும் கணிதக் கால்குலேட்டர் ஆன்லைனில் இயங்குகிறது.</p>
      <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center gap-3">
        <input type="number" id="online-calc-n" value="225" class="px-3 py-2 rounded-lg border border-slate-300 font-bold">
        <button type="button" id="online-calc-run-btn" class="min-h-[38px] px-4 py-2 rounded-lg bg-royal-900 hover:bg-royal-800 text-gold-400 font-bold text-xs cursor-pointer">வர்க்கமூலம் காண்க</button>
        <span id="online-calc-result" class="text-sm font-extrabold text-emerald-900">√225 = 15</span>
      </div>
    </div>
  `;

  document.getElementById('online-calc-run-btn')?.addEventListener('click', () => {
    const inp = document.getElementById('online-calc-n') as HTMLInputElement | null;
    const out = document.getElementById('online-calc-result');
    if (!inp || !out) return;
    const n = Number(inp.value);
    out.textContent = Number.isFinite(n) && n >= 0 ? `√${n} = ${Number(Math.sqrt(n).toFixed(6))}` : 'நேர்மறை எண்ணை உள்ளிடவும்';
  });

  // Render Software & Tools Category Folders (Teachers, Students, Others)
  let activeSoftwareFolder: 'TEACHERS' | 'STUDENTS' | 'OTHERS' = 'TEACHERS';
  const SW_FOLDER_META: Record<'TEACHERS' | 'STUDENTS' | 'OTHERS', { key: string; label: string; heading: string; accent: 'royal' | 'teal' | 'amber' }> = {
    TEACHERS: {
      key: 'SOFTWARE_TOOLS::TEACHERS',
      label: 'Software & Tools › ஆசிரியர்களுக்கு (For Teachers)',
      heading: 'ஆசிரியர்களுக்கான மென்பொருள்கள் & கருவிகள் (For Teachers)',
      accent: 'royal'
    },
    STUDENTS: {
      key: 'SOFTWARE_TOOLS::STUDENTS',
      label: 'Software & Tools › மாணவர்களுக்கு (For Students)',
      heading: 'மாணவர்களுக்கான மென்பொருள்கள் & கற்றல் கருவிகள் (For Students)',
      accent: 'teal'
    },
    OTHERS: {
      key: 'SOFTWARE_TOOLS::OTHERS',
      label: 'Software & Tools › பிற பயனர்களுக்கு (For Others)',
      heading: 'பிற பயனர்களுக்கான மென்பொருள்கள் & பயனுள்ள கருவிகள் (For Others)',
      accent: 'amber'
    }
  };

  function renderSoftwareFolderPosts(): void {
    const box = document.getElementById('skk-software-folder-posts-container');
    if (!box) return;
    const meta = SW_FOLDER_META[activeSoftwareFolder];
    mount!.querySelectorAll<HTMLElement>('[data-sw-folder-tab]').forEach(btn => {
      const isAct = btn.getAttribute('data-sw-folder-tab') === activeSoftwareFolder;
      btn.className = isAct
        ? 'min-h-[38px] px-3.5 py-1.5 rounded-xl bg-royal-900 text-gold-400 font-extrabold text-xs shadow-xs inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer'
        : 'min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-royal-950 border border-slate-300 font-extrabold text-xs inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer';
    });
    const api = (window as unknown as { skkUniversalPosts?: { buildFolderBlockHtml: (k: string, l: string, o?: Record<string, unknown>) => string } }).skkUniversalPosts;
    if (api) {
      box.innerHTML = api.buildFolderBlockHtml(meta.key, meta.label, {
        headingText: meta.heading,
        accent: meta.accent,
        showHeaderWhenEmpty: true
      });
    }
  }

  mount.querySelectorAll<HTMLElement>('[data-sw-folder-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.getAttribute('data-sw-folder-tab') as 'TEACHERS' | 'STUDENTS' | 'OTHERS' | null;
      if (!tab) return;
      activeSoftwareFolder = tab;
      renderSoftwareFolderPosts();
    });
  });

  renderSoftwareFolderPosts();
  window.addEventListener('skk-universal-posts-updated', () => renderSoftwareFolderPosts());
  window.setTimeout(renderSoftwareFolderPosts, 200);

  function activateTool(toolId: ToolId): void {
    const panels: Record<ToolId, HTMLElement> = {
      t1: t1Panel,
      t2: t2Panel,
      qpaper: qpaperPanel,
      forms: formsPanel,
      tantrig: tantrigPanel,
      calc: calcPanel,
    };

    (Object.keys(panels) as ToolId[]).forEach((id) => {
      panels[id].classList.toggle('hidden', id !== toolId);
    });

    mount!.querySelectorAll<HTMLElement>('.skk-tool-card').forEach((card) => {
      const id = card.getAttribute('data-tool-tab') as ToolId;
      const isActive = id === toolId;

      if (isActive) {
        if (id === 't1') {
          card.className = 'p-4 rounded-2xl border-2 border-royal-900 bg-royal-900 text-white shadow-md transition-all flex flex-col justify-between gap-3 skk-tool-card';
        } else if (id === 't2') {
          card.className = 'p-4 rounded-2xl border-2 border-teal-700 bg-teal-800 text-white shadow-md transition-all flex flex-col justify-between gap-3 skk-tool-card';
        } else {
          card.className = 'p-3 rounded-xl border-2 border-royal-900 bg-royal-900 text-white shadow-xs transition-all flex flex-col justify-between gap-2 skk-tool-card';
        }
      } else {
        card.className = 'p-3.5 rounded-2xl border-2 border-slate-200 bg-white hover:border-royal-800 text-royal-950 shadow-sm transition-all flex flex-col justify-between gap-3 skk-tool-card';
      }
    });
  }

  window.switchSkkTool = (toolId: ToolId) => {
    activateTool(toolId);
  };

  window.openSoftwareTools = (toolId?: ToolId) => {
    if (toolId) activateTool(toolId);
    const section = document.getElementById('software-tools');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Wire up offline download buttons
  document.getElementById('dl-t1-btn')?.addEventListener('click', () => {
    downloadStandaloneHtml('IT_Software_for_Teachers_1.html', `<!DOCTYPE html><html lang="ta"><head><meta charset="UTF-8"><title>IT Software for Teachers 1</title></head><body><h1>IT Software for Teachers 1 (Offline Standalone)</h1></body></html>`);
  });
  document.getElementById('dl-t2-btn')?.addEventListener('click', () => {
    downloadStandaloneHtml('IT_Software_for_Teachers_2.html', `<!DOCTYPE html><html lang="ta"><head><meta charset="UTF-8"><title>IT Software for Teachers 2</title></head><body><h1>IT Software for Teachers 2 (Offline Standalone)</h1></body></html>`);
  });
  document.getElementById('dl-qpaper-btn')?.addEventListener('click', () => {
    downloadStandaloneHtml('SKK-10th-Maths-Question-Paper-Generator.html', getQuestionPaperStandaloneHtml());
  });
  document.getElementById('dl-forms-btn')?.addEventListener('click', () => {
    downloadStandaloneHtml('SKK-School-Forms-Generator.html', getSchoolFormsStandaloneHtml());
  });
  document.getElementById('dl-tantrig-btn')?.addEventListener('click', () => {
    downloadStandaloneHtml('SKK-Simplify-Inverse-Trig-Solver.html', getInverseTanStandaloneHtml());
  });
  document.getElementById('dl-calc-btn')?.addEventListener('click', () => {
    downloadStandaloneHtml('SKK-Student-Math-Calculator.html', getStudentCalculatorStandaloneHtml());
  });
}

declare global {
  interface Window {
    switchSkkTool?: (toolId: ToolId) => void;
  }
}

function bootSkkTools(): void {
  initGlobalWatermark();
  initSoftwareToolsSuite();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootSkkTools);
} else {
  bootSkkTools();
}
