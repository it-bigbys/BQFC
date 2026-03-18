const express = require('express');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const multer = require('multer');
require('dotenv').config();

const app = express();
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(cors());
app.use(express.json());
app.use(express.static('.'));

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
        console.log('✓ Default admin created: admin/admin123');
    }
}

const authMiddleware = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'default_secret_key');
        req.user = decoded;
        next();
    } catch (error) {
        res.status(401).json({ error: 'Invalid token' });
    }
};

app.post('/api/login', (req, res) => {
    try {
        const { username, password } = req.body;
        const data = loadData();
        
        // Check if admin
        const admin = data.admins.find(a => a.username === username);
        if (admin) {
            const validPassword = bcrypt.compareSync(password, admin.password);
            if (!validPassword) {
                return res.status(401).json({ error: 'Invalid credentials' });
            }
            
            const token = jwt.sign(
                { id: admin.id, username: admin.username, role: 'admin' },
                process.env.JWT_SECRET || 'default_secret_key',
                { expiresIn: '24h' }
            );
            return res.json({ token, username: admin.username, role: 'admin', name: 'Admin' });
        }
        
        // Check if regular user
        const user = data.users.find(u => u.username === username);
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        const validPassword = bcrypt.compareSync(password, user.password);
        if (!validPassword) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        const token = jwt.sign(
            { id: user.id, username: user.username, role: 'user', designation: user.designation },
            process.env.JWT_SECRET || 'default_secret_key',
            { expiresIn: '24h' }
        );
        res.json({ 
            token, 
            username: user.username, 
            role: 'user', 
            name: user.name,
            designation: user.designation,
            can_monitor: user.can_monitor
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/users', authMiddleware, (req, res) => {
    try {
        const data = loadData();
        // Don't send passwords
        const usersWithoutPasswords = data.users.map(({ password, ...user }) => user);
        res.json(usersWithoutPasswords);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/users', authMiddleware, (req, res) => {
    try {
        const { name, email, designation, can_monitor, username, password } = req.body;
        const data = loadData();
        
        // Check if username already exists
        if (data.users.find(u => u.username === username)) {
            return res.status(400).json({ error: 'Username already exists' });
        }
        
        // Hash password
        const hashedPassword = bcrypt.hashSync(password, 10);
        
        const newUser = {
            id: data.users.length > 0 ? Math.max(...data.users.map(u => u.id)) + 1 : 1,
            name,
            email,
            username,
            password: hashedPassword,
            designation,
            can_monitor: can_monitor ? 1 : 0,
            created_at: new Date().toISOString()
        };
        
        data.users.push(newUser);
        data.activities.push({
            id: data.activities.length + 1,
            action: `Added user: ${name} (${designation})`,
            created_at: new Date().toISOString()
        });
        
        saveData(data);
        
        // Don't send password back
        const { password: _, ...userWithoutPassword } = newUser;
        res.json(userWithoutPassword);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/users/:id', authMiddleware, (req, res) => {
    try {
        const data = loadData();
        const userId = parseInt(req.params.id);
        const user = data.users.find(u => u.id === userId);
        
        data.users = data.users.filter(u => u.id !== userId);
        data.tasks = data.tasks.filter(t => t.assigned_to !== userId);
        
        if (user) {
            data.activities.push({
                id: data.activities.length + 1,
                action: `Deleted user: ${user.name}`,
                created_at: new Date().toISOString()
            });
        }
        
        saveData(data);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/tasks', authMiddleware, (req, res) => {
    try {
        const data = loadData();
        let tasks = data.tasks;
        
        // If user is not admin, only show their tasks
        if (req.user.role === 'user') {
            const user = data.users.find(u => u.username === req.user.username);
            if (user) {
                tasks = tasks.filter(t => t.assigned_to === user.id);
            }
        }
        
        const tasksWithUsers = tasks.map(task => {
            const user = data.users.find(u => u.id === task.assigned_to);
            return {
                ...task,
                user_name: user ? user.name : 'Unknown'
            };
        });
        res.json(tasksWithUsers);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/tasks', authMiddleware, (req, res) => {
    try {
        const { title, description, assigned_to, priority } = req.body;
        const data = loadData();
        
        const newTask = {
            id: data.tasks.length > 0 ? Math.max(...data.tasks.map(t => t.id)) + 1 : 1,
            title,
            description,
            assigned_to,
            priority,
            status: 'Pending',
            created_at: new Date().toISOString()
        };
        
        data.tasks.push(newTask);
        
        const user = data.users.find(u => u.id === assigned_to);
        data.activities.push({
            id: data.activities.length + 1,
            action: `Assigned task "${title}" to ${user ? user.name : 'Unknown'}`,
            created_at: new Date().toISOString()
        });
        
        saveData(data);
        res.json(newTask);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/tasks/:id', authMiddleware, (req, res) => {
    try {
        const data = loadData();
        const taskId = parseInt(req.params.id);
        const task = data.tasks.find(t => t.id === taskId);
        
        data.tasks = data.tasks.filter(t => t.id !== taskId);
        
        if (task) {
            data.activities.push({
                id: data.activities.length + 1,
                action: `Deleted task: ${task.title}`,
                created_at: new Date().toISOString()
            });
        }
        
        saveData(data);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/activities', authMiddleware, (req, res) => {
    try {
        const data = loadData();
        res.json(data.activities.slice(-50).reverse());
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/stats', authMiddleware, (req, res) => {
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

const PORT = process.env.PORT || 3000;

initDB();

app.listen(PORT, () => {
    console.log(`✓ Server running on http://localhost:${PORT}`);
    console.log(`✓ Data storage initialized`);
    console.log(`✓ Login with: admin/admin123`);
});


app.put('/api/users/:id', authMiddleware, (req, res) => {
    try {
        const { name, email, designation, can_monitor, username, password } = req.body;
        const data = loadData();
        const userId = parseInt(req.params.id);
        
        const userIndex = data.users.findIndex(u => u.id === userId);
        if (userIndex === -1) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        // Check if username is taken by another user
        if (username && username !== data.users[userIndex].username) {
            if (data.users.find(u => u.username === username && u.id !== userId)) {
                return res.status(400).json({ error: 'Username already exists' });
            }
        }
        
        // Update user data
        data.users[userIndex].name = name;
        data.users[userIndex].email = email;
        if (username) data.users[userIndex].username = username;
        if (designation) data.users[userIndex].designation = designation;
        data.users[userIndex].can_monitor = can_monitor ? 1 : 0;
        
        // Update password if provided
        if (password) {
            data.users[userIndex].password = bcrypt.hashSync(password, 10);
        }
        
        data.activities.push({
            id: data.activities.length + 1,
            action: `Updated user: ${name}`,
            created_at: new Date().toISOString()
        });
        
        saveData(data);
        
        const { password: _, ...userWithoutPassword } = data.users[userIndex];
        res.json(userWithoutPassword);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/profile', authMiddleware, (req, res) => {
    try {
        const data = loadData();
        
        if (req.user.role === 'admin') {
            return res.json({
                username: req.user.username,
                name: 'Admin',
                email: 'admin@system.com',
                designation: 'Administrator',
                profile_picture: null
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

app.put('/api/profile', authMiddleware, (req, res) => {
    try {
        const { name, email, currentPassword, newPassword } = req.body;
        const data = loadData();
        
        const user = data.users.find(u => u.username === req.user.username);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        // If changing password, verify current password
        if (newPassword) {
            if (!currentPassword) {
                return res.status(400).json({ error: 'Current password is required' });
            }
            
            const validPassword = bcrypt.compareSync(currentPassword, user.password);
            if (!validPassword) {
                return res.status(401).json({ error: 'Current password is incorrect' });
            }
            
            user.password = bcrypt.hashSync(newPassword, 10);
        }
        
        // Update profile
        user.name = name;
        user.email = email;
        
        data.activities.push({
            id: data.activities.length + 1,
            action: `${name} updated their profile`,
            created_at: new Date().toISOString()
        });
        
        saveData(data);
        
        const { password: _, ...userWithoutPassword } = user;
        res.json(userWithoutPassword);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


// Profile Picture Upload
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = path.join(__dirname, 'uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir);
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'profile-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: function (req, file, cb) {
        const filetypes = /jpeg|jpg|png|gif/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        
        if (mimetype && extname) {
            return cb(null, true);
        }
        cb(new Error('Only image files are allowed!'));
    }
});

app.use('/uploads', express.static('uploads'));

app.post('/api/profile/picture', authMiddleware, upload.single('profilePicture'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }
        
        const data = loadData();
        const profilePicturePath = `/uploads/${req.file.filename}`;
        
        if (req.user.role === 'user') {
            const user = data.users.find(u => u.username === req.user.username);
            if (user) {
                user.profile_picture = profilePicturePath;
                saveData(data);
            }
        }
        
        res.json({ profilePicture: profilePicturePath });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Chat endpoints
app.get('/api/chats', authMiddleware, (req, res) => {
    try {
        const data = loadData();
        if (!data.chats) data.chats = [];
        
        const currentUser = data.users.find(u => u.username === req.user.username);
        if (!currentUser && req.user.role !== 'admin') {
            return res.status(404).json({ error: 'User not found' });
        }
        
        const userId = currentUser ? currentUser.id : null;
        
        // Get chats where user is a member
        const userChats = data.chats.filter(chat => {
            if (chat.is_group) {
                return chat.members.includes(userId);
            } else {
                return chat.members.includes(userId);
            }
        }).map(chat => {
            const lastMessage = data.messages?.filter(m => m.chat_id === chat.id).slice(-1)[0];
            
            if (chat.is_group) {
                return {
                    ...chat,
                    last_message: lastMessage ? lastMessage.message : null
                };
            } else {
                const otherUserId = chat.members.find(id => id !== userId);
                const otherUser = data.users.find(u => u.id === otherUserId);
                return {
                    ...chat,
                    other_user_name: otherUser ? otherUser.name : 'Unknown',
                    profile_picture: otherUser ? otherUser.profile_picture : null,
                    last_message: lastMessage ? lastMessage.message : null
                };
            }
        });
        
        res.json(userChats);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/chats/direct', authMiddleware, (req, res) => {
    try {
        const { userId } = req.body;
        const data = loadData();
        if (!data.chats) data.chats = [];
        
        const currentUser = data.users.find(u => u.username === req.user.username);
        if (!currentUser) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        // Check if chat already exists
        const existingChat = data.chats.find(chat => 
            !chat.is_group && 
            chat.members.includes(currentUser.id) && 
            chat.members.includes(userId)
        );
        
        if (existingChat) {
            return res.json(existingChat);
        }
        
        // Create new direct chat
        const newChat = {
            id: data.chats.length > 0 ? Math.max(...data.chats.map(c => c.id)) + 1 : 1,
            is_group: false,
            members: [currentUser.id, userId],
            created_at: new Date().toISOString()
        };
        
        data.chats.push(newChat);
        saveData(data);
        
        res.json(newChat);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/chats/group', authMiddleware, (req, res) => {
    try {
        const { name, memberIds } = req.body;
        const data = loadData();
        if (!data.chats) data.chats = [];
        
        const currentUser = data.users.find(u => u.username === req.user.username);
        if (!currentUser) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        // Add current user to members if not included
        const allMembers = [...new Set([currentUser.id, ...memberIds])];
        
        const newChat = {
            id: data.chats.length > 0 ? Math.max(...data.chats.map(c => c.id)) + 1 : 1,
            name,
            is_group: true,
            members: allMembers,
            created_by: currentUser.id,
            created_at: new Date().toISOString()
        };
        
        data.chats.push(newChat);
        
        data.activities.push({
            id: data.activities.length + 1,
            action: `${currentUser.name} created group chat: ${name}`,
            created_at: new Date().toISOString()
        });
        
        saveData(data);
        res.json(newChat);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/chats/:chatId/messages', authMiddleware, (req, res) => {
    try {
        const data = loadData();
        if (!data.messages) data.messages = [];
        
        const chatId = parseInt(req.params.chatId);
        const messages = data.messages.filter(m => m.chat_id === chatId).map(msg => {
            const sender = data.users.find(u => u.id === msg.sender_id);
            return {
                ...msg,
                sender_name: sender ? sender.name : 'Unknown',
                sender_username: sender ? sender.username : 'unknown'
            };
        });
        
        res.json(messages);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/chats/:chatId/messages', authMiddleware, (req, res) => {
    try {
        const { message } = req.body;
        const data = loadData();
        if (!data.messages) data.messages = [];
        
        const currentUser = data.users.find(u => u.username === req.user.username);
        if (!currentUser) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        const chatId = parseInt(req.params.chatId);
        const chat = data.chats.find(c => c.id === chatId);
        
        if (!chat) {
            return res.status(404).json({ error: 'Chat not found' });
        }
        
        // Check if user is member of chat
        if (!chat.members.includes(currentUser.id)) {
            return res.status(403).json({ error: 'Not a member of this chat' });
        }
        
        const newMessage = {
            id: data.messages.length > 0 ? Math.max(...data.messages.map(m => m.id)) + 1 : 1,
            chat_id: chatId,
            sender_id: currentUser.id,
            message,
            created_at: new Date().toISOString()
        };
        
        data.messages.push(newMessage);
        saveData(data);
        
        res.json(newMessage);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
