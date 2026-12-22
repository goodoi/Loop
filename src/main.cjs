const { app, BrowserWindow, Menu, Tray, dialog, globalShortcut, ipcMain, powerMonitor, screen } = require('electron');
const { execFile } = require('node:child_process');
const { mkdirSync } = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { openStore } = require('./store.cjs');

const shortcut = 'Control+Shift+L';
const page = path.join(__dirname, 'renderer/index.html');
const icon = path.join(__dirname, 'renderer/tema/marca/loop.ico');
const helper = app.isPackaged
  ? path.join(process.resourcesPath, 'Selection.exe')
  : path.join(__dirname, '../build/Selection.exe');
let win, tray, db, ready = false, capturing = false;
let region = { width: 144, height: 26 };

function send(event, value) {
  if (ready && !win.isDestroyed()) win.webContents.send(event, value);
}

// Fora do recorte, o Windows entrega os cliques ao aplicativo que está por baixo.
function shape() {
  const [width, height] = win.getContentSize();
  const w = Math.min(region.width, width);
  win.setShape([{ x: Math.floor((width - w) / 2), y: 0, width: w, height: Math.min(height, region.height) }]);
}

function position() {
  const { workArea: area } = screen.getPrimaryDisplay();
  const width = Math.min(520, area.width);
  win.setBounds({
    x: Math.round(area.x + (area.width - width) / 2), y: area.y,
    width, height: Math.min(700, area.height)
  });
  shape();
}

function openView(view, text = '') {
  if (!ready) return;
  win.show();
  win.focus();
  send('loop:open', { view, text });
}

function capture() {
  if (!ready || capturing) return;
  if (win.isFocused()) return openView('capture');
  capturing = true;
  // A seleção precisa ser lida antes de a ilha ganhar foco.
  execFile(helper, [], { windowsHide: true, timeout: 1600, maxBuffer: 4096, encoding: 'utf8' },
    (error, selected) => {
      capturing = false;
      openView('capture', error ? '' : selected.trim());
    });
}

function trusted(event) {
  return event.sender === win.webContents && event.senderFrame === win.webContents.mainFrame &&
    event.senderFrame.url === pathToFileURL(page).href;
}

function connect() {
  ipcMain.handle('loop:load', event => {
    if (!trusted(event)) throw Error('Origem inválida');
    return db.load();
  });
  ipcMain.handle('loop:save', (event, state) => {
    if (!trusted(event)) throw Error('Origem inválida');
    db.save(state);
  });
  ipcMain.on('loop:region', (event, rect) => {
    if (!trusted(event) || !Number.isInteger(rect?.width) || !Number.isInteger(rect?.height)) return;
    region = { width: Math.max(1, rect.width), height: Math.max(1, rect.height) };
    shape();
    if (rect.closed && win.isFocused()) win.blur();
    if (!ready) {
      ready = true;
      win.showInactive();
    }
  });
}

function start() {
  const folder = app.getPath('userData');
  mkdirSync(folder, { recursive: true });
  db = openStore(path.join(folder, 'lembretes.sqlite'));
  win = new BrowserWindow({
    width: 520, height: 700, icon, title: 'Loop',
    frame: false, transparent: true, backgroundColor: '#00000000',
    show: false, skipTaskbar: true, alwaysOnTop: true, hasShadow: false,
    resizable: false, maximizable: false, minimizable: false, fullscreenable: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: false
    }
  });
  win.setMenu(null);
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', event => event.preventDefault());
  win.webContents.session.setPermissionRequestHandler((_wc, _permission, callback) => callback(false));
  win.on('blur', () => send('loop:collapse'));
  win.on('closed', () => app.quit());
  position();
  for (const event of ['display-metrics-changed', 'display-added', 'display-removed']) {
    screen.on(event, position);
  }
  powerMonitor.on('resume', () => { position(); send('loop:resume'); });
  connect();
  tray = new Tray(icon);
  tray.setToolTip('Loop — Lembretes');
  tray.on('click', () => openView('agenda'));
  const registered = globalShortcut.register(shortcut, capture);
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Abrir Loop', click: () => openView('agenda') },
    { label: 'Novo lembrete', click: () => openView('capture') },
    { label: registered ? 'Capturar seleção   Ctrl + Shift + L' : 'Ctrl + Shift + L indisponível', enabled: false },
    { type: 'separator' },
    { label: 'Sair do Loop', click: () => app.quit() }
  ]));
  if (!registered) tray.displayBalloon({
    title: 'Atalho indisponível',
    content: 'Outro aplicativo pode estar usando Ctrl + Shift + L. Use Novo lembrete na bandeja do Loop.'
  });
  return win.loadFile(page);
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => openView('agenda'));
  app.whenReady().then(start).catch(error => {
    dialog.showErrorBox('Não foi possível iniciar o Loop', error.message);
    app.quit();
  });
  app.on('will-quit', () => {
    ready = false;
    globalShortcut.unregisterAll();
    tray?.destroy();
    db?.close();
  });
}
