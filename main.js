const { app, BrowserWindow, ipcMain, dialog, shell, protocol, net, Menu, clipboard } = require('electron');
const path = require('path');
const fs = require('fs');
const XLSX = require('xlsx');

const CARDS_DB_PATH = path.join(__dirname, 'data', 'cards-database.json');
const INITIAL_COLLECTION_PATH = path.join(__dirname, 'data', 'initial-collection.json');

// Card illustrations live inside this app's own folder, in images/en-remaster/<set>/<CardName>.jpg.
// When the app is packaged with `npm run dist`, that folder is copied into the
// installer automatically (see package.json "extraResources"), so the built app
// stays fully standalone/shareable.
function getImagesBaseDir() {
  const candidates = [];
  if (app.isPackaged) {
    candidates.push(path.join(process.resourcesPath, 'images'));
  }
  candidates.push(path.join(__dirname, 'images', 'en-remaster'));
  // Legacy fallback, in case an older sibling-folder layout is still around.
  candidates.push(path.join(__dirname, '..', 'meccg-remaster', 'en-remaster'));
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return candidates[0];
}

protocol.registerSchemesAsPrivileged([
  { scheme: 'meccg-img', privileges: { standard: true, secure: true, supportFetchAPI: true, bypassCSP: true, stream: true } },
]);

function getUserCollectionPath() {
  return path.join(app.getPath('userData'), 'collection.json');
}

function ensureCollectionFile() {
  const target = getUserCollectionPath();
  if (!fs.existsSync(target)) {
    // First run: seed with the collection imported from the original web app.
    try {
      const initial = fs.readFileSync(INITIAL_COLLECTION_PATH, 'utf-8');
      fs.writeFileSync(target, initial, 'utf-8');
    } catch (e) {
      fs.writeFileSync(target, '{}', 'utf-8');
    }
  }
  return target;
}

// App-level preferences (currently just the chosen UI language), stored
// alongside the collection file in the user's data folder.
function getUserSettingsPath() {
  return path.join(app.getPath('userData'), 'settings.json');
}

function ensureSettingsFile() {
  const target = getUserSettingsPath();
  if (!fs.existsSync(target)) {
    fs.writeFileSync(target, JSON.stringify({ language: 'en' }), 'utf-8');
  }
  return target;
}

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 940,
    minWidth: 1000,
    minHeight: 650,
    backgroundColor: '#161210',
    title: 'MECCG Card Manager',
    fullscreen: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  // Remove Electron's default application menu entirely. Just hiding it with
  // setMenuBarVisibility(false) still leaves its built-in accelerators active
  // (including its own F11 "Toggle Full Screen" shortcut), which was firing
  // alongside our custom handler below and cancelling the toggle out.
  Menu.setApplicationMenu(null);

  mainWindow.setMenuBarVisibility(false);
  mainWindow.loadFile('index.html');

  // F11 toggles fullscreen, in case the person wants to get back to a windowed view.
  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') {
      mainWindow.setFullScreen(!mainWindow.isFullScreen());
    }
  });

  // Safety net: any attempt to navigate this window to an external http(s) page
  // (e.g. a link click not caught by the renderer's own handler) opens in the
  // user's default browser instead, and never replaces the app itself.
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith('file://')) {
      event.preventDefault();
      if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    }
  });
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
}

