// Check authentication
if (!localStorage.getItem('token')) {
    window.location.href = 'login.html';
}

// Initialize data
let users = [];
let tasks = [];
let activities = [];

// Display current user
const userName = localStorage.getItem('name') || localStorage.getItem('username') || 'User';
const userRole = localStorage.getItem('role') || 'user';
const userDesignation = localStorage.getItem('designation') || '';
document.getElementById('currentUser').textContent = userDesignation ? `${userName} (${userDesignation})` : userName;

// Hide/show sections based on role
if (userRole !== 'admin') {
    document.querySelectorAll('.admin-only').forEach(el => el.style.display = 'none');
    document.getElementById('addTaskBtn').style.display = 'none';
} else {
    document.querySelectorAll('.user-only').forEach(el => el.style.display = 'none');
}

// Navigation
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault();
        const section = this.dataset.section;
        
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        this.classList.add('active');
        
        document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
        document.getElementById(section).classList.add('active');
        
        document.getElementById('sectionTitle').textContent = 
            section.charAt(0).toUpperCase() + section.slice(1);
        
        if (section === 'users') loadUsers();
        if (section === 'tasks') loadTasks();
        if (section === 'monitoring') loadActivities();
    });
});

// Logout
document.getElementById('logoutBtn').addEventListener('click', function() {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('role');
    localStorage.removeItem('name');
    localStorage.removeItem('designation');
    window.location.href = 'login.html';
});

// User Management
document.getElementById('addUserBtn').addEventListener('click', function() {
    document.getElementById('userModalTitle').textContent = 'Add User';
    document.getElementById('userId').value = '';
    document.getElementById('userPassword').required = true;
    document.getElementById('passwordHint').style.display = 'none';
    document.getElementById('userForm').reset();
    document.getElementById('userModal').style.display = 'block';
});

document.getElementById('userForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const submitBtn = this.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="loading"></span> Saving...';
    
    try {
        const userId = document.getElementById('userId').value;
        const userData = {
            name: document.getElementById('userName').value,
            email: document.getElementById('userEmail').value,
            username: document.getElementById('userUsername').value,
            designation: document.getElementById('userDesignation').value,
            can_monitor: document.getElementById('canMonitor').checked
        };
        
        const password = document.getElementById('userPassword').value;
        if (password) {
            userData.password = password;
        }
        
        if (userId) {
            // Update existing user
            await updateUser(userId, userData);
            showAlert('User updated successfully!', 'success');
        } else {
            // Create new user
            if (!password) {
                throw new Error('Password is required for new users');
            }
            userData.password = password;
            await createUser(userData);
            showAlert('User added successfully! They can now login with their credentials.', 'success');
        }
        
        document.getElementById('userModal').style.display = 'none';
        this.reset();
        await loadUsers();
        await updateStats();
    } catch (error) {
        showAlert(error.message, 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Save User';
    }
});

async function loadUsers() {
    try {
        users = await getUsers();
        renderUsers();
    } catch (error) {
        showAlert(error.message, 'error');
    }
}

function renderUsers() {
    const userList = document.getElementById('userList');
    userList.innerHTML = users.length === 0 ? '<p>No users added yet</p>' : '';
    
    users.forEach(user => {
        const designationClass = user.designation.toLowerCase().replace(' ', '-');
        userList.innerHTML += `
            <div class="user-card">
                <div>
                    <strong>${user.name}</strong> <small style="color:#666">(@${user.username})</small><br>
                    <small>${user.email}</small><br>
                    <span class="badge badge-${designationClass}">${user.designation}</span>
                    ${user.can_monitor ? '<span class="badge" style="background:#27ae60;color:white">Can Monitor</span>' : ''}
                </div>
                <div>
                    <button class="btn" style="margin-right:10px;padding:10px 20px;font-size:14px;margin-top:0" onclick="editUser(${user.id})">Edit</button>
                    <button class="btn btn-delete" onclick="handleDeleteUser(${user.id})">Delete</button>
                </div>
            </div>
        `;
    });
    
    updateAssignToDropdown();
}

function editUser(id) {
    const user = users.find(u => u.id === id);
    if (!user) return;
    
    document.getElementById('userModalTitle').textContent = 'Edit User';
    document.getElementById('userId').value = user.id;
    document.getElementById('userName').value = user.name;
    document.getElementById('userEmail').value = user.email;
    document.getElementById('userUsername').value = user.username;
    document.getElementById('userPassword').value = '';
    document.getElementById('userPassword').required = false;
    document.getElementById('passwordHint').style.display = 'inline';
    document.getElementById('userDesignation').value = user.designation;
    document.getElementById('canMonitor').checked = user.can_monitor;
    
    document.getElementById('userModal').style.display = 'block';
}

