document.getElementById('loginForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const submitBtn = this.querySelector('button[type="submit"]');
    
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="loading"></span> Logging in...';
    
    try {
        const data = await login(username, password);
        localStorage.setItem('token', data.token);
        localStorage.setItem('username', data.username);
        localStorage.setItem('role', data.role);
        localStorage.setItem('name', data.name);
        localStorage.setItem('designation', data.designation || '');
        
        window.location.href = 'dashboard.html';
    } catch (error) {
        alert(error.message || 'Invalid credentials');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Login';
    }
});
