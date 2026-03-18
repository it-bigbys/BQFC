// Embedded Express server with Firebase support
const express = require('express');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const multer = require('multer');

// Try to load Firebase
let useFirebase = false;
let FirebaseDB = null;

try {
    const { initializeFirebase, FirebaseDB: FDB } = require('./firebase-config');
    useFirebase = initializeFirebase();
    if (useFirebase) {
        FirebaseDB = FDB;
        console.log('✓ Using Firebase for data storage');
    }
} catch (error) {
    console.log('⚠ Firebase not available, using local JSON storage');
}

function createServer(app, appDir) {
    const expressApp = express();
    const DATA_FILE = path.join(app.getPath('userData'), 'data.json');
    const UPLOADS_DIR = path.join(app.getPath('userData'), 'uploads');
    
    // Ensure uploads directory exists
    if (!fs.existsSync(UPLOADS_DIR)) {
        fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }
    
    expressApp.use(cors());
    expressApp.use(express.json());
    expressApp.use(express.static(appDir));
    expressApp.use('/uploads', express.static(UPLOADS_DIR));
    
    // Local JSON storage functions
    function loadData() {
        if (fs.existsSync(DATA_FILE)) {
            try {
                return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
            } catch (error) {
                console.error('Error loading data:', error);
            }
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

    // Initialize database
    async function initDB() {
        if (useFirebase) {
            const admins = await FirebaseDB.getAdmins();
            if (admins.length === 0) {
                const hashedPassword = bcrypt.hashSync('admin123', 10);
                await FirebaseDB.createAdmin({
                    username: 'admin',
                    password: hashedPassword
                });
                console.log('✓ Default admin created in Firebase');
            }
        } else {
            const data = loadData();
            if (data.admins.length === 0) {
                const hashedPassword = bcrypt.hashSync('admin123', 10);
                data.admins.push({
                    id: 1,
                    username: 'admin',
                    password: hashedPassword,
                    created_at: new Date().toISOString()
                });
                saveData(data);
                console.log('✓ Default admin created in local storage');
            }
        }
    }
    
    // Auth middleware
    const authMiddleware = (req, res, next) => {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) return res.status(401).json({ error: 'Unauthorized' });
        
        try {
            const decoded = jwt.verify(token, 'default_secret_key');
            req.user = decoded;
            next();
        } catch (error) {
            res.status(401).json({ error: 'Invalid token' });
        }
    };
    
    // Login
    expressApp.post('/api/login', async (req, res) => {
        try {
            const { username, password } = req.body;
            
            if (useFirebase) {
                // Check admin
                const admin = await FirebaseDB.getAdminByUsername(username);
                if (admin && bcrypt.compareSync(password, admin.password)) {
                    const token = jwt.sign(
                        { id: admin.id, username: admin.username, role: 'admin' },
                        'default_secret_key',
                        { expiresIn: '24h' }
                    );
                    return res.json({ token, username: admin.username, role: 'admin', name: 'Admin' });
                }
                
                // Check user
                const user = await FirebaseDB.getUserByUsername(username);
                if (user && bcrypt.compareSync(password, user.password)) {
                    const token = jwt.sign(
                        { id: user.id, username: user.username, role: 'user' },
                        'default_secret_key',
                        { expiresIn: '24h' }
                    );
                    return res.json({ 
                        token, 
                        username: user.username, 
                        role: 'user', 
                        name: user.name
                    });
                }
            } else {
                const data = loadData();
                
                // Check admin
                const admin = data.admins.find(a => a.username === username);
                if (admin && bcrypt.compareSync(password, admin.password)) {
                    const token = jwt.sign(
                        { id: admin.id, username: admin.username, role: 'admin' },
                        'default_secret_key',
                        { expiresIn: '24h' }
                    );
                    return res.json({ token, username: admin.username, role: 'admin', name: 'Admin' });
                }
                
                // Check user
                const user = data.users.find(u => u.username === username);
                if (user && bcrypt.compareSync(password, user.password)) {
                    const token = jwt.sign(
                        { id: user.id, username: user.username, role: 'user' },
                        'default_secret_key',
                        { expiresIn: '24h' }
                    );
                    return res.json({ 
                        token, 
                        username: user.username, 
                        role: 'user', 
                        name: user.name
                    });
                }
            }
            
            res.status(401).json({ error: 'Invalid credentials' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    
    // Get users
    expressApp.get('/api/users', authMiddleware, async (req, res) => {
        try {
            if (useFirebase) {
                const users = await FirebaseDB.getUsers();
                const usersWithoutPasswords = users.map(({ password, ...user }) => user);
                res.json(usersWithoutPasswords);
            } else {
                const data = loadData();
                const usersWithoutPasswords = data.users.map(({ password, ...user }) => user);
                res.json(usersWithoutPasswords);
            }
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    // Add user
    expressApp.post('/api/users', authMiddleware, async (req, res) => {
        try {
            const { name, email, designation, can_monitor, username, password } = req.body;
            
            if (useFirebase) {
                const existing = await FirebaseDB.getUserByUsername(username);
                if (existing) {
                    return res.status(400).json({ error: 'Username already exists' });
                }
                
                const hashedPassword = bcrypt.hashSync(password, 10);
                const newUser = await FirebaseDB.createUser({
                    name, email, username,
                    password: hashedPassword,
                    designation,
                    can_monitor: can_monitor ? 1 : 0
                });
                
                const { password: _, ...userWithoutPassword } = newUser;
                res.json(userWithoutPassword);
            } else {
                const data = loadData();
                
                if (data.users.find(u => u.username === username)) {
                    return res.status(400).json({ error: 'Username already exists' });
                }
                
                const hashedPassword = bcrypt.hashSync(password, 10);
                const newUser = {
                    id: data.users.length > 0 ? Math.max(...data.users.map(u => u.id)) + 1 : 1,
                    name, email, username,
                    password: hashedPassword,
                    designation,
                    can_monitor: can_monitor ? 1 : 0,
                    created_at: new Date().toISOString()
                };
                
                data.users.push(newUser);
                saveData(data);
                
                const { password: _, ...userWithoutPassword } = newUser;
                res.json(userWithoutPassword);
            }
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    
    // Get tasks
    expressApp.get('/api/tasks', authMiddleware, async (req, res) => {
        try {
            if (useFirebase) {
                const tasks = await FirebaseDB.getTasks();
                const users = await FirebaseDB.getUsers();
                const tasksWithUsers = tasks.map(task => {
                    const user = users.find(u => u.id === task.assigned_to);
                    return { ...task, user_name: user ? user.name : 'Unknown' };
                });
                res.json(tasksWithUsers);
            } else {
                const data = loadData();
                const tasksWithUsers = data.tasks.map(task => {
                    const user = data.users.find(u => u.id === task.assigned_to);
                    return { ...task, user_name: user ? user.name : 'Unknown' };
                });
                res.json(tasksWithUsers);
            }
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    
    // Add task
    expressApp.post('/api/tasks', authMiddleware, async (req, res) => {
        try {
            const { title, description, assigned_to, priority } = req.body;
            
            if (useFirebase) {
                const newTask = await FirebaseDB.createTask({
                    title, description, assigned_to, priority,
                    status: 'Pending'
                });
                res.json(newTask);
            } else {
                const data = loadData();
                const newTask = {
                    id: data.tasks.length > 0 ? Math.max(...data.tasks.map(t => t.id)) + 1 : 1,
                    title, description, assigned_to, priority,
                    status: 'Pending',
                    created_at: new Date().toISOString()
                };
                data.tasks.push(newTask);
                saveData(data);
                res.json(newTask);
            }
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    
    // Get stats
    expressApp.get('/api/stats', authMiddleware, async (req, res) => {
        try {
            if (useFirebase) {
                const stats = await FirebaseDB.getStats();
                res.json(stats);
            } else {
                const data = loadData();
                res.json({
                    totalUsers: data.users.length,
                    activeTasks: data.tasks.length
                });
            }
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    
    // Storage mode endpoint
    expressApp.get('/api/storage-mode', (req, res) => {
        res.json({
            mode: useFirebase ? 'firebase' : 'local',
            message: useFirebase ? 'Using Firebase - data is shared across all users' : 'Using local storage - data is stored on this PC only'
        });
    });
    
    // Initialize database
    initDB();
    
    // Start server
    const server = expressApp.listen(3000, '127.0.0.1', () => {
        console.log('✓ Server running on http://localhost:3000');
        console.log(`✓ Storage mode: ${useFirebase ? 'Firebase (shared)' : 'Local JSON (this PC only)'}`);
    });
    
    return server;
}

module.exports = { createServer };