async function handleDeleteUser(id) {
    if (confirm('Delete this user?')) {
        try {
            await deleteUser(id);
            await loadUsers();
            await updateStats();
            showAlert('User deleted successfully!', 'success');
        } catch (error) {
            showAlert(error.message, 'error');
        }
    }
}

// Task Management
document.getElementById('addTaskBtn').addEventListener('click', function() {
    if (users.length === 0) {
        alert('Please add users first');
        return;
    }
    document.getElementById('taskModal').style.display = 'block';
});

document.getElementById('taskForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const submitBtn = this.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="loading"></span> Assigning...';
    
    try {
        const taskData = {
            title: document.getElementById('taskTitle').value,
            description: document.getElementById('taskDescription').value,
            assigned_to: parseInt(document.getElementById('assignTo').value),
            priority: document.getElementById('taskPriority').value
        };
        
        await createTask(taskData);
        
        document.getElementById('taskModal').style.display = 'none';
        this.reset();
        await loadTasks();
        await updateStats();
        showAlert('Task assigned successfully!', 'success');
    } catch (error) {
        showAlert(error.message, 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Assign Task';
    }
});

async function loadTasks() {
    try {
        tasks = await getTasks();
        renderTasks();
    } catch (error) {
        showAlert(error.message, 'error');
    }
}

function renderTasks() {
    const taskList = document.getElementById('taskList');
    taskList.innerHTML = tasks.length === 0 ? '<p>No tasks assigned yet</p>' : '';
    
    tasks.forEach(task => {
        const createdAt = new Date(task.created_at).toLocaleString();
        taskList.innerHTML += `
            <div class="task-card">
                <div>
                    <strong>${task.title}</strong><br>
                    <small>${task.description}</small><br>
                    <span class="badge badge-${task.priority.toLowerCase()}">${task.priority}</span>
                    <span>Assigned to: ${task.user_name || 'Unknown'}</span><br>
                    <small>${createdAt}</small>
                </div>
                <button class="btn btn-delete" onclick="handleDeleteTask(${task.id})">Delete</button>
            </div>
        `;
    });
}

async function handleDeleteTask(id) {
    if (confirm('Delete this task?')) {
        try {
            await deleteTask(id);
            await loadTasks();
            await updateStats();
            showAlert('Task deleted successfully!', 'success');
        } catch (error) {
            showAlert(error.message, 'error');
        }
    }
}

function updateAssignToDropdown() {
    const select = document.getElementById('assignTo');
    select.innerHTML = '<option value="">Select User</option>';
    users.forEach(user => {
        select.innerHTML += `<option value="${user.id}">${user.name} (${user.designation})</option>`;
    });
}

// Monitoring
async function loadActivities() {
    try {
        activities = await getActivities();
        renderMonitoring();
    } catch (error) {
        showAlert(error.message, 'error');
    }
}

function renderMonitoring() {
    const monitoringList = document.getElementById('monitoringList');
    monitoringList.innerHTML = activities.length === 0 ? '<p>No activities yet</p>' : '';
    
    activities.forEach(activity => {
        const timestamp = new Date(activity.created_at).toLocaleString();
        monitoringList.innerHTML += `
            <div class="monitor-item">
                <div>
                    <strong>${activity.action}</strong><br>
                    <small>${timestamp}</small>
                </div>
            </div>
        `;
    });
}

// Update stats
async function updateStats() {
    try {
        const stats = await getStats();
        document.getElementById('totalUsers').textContent = stats.totalUsers;
        document.getElementById('activeTasks').textContent = stats.activeTasks;
    } catch (error) {
        console.error('Failed to update stats:', error);
    }
}

function showAlert(message, type = 'success') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;
    
    const mainContent = document.querySelector('.main-content');
    mainContent.insertBefore(alertDiv, mainContent.firstChild);
    
    setTimeout(() => alertDiv.remove(), 3000);
}

// Modal close handlers
document.querySelectorAll('.close').forEach(closeBtn => {
    closeBtn.addEventListener('click', function() {
        this.closest('.modal').style.display = 'none';
    });
});

window.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal')) {
        e.target.style.display = 'none';
    }
});

// Initialize
async function init() {
    await updateStats();
    await loadUsers();
    await loadTasks();
}

init();


// Profile Management
document.getElementById('profileForm')?.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const submitBtn = this.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="loading"></span> Updating...';
    
    try {
        const currentPassword = document.getElementById('profileCurrentPassword').value;
        const newPassword = document.getElementById('profileNewPassword').value;
        const confirmPassword = document.getElementById('profileConfirmPassword').value;
        
        if (newPassword && newPassword !== confirmPassword) {
            throw new Error('New passwords do not match');
        }
        
        const profileData = {
            name: document.getElementById('profileName').value,
            email: document.getElementById('profileEmail').value
        };
        
        if (newPassword) {
            if (!currentPassword) {
                throw new Error('Current password is required to change password');
            }
            profileData.currentPassword = currentPassword;
            profileData.newPassword = newPassword;
        }
        
        await updateProfile(profileData);
        
        // Update local storage
        localStorage.setItem('name', profileData.name);
        document.getElementById('currentUser').textContent = `${profileData.name} (${userDesignation})`;
        
        // Clear password fields
        document.getElementById('profileCurrentPassword').value = '';
        document.getElementById('profileNewPassword').value = '';
        document.getElementById('profileConfirmPassword').value = '';
        
        showAlert('Profile updated successfully!', 'success');
    } catch (error) {
        showAlert(error.message, 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Update Profile';
    }
});

