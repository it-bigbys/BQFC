const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
    // Store operations
    getStoreValue: (key) => ipcRenderer.invoke('get-store-value', key),
    setStoreValue: (key, value) => ipcRenderer.invoke('set-store-value', key, value),
    
    // Notifications
    showNotification: (title, body) => ipcRenderer.invoke('show-notification', title, body),
    
    // File operations
    selectFile: () => ipcRenderer.invoke('select-file'),
    
    // Navigation
    onNavigate: (callback) => ipcRenderer.on('navigate', (event, section) => callback(section)),
    
    // Menu actions
    onNewTask: (callback) => ipcRenderer.on('new-task', callback),
    onLogout: (callback) => ipcRenderer.on('logout', callback),
    
    // Platform info
    platform: process.platform,
    isElectron: true
});
