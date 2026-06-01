'use strict';

/**
 * Socialite renderer.
 *
 * Manages the sidebar of services and one <webview> per service. Webviews are
 * created lazily the first time you open a service and then kept alive (hidden)
 * so switching is instant and you stay logged in. All webviews share a single
 * persistent session partition, so it behaves like one browser profile.
 */

const SESSION_PARTITION = 'persist:socialite';
const STORE_KEY = 'socialite.state.v1';

// Services shipped by default. `color` is just for the sidebar avatar.
const DEFAULT_SERVICES = [
  { id: 'instagram', name: 'Instagram', url: 'https://www.instagram.com/', color: '#e1306c' },
  { id: 'youtube', name: 'YouTube', url: 'https://www.youtube.com/', color: '#ff0000' },
  { id: 'x', name: 'X', url: 'https://x.com/home', color: '#1d9bf0' },
  { id: 'reddit', name: 'Reddit', url: 'https://www.reddit.com/', color: '#ff4500' },
  { id: 'facebook', name: 'Facebook', url: 'https://www.facebook.com/', color: '#1877f2' },
  { id: 'whatsapp', name: 'WhatsApp', url: 'https://web.whatsapp.com/', color: '#25d366' },
  { id: 'bluesky', name: 'Bluesky', url: 'https://bsky.app/', color: '#0085ff' },
  { id: 'pinterest', name: 'Pinterest', url: 'https://www.pinterest.com/', color: '#e60023' },
];

/** @type {{ services: any[], activeId: string|null, theme: string }} */
let state = loadState();

// id -> <webview> element (only for services that have been opened)
const webviews = new Map();

// ---------------------------------------------------------------------------
// Persistence
// ---------------------------------------------------------------------------

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        services: Array.isArray(parsed.services) && parsed.services.length
          ? parsed.services
          : [...DEFAULT_SERVICES],
        activeId: parsed.activeId ?? null,
        theme: parsed.theme === 'light' ? 'light' : 'dark',
      };
    }
  } catch {
    /* fall through to defaults */
  }
  return { services: [...DEFAULT_SERVICES], activeId: null, theme: 'dark' };
}

function saveState() {
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
}

// ---------------------------------------------------------------------------
// DOM references
// ---------------------------------------------------------------------------

const el = {
  serviceList: document.getElementById('service-list'),
  views: document.getElementById('views'),
  welcome: document.getElementById('welcome'),
  address: document.getElementById('address'),
  progress: document.getElementById('progress'),
  back: document.getElementById('nav-back'),
  forward: document.getElementById('nav-forward'),
  reload: document.getElementById('nav-reload'),
  home: document.getElementById('nav-home'),
  external: document.getElementById('nav-external'),
  addService: document.getElementById('add-service'),
  toggleTheme: document.getElementById('toggle-theme'),
  modal: document.getElementById('modal'),
  svcName: document.getElementById('svc-name'),
  svcUrl: document.getElementById('svc-url'),
  modalError: document.getElementById('modal-error'),
  modalSave: document.getElementById('modal-save'),
  modalCancel: document.getElementById('modal-cancel'),
};

// ---------------------------------------------------------------------------
// Sidebar rendering
// ---------------------------------------------------------------------------

function renderSidebar() {
  el.serviceList.innerHTML = '';
  for (const svc of state.services) {
    const btn = document.createElement('button');
    btn.className = 'service' + (svc.id === state.activeId ? ' active' : '');
    btn.title = svc.name;
    btn.dataset.id = svc.id;

    const avatar = document.createElement('span');
    avatar.className = 'service-avatar';
    avatar.style.background = svc.color || '#444';
    avatar.textContent = svc.name.charAt(0).toUpperCase();

    const label = document.createElement('span');
    label.className = 'service-label';
    label.textContent = svc.name;

    btn.append(avatar, label);
    btn.addEventListener('click', () => selectService(svc.id));

    // Right-click a custom service to remove it.
    btn.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      const isDefault = DEFAULT_SERVICES.some((d) => d.id === svc.id);
      const verb = isDefault ? 'Hide' : 'Remove';
      if (confirm(`${verb} "${svc.name}" from the sidebar?`)) removeService(svc.id);
    });

    el.serviceList.appendChild(btn);
  }
}

// ---------------------------------------------------------------------------
// Webview management
// ---------------------------------------------------------------------------

function getOrCreateWebview(svc) {
  let view = webviews.get(svc.id);
  if (view) return view;

  view = document.createElement('webview');
  view.setAttribute('src', svc.url);
  view.setAttribute('partition', SESSION_PARTITION);
  view.setAttribute('allowpopups', 'true');
  view.dataset.id = svc.id;
  view.classList.add('webview');

  // Reflect navigation / loading state into the toolbar when this view is active.
  view.addEventListener('did-start-loading', () => {
    if (isActive(svc.id)) setLoading(true);
  });
  view.addEventListener('did-stop-loading', () => {
    if (isActive(svc.id)) {
      setLoading(false);
      updateNavState();
    }
  });
  const onNav = () => {
    if (isActive(svc.id)) updateNavState();
  };
  view.addEventListener('did-navigate', onNav);
  view.addEventListener('did-navigate-in-page', onNav);
  view.addEventListener('page-title-updated', onNav);

  webviews.set(svc.id, view);
  el.views.appendChild(view);
  return view;
}