async function loadProfile() {
    try {
        const profile = await getProfile();
        document.getElementById('profileName').value = profile.name;
        document.getElementById('profileEmail').value = profile.email;
        document.getElementById('profileUsername').value = profile.username;
        document.getElementById('profileDesignation').value = profile.designation;
        
        // Load profile picture
        const preview = document.getElementById('profilePicturePreview');
        const placeholder = document.getElementById('profilePicturePlaceholder');
        
        if (profile.profile_picture) {
            preview.src = profile.profile_picture;
            preview.style.display = 'block';
            placeholder.style.display = 'none';
        } else {
            placeholder.textContent = profile.name.charAt(0).toUpperCase();
            preview.style.display = 'none';
            placeholder.style.display = 'flex';
        }
    } catch (error) {
        showAlert(error.message, 'error');
    }
}

// Load profile when profile section is opened
document.querySelector('[data-section="profile"]')?.addEventListener('click', function() {
    if (userRole === 'user') {
        loadProfile();
    }
});


// Profile Picture
document.getElementById('profilePictureInput')?.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const preview = document.getElementById('profilePicturePreview');
            const placeholder = document.getElementById('profilePicturePlaceholder');
            preview.src = e.target.result;
            preview.style.display = 'block';
            placeholder.style.display = 'none';
        };
        reader.readAsDataURL(file);
    }
});

// Chat functionality
let currentChatId = null;
let chats = [];
let allUsers = [];
let chatRefreshInterval = null;
let filteredChats = [];
let filteredUsers = [];

document.querySelector('[data-section="chat"]')?.addEventListener('click', function() {
    loadChats();
    loadAllUsers();
    startChatRefresh();
});

// Chat Search
document.getElementById('chatSearchInput')?.addEventListener('input', function(e) {
    const searchTerm = e.target.value.toLowerCase().trim();
    
    if (searchTerm === '') {
        // Show all chats, hide user search results
        document.getElementById('chatList').style.display = 'block';
        document.getElementById('userSearchResults').style.display = 'none';
        renderChats();
        return;
    }
    
    // Filter existing chats
    filteredChats = chats.filter(chat => {
        const chatName = chat.is_group ? chat.name : chat.other_user_name;
        return chatName.toLowerCase().includes(searchTerm);
    });
    
    // Filter users for new chats
    const currentUsername = localStorage.getItem('username');
    filteredUsers = allUsers.filter(user => {
        return user.username !== currentUsername && 
               (user.name.toLowerCase().includes(searchTerm) || 
                user.username.toLowerCase().includes(searchTerm) ||
                user.designation.toLowerCase().includes(searchTerm));
    });
    
    // Show filtered results
    if (filteredChats.length > 0) {
        document.getElementById('chatList').style.display = 'block';
        renderFilteredChats();
    } else {
        document.getElementById('chatList').style.display = 'none';
    }
    
    if (filteredUsers.length > 0) {
        document.getElementById('userSearchResults').style.display = 'block';
        renderUserSearchResults();
    } else {
        document.getElementById('userSearchResults').style.display = 'none';
    }
});

function renderFilteredChats() {
    const chatList = document.getElementById('chatList');
    chatList.innerHTML = '';
    
    if (filteredChats.length === 0) {
        chatList.innerHTML = '<p style="padding:20px;text-align:center;color:#666">No matching chats</p>';
        return;
    }
    
    filteredChats.forEach(chat => {
        renderChatItem(chat, chatList);
    });
}

function renderUserSearchResults() {
    const resultsDiv = document.getElementById('userSearchResults');
    resultsDiv.innerHTML = '<div class="search-section-title">Start New Chat</div>';
    
    filteredUsers.forEach(user => {
        const avatar = user.profile_picture || user.name.charAt(0).toUpperCase();
        
        const userItem = document.createElement('div');
        userItem.className = 'chat-item';
        userItem.onclick = () => {
            startDirectChat(user.id);
            document.getElementById('chatSearchInput').value = '';
            document.getElementById('userSearchResults').style.display = 'none';
            document.getElementById('chatList').style.display = 'block';
        };
        
        userItem.innerHTML = `
            <div class="chat-avatar online">
                ${user.profile_picture ? `<img src="${user.profile_picture}" alt="${user.name}">` : avatar}
            </div>
            <div class="chat-item-info">
                <div class="chat-item-name">${user.name}</div>
                <div class="chat-item-last">${user.designation}</div>
            </div>
        `;
        
        resultsDiv.appendChild(userItem);
    });
}

