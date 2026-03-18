const admin = require('firebase-admin');

// Initialize Firebase Admin
// You'll need to add your Firebase service account key
// Download it from Firebase Console > Project Settings > Service Accounts
// and save it as 'firebase-service-account.json'

let db;

function initializeFirebase() {
    try {
        // Try to load service account from file
        const serviceAccount = require('./firebase-service-account.json');
        
        admin.initializeApp({
            credential: admin.credential.cert(serviceAccount),
            databaseURL: process.env.FIREBASE_DATABASE_URL || "https://your-project-id.firebaseio.com"
        });
        
        db = admin.database();
        console.log('✓ Firebase initialized successfully');
        return true;
    } catch (error) {
        console.log('⚠ Firebase service account not found. Using demo mode.');
        console.log('To use Firebase:');
        console.log('1. Go to Firebase Console: https://console.firebase.google.com/');
        console.log('2. Create a project or select existing one');
        console.log('3. Go to Project Settings > Service Accounts');
        console.log('4. Click "Generate New Private Key"');
        console.log('5. Save the file as "firebase-service-account.json" in this directory');
        console.log('6. Add FIREBASE_DATABASE_URL to your .env file');
        return false;
    }
}

// Database helper functions
const FirebaseDB = {
    // Users
    async getUsers() {
        const snapshot = await db.ref('users').once('value');
        const users = [];
        snapshot.forEach(child => {
            users.push({ id: parseInt(child.key), ...child.val() });
        });
        return users;
    },

    async getUserById(id) {
        const snapshot = await db.ref(`users/${id}`).once('value');
        return snapshot.exists() ? { id: parseInt(id), ...snapshot.val() } : null;
    },

    async getUserByUsername(username) {
        const snapshot = await db.ref('users').orderByChild('username').equalTo(username).once('value');
        let user = null;
        snapshot.forEach(child => {
            user = { id: parseInt(child.key), ...child.val() };
        });
        return user;
    },

    async createUser(userData) {
        const usersRef = db.ref('users');
        const snapshot = await usersRef.once('value');
        const users = snapshot.val() || {};
        const newId = Object.keys(users).length > 0 ? Math.max(...Object.keys(users).map(k => parseInt(k))) + 1 : 1;
        
        await usersRef.child(newId).set({
            ...userData,
            created_at: new Date().toISOString()
        });
        
        return { id: newId, ...userData };
    },

    async updateUser(id, userData) {
        await db.ref(`users/${id}`).update(userData);
        return { id, ...userData };
    },

    async deleteUser(id) {
        await db.ref(`users/${id}`).remove();
        return true;
    },

    // Admins
    async getAdmins() {
        const snapshot = await db.ref('admins').once('value');
        const admins = [];
        snapshot.forEach(child => {
            admins.push({ id: parseInt(child.key), ...child.val() });
        });
        return admins;
    },

    async getAdminByUsername(username) {
        const snapshot = await db.ref('admins').orderByChild('username').equalTo(username).once('value');
        let admin = null;
        snapshot.forEach(child => {
            admin = { id: parseInt(child.key), ...child.val() };
        });
        return admin;
    },

    async createAdmin(adminData) {
        const adminsRef = db.ref('admins');
        const snapshot = await adminsRef.once('value');
        const admins = snapshot.val() || {};
        const newId = Object.keys(admins).length > 0 ? Math.max(...Object.keys(admins).map(k => parseInt(k))) + 1 : 1;
        
        await adminsRef.child(newId).set({
            ...adminData,
            created_at: new Date().toISOString()
        });
        
        return { id: newId, ...adminData };
    },

    // Tasks
    async getTasks() {
        const snapshot = await db.ref('tasks').once('value');
        const tasks = [];
        snapshot.forEach(child => {
            tasks.push({ id: parseInt(child.key), ...child.val() });
        });
        return tasks;
    },

    async createTask(taskData) {
        const tasksRef = db.ref('tasks');
        const snapshot = await tasksRef.once('value');
        const tasks = snapshot.val() || {};
        const newId = Object.keys(tasks).length > 0 ? Math.max(...Object.keys(tasks).map(k => parseInt(k))) + 1 : 1;
        
        await tasksRef.child(newId).set({
            ...taskData,
            created_at: new Date().toISOString()
        });
        
        return { id: newId, ...taskData };
    },

    async deleteTask(id) {
        await db.ref(`tasks/${id}`).remove();
        return true;
    },

    // Activities
    async getActivities(limit = 50) {
        const snapshot = await db.ref('activities').limitToLast(limit).once('value');
        const activities = [];
        snapshot.forEach(child => {
            activities.push({ id: parseInt(child.key), ...child.val() });
        });
        return activities.reverse();
    },

    async createActivity(activityData) {
        const activitiesRef = db.ref('activities');
        const snapshot = await activitiesRef.once('value');
        const activities = snapshot.val() || {};
        const newId = Object.keys(activities).length > 0 ? Math.max(...Object.keys(activities).map(k => parseInt(k))) + 1 : 1;
        
        await activitiesRef.child(newId).set({
            ...activityData,
            created_at: new Date().toISOString()
        });
        
        return { id: newId, ...activityData };
    },

    // Chats
    async getChats() {
        const snapshot = await db.ref('chats').once('value');
        const chats = [];
        snapshot.forEach(child => {
            chats.push({ id: parseInt(child.key), ...child.val() });
        });
        return chats;
    },

    async getChatById(id) {
        const snapshot = await db.ref(`chats/${id}`).once('value');
        return snapshot.exists() ? { id: parseInt(id), ...snapshot.val() } : null;
    },

    async createChat(chatData) {
        const chatsRef = db.ref('chats');
        const snapshot = await chatsRef.once('value');
        const chats = snapshot.val() || {};
        const newId = Object.keys(chats).length > 0 ? Math.max(...Object.keys(chats).map(k => parseInt(k))) + 1 : 1;
        
        await chatsRef.child(newId).set({
            ...chatData,
            created_at: new Date().toISOString()
        });
        
        return { id: newId, ...chatData };
    },

    // Messages
    async getMessagesByChatId(chatId) {
        const snapshot = await db.ref('messages').orderByChild('chat_id').equalTo(chatId).once('value');
        const messages = [];
        snapshot.forEach(child => {
            messages.push({ id: parseInt(child.key), ...child.val() });
        });
        return messages.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    },

    async createMessage(messageData) {
        const messagesRef = db.ref('messages');
        const snapshot = await messagesRef.once('value');
        const messages = snapshot.val() || {};
        const newId = Object.keys(messages).length > 0 ? Math.max(...Object.keys(messages).map(k => parseInt(k))) + 1 : 1;
        
        await messagesRef.child(newId).set({
            ...messageData,
            created_at: new Date().toISOString()
        });
        
        return { id: newId, ...messageData };
    },

    // Stats
    async getStats() {
        const usersSnapshot = await db.ref('users').once('value');
        const tasksSnapshot = await db.ref('tasks').once('value');
        
        return {
            totalUsers: usersSnapshot.numChildren(),
            activeTasks: tasksSnapshot.numChildren()
        };
    }
};

module.exports = {
    initializeFirebase,
    FirebaseDB,
    admin
};
