const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktop', {
  load: () => ipcRenderer.invoke('loop:load'),
  save: state => ipcRenderer.invoke('loop:save', state),
  region: (width, height, closed) => ipcRenderer.send('loop:region', { width, height, closed }),
  onOpen: callback => ipcRenderer.on('loop:open', (_, data) => callback(data)),
  onCollapse: callback => ipcRenderer.on('loop:collapse', () => callback()),
  onResume: callback => ipcRenderer.on('loop:resume', () => callback())
});