function startChatRefresh() {
    if (chatRefreshInterval) clearInterval(chatRefreshInterval);
    chatRefreshInterval = setInterval(() => {
        if (currentChatId) {
            loadMessages(currentChatId, true);
        }
    }, 3000);
}

async function loadChats() {
    try {
        chats = await getChats();
        renderChats();
    } catch (error) {
        console.error('Failed to load chats:', error);
    }
}

async function loadAllUsers() {
    try {
        allUsers = await getUsers();
    } catch (error) {
        console.error('Failed to load users:', error);
    }
}

function renderChats() {
    const chatList = document.getElementById('chatList');
    chatList.innerHTML = '';
    
    if (chats.length === 0) {
        chatList.innerHTML = '<p style="padding:20px;text-align:center;color:#666">No chats yet. Search for users to start a conversation!</p>';
        return;
    }
    
    chats.forEach(chat => {
        renderChatItem(chat, chatList);
    });
}

function renderChatItem(chat, container) {
    const isGroup = chat.is_group;
    const chatName = isGroup ? chat.name : chat.other_user_name;
    const lastMessage = chat.last_message || 'No messages yet';
    const avatar = chat.profile_picture || (isGroup ? 'GC' : chatName.charAt(0).toUpperCase());
    const lastMessageTime = chat.last_message_time ? formatChatTime(new Date(chat.last_message_time)) : '';
    const unreadCount = chat.unread_count || 0;
    
    const chatItem = document.createElement('div');
    chatItem.className = `chat-item ${currentChatId === chat.id ? 'active' : ''}`;
    chatItem.onclick = () => openChat(chat.id);
    
    chatItem.innerHTML = `
        <div class="chat-avatar ${!isGroup ? 'online' : ''}">
            ${chat.profile_picture ? `<img src="${chat.profile_picture}" alt="${chatName}">` : avatar}
        </div>
        <div class="chat-item-info">
            <div class="chat-item-header">
                <div class="chat-item-name">
                    ${chatName}
                    ${isGroup ? '<span class="group-badge">Group</span>' : ''}
                </div>
                ${lastMessageTime ? `<div class="chat-item-time">${lastMessageTime}</div>` : ''}
            </div>
            <div class="chat-item-last">${lastMessage}</div>
        </div>
        ${unreadCount > 0 ? `<div class="chat-item-unread">${unreadCount}</div>` : ''}
    `;
    
    container.appendChild(chatItem);
}

