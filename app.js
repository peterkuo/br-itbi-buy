'use strict';

const el = id => document.getElementById(id);
const storageKey = 'br-itbi-buy.language';
const stateKey = 'br-itbi-buy.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  propertyValue: 500000,
  city: 'SP',
  itbiRate: 3.0,
  paymentMode: 'sfh',
  firstHomeSfh: true,
  financedPct: 80,
  itbiBasis: 'sfh_slice'
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatBRL(amount) {
  return 'R$ ' + Math.round(amount).toLocaleString('pt-BR');
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps && t.moreAppsAria) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'br-itbi-buy', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

function svgEl(tag, attrs = {}) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  return node;
}

function renderBar(result) {
  const svg = el('costBarSvg');
  if (!svg) return;
  const total = Math.max(1, result.totalClosing);
  const W = 600;
  const H = 24;
  const wItbi = (result.itbi / total) * W;
  const wEsc = (result.escritura / total) * W;
  const wReg = Math.max(0, W - wItbi - wEsc);

  const nodes = [
    svgEl('rect', { x: 0, y: 0, width: wItbi.toFixed(1), height: H, fill: '#1f5c48' }),
    svgEl('rect', { x: wItbi.toFixed(1), y: 0, width: wEsc.toFixed(1), height: H, fill: '#b87b22' }),
    svgEl('rect', { x: (wItbi + wEsc).toFixed(1), y: 0, width: wReg.toFixed(1), height: H, fill: '#43697a' })
  ];
  svg.replaceChildren(...nodes);
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const result = calculateClosingCosts(state);
  state = result.config;

  // Hero summary
  el('totalClosingValue').textContent = formatBRL(result.totalClosing);
  el('closingPctPill').textContent = t.pctOfProperty.replace('{pct}', result.closingPct.toFixed(2));
  el('totalBudgetNote').textContent = t.totalWithProperty.replace('{total}', formatBRL(result.totalBudget));

  const savingsRow = el('savingsRow');
  if (result.totalSaved > 0) {
    savingsRow.hidden = false;
    el('savingsBadge').textContent = t.savingsBadge.replace('{saved}', formatBRL(result.totalSaved));
  } else {
    savingsRow.hidden = true;
  }

  // Breakdown cells
  el('bdItbi').textContent = formatBRL(result.itbi);
  el('bdItbiNote').textContent = result.spSliceApplied
    ? t.bdItbiNoteSlice.replace('{rate}', result.effectiveItbiPct.toFixed(2))
    : t.bdItbiNoteFlat.replace('{rate}', state.itbiRate.toFixed(1));

  el('bdEscritura').textContent = formatBRL(result.escritura);
  el('bdEscrituraNote').textContent = state.paymentMode === 'sfh'
    ? t.bdEscrituraNoteSfh
    : t.bdEscrituraNoteCash;

  el('bdRegistro').textContent = formatBRL(result.registro);
  el('bdRegistroNote').textContent = result.sfhArt290Applied
    ? t.bdRegistroNoteSfh50
    : t.bdRegistroNoteFull;

  renderBar(result);

  // Controls active states
  for (const btn of document.querySelectorAll('[data-prop]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.prop) === state.propertyValue));
  }
  for (const btn of document.querySelectorAll('[data-city]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.city === state.city));
  }
  for (const btn of document.querySelectorAll('[data-pay]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.pay === state.paymentMode));
  }
  for (const btn of document.querySelectorAll('[data-itbi-basis]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.itbiBasis === state.itbiBasis));
  }

  const firstHomeBtn = el('firstHomeBtn');
  firstHomeBtn.disabled = state.paymentMode !== 'sfh';
  firstHomeBtn.setAttribute('aria-pressed', String(state.paymentMode === 'sfh' && state.firstHomeSfh));
  el('firstHomeHint').textContent = state.paymentMode === 'sfh'
    ? t.firstHomeHintSfh
    : t.firstHomeHintCash;

  const propInput = el('propInput');
  if (document.activeElement !== propInput) propInput.value = String(state.propertyValue);
  el('propRange').value = String(Math.min(3000000, Math.max(100000, state.propertyValue)));

  const itbiInput = el('itbiRate');
  if (document.activeElement !== itbiInput) itbiInput.value = state.itbiRate.toFixed(1);
}

function buildSummaryText() {
  const code = currentLang();
  const t = messages[code];
  const res = calculateClosingCosts(state);
  const cityKey = 'city' + state.city;
  const cityName = t[cityKey] || state.city;
  const payLabel = state.paymentMode === 'sfh'
    ? (res.sfhArt290Applied ? `${t.paySfh} · −50% Art. 290` : t.paySfh)
    : t.payCash;
  return t.summaryText
    .replace('{title}', t.summaryTitle)
    .replace('{city}', cityName)
    .replace('{prop}', formatBRL(state.propertyValue))
    .replace('{pay}', payLabel)
    .replace('{itbiPct}', res.effectiveItbiPct.toFixed(2))
    .replace('{itbi}', formatBRL(res.itbi))
    .replace('{esc}', formatBRL(res.escritura))
    .replace('{reg}', formatBRL(res.registro))
    .replace('{total}', formatBRL(res.totalClosing))
    .replace('{totalPct}', res.closingPct.toFixed(2));
}

async function copySummary() {
  const t = messages[currentLang()];
  const text = buildSummaryText();
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(t.shareCopied);
      return;
    }
  } catch {}
  showToast(t.shareFailed);
}

// Event wiring
for (const btn of document.querySelectorAll('[data-prop]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, propertyValue: Number(btn.dataset.prop) });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-city]')) {
  btn.onclick = () => {
    const city = btn.dataset.city;
    const presetRate = CITY_PRESETS[city].itbiRate;
    state = normalizeConfig({ ...state, city, itbiRate: presetRate });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-pay]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, paymentMode: btn.dataset.pay });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-itbi-basis]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, itbiBasis: btn.dataset.itbiBasis });
    saveState();
    render();
  };
}

el('firstHomeBtn').onclick = () => {
  if (state.paymentMode !== 'sfh') return;
  state = normalizeConfig({ ...state, firstHomeSfh: !state.firstHomeSfh });
  saveState();
  render();
};

function updateProp(val) {
  state = normalizeConfig({ ...state, propertyValue: val });
  saveState();
  render();
}

el('propDown').onclick = () => updateProp(state.propertyValue - 25000);
el('propUp').onclick = () => updateProp(state.propertyValue + 25000);
el('propInput').oninput = () => {
  const v = Number(el('propInput').value);
  if (Number.isFinite(v) && v >= 50000) updateProp(v);
};
el('propInput').onblur = () => { el('propInput').value = String(state.propertyValue); };
el('propRange').oninput = () => updateProp(Number(el('propRange').value));

function updateItbiRate(val) {
  state = normalizeConfig({ ...state, itbiRate: val });
  saveState();
  render();
}

el('itbiDown').onclick = () => updateItbiRate(state.itbiRate - 0.5);
el('itbiUp').onclick = () => updateItbiRate(state.itbiRate + 0.5);
el('itbiRate').oninput = () => {
  const v = Number(el('itbiRate').value);
  if (Number.isFinite(v) && v >= 0 && v <= 6) updateItbiRate(v);
};
el('itbiRate').onblur = () => { el('itbiRate').value = state.itbiRate.toFixed(1); };

el('shareBtn').onclick = async () => {
  const t = messages[currentLang()];
  const text = buildSummaryText();
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: t.appTitle, text });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  await copySummary();
};

el('copyBtn').onclick = copySummary;

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

// Global '?' shortcut to open Help when not typing in an input
document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

// Global error boundary fallback
window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();
