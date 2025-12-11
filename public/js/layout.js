// Helper to inject navigation and footer content
document.addEventListener('DOMContentLoaded', () => {
    // Inject Footer
    const footerHTML = `
        <div class="container">
            <div class="footer-content">
                <div class="footer-col">
                    <h4>WanderLust.</h4>
                    <p>Discover the world's most breathtaking destinations.</p>
                </div>
                <div class="footer-col">
                    <h4>Explore</h4>
                    <ul>
                        <li><a href="index.html">Home</a></li>
                        <li><a href="explore.html">Destinations</a></li>
                        <li><a href="explore.html?type=hotel">Hotels</a></li>
                    </ul>
                </div>
                <div class="footer-col">
                    <h4>Company</h4>
                    <ul>
                        <li><a href="about.html">About Us</a></li>
                        <li><a href="#">Contact</a></li>
                        <li><a href="#">Careers</a></li>
                    </ul>
                </div>
            </div>
            <div class="footer-bottom">
                &copy; 2025 WanderLust. All rights reserved.
            </div>
        </div>
    `;
    
    // Create footer element if not exists or append to body
    let footer = document.querySelector('footer');
    if (!footer) {
        footer = document.createElement('footer');
        document.body.appendChild(footer);
    }
    footer.innerHTML = footerHTML;

    // We assume checkAuth is called in individual page scripts, 
    // but we can augment the setupNav function if it's standardized.
    // Since we have scattered logic, let's provide a global updateNav function
    // that pages can use, or we can try to hijack the nav element here.
    
    // However, existing pages have their own checkAuth. 
    // Let's create a shared 'updateAuthUI' we can call from there.
});

// Shared Auth UI Logic
function updateNavUI(user) {
    const navLinks = document.getElementById('nav-links');
    if (!navLinks) return;
    
    // Always keep theme toggle
    const themeBtn = navLinks.querySelector('.theme-toggle');
    navLinks.innerHTML = '';
    
    // Add Explore Link
    const exploreLink = document.createElement('a');
    exploreLink.href = 'explore.html';
    exploreLink.className = 'btn btn-outline';
    exploreLink.style.border = 'none';
    exploreLink.textContent = 'Explore';
    navLinks.appendChild(exploreLink);

    navLinks.appendChild(themeBtn);

    if (user) {
        const dropdown = document.createElement('div');
        dropdown.className = 'dropdown';
        
        dropdown.innerHTML = `
            <button class="btn btn-primary" style="display: flex; align-items: center; gap: 8px;">
                ${user.username} <small>▼</small>
            </button>
            <div class="dropdown-content">
                <a href="dashboard.html">My Dashboard</a>
                ${user.is_admin ? '<a href="admin.html" style="color: var(--primary-color);">Admin Panel</a>' : ''}
                <a href="profile.html">Profile Settings</a>
                <a href="#" onclick="logout(event)">Logout</a>
            </div>
        `;
        navLinks.appendChild(dropdown);
    } else {
        const loginLink = document.createElement('a');
        loginLink.href = 'login.html';
        loginLink.className = 'btn btn-outline';
        loginLink.textContent = 'Login';
        
        const signupLink = document.createElement('a');
        signupLink.href = 'signup.html';
        signupLink.className = 'btn btn-primary';
        signupLink.textContent = 'Sign Up';

        navLinks.appendChild(loginLink);
        navLinks.appendChild(signupLink);
    }
}

function logout(e) {
    if(e) e.preventDefault();
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}
