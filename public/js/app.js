const API_URL = 'http://localhost:3002/api';
let currentUser = null;
let allDestinations = [];

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    loadDestinations();
    initTheme();

    document.getElementById('search-btn').addEventListener('click', () => {
        const query = document.getElementById('search-input').value;
        loadDestinations(query);
    });

    document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
    
    // Booking logic moved to destination.html, but if we keep modal here we need it.
    // For Home page, clicking card -> details page. So no booking modal needed on Home.
    // document.getElementById('booking-form').addEventListener('submit', handleBooking);
});

// Theme Logic
function initTheme() {
    const theme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', theme);
    updateThemeIcon(theme);
}

function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    updateThemeIcon(next);
}

function updateThemeIcon(theme) {
    const btn = document.getElementById('theme-toggle');
    btn.textContent = theme === 'light' ? '🌙' : '☀️';
}

// Auth Logic
function checkAuth() {
    const userStr = localStorage.getItem('user');
    if (userStr) {
        currentUser = JSON.parse(userStr);
    }
    // Use the function from layout.js
    if (typeof updateNavUI === 'function') {
        updateNavUI(currentUser);
    }
}

// Data Logic
async function loadDestinations(search = '') {
    try {
        const url = search ? `${API_URL}/destinations?search=${search}` : `${API_URL}/destinations`;
        const res = await fetch(url);
        const { data } = await res.json();
        allDestinations = data;
        renderDestinations(data);
    } catch (err) {
        console.error('Failed to load destinations', err);
    }
}

function renderDestinations(destinations) {
    const grid = document.getElementById('destinations-grid');
    grid.innerHTML = '';

    if (destinations.length === 0) {
        grid.innerHTML = '<p>No destinations found.</p>';
        return;
    }

    destinations.forEach(dest => {
        const card = document.createElement('div');
        card.className = 'card';
        // Go to details page on click
        card.onclick = (e) => {
            // prevent if clicking button
            if(e.target.tagName !== 'A')
                 window.location.href = `destination.html?id=${dest.id}`;
        };
        card.style.cursor = 'pointer';

        card.innerHTML = `
            <img src="${dest.image_url}" alt="${dest.name}" class="card-img">
            <div class="card-content">
                <div class="card-meta">
                    <span>${dest.city}, ${dest.country}</span>
                    <span>${dest.type}</span>
                </div>
                <h3>${dest.name}</h3>
                <p>${dest.description.substring(0, 80)}...</p>
                <div class="card-footer">
                    <span class="price">$${dest.price}</span>
                    <a href="destination.html?id=${dest.id}" class="btn btn-primary">View Details</a>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}

function filterType(type) {
    // Update active button
    document.querySelectorAll('.filter-chip').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    if (type === 'all') {
        renderDestinations(allDestinations);
    } else {
        const filtered = allDestinations.filter(d => d.type === type);
        renderDestinations(filtered);
    }
}