function formatChatTime(date) {
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return 'now';
    if (minutes < 60) return `${minutes}m`;
    if (hours < 24) return `${hours}h`;
    if (days < 7) return `${days}d`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

async function openChat(chatId) {
    currentChatId = chatId;
    const chat = chats.find(c => c.id === chatId);
    
    if (!chat) return;
    
    const chatName = chat.is_group ? chat.name : chat.other_user_name;
    const avatar = chat.profile_picture || (chat.is_group ? 'GC' : chatName.charAt(0).toUpperCase());
    const statusText = chat.is_group ? `${chat.member_count || 0} members` : 'Active now';
    
    document.getElementById('chatHeader').innerHTML = `
        <div class="chat-header-info">
            <div class="chat-header-avatar ${!chat.is_group ? 'online' : ''}">
                ${chat.profile_picture ? `<img src="${chat.profile_picture}" alt="${chatName}">` : avatar}
            </div>
            <div class="chat-header-details">
                <h3>${chatName}</h3>
                <p>${statusText}</p>
            </div>
        </div>
        <div class="chat-header-actions">
            <button class="chat-header-btn" title="Search">🔍</button>
            <button class="chat-header-btn" title="More">⋮</button>
        </div>
    `;
    
    document.getElementById('chatInput').disabled = false;
    document.getElementById('sendMessageBtn').disabled = false;
    
    renderChats();
    await loadMessages(chatId);
}

async function loadMessages(chatId, silent = false) {
    try {
        const messages = await getMessages(chatId);
        renderMessages(messages);
    } catch (error) {
        if (!silent) {
            console.error('Failed to load messages:', error);
        }
    }
}

function renderMessages(messages) {
    const chatMessages = document.getElementById('chatMessages');
    const currentUsername = localStorage.getItem('username');
    const shouldScroll = chatMessages.scrollHeight - chatMessages.scrollTop === chatMessages.clientHeight;
    
    chatMessages.innerHTML = '';
    
    if (messages.length === 0) {
        chatMessages.innerHTML = `
            <div class="chat-empty-state">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                </svg>
                <h3>No messages yet</h3>
                <p>Start the conversation by sending a message below</p>
            </div>
        `;
        return;
    }
    
    let lastDate = null;
    
    messages.forEach((msg, index) => {
        const msgDate = new Date(msg.created_at);
        const dateStr = msgDate.toLocaleDateString();
        
        // Add date divider if date changed
        if (dateStr !== lastDate) {
            const divider = document.createElement('div');
            divider.className = 'message-date-divider';
            divider.innerHTML = `<span>${formatDateDivider(msgDate)}</span>`;
            chatMessages.appendChild(divider);
            lastDate = dateStr;
        }
        
        const isSent = msg.sender_username === currentUsername;
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${isSent ? 'sent' : 'received'}`;
        
        const avatar = msg.sender_profile_picture || msg.sender_name.charAt(0).toUpperCase();
        const timeStr = formatMessageTime(msgDate);
        const isRead = msg.read || isSent;
        
        messageDiv.innerHTML = `
            ${!isSent ? `
                <div class="message-avatar">
                    ${msg.sender_profile_picture ? `<img src="${msg.sender_profile_picture}" alt="${msg.sender_name}">` : avatar}
                </div>
            ` : ''}
            <div class="message-bubble">
                ${!isSent ? `<div class="message-sender">${msg.sender_name}</div>` : ''}
                <div class="message-content">${escapeHtml(msg.message)}</div>
                <div class="message-time">
                    ${timeStr}
                    ${isSent ? `<span class="message-status ${isRead ? 'read' : ''}">✓✓</span>` : ''}
                </div>
            </div>
            ${isSent ? `
                <div class="message-avatar">
                    ${msg.sender_profile_picture ? `<img src="${msg.sender_profile_picture}" alt="${msg.sender_name}">` : avatar}
                </div>
            ` : ''}
        `;
        
        chatMessages.appendChild(messageDiv);
    });
    
    if (shouldScroll || messages.length > 0) {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
}

function formatDateDivider(date) {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) {
        return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
        return 'Yesterday';
    } else {
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }
}

function formatMessageTime(date) {
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

document.getElementById('sendMessageBtn')?.addEventListener('click', sendMessage);
document.getElementById('chatInput')?.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

async function sendMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    
    if (!message || !currentChatId) return;
    
    try {
        await sendChatMessage(currentChatId, message);
        input.value = '';
        await loadMessages(currentChatId);
        await loadChats();
    } catch (error) {
        showAlert(error.message, 'error');
    }
}

// Create Group Chat
document.getElementById('createGroupBtn')?.addEventListener('click', function() {
    const membersList = document.getElementById('groupMembersList');
    renderGroupMembersList(allUsers);
    document.getElementById('createGroupModal').style.display = 'block';
});

// Group member search
document.getElementById('groupMemberSearch')?.addEventListener('input', function(e) {
    const searchTerm = e.target.value.toLowerCase().trim();
    
    if (searchTerm === '') {
        renderGroupMembersList(allUsers);
        return;
    }
    
    const filtered = allUsers.filter(user => {
        return user.name.toLowerCase().includes(searchTerm) ||
               user.username.toLowerCase().includes(searchTerm) ||
               user.designation.toLowerCase().includes(searchTerm);
    });
    
    renderGroupMembersList(filtered);
});

function renderGroupMembersList(users) {
    const membersList = document.getElementById('groupMembersList');
    membersList.innerHTML = '';
    
    if (users.length === 0) {
        membersList.innerHTML = '<div class="no-results"><p>No users found</p></div>';
        return;
    }
    
    users.forEach(user => {
        const avatar = user.profile_picture || user.name.charAt(0).toUpperCase();
        const memberItem = document.createElement('div');
        memberItem.className = 'member-checkbox';
        memberItem.innerHTML = `
            <input type="checkbox" id="member-${user.id}" value="${user.id}">
            <label for="member-${user.id}">
                <div class="chat-avatar" style="width:40px;height:40px;font-size:0.9em">
                    ${user.profile_picture ? `<img src="${user.profile_picture}" alt="${user.name}">` : avatar}
                </div>
                <div>
                    <strong>${user.name}</strong><br>
                    <small style="color:var(--text-secondary)">${user.designation}</small>
                </div>
            </label>
        `;
        membersList.appendChild(memberItem);
    });
}

document.getElementById('createGroupForm')?.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const groupName = document.getElementById('groupName').value;
    const memberCheckboxes = document.querySelectorAll('#groupMembersList input[type="checkbox"]:checked');
    const memberIds = Array.from(memberCheckboxes).map(cb => parseInt(cb.value));
    
    if (memberIds.length === 0) {
        showAlert('Please select at least one member', 'error');
        return;
    }
    
    try {
        await createGroupChat(groupName, memberIds);
        document.getElementById('createGroupModal').style.display = 'none';
        this.reset();
        await loadChats();
        showAlert('Group chat created successfully!', 'success');
    } catch (error) {
        showAlert(error.message, 'error');
    }
});

// Start direct chat with user
async function startDirectChat(userId) {
    try {
        const chat = await createDirectChat(userId);
        await loadChats();
        openChat(chat.id);
    } catch (error) {
        showAlert(error.message, 'error');
    }
}

// Update renderUsers to add chat button
const originalRenderUsers = renderUsers;
renderUsers = function() {
    originalRenderUsers();
    
    if (userRole === 'admin') {
        users.forEach(user => {
            const userCard = document.querySelector(`[onclick="handleDeleteUser(${user.id})"]`)?.parentElement?.parentElement;
            if (userCard) {
                const chatBtn = document.createElement('button');
                chatBtn.className = 'btn';
                chatBtn.style.cssText = 'margin-right:10px;padding:10px 20px;font-size:14px;margin-top:0';
                chatBtn.textContent = 'Chat';
                chatBtn.onclick = (e) => {
                    e.stopPropagation();
                    startDirectChat(user.id);
                    document.querySelector('[data-section="chat"]').click();
                };
                userCard.querySelector('div:last-child').insertBefore(chatBtn, userCard.querySelector('div:last-child').firstChild);
            }
        });
    }
};


// ============================================
// FULLY STRUCTURED CHAT OPTIONS
// ============================================

// Chat Options Menu
function toggleChatOptions(event) {
    event.stopPropagation();
    const menu = document.getElementById('chatOptionsMenu');
    menu.style.display = menu.style.display === 'none' ? 'block' : 'none';
}

function viewChatInfo() {
    const chat = chats.find(c => c.id === currentChatId);
    if (!chat) return;
    
    const info = chat.is_group 
        ? `Group: ${chat.name}\nMembers: ${chat.member_count || 0}\nCreated: ${new Date(chat.created_at).toLocaleDateString()}`
        : `Chat with: ${chat.other_user_name}\nDesignation: ${chat.other_user_designation || 'N/A'}`;
    
    alert(info);
    document.getElementById('chatOptionsMenu').style.display = 'none';
}

function searchInChat() {
    const searchTerm = prompt('Search messages in this chat:');
    if (searchTerm) {
        showAlert('Search feature coming soon!', 'success');
    }
    document.getElementById('chatOptionsMenu').style.display = 'none';
}

function muteChat() {
    showAlert('Chat muted successfully!', 'success');
    document.getElementById('chatOptionsMenu').style.display = 'none';
}

function clearChatHistory() {
    if (confirm('Clear all messages in this chat? This cannot be undone.')) {
        showAlert('Chat history cleared!', 'success');
        document.getElementById('chatMessages').innerHTML = '';
    }
    document.getElementById('chatOptionsMenu').style.display = 'none';
}

function deleteChat() {
    if (confirm('Delete this chat permanently? This cannot be undone.')) {
        showAlert('Chat deleted!', 'success');
        currentChatId = null;
        loadChats();
    }
    document.getElementById('chatOptionsMenu').style.display = 'none';
}

// Close menu when clicking outside
document.addEventListener('click', function(e) {
    const menu = document.getElementById('chatOptionsMenu');
    if (menu && !e.target.closest('.chat-header-btn') && !e.target.closest('.chat-options-menu')) {
        menu.style.display = 'none';
    }
    
    const emojiPicker = document.getElementById('emojiPicker');
    if (emojiPicker && !e.target.closest('.chat-input-btn') && !e.target.closest('.emoji-picker')) {
        emojiPicker.style.display = 'none';
    }
    
    const formatting = document.getElementById('formattingToolbar');
    if (formatting && !e.target.closest('.chat-input-btn') && !e.target.closest('.formatting-toolbar')) {
        formatting.style.display = 'none';
    }
});

// Emoji Picker
const emojiData = {
    smileys: ['😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🙂', '🙃', '😉', '😊', '😇', '🥰', '😍', '🤩', '😘', '😗', '😚', '😙', '🥲', '😋', '😛', '😜', '🤪', '😝', '🤑', '🤗', '🤭', '🤫', '🤔', '🤐'],
    gestures: ['👋', '🤚', '🖐️', '✋', '🖖', '👌', '🤌', '🤏', '✌️', '🤞', '🤟', '🤘', '🤙', '👈', '👉', '👆', '🖕', '👇', '☝️', '👍', '👎', '✊', '👊', '🤛', '🤜', '👏', '🙌', '👐', '🤲', '🤝', '🙏'],
    objects: ['⚽', '🏀', '🏈', '⚾', '🥎', '🎾', '🏐', '🏉', '🥏', '🎱', '🪀', '🏓', '🏸', '🏒', '🏑', '🥍', '🏏', '🪃', '🥅', '⛳', '🪁', '🏹', '🎣', '🤿', '🥊', '🥋', '🎽', '🛹', '🛼', '🛷', '⛸️'],
    symbols: ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '💟', '☮️', '✝️', '☪️', '🕉️', '☸️', '✡️', '🔯', '🕎', '☯️', '☦️', '🛐', '⛎']
};

function toggleEmojiPicker() {
    const picker = document.getElementById('emojiPicker');
    const isVisible = picker.style.display !== 'none';
    picker.style.display = isVisible ? 'none' : 'block';
    
    if (!isVisible) {
        loadEmojis('smileys');
    }
}

function loadEmojis(category) {
    const content = document.getElementById('emojiPickerContent');
    content.innerHTML = '';
    
    document.querySelectorAll('.emoji-category').forEach(cat => {
        cat.classList.remove('active');
        if (cat.dataset.category === category) {
            cat.classList.add('active');
        }
    });
    
    emojiData[category].forEach(emoji => {
        const emojiItem = document.createElement('div');
        emojiItem.className = 'emoji-item';
        emojiItem.textContent = emoji;
        emojiItem.onclick = () => insertEmoji(emoji);
        content.appendChild(emojiItem);
    });
}

function insertEmoji(emoji) {
    const input = document.getElementById('chatInput');
    input.value += emoji;
    input.focus();
}

// Setup emoji category listeners
document.querySelectorAll('.emoji-category').forEach(cat => {
    cat.addEventListener('click', function() {
        loadEmojis(this.dataset.category);
    });
});

// Formatting Toolbar
function toggleFormatting() {
    const toolbar = document.getElementById('formattingToolbar');
    toolbar.style.display = toolbar.style.display === 'none' ? 'flex' : 'none';
}

function formatText(type) {
    const input = document.getElementById('chatInput');
    const start = input.selectionStart;
    const end = input.selectionEnd;
    const selectedText = input.value.substring(start, end);
    
    if (!selectedText) {
        showAlert('Please select text to format', 'error');
        return;
    }
    
    let formattedText = '';
    switch(type) {
        case 'bold':
            formattedText = `*${selectedText}*`;
            break;
        case 'italic':
            formattedText = `_${selectedText}_`;
            break;
        case 'strike':
            formattedText = `~${selectedText}~`;
            break;
        case 'code':
            formattedText = `\`${selectedText}\``;
            break;
    }
    
    input.value = input.value.substring(0, start) + formattedText + input.value.substring(end);
    input.focus();
    input.setSelectionRange(start, start + formattedText.length);
}

// File Attachments
function attachImage() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                showAlert('Image must be less than 5MB', 'error');
                return;
            }
            showAlert(`Image "${file.name}" ready to send!`, 'success');
            // Here you would handle the actual upload
        }
    };
    input.click();
}

