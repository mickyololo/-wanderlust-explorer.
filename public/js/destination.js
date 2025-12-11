const API_URL = 'http://localhost:3002/api';
const urlParams = new URLSearchParams(window.location.search);
const id = urlParams.get('id');
let currentUser = JSON.parse(localStorage.getItem('user'));
let currentDestination = null;

if (!id) window.location.href = '/';

document.addEventListener('DOMContentLoaded', () => {
    setupNav();
    loadDestination();
    loadReviews();
    
    document.getElementById('booking-form').addEventListener('submit', handleBooking);
});

function setupNav() {
     // Use the function from layout.js
    if (typeof updateNavUI === 'function') {
        updateNavUI(currentUser);
    }
}

async function loadDestination() {
    try {
        const res = await fetch(`${API_URL}/destinations/${id}`);
        const { data } = await res.json();
        currentDestination = data;
        renderDestination(data);
    } catch (err) {
        document.getElementById('destination-content').innerHTML = '<p>Error loading destination.</p>';
    }
}

function renderDestination(dest) {
    const container = document.getElementById('destination-content');
    container.innerHTML = `
        <div class="detail-hero">
            <img src="${dest.image_url}" alt="${dest.name}">
        </div>

        <div class="detail-content">
            <div class="main-info">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                    <div>
                         <h1 style="font-size: 3rem;">${dest.name}</h1>
                         <p style="font-size: 1.2rem; color: var(--primary-color);">${dest.city}, ${dest.country}</p>
                    </div>
                    <button class="fav-btn" id="fav-btn" onclick="toggleFavorite()">
                        <i class="fas fa-heart"></i>♥
                    </button>
                </div>
                
                <div class="info-box">
                    <h3>About this experience</h3>
                    <p style="font-size: 1.1rem; line-height: 1.8; margin-top: 20px;">${dest.description}</p>
                    <div style="margin-top: 20px;">
                        <span class="filter-chip active">${dest.type}</span>
                    </div>
                </div>

                <div class="reviews-list">
                    <h3>Reviews</h3>
                    <div id="reviews-container"></div>
                    ${currentUser ? `
                    <div class="review-card" style="margin-top: 20px;">
                        <h4>Write a Review</h4>
                        <form onsubmit="submitReview(event)" style="margin-top: 10px;">
                            <input type="number" id="rating" min="1" max="5" placeholder="Rating (1-5)" style="padding: 5px; width: 60px; margin-right: 10px;" required>
                            <input type="text" id="comment" placeholder="Share your thoughts..." style="padding: 5px; width: 60%;" required>
                            <button type="submit" class="btn btn-primary" style="padding: 5px 15px;">Post</button>
                        </form>
                    </div>` : '<p>Please login to leave a review.</p>'}
                </div>
            </div>

            <div class="side-panel">
                <div class="info-box" style="position: sticky; top: 100px;">
                    <p style="font-size: 0.9rem; text-transform: uppercase; color: #666;">Price from</p>
                    <div class="price" style="font-size: 2.5rem; margin-bottom: 20px;">$${dest.price}</div>
                    
                    <button class="btn btn-primary" style="width: 100%; padding: 15px; font-size: 1.1rem;" onclick="openBookingModal()">
                        Book Now
                    </button>
                    <p style="text-align: center; margin-top: 10px; font-size: 0.8rem; opacity: 0.7;">Free cancellation up to 24h before</p>
                </div>
            </div>
        </div>
    `;

    checkFavoriteStatus();
}

async function loadReviews() {
    try {
        const res = await fetch(`${API_URL}/destinations/${id}/reviews`);
        const { data } = await res.json();
        const container = document.getElementById('reviews-container');
        
        if (data.length === 0) {
            container.innerHTML = '<p>No reviews yet.</p>';
            return;
        }

        container.innerHTML = data.map(rev => `
            <div class="review-card">
                <div class="review-header">
                    <strong>${rev.username}</strong>
                    <span>${rev.date}</span>
                </div>
                <div style="color: gold; margin-bottom: 5px;">${'★'.repeat(rev.rating)}${'☆'.repeat(5-rev.rating)}</div>
                <p>${rev.comment}</p>
            </div>
        `).join('');
    } catch (err) {
        console.error(err);
    }
}

async function submitReview(e) {
    e.preventDefault();
    const rating = document.getElementById('rating').value;
    const comment = document.getElementById('comment').value;

    try {
        await fetch(`${API_URL}/reviews`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userId: currentUser.id,
                destinationId: id,
                rating,
                comment
            })
        });
        loadReviews();
        e.target.reset();
    } catch (err) {
        alert('Error posting review');
    }
}

// Favorite Logic
let isFavorite = false;
async function checkFavoriteStatus() {
    if (!currentUser) return;
    // We don't have a direct "check" API, so we fetch all user favorites and check if this ID exists
    const res = await fetch(`${API_URL}/users/${currentUser.id}/favorites`);
    const { data } = await res.json();
    isFavorite = data.some(d => d.id == id); // loose equality for string/int
    updateFavBtn();
}

function updateFavBtn() {
    const btn = document.getElementById('fav-btn');
    if (isFavorite) {
        btn.classList.add('active');
        btn.innerHTML = '♥';
    } else {
        btn.classList.remove('active');
        btn.innerHTML = '♡';
    }
}

async function toggleFavorite() {
    if (!currentUser) return alert('Please login to save favorites');
    
    const endpoint = '/api/favorites';
    const method = isFavorite ? 'DELETE' : 'POST';
    
    await fetch(`${API_URL}${endpoint}`, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id, destinationId: id })
    });
    
    isFavorite = !isFavorite;
    updateFavBtn();
}

// Booking Logic (reused)
function openBookingModal() {
    if (!currentUser) {
        alert('Please login to book a trip!');
        window.location.href = 'login.html';
        return;
    }
    document.getElementById('modal-destination-name').textContent = `Booking: ${currentDestination.name}`;
    document.getElementById('booking-modal').classList.add('active');
}

function closeModal() {
    document.getElementById('booking-modal').classList.remove('active');
}

async function handleBooking(e) {
    e.preventDefault();
    const date = document.getElementById('booking-date').value;
    
    if (!date) return alert('Please select a date');

    window.location.href = `checkout.html?destId=${id}&date=${date}`;
}
