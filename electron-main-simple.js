const { app, BrowserWindow, Menu, Tray, ipcMain, dialog, shell, Notification } = require('electron');
const path = require('path');
const { autoUpdater } = require('electron-updater');

let mainWindow;
let tray;
let serverApp;

// Simple in-memory store
const store = {
    data: {},
    get: function(key, defaultValue) {
        return this.data[key] !== undefined ? this.data[key] : defaultValue;
    },
    set: function(key, value) {
        this.data[key] = value;
    }
};

// Start Express server in the same process
function startServer() {
    console.log('Starting backend server...');
    
    // Require the server module and start it
    const express = require('express');
    const fs = require('fs');
    const bcrypt = require('bcryptjs');
    const jwt = require('jsonwebtoken');
    const cors = require('cors');
    const multer = require('multer');
    
    const expressApp = express();
    const DATA_FILE = path.join(app.getPath('userData'), 'data.json');
    
    expressApp.use(cors());
    expressApp.use(express.json());
    expressApp.use(express.static(__dirname));
    
    // Uploads directory
    const uploadsDir = path.join(app.getPath('userData'), 'uploads');
    if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
    }
    expressApp.use('/uploads', express.static(uploadsDir));
    
    // Data functions
    function loadData() {
        if (fs.existsSync(DATA_FILE)) {
            return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
        }
        return {
            admins: [],
            users: [],
            tasks: [],
            activities: [],
            chats: [],
            messages: []
        };
    }
    
    function saveData(data) {
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    }
