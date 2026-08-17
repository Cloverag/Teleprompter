const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('overlay', {
  onClickThroughChanged: (cb) => ipcRenderer.on('click-through-changed', (_e, val) => cb(val)),
  onProtectionChanged: (cb) => ipcRenderer.on('protection-changed', (_e, val) => cb(val)),
  onScrollSpeedChange: (cb) => ipcRenderer.on('scroll-speed-change', (_e, delta) => cb(delta)),
  onToggleScroll: (cb) => ipcRenderer.on('toggle-scroll', () => cb()),
  getProtectionState: () => ipcRenderer.invoke('get-protection-state'),
  getClickthroughState: () => ipcRenderer.invoke('get-clickthrough-state'),
});
