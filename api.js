const API_URL = 'http://localhost:3000/api';

function getToken() {
    return localStorage.getItem('token');
}

async function apiRequest(endpoint, options = {}) {
    const token = getToken();
    const headers = {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` })
    };
    
    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: { ...headers, ...options.headers }
    });
    
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Request failed');
    }
    
    return response.json();
}

async function login(username, password) {
    return apiRequest('/login', {
        method: 'POST',
        body: JSON.stringify({ username, password })
    });
}

async function getUsers() {
    return apiRequest('/users');
}

async function createUser(userData) {
    return apiRequest('/users', {
        method: 'POST',
        body: JSON.stringify(userData)
    });
}

async function deleteUser(id) {
    return apiRequest(`/users/${id}`, { method: 'DELETE' });
}

async function getTasks() {
    return apiRequest('/tasks');
}

async function createTask(taskData) {
    return apiRequest('/tasks', {
        method: 'POST',
        body: JSON.stringify(taskData)
    });
}

async function deleteTask(id) {
    return apiRequest(`/tasks/${id}`, { method: 'DELETE' });
}

async function getActivities() {
    return apiRequest('/activities');
}

async function getStats() {
    return apiRequest('/stats');
}


async function updateUser(id, userData) {
    return apiRequest(`/users/${id}`, {
        method: 'PUT',
        body: JSON.stringify(userData)
    });
}

async function getProfile() {
    return apiRequest('/profile');
}

async function updateProfile(profileData) {
    return apiRequest('/profile', {
        method: 'PUT',
        body: JSON.stringify(profileData)
    });
}


async function uploadProfilePicture(file) {
    const formData = new FormData();
    formData.append('profilePicture', file);
    
    const token = getToken();
    const response = await fetch(`${API_URL}/profile/picture`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`
        },
        body: formData
    });
    
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Upload failed');
    }
    
    return response.json();
}

async function getChats() {
    return apiRequest('/chats');
}

async function createDirectChat(userId) {
    return apiRequest('/chats/direct', {
        method: 'POST',
        body: JSON.stringify({ userId })
    });
}

async function createGroupChat(name, memberIds) {
    return apiRequest('/chats/group', {
        method: 'POST',
        body: JSON.stringify({ name, memberIds })
    });
}

async function getMessages(chatId) {
    return apiRequest(`/chats/${chatId}/messages`);
}

async function sendChatMessage(chatId, message) {
    return apiRequest(`/chats/${chatId}/messages`, {
        method: 'POST',
        body: JSON.stringify({ message })
    });
}