app.whenReady().then(() => {
  const imagesBaseDir = getImagesBaseDir();

  protocol.handle('meccg-img', (request) => {
    try {
      const url = new URL(request.url);
      const relPath = decodeURIComponent(path.join(url.hostname, url.pathname));
      const filePath = path.join(imagesBaseDir, relPath);
      // Guard against escaping the images directory.
      if (!filePath.startsWith(imagesBaseDir)) {
        return new Response(null, { status: 403 });
      }
      if (!fs.existsSync(filePath)) {
        return new Response(null, { status: 404 });
      }
      return net.fetch('file://' + filePath.replace(/\\/g, '/'));
    } catch (e) {
      return new Response(null, { status: 500 });
    }
  });

  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// ---- IPC handlers ----

ipcMain.handle('load-data', async () => {
  const cardsRaw = fs.readFileSync(CARDS_DB_PATH, 'utf-8');
  const collectionPath = ensureCollectionFile();
  const collectionRaw = fs.readFileSync(collectionPath, 'utf-8');
  let collection = {};
  try {
    collection = JSON.parse(collectionRaw);
  } catch (e) {
    collection = {};
  }

  const settingsPath = ensureSettingsFile();
  let settings = { language: 'en' };
  try {
    settings = Object.assign({ language: 'en' }, JSON.parse(fs.readFileSync(settingsPath, 'utf-8')));
  } catch (e) {
    // keep default
  }

  return {
    cardSets: JSON.parse(cardsRaw),
    collection,
    collectionPath,
    settings,
  };
});

ipcMain.handle('save-settings', async (event, settings) => {
  fs.writeFileSync(getUserSettingsPath(), JSON.stringify(settings), 'utf-8');
  return { ok: true };
});

ipcMain.handle('save-collection', async (event, collection) => {
  const collectionPath = getUserCollectionPath();
  fs.writeFileSync(collectionPath, JSON.stringify(collection), 'utf-8');
  return { ok: true, path: collectionPath };
});

ipcMain.handle('export-json', async (event, collection) => {
  const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
    title: 'Exporter la collection (JSON)',
    defaultPath: 'meccg-collection.json',
    filters: [{ name: 'JSON', extensions: ['json'] }],
  });
  if (canceled || !filePath) return { ok: false };
  fs.writeFileSync(filePath, JSON.stringify(collection, null, 2), 'utf-8');
  return { ok: true, filePath };
});

ipcMain.handle('import-json', async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
    title: 'Importer une collection (JSON)',
    properties: ['openFile'],
    filters: [{ name: 'JSON', extensions: ['json'] }],
  });
  if (canceled || !filePaths || !filePaths[0]) return { ok: false };
  const raw = fs.readFileSync(filePaths[0], 'utf-8');
  let collection;
  try {
    collection = JSON.parse(raw);
  } catch (e) {
    return { ok: false, error: 'Fichier JSON invalide' };
  }
  fs.writeFileSync(getUserCollectionPath(), JSON.stringify(collection), 'utf-8');
  return { ok: true, collection };
});

ipcMain.handle('export-xlsx', async (event, rows) => {
  const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
    title: 'Exporter la collection (Excel)',
    defaultPath: 'meccg-collection.xlsx',
    filters: [{ name: 'Excel', extensions: ['xlsx'] }],
  });
  if (canceled || !filePath) return { ok: false };

  const wb = XLSX.utils.book_new();

  // One sheet per set
  for (const sheet of rows.sheets) {
    const ws = XLSX.utils.json_to_sheet(sheet.data);
    XLSX.utils.book_append_sheet(wb, ws, sheet.name.substring(0, 31));
  }
  // Summary sheet
  if (rows.summary) {
    const ws = XLSX.utils.json_to_sheet(rows.summary);
    XLSX.utils.book_append_sheet(wb, ws, 'Summary');
  }

  XLSX.writeFile(wb, filePath);
  return { ok: true, filePath };
});

ipcMain.handle('show-collection-folder', async () => {
  shell.showItemInFolder(getUserCollectionPath());
  return { ok: true };
});

ipcMain.handle('open-external', async (event, url) => {
  // Only allow http(s) links, opened in the user's default browser.
  if (typeof url === 'string' && /^https?:\/\//i.test(url)) {
    await shell.openExternal(url);
    return { ok: true };
  }
  return { ok: false };
});

ipcMain.handle('copy-to-clipboard', async (event, text) => {
  if (typeof text === 'string') {
    clipboard.writeText(text);
    return { ok: true };
  }
  return { ok: false };
});

ipcMain.handle('get-app-version', async () => {
  return app.getVersion();
});