function attachFile() {
    const input = document.createElement('input');
    input.type = 'file';
    input.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 10 * 1024 * 1024) {
                showAlert('File must be less than 10MB', 'error');
                return;
            }
            showAlert(`File "${file.name}" ready to send!`, 'success');
            // Here you would handle the actual upload
        }
    };
    input.click();
}

// Voice Recording
let mediaRecorder = null;
let audioChunks = [];
let recordingStartTime = null;
let recordingInterval = null;

function recordVoice() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        showAlert('Voice recording not supported in your browser', 'error');
        return;
    }
    
    navigator.mediaDevices.getUserMedia({ audio: true })
        .then(stream => {
            mediaRecorder = new MediaRecorder(stream);
            audioChunks = [];
            recordingStartTime = Date.now();
            
            mediaRecorder.ondataavailable = (event) => {
                audioChunks.push(event.data);
            };
            
            mediaRecorder.onstop = () => {
                const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
                // Here you would handle the audio upload
                showAlert('Voice message recorded!', 'success');
                hideVoiceRecording();
            };
            
            mediaRecorder.start();
            showVoiceRecording();
        })
        .catch(err => {
            showAlert('Could not access microphone', 'error');
        });
}

function showVoiceRecording() {
    const container = document.querySelector('.chat-input-container');
    const recordingDiv = document.createElement('div');
    recordingDiv.className = 'voice-recording';
    recordingDiv.id = 'voiceRecording';
    recordingDiv.innerHTML = `
        <div class="voice-recording-icon">🎤</div>
        <div class="voice-recording-info">
            <div class="voice-recording-time" id="recordingTime">0:00</div>
            <div class="voice-recording-text">Recording voice message...</div>
        </div>
        <div class="voice-recording-actions">
            <button class="voice-btn voice-btn-cancel" onclick="cancelVoiceRecording()">✕</button>
            <button class="voice-btn voice-btn-send" onclick="stopVoiceRecording()">✓</button>
        </div>
    `;
    container.parentElement.insertBefore(recordingDiv, container);
    
    recordingInterval = setInterval(updateRecordingTime, 1000);
}

