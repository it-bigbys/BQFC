# Monitoring System - Features Guide

## 🎨 Design
- Modern orange (#f9a300) and dark red (#751113) color scheme
- Smooth animations throughout
- Responsive design
- Gradient backgrounds and shadows

## 👥 User Management

### Admin Features:
- Add new users with credentials
- Edit user information
- Delete users
- Assign designations: HR, Exec Secretary, IT, AIM, Finance
- Set monitoring permissions
- Start direct chats with users

### User Features:
- Login with username/password
- View and edit own profile
- Upload profile picture (JPG, PNG, GIF - max 5MB)
- Change password securely
- View assigned tasks only

## 📋 Task Management

### Admin:
- Assign tasks to users
- Set priority levels (Low, Medium, High)
- Delete tasks
- View all tasks

### Users:
- View tasks assigned to them
- See task details and priority

## 💬 Chat System

### Features:
- **Direct Messages**: Chat one-on-one with other users
- **Group Chats**: Create group conversations
- **Real-time Updates**: Messages refresh every 3 seconds
- **Profile Pictures**: See user avatars in chat
- **Message History**: All messages are saved

### How to Use:
1. Click "Chat" tab in sidebar
2. Click "Create Group Chat" to make a group
3. Select members and give it a name
4. Click on any chat to start messaging
5. Type message and press Enter or click Send

### Group Chat:
- Select multiple members
- Give the group a name
- All members can send messages
- Shows "Group" badge

## 📊 Monitoring (Admin Only)
- Activity log of all system actions
- User additions/deletions
- Task assignments
- Profile updates
- Group chat creation

## 🔐 Security
- Password hashing with bcrypt
- JWT token authentication
- Role-based access control
- Secure file uploads

## 🚀 Getting Started

### Login Credentials:
- **Admin**: username: `admin`, password: `admin123`
- **Users**: Use credentials assigned by admin

### First Time Setup:
1. Login as admin
2. Go to "Manage Users"
3. Add users with their credentials
4. Users can now login and:
   - Update their profile
   - Upload profile picture
   - View assigned tasks
   - Chat with other users

## 📱 Navigation

### Admin Sidebar:
- Overview (stats)
- Manage Users
- Tasks
- Chat
- Monitoring

### User Sidebar:
- Overview (stats)
- Tasks (assigned to them)
- Chat
- My Profile

## 💡 Tips
- Profile pictures appear as initials if not uploaded
- Chat messages auto-refresh every 3 seconds
- Password must be at least 6 characters
- Group chats show a "Group" badge
- Click "Edit" on users to modify their info
- Leave password blank when editing to keep current password

## 🎯 Color Scheme
- Primary: #f9a300 (Orange)
- Secondary: #751113 (Dark Red)
- Background: White gradients
- Badges: Color-coded by designation
