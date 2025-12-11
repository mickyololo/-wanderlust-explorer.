const API_URL = 'http://localhost:3002/api';
let currentUser = JSON.parse(localStorage.getItem('user'));

if (!currentUser) {
    window.location.href = 'login.html';
}

document.addEventListener('DOMContentLoaded', () => {
    setupNav();
    loadBookings();
    loadFavorites();
});

function setupNav() {
     // Use the function from layout.js
    if (typeof updateNavUI === 'function') {
        updateNavUI(currentUser);
    }
}

function switchTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.style.display = 'none');
    
    event.target.classList.add('active');
    document.getElementById(`${tab}-content`).style.display = 'block';
}

async function loadBookings() {
    try {
        const res = await fetch(`${API_URL}/bookings/${currentUser.id}`);
        const { data } = await res.json();
        const container = document.getElementById('bookings-list');
        
        if (data.length === 0) {
            container.innerHTML = '<p>No confirmed bookings found.</p>';
            return;
        }

        container.innerHTML = data.map(booking => `
            <div class="booking-card">
                <h3>${booking.name}</h3>
                <p><strong>Date:</strong> ${booking.booking_date}</p>
                <p><strong>City:</strong> ${booking.city}</p>
                 <button class="btn btn-outline" onclick="cancelBooking(${booking.id})" style="margin-top: 10px; border-color: #ef4444; color: #ef4444;">Cancel Booking</button>
            </div>
        `).join('');
    } catch (err) {
        console.error(err);
    }
}

async function cancelBooking(id) {
    if(!confirm("Are you sure you want to cancel?")) return;
    try {
        await fetch(`${API_URL}/bookings/${id}`, { method: 'DELETE' });
        loadBookings();
    } catch (err) {
        alert('Failed to cancel');
    }
}

async function loadFavorites() {
    try {
        const res = await fetch(`${API_URL}/users/${currentUser.id}/favorites`);
        const { data } = await res.json();
        const container = document.getElementById('favorites-list');
        
        if (data.length === 0) {
            container.innerHTML = '<p>No favorites saved yet.</p>';
            return;
        }

        container.innerHTML = data.map(dest => `
            <div class="card">
                <img src="${dest.image_url}" alt="${dest.name}" class="card-img">
                <div class="card-content">
                    <div class="card-meta">
                        <span>${dest.city}, ${dest.country}</span>
                    </div>
                    <h3>${dest.name}</h3>
                    <div class="card-footer">
                        <a href="destination.html?id=${dest.id}" class="btn btn-primary">View</a>
                        <button class="btn btn-outline" onclick="removeFavorite(${dest.id})">Remove</button>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (err) {
        console.error(err);
    }
}

async function removeFavorite(destId) {
    try {
        await fetch(`${API_URL}/favorites`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: currentUser.id, destinationId: destId })
        });
        loadFavorites();
    } catch (err) {
        console.error(err);
    }
}
