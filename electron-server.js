// Embedded Express server for Electron app
const express = require('express');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const multer = require('multer');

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
    
    // Data functions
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
    
    function initDB() {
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
            console.log('✓ Default admin created');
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
    expressApp.post('/api/login', (req, res) => {
        try {
            const { username, password } = req.body;
            const data = loadData();
            
            const admin = data.admins.find(a => a.username === username);
            if (admin && bcrypt.compareSync(password, admin.password)) {
                const token = jwt.sign(
                    { id: admin.id, username: admin.username, role: 'admin' },
                    'default_secret_key',
                    { expiresIn: '24h' }
                );
                return res.json({ token, username: admin.username, role: 'admin', name: 'Admin' });
            }
            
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
            
            res.status(401).json({ error: 'Invalid credentials' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    
    // Get users
    expressApp.get('/api/users', authMiddleware, (req, res) => {
        try {
            const data = loadData();
            const usersWithoutPasswords = data.users.map(({ password, ...user }) => user);
            res.json(usersWithoutPasswords);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    
    // Add user
    expressApp.post('/api/users', authMiddleware, (req, res) => {
        try {
            const { name, email, designation, can_monitor, username, password } = req.body;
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
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    
    // Update user
    expressApp.put('/api/users/:id', authMiddleware, (req, res) => {
        try {
            const { name, email, designation, can_monitor } = req.body;
            const data = loadData();
            const userId = parseInt(req.params.id);
            
            const userIndex = data.users.findIndex(u => u.id === userId);
            if (userIndex === -1) {
                return res.status(404).json({ error: 'User not found' });
            }
            
            data.users[userIndex] = { ...data.users[userIndex], name, email, designation, can_monitor: can_monitor ? 1 : 0 };
            saveData(data);
            
            const { password, ...userWithoutPassword } = data.users[userIndex];
            res.json(userWithoutPassword);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    
    // Delete user
    expressApp.delete('/api/users/:id', authMiddleware, (req, res) => {
        try {
            const data = loadData();
            const userId = parseInt(req.params.id);
            data.users = data.users.filter(u => u.id !== userId);
            saveData(data);
            res.json({ success: true });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    
    // Get tasks
    expressApp.get('/api/tasks', authMiddleware, (req, res) => {
        try {
            const data = loadData();
            const tasksWithUsers = data.tasks.map(task => {
                const user = data.users.find(u => u.id === task.assigned_to);
                return { ...task, user_name: user ? user.name : 'Unknown' };
            });
            res.json(tasksWithUsers);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    
    // Add task
    expressApp.post('/api/tasks', authMiddleware, (req, res) => {
        try {
            const { title, description, assigned_to, priority } = req.body;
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
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    
    // Delete task
    expressApp.delete('/api/tasks/:id', authMiddleware, (req, res) => {
        try {
            const data = loadData();
            const taskId = parseInt(req.params.id);
            data.tasks = data.tasks.filter(t => t.id !== taskId);
            saveData(data);
            res.json({ success: true });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    
    // Get activities
    expressApp.get('/api/activities', authMiddleware, (req, res) => {
        try {
            const data = loadData();
            res.json(data.activities.slice(-50).reverse());
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    
    // Get stats
    expressApp.get('/api/stats', authMiddleware, (req, res) => {
        try {
            const data = loadData();
            res.json({
                totalUsers: data.users.length,
                activeTasks: data.tasks.length
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    
    // Get profile
    expressApp.get('/api/profile', authMiddleware, (req, res) => {
        try {
            const data = loadData();
            
            if (req.user.role === 'admin') {
                return res.json({
                    username: req.user.username,
                    name: 'Admin',
                    email: 'admin@system.com',
                    designation: 'Administrator'
                });
            }
            
            const user = data.users.find(u => u.username === req.user.username);
            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }
            
            const { password, ...userWithoutPassword } = user;
            res.json(userWithoutPassword);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    
    // Get chats
    expressApp.get('/api/chats', authMiddleware, (req, res) => {
        try {
            const data = loadData();
            res.json(data.chats || []);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    
    // Get messages
    expressApp.get('/api/chats/:chatId/messages', authMiddleware, (req, res) => {
        try {
            const data = loadData();
            const chatId = parseInt(req.params.chatId);
            const messages = (data.messages || []).filter(m => m.chat_id === chatId);
            res.json(messages);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    
    // Initialize database
    initDB();
    
    // Start server
    const server = expressApp.listen(3000, '127.0.0.1', () => {
        console.log('✓ Server running on http://localhost:3000');
    });
    
    return server;
}

module.exports = { createServer };
