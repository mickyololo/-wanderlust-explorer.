const API_URL = 'http://localhost:3002/api';
let currentUser = JSON.parse(localStorage.getItem('user'));

if (!currentUser) {
    window.location.href = 'login.html';
}

document.addEventListener('DOMContentLoaded', () => {
    if (typeof updateNavUI === 'function') {
        updateNavUI(currentUser);
    }
    
    // Load initial data
    loadProfile();

    document.getElementById('profile-form').addEventListener('submit', updateProfile);
    document.getElementById('password-form').addEventListener('submit', updatePassword);
});

async function loadProfile() {
    // We only have minimal data in localStorage. Ideally check server.
    // For now, assume localStorage has username. We fetch email if we add that endpoint.
    document.getElementById('username').value = currentUser.username;
    if(currentUser.email) document.getElementById('email').value = currentUser.email;
    
    // Fetch fresh user data
    try {
        const res = await fetch(`${API_URL}/users/${currentUser.id}`);
        const { data } = await res.json();
        if(data) {
            document.getElementById('email').value = data.email || '';
            // update local storage if needed
            currentUser = { ...currentUser, ...data };
            localStorage.setItem('user', JSON.stringify(currentUser));
        }
    } catch(err) {
        console.error(err);
    }
}

async function updateProfile(e) {
    e.preventDefault();
    const email = document.getElementById('email').value;

    try {
        const res = await fetch(`${API_URL}/users/${currentUser.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email })
        });
        
        if (res.ok) {
            alert('Profile updated');
            currentUser.email = email;
            localStorage.setItem('user', JSON.stringify(currentUser));
        } else {
            alert('Failed to update');
        }
    } catch (err) {
        console.error(err);
        alert('Error updating profile');
    }
}

async function updatePassword(e) {
    e.preventDefault();
    const newPassword = document.getElementById('new-password').value;

    try {
        const res = await fetch(`${API_URL}/users/${currentUser.id}/password`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ password: newPassword })
        });
        
        if (res.ok) {
            alert('Password changed');
            e.target.reset();
        } else {
            alert('Failed to change password');
        }
    } catch (err) {
        alert('Error changing password');
    }
}
