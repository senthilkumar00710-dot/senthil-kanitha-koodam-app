/* ============================================================================
 * செந்தில் கணித கூடம் — Math Symbols & Posters Admin Username/Password Auth
 *
 * Security design:
 * - Holds the signed Bearer token ONLY in JavaScript module memory (never in
 *   localStorage or sessionStorage).
 * - Supports one-time First-Run Admin Setup (when neither server env vars nor
 *   saved credentials exist yet) and standard Username + Password login.
 * - Provides explicit Logout / Lock that revokes the token server-side and
 *   clears memory state immediately.
 * ============================================================================ */

let authToken: string | null = null;
let authUsername: string | null = null;
let authConfigured = false;
let authEnvOverride = false;
let authStatusLoaded = false;

let authModalOpen = false;
let authModalPendingCallback: (() => void) | null = null;
let authModalError: string | null = null;
let authModalSubmitting = false;
let authShowPassword = false;

const listeners = new Set<() => void>();

function escapeHtml(raw: string): string {
  return String(raw)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function notifyAuthChange(): void {
  listeners.forEach((cb) => {
    try {
      cb();
    } catch {
      // Keep other listeners running
    }
  });
}

export function onMathSymbolsAuthChange(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function isMathSymbolsAdminLoggedIn(): boolean {
  return Boolean(authToken && authUsername);
}

export function getMathSymbolsAdminUsername(): string | null {
  return authUsername;
}

export function isMathSymbolsAuthConfigured(): boolean {
  return authConfigured;
}

export function isMathSymbolsAuthModalOpen(): boolean {
  return authModalOpen;
}

export function getMathSymbolsAuthHeaders(): Record<string, string> {
  if (!authToken) return {};
  return { Authorization: `Bearer ${authToken}` };
}

export function handleAuthUnauthorized(promptLogin = true, onSuccess?: () => void): void {
  const wasLoggedIn = Boolean(authToken);
  authToken = null;
  authUsername = null;
  if (wasLoggedIn) {
    notifyAuthChange();
  }
  if (promptLogin) {
    openMathSymbolsLoginModal(onSuccess);
  }
}

export async function refreshMathSymbolsAuthStatus(): Promise<void> {
  try {
    const res = await fetch('/api/math-symbols/auth/status', {
      headers: getMathSymbolsAuthHeaders(),
    });
    if (!res.ok) return;
    const data = (await res.json()) as {
      configured?: boolean;
      envOverride?: boolean;
      authenticated?: boolean;
      username?: string;
    };
    authConfigured = Boolean(data.configured);
    authEnvOverride = Boolean(data.envOverride);
    authStatusLoaded = true;
    if (!data.authenticated) {
      authToken = null;
      authUsername = null;
    } else if (typeof data.username === 'string') {
      authUsername = data.username;
    }
    notifyAuthChange();
    if (authModalOpen) {
      renderAuthModal();
    }
  } catch {
    authStatusLoaded = true;
  }
}

export async function logoutMathSymbolsAdmin(): Promise<void> {
  const headers = getMathSymbolsAuthHeaders();
  authToken = null;
  authUsername = null;
  notifyAuthChange();
  try {
    if (headers.Authorization) {
      await fetch('/api/math-symbols/auth/logout', {
        method: 'POST',
        headers,
      });
    }
  } catch {
    // Local session is already cleared
  }
}

function ensureAuthModalHost(): HTMLElement {
  let host = document.getElementById('skk-math-auth-modal');
  if (!host) {
    host = document.createElement('div');
    host.id = 'skk-math-auth-modal';
    host.className =
      'hidden fixed inset-0 z-[145] bg-[#040E27]/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto';
    host.setAttribute('role', 'dialog');
    host.setAttribute('aria-modal', 'true');
    host.setAttribute('aria-labelledby', 'skk-math-auth-title');
    document.body.appendChild(host);

    host.addEventListener('click', (e) => {
      if (e.target === host) {
        closeMathSymbolsLoginModal();
      }
    });
  }
  return host;
}

export function closeMathSymbolsLoginModal(): void {
  authModalOpen = false;
  authModalError = null;
  authModalSubmitting = false;
  authModalPendingCallback = null;
  authShowPassword = false;
  const host = document.getElementById('skk-math-auth-modal');
  if (host) {
    host.classList.add('hidden');
    host.classList.remove('flex');
    host.innerHTML = '';
  }
}

export function openMathSymbolsLoginModal(onSuccess?: () => void): void {
  authModalOpen = true;
  authModalError = null;
  authModalSubmitting = false;
  authModalPendingCallback = onSuccess || null;
  const host = ensureAuthModalHost();
  host.classList.remove('hidden');
  host.classList.add('flex');
  renderAuthModal();
  if (!authStatusLoaded) {
    void refreshMathSymbolsAuthStatus();
  }
}

function renderAuthModal(): void {
  if (!authModalOpen) return;
  const host = ensureAuthModalHost();
  const isFirstRunSetup = authStatusLoaded && !authConfigured;

  host.innerHTML = `
    <div class="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border-2 border-gold-500 overflow-hidden my-auto">
      <!-- Header -->
      <div class="bg-gradient-to-r from-[#061539] via-[#0c2459] to-[#13295e] px-5 py-4 border-b-2 border-gold-500 flex items-center justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0">
          <span class="w-10 h-10 rounded-xl bg-gold-500/20 border border-gold-400/60 text-gold-300 flex items-center justify-center shrink-0">
            <i class="fa-solid ${isFirstRunSetup ? 'fa-user-shield' : 'fa-lock'}" aria-hidden="true"></i>
          </span>
          <div class="min-w-0">
            <p class="text-[11px] font-bold text-gold-300">
              கணிதக் குறியீடுகள் &amp; போஸ்டர்கள் பாதுகாப்பு
            </p>
            <h3 id="skk-math-auth-title" class="text-base sm:text-lg font-extrabold text-white leading-snug">
              ${isFirstRunSetup ? 'முதல்முறை Admin அமைப்பு (First-Time Setup)' : 'ஆசிரியர் உள்நுழைவு (Admin Login)'}
            </h3>
          </div>
        </div>
        <button
          type="button"
          id="skk-math-auth-close"
          aria-label="மூடு (Close)"
          class="min-w-[38px] min-h-[38px] rounded-xl bg-white/12 hover:bg-gold-500 text-white hover:text-royal-950 border border-white/20 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
        >
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
      </div>

      <!-- Body -->
      <form id="skk-math-auth-form" class="p-5 sm:p-6 space-y-4">
        <div class="rounded-xl bg-amber-50/80 border border-amber-200 px-3.5 py-2.5 text-xs text-royal-950 font-semibold leading-relaxed">
          ${
            isFirstRunSetup
              ? 'முதல்முறை பயன்பாட்டிற்காக உங்கள் Admin பயனர்பெயர் (Username) மற்றும் கடவுச்சொல்லை (Password) உருவாக்கவும். இதன் பின் சேர்க்க/திருத்த/நீக்க இந்த உள்நுழைவு தேவைப்படும்.'
              : 'குறியீடுகள் மற்றும் போஸ்டர்களைச் சேர்க்க, பதிவேற்ற, திருத்த அல்லது நீக்க உங்கள் பயனர்பெயர் மற்றும் கடவுச்சொல்லை உள்ளிடவும். மாணவர்கள் உள்நுழைவின்றி அனைத்தையும் பார்க்கலாம்.'
          }
        </div>

        ${
          authEnvOverride
            ? `<p class="text-[11px] font-semibold text-slate-500">சர்வர் பாதுகாப்பு அமைப்பு (Environment Credentials) செயலில் உள்ளது.</p>`
            : ''
        }

        <div>
          <label for="skk-math-auth-username" class="block text-xs font-extrabold text-royal-950 mb-1">
            பயனர்பெயர் (Username) *
          </label>
          <input
            type="text"
            id="skk-math-auth-username"
            name="username"
            required
            minlength="3"
            maxlength="64"
            autocomplete="username"
            placeholder="எ.கா: senthil_admin"
            class="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 focus:border-royal-900 focus:ring-2 focus:ring-royal-900/15 outline-none text-sm font-bold text-royal-950 bg-white"
          />
        </div>

        <div>
          <label for="skk-math-auth-password" class="block text-xs font-extrabold text-royal-950 mb-1">
            கடவுச்சொல் (Password) *
          </label>
          <div class="relative">
            <input
              type="${authShowPassword ? 'text' : 'password'}"
              id="skk-math-auth-password"
              name="password"
              required
              minlength="${isFirstRunSetup ? '6' : '1'}"
              maxlength="128"
              autocomplete="${isFirstRunSetup ? 'new-password' : 'current-password'}"
              placeholder="${isFirstRunSetup ? 'குறைந்தது 6 எழுத்துகள்' : 'உங்கள் கடவுச்சொல்'}"
              class="w-full min-h-[44px] pl-3.5 pr-11 py-2 rounded-xl border border-slate-300 focus:border-royal-900 focus:ring-2 focus:ring-royal-900/15 outline-none text-sm font-bold text-royal-950 bg-white"
            />
            <button
              type="button"
              id="skk-math-auth-toggle-pw"
              aria-label="${authShowPassword ? 'கடவுச்சொல்லை மறை' : 'கடவுச்சொல்லைக் காட்டு'}"
              class="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg text-slate-500 hover:text-royal-950 flex items-center justify-center cursor-pointer"
            >
              <i class="fa-solid ${authShowPassword ? 'fa-eye-slash' : 'fa-eye'}" aria-hidden="true"></i>
            </button>
          </div>
        </div>

        ${
          isFirstRunSetup
            ? `
          <div>
            <label for="skk-math-auth-confirm" class="block text-xs font-extrabold text-royal-950 mb-1">
              கடவுச்சொல்லை உறுதிப்படுத்து (Confirm Password) *
            </label>
            <input
              type="${authShowPassword ? 'text' : 'password'}"
              id="skk-math-auth-confirm"
              name="confirmPassword"
              required
              minlength="6"
              maxlength="128"
              autocomplete="new-password"
              placeholder="கடவுச்சொல்லை மீண்டும் உள்ளிடவும்"
              class="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 focus:border-royal-900 focus:ring-2 focus:ring-royal-900/15 outline-none text-sm font-bold text-royal-950 bg-white"
            />
          </div>
        `
            : ''
        }

        ${
          authModalError
            ? `
          <div class="px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 text-xs font-bold flex items-center gap-2">
            <i class="fa-solid fa-triangle-exclamation text-rose-600 shrink-0" aria-hidden="true"></i>
            <span>${escapeHtml(authModalError)}</span>
          </div>
        `
            : ''
        }

        <div class="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            id="skk-math-auth-cancel"
            class="min-h-[42px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm cursor-pointer"
          >
            ரத்து செய்
          </button>
          <button
            type="submit"
            ${authModalSubmitting ? 'disabled' : ''}
            class="min-h-[42px] px-5 py-2 rounded-xl bg-royal-900 hover:bg-royal-800 disabled:opacity-60 text-gold-300 font-extrabold text-xs sm:text-sm shadow inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <i class="fa-solid ${isFirstRunSetup ? 'fa-shield-halved' : 'fa-right-to-bracket'}" aria-hidden="true"></i>
            <span>${
              authModalSubmitting
                ? 'சரிபார்க்கப்படுகிறது...'
                : isFirstRunSetup
                  ? 'அமைத்து உள்நுழை (Create & Login)'
                  : 'உள்நுழை (Login)'
            }</span>
          </button>
        </div>
      </form>
    </div>
  `;

  host.querySelector('#skk-math-auth-close')?.addEventListener('click', closeMathSymbolsLoginModal);
  host.querySelector('#skk-math-auth-cancel')?.addEventListener('click', closeMathSymbolsLoginModal);

  host.querySelector('#skk-math-auth-toggle-pw')?.addEventListener('click', () => {
    const uVal = (host.querySelector<HTMLInputElement>('#skk-math-auth-username')?.value || '');
    const pVal = (host.querySelector<HTMLInputElement>('#skk-math-auth-password')?.value || '');
    const cVal = (host.querySelector<HTMLInputElement>('#skk-math-auth-confirm')?.value || '');
    authShowPassword = !authShowPassword;
    renderAuthModal();
    const uNext = host.querySelector<HTMLInputElement>('#skk-math-auth-username');
    const pNext = host.querySelector<HTMLInputElement>('#skk-math-auth-password');
    const cNext = host.querySelector<HTMLInputElement>('#skk-math-auth-confirm');
    if (uNext) uNext.value = uVal;
    if (pNext) pNext.value = pVal;
    if (cNext) cNext.value = cVal;
  });

  host.querySelector<HTMLFormElement>('#skk-math-auth-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (authModalSubmitting) return;
    const username = (host.querySelector<HTMLInputElement>('#skk-math-auth-username')?.value || '').trim();
    const password = host.querySelector<HTMLInputElement>('#skk-math-auth-password')?.value || '';
    const confirm = host.querySelector<HTMLInputElement>('#skk-math-auth-confirm')?.value || '';

    if (isFirstRunSetup && password !== confirm) {
      authModalError = 'கடவுச்சொல் இரண்டும் பொருந்தவில்லை (Passwords do not match).';
      renderAuthModal();
      return;
    }

    authModalSubmitting = true;
    authModalError = null;
    renderAuthModal();

    try {
      const endpoint = isFirstRunSetup ? '/api/math-symbols/auth/setup' : '/api/math-symbols/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        token?: string;
        username?: string;
        error?: string;
      };

      if (!res.ok || !data.token) {
        if (res.status === 404 && !isFirstRunSetup) {
          authConfigured = false;
        } else if (res.status === 409 && isFirstRunSetup) {
          authConfigured = true;
        }
        authModalError = data.error || 'உள்நுழைவு தோல்வியடைந்தது.';
        authModalSubmitting = false;
        renderAuthModal();
        return;
      }

      authToken = data.token;
      authUsername = data.username || username;
      authConfigured = true;
      const pending = authModalPendingCallback;
      closeMathSymbolsLoginModal();
      notifyAuthChange();
      pending?.();
    } catch {
      authModalError = 'சர்வருடன் இணைக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.';
      authModalSubmitting = false;
      renderAuthModal();
    }
  });

  window.setTimeout(() => {
    host.querySelector<HTMLInputElement>('#skk-math-auth-username')?.focus();
  }, 40);
}
