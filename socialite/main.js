'use strict';

const { app, BrowserWindow, session, shell, Menu, ipcMain } = require('electron');
const path = require('path');

/**
 * Socialite - an all-in-one desktop hub for your social apps.
 *
 * The main process creates the window, loads the renderer UI (a sidebar of
 * services), and configures the embedded <webview> tags so that real sites
 * like Instagram and YouTube load fully and stay logged in between launches.
 */

const isDev = process.argv.includes('--dev');
let mainWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 920,
    minHeight: 600,
    backgroundColor: '#0e1014',
    title: 'Socialite',
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      // Required so the renderer can use <webview> tags to embed services.
      webviewTag: true,
      spellcheck: true,
    },
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  if (isDev) {
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

/**
 * Some logins (e.g. "Sign in with Google/Apple/Facebook") open a popup window.
 * Embedded webviews would normally block these. We allow recognised auth
 * popups to open as a real child window (sharing the same session, so the
 * login sticks), and send everything else to the user's default browser.
 */
function isAuthPopup(url) {
  return /(accounts\.google\.|appleid\.apple\.com|facebook\.com\/(dialog|login|v\d|connect)|login\.live\.com|github\.com\/login|oauth|auth|signin|sign_in|login)/i.test(
    url
  );
}

app.on('web-contents-created', (_event, contents) => {
  if (contents.getType() !== 'webview') return;

  contents.setWindowOpenHandler(({ url }) => {
    if (isAuthPopup(url)) {
      return {
        action: 'allow',
        overrideBrowserWindowOptions: {
          width: 640,
          height: 760,
          autoHideMenuBar: true,
          backgroundColor: '#ffffff',
          webPreferences: {
            contextIsolation: true,
            nodeIntegration: false,
          },
        },
      };
    }
    // Open ordinary "open in new tab" links in the system browser.
    shell.openExternal(url).catch(() => {});
    return { action: 'deny' };
  });
});

// Let the renderer ask for app/runtime info.
ipcMain.handle('app:getVersion', () => app.getVersion());

function buildMenu() {
  const template = [
    ...(process.platform === 'darwin'
      ? [{ role: 'appMenu' }]
      : []),
    { role: 'fileMenu' },
    { role: 'editMenu' },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
      ],
    },
    { role: 'windowMenu' },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

app.whenReady().then(() => {
  // Present a normal desktop Chrome user-agent so services don't complain
  // about an "unsupported browser" (strip the Electron/<app> tokens).
  const ua = session.defaultSession
    .getUserAgent()
    .replace(/ Electron\/[\d.]+/, '')
    .replace(new RegExp(` ${app.getName()}\\/[\\d.]+`, 'i'), '');
  app.userAgentFallback = ua;

  buildMenu();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
