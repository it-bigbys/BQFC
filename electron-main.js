const { app, BrowserWindow, Menu, Tray, ipcMain, dialog, shell, Notification } = require('electron');
const path = require('path');
const { autoUpdater } = require('electron-updater');

// Try to use Firebase-enabled server, fallback to regular server
let createServer;
try {
    createServer = require('./electron-server-firebase').createServer;
    console.log('✓ Using Firebase-enabled server');
} catch (error) {
    createServer = require('./electron-server').createServer;
    console.log('✓ Using standard server');
}

let mainWindow;
let tray;
let expressServer;

// Simple in-memory store fallback
const store = {
    data: {},
    get: function(key, defaultValue) {
        return this.data[key] !== undefined ? this.data[key] : defaultValue;
    },
    set: function(key, value) {
        this.data[key] = value;
    }
};

// Create main window
function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 1024,
        minHeight: 768,
        icon: path.join(__dirname, 'build/icon.png'),
        webPreferences: {
            preload: path.join(__dirname, 'electron-preload.js'),
            nodeIntegration: false,
            contextIsolation: true,
            enableRemoteModule: false
        },
        backgroundColor: '#FFF8F0',
        show: false,
        frame: true,
        titleBarStyle: 'default'
    });

    // Load the loading page first
    mainWindow.loadFile('loading.html');

    // Show window when ready
    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
        
        // Check for updates
        if (!isDev()) {
            autoUpdater.checkForUpdatesAndNotify();
        }
    });

    // Handle window close
    mainWindow.on('close', (event) => {
        if (!app.isQuitting) {
            event.preventDefault();
            mainWindow.hide();
        }
        return false;
    });

    // Open external links in browser
    mainWindow.webContents.setWindowOpenHandler(({ url }) => {
        shell.openExternal(url);
        return { action: 'deny' };
    });

    // Development tools
    if (isDev()) {
        mainWindow.webContents.openDevTools();
    }
}

// Create system tray
function createTray() {
    const iconPath = path.join(__dirname, 'build/icon.png');
    if (require('fs').existsSync(iconPath)) {
        tray = new Tray(iconPath);
        
        const contextMenu = Menu.buildFromTemplate([
            {
                label: 'Show App',
                click: () => {
                    mainWindow.show();
                }
            },
            {
                label: 'Notifications',
                type: 'checkbox',
                checked: store.get('notifications', true),
                click: (item) => {
                    store.set('notifications', item.checked);
                }
            },
            { type: 'separator' },
            {
                label: 'Quit',
                click: () => {
                    app.isQuitting = true;
                    app.quit();
                }
            }
        ]);

        tray.setToolTip('Bigby\'s Monitoring System');
        tray.setContextMenu(contextMenu);

        tray.on('click', () => {
            mainWindow.isVisible() ? mainWindow.hide() : mainWindow.show();
        });
    }
}

// Create application menu
function createMenu() {
    const template = [
        {
            label: 'File',
            submenu: [
                {
                    label: 'Quit',
                    accelerator: 'CmdOrCtrl+Q',
                    click: () => {
                        app.isQuitting = true;
                        app.quit();
                    }
                }
            ]
        },
        {
            label: 'Edit',
            submenu: [
                { role: 'undo' },
                { role: 'redo' },
                { type: 'separator' },
                { role: 'cut' },
                { role: 'copy' },
                { role: 'paste' },
                { role: 'selectAll' }
            ]
        },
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
                { role: 'togglefullscreen' }
            ]
        }
    ];

    const menu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(menu);
}

// IPC Handlers
ipcMain.handle('get-store-value', (event, key) => {
    return store.get(key);
});

ipcMain.handle('set-store-value', (event, key, value) => {
    store.set(key, value);
    return true;
});

// Check if development mode
function isDev() {
    return process.env.NODE_ENV === 'development' || !app.isPackaged;
}

// App lifecycle
app.whenReady().then(() => {
    // Start the embedded server
    try {
        expressServer = createServer(app, __dirname);
        console.log('✓ Backend server started successfully');
        
        // Wait for server to be ready
        setTimeout(() => {
            createWindow();
            createTray();
            createMenu();
        }, 2000);
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        dialog.showErrorBox(
            'Server Error',
            'Failed to start the backend server. The app may not work correctly.\n\nError: ' + error.message
        );
        
        // Still create window to show error
        createWindow();
        createTray();
        createMenu();
    }

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        } else {
            mainWindow.show();
        }
    });
});

app.on('window-all-closed', () => {
    if (expressServer) {
        expressServer.close();
    }
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('before-quit', () => {
    app.isQuitting = true;
    if (expressServer) {
        expressServer.close();
    }
});

// Handle second instance
const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
    app.quit();
} else {
    app.on('second-instance', () => {
        if (mainWindow) {
            if (mainWindow.isMinimized()) mainWindow.restore();
            mainWindow.focus();
        }
    });
}
