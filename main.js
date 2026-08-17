const { app, BrowserWindow, globalShortcut, ipcMain, screen } = require('electron');
const path = require('path');

let mainWindow;
let clickThrough = false;
let protectionEnabled = true;

function createWindow() {
  const { width: screenW, height: screenH } = screen.getPrimaryDisplay().workAreaSize;

  mainWindow = new BrowserWindow({
    width: 700,
    height: 220,
    x: Math.round((screenW - 700) / 2),
    y: 40,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: true,
    movable: true,
    skipTaskbar: true,
    hasShadow: false,
    // Keep above fullscreen apps / video call windows too
    fullscreenable: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.setAlwaysOnTop(true, 'screen-saver');
  mainWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });

  // Exclude this window from screen capture (Windows: WDA_EXCLUDEFROMCAPTURE,
  // macOS: NSWindowSharingType.none). This is the load-bearing line.
  mainWindow.setContentProtection(protectionEnabled);

  mainWindow.loadFile('index.html');

  // Uncomment while developing to inspect the renderer:
  // mainWindow.webContents.openDevTools({ mode: 'detach' });

  registerShortcuts();
}

function registerShortcuts() {
  // Toggle click-through so you can interact with the app underneath
  globalShortcut.register('CommandOrControl+Shift+X', () => {
    clickThrough = !clickThrough;
    mainWindow.setIgnoreMouseEvents(clickThrough, { forward: true });
    mainWindow.webContents.send('click-through-changed', clickThrough);
  });

  // Toggle capture protection on/off (useful if you WANT it visible on a
  // recording sometimes, e.g. reviewing your own footage later)
  globalShortcut.register('CommandOrControl+Shift+P', () => {
    protectionEnabled = !protectionEnabled;
    mainWindow.setContentProtection(protectionEnabled);
    mainWindow.webContents.send('protection-changed', protectionEnabled);
  });

  // Show/hide the whole overlay
  globalShortcut.register('CommandOrControl+Shift+H', () => {
    if (mainWindow.isVisible()) {
      mainWindow.hide();
    } else {
      mainWindow.show();
    }
  });

  // Nudge scroll speed
  globalShortcut.register('CommandOrControl+Shift+Up', () => {
    mainWindow.webContents.send('scroll-speed-change', 1);
  });
  globalShortcut.register('CommandOrControl+Shift+Down', () => {
    mainWindow.webContents.send('scroll-speed-change', -1);
  });

  // Play/pause auto-scroll
  globalShortcut.register('CommandOrControl+Shift+Space', () => {
    mainWindow.webContents.send('toggle-scroll');
  });
}

ipcMain.handle('get-protection-state', () => protectionEnabled);
ipcMain.handle('get-clickthrough-state', () => clickThrough);

app.whenReady().then(createWindow);

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