function isActive(id) {
  return state.activeId === id;
}

function activeWebview() {
  return state.activeId ? webviews.get(state.activeId) : null;
}

function selectService(id) {
  const svc = state.services.find((s) => s.id === id);
  if (!svc) return;

  state.activeId = id;
  saveState();

  // Create on demand, then show only the active webview.
  getOrCreateWebview(svc);
  for (const [vid, view] of webviews) {
    view.classList.toggle('visible', vid === id);
  }

  el.welcome.classList.add('hidden');
  renderSidebar();
  updateNavState();
}

function removeService(id) {
  state.services = state.services.filter((s) => s.id !== id);

  const view = webviews.get(id);
  if (view) {
    view.remove();
    webviews.delete(id);
  }

  if (state.activeId === id) {
    state.activeId = state.services[0]?.id ?? null;
  }
  saveState();

  if (state.activeId) selectService(state.activeId);
  else showWelcome();
  renderSidebar();
}

function showWelcome() {
  el.welcome.classList.remove('hidden');
  el.address.textContent = '';
  updateNavState();
}

// ---------------------------------------------------------------------------
// Toolbar
// ---------------------------------------------------------------------------

function setLoading(loading) {
  el.progress.classList.toggle('hidden', !loading);
}

function updateNavState() {
  const view = activeWebview();
  const hasView = !!view;

  el.back.disabled = !hasView || !view.canGoBack();
  el.forward.disabled = !hasView || !view.canGoForward();
  el.reload.disabled = !hasView;
  el.home.disabled = !hasView;
  el.external.disabled = !hasView;

  if (hasView) {
    let url = '';
    try {
      url = view.getURL();
    } catch {
      url = '';
    }
    el.address.textContent = prettyUrl(url);
    el.address.title = url;
  }
}

function prettyUrl(url) {
  try {
    const u = new URL(url);
    return u.hostname.replace(/^www\./, '') + (u.pathname === '/' ? '' : u.pathname);
  } catch {
    return url;
  }
}

el.back.addEventListener('click', () => activeWebview()?.goBack());
el.forward.addEventListener('click', () => activeWebview()?.goForward());
el.reload.addEventListener('click', () => activeWebview()?.reload());
el.home.addEventListener('click', () => {
  const svc = state.services.find((s) => s.id === state.activeId);
  const view = activeWebview();
  if (svc && view) view.loadURL(svc.url);
});
el.external.addEventListener('click', () => {
  const view = activeWebview();
  if (!view) return;
  // shell.openExternal is reached via the main-process window-open handler.
  window.open(view.getURL(), '_blank');
});

// ---------------------------------------------------------------------------
// Theme
// ---------------------------------------------------------------------------

function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
}

el.toggleTheme.addEventListener('click', () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  saveState();
  applyTheme();
});

// ---------------------------------------------------------------------------
// Add-service modal
// ---------------------------------------------------------------------------

function openModal() {
  el.svcName.value = '';
  el.svcUrl.value = '';
  el.modalError.textContent = '';
  el.modal.classList.remove('hidden');
  el.svcName.focus();
}

function closeModal() {
  el.modal.classList.add('hidden');
}

function normalizeUrl(raw) {
  let url = raw.trim();
  if (!url) return null;
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
  try {
    // Validate.
    // eslint-disable-next-line no-new
    new URL(url);
    return url;
  } catch {
    return null;
  }
}

function addServiceFromModal() {
  const name = el.svcName.value.trim();
  const url = normalizeUrl(el.svcUrl.value);

  if (!name) {
    el.modalError.textContent = 'Please enter a name.';
    return;
  }
  if (!url) {
    el.modalError.textContent = 'Please enter a valid URL.';
    return;
  }

  const id = 'custom-' + Date.now().toString(36);
  const palette = ['#7c4dff', '#00bfa5', '#ff7043', '#42a5f5', '#ec407a', '#26a69a'];
  const color = palette[state.services.length % palette.length];

  state.services.push({ id, name, url, color });
  saveState();
  renderSidebar();
  closeModal();
  selectService(id);
}

el.addService.addEventListener('click', openModal);
el.modalCancel.addEventListener('click', closeModal);
el.modalSave.addEventListener('click', addServiceFromModal);
el.modal.addEventListener('click', (e) => {
  if (e.target === el.modal) closeModal();
});
el.svcUrl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addServiceFromModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !el.modal.classList.contains('hidden')) closeModal();
});

// ---------------------------------------------------------------------------
// Boot
// ---------------------------------------------------------------------------

function init() {
  applyTheme();
  renderSidebar();

  if (state.activeId && state.services.some((s) => s.id === state.activeId)) {
    selectService(state.activeId);
  } else {
    showWelcome();
  }
}

init();