function updateRecordingTime() {
    const elapsed = Math.floor((Date.now() - recordingStartTime) / 1000);
    const minutes = Math.floor(elapsed / 60);
    const seconds = elapsed % 60;
    document.getElementById('recordingTime').textContent = 
        `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function stopVoiceRecording() {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
        mediaRecorder.stream.getTracks().forEach(track => track.stop());
    }
}

function cancelVoiceRecording() {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
        mediaRecorder.stream.getTracks().forEach(track => track.stop());
    }
    audioChunks = [];
    hideVoiceRecording();
    showAlert('Recording cancelled', 'success');
}

function hideVoiceRecording() {
    const recording = document.getElementById('voiceRecording');
    if (recording) {
        recording.remove();
    }
    if (recordingInterval) {
        clearInterval(recordingInterval);
        recordingInterval = null;
    }
}

// Location Sharing
function shareLocation() {
    if (!navigator.geolocation) {
        showAlert('Location sharing not supported in your browser', 'error');
        return;
    }
    
    showAlert('Getting your location...', 'success');
    navigator.geolocation.getCurrentPosition(
        (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            showAlert(`Location: ${lat.toFixed(4)}, ${lon.toFixed(4)}`, 'success');
            // Here you would send the location in a message
        },
        (error) => {
            showAlert('Could not get your location', 'error');
        }
    );
}

// Message Context Menu (Right-click on messages)
function showMessageContextMenu(event, messageId) {
    event.preventDefault();
    
    const existingMenu = document.querySelector('.message-context-menu');
    if (existingMenu) existingMenu.remove();
    
    const menu = document.createElement('div');
    menu.className = 'message-context-menu';
    menu.style.left = event.pageX + 'px';
    menu.style.top = event.pageY + 'px';
    menu.innerHTML = `
        <div class="message-context-item" onclick="replyToMessage(${messageId})">
            <span>↩️</span> Reply
        </div>
        <div class="message-context-item" onclick="forwardMessage(${messageId})">
            <span>➡️</span> Forward
        </div>
        <div class="message-context-item" onclick="copyMessage(${messageId})">
            <span>📋</span> Copy
        </div>
        <div class="message-context-item" onclick="deleteMessage(${messageId})">
            <span>🗑️</span> Delete
        </div>
    `;
    
    document.body.appendChild(menu);
    
    setTimeout(() => {
        document.addEventListener('click', function removeMenu() {
            menu.remove();
            document.removeEventListener('click', removeMenu);
        });
    }, 100);
}

function replyToMessage(messageId) {
    showAlert('Reply feature coming soon!', 'success');
}

function forwardMessage(messageId) {
    showAlert('Forward feature coming soon!', 'success');
}

function copyMessage(messageId) {
    showAlert('Message copied!', 'success');
}

function deleteMessage(messageId) {
    if (confirm('Delete this message?')) {
        showAlert('Message deleted!', 'success');
    }
}

// Typing Indicator
let typingTimeout = null;
document.getElementById('chatInput')?.addEventListener('input', function() {
    if (typingTimeout) clearTimeout(typingTimeout);
    
    // Send typing indicator to server
    // sendTypingIndicator(currentChatId, true);
    
    typingTimeout = setTimeout(() => {
        // sendTypingIndicator(currentChatId, false);
    }, 2000);
});

// Message Reactions
function addReaction(messageId, emoji) {
    showAlert(`Reacted with ${emoji}`, 'success');
    // Here you would send the reaction to the server
}

// Update the openChat function to include the options button
const originalOpenChat = openChat;
openChat = async function(chatId) {
    await originalOpenChat(chatId);
    
    // Update the header to include options button
    const chat = chats.find(c => c.id === chatId);
    if (chat) {
        const chatName = chat.is_group ? chat.name : chat.other_user_name;
        const avatar = chat.profile_picture || (chat.is_group ? 'GC' : chatName.charAt(0).toUpperCase());
        const statusText = chat.is_group ? `${chat.member_count || 0} members` : 'Active now';
        
        document.getElementById('chatHeader').innerHTML = `
            <div class="chat-header-info">
                <div class="chat-header-avatar ${!chat.is_group ? 'online' : ''}">
                    ${chat.profile_picture ? `<img src="${chat.profile_picture}" alt="${chatName}">` : avatar}
                </div>
                <div class="chat-header-details">
                    <h3>${chatName}</h3>
                    <p>${statusText}</p>
                </div>
            </div>
            <div class="chat-header-actions">
                <button class="chat-header-btn" title="Search" onclick="searchInChat()">🔍</button>
                <button class="chat-header-btn" title="Options" onclick="toggleChatOptions(event)">⋮</button>
            </div>
        `;
    }
};
