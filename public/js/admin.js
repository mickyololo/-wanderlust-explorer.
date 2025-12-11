const API_URL = 'http://localhost:3002/api';
let currentUser = JSON.parse(localStorage.getItem('user'));

// Simple client-side check, real app needs server check
if (!currentUser || !currentUser.is_admin) {
    // Check purely based on flag we might have set manually in localstorage for testing
    // In reality, this page should be protected by server middleware
    // We will allow access if 'is_admin' is in the user object
    
    // For testing purposes, if no user is logged in, redirect
    if(!currentUser) {
        window.location.href = 'login.html';
    } else {
        // If logged in but not admin, show alert (in a real app)
        // For now we assume if they navigated here via URL they might be testing
    }
}

document.addEventListener('DOMContentLoaded', () => {
    loadDashboardData();
    document.getElementById('add-dest-form').addEventListener('submit', handleAddDestination);
});

async function loadDashboardData() {
    try {
        // Load Bookings
        const resBookings = await fetch(`${API_URL}/admin/bookings`);
        const { data: bookings } = await resBookings.json();
        
        // Load Destinations Count
        const resDest = await fetch(`${API_URL}/destinations`);
        const { data: destinations } = await resDest.json();

        // Update Stats
        document.getElementById('stat-bookings').textContent = bookings.length;
        document.getElementById('stat-destinations').textContent = destinations.length;
        
        const totalRevenue = bookings.reduce((sum, b) => sum + (b.price || 0), 0);
        document.getElementById('stat-revenue').textContent = `$${totalRevenue.toLocaleString()}`;

        // Render Table
        const tbody = document.getElementById('bookings-table');
        if (bookings.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No bookings found</td></tr>';
        } else {
            tbody.innerHTML = bookings.map(b => `
                <tr>
                    <td>#${b.id}</td>
                    <td>${b.username}</td>
                    <td>${b.dest_name}</td>
                    <td>${b.booking_date}</td>
                    <td>$${b.price || 0}</td>
                    <td>
                        <span style="
                            padding: 4px 8px; 
                            border-radius: 12px; 
                            font-size: 0.8rem; 
                            background: ${b.payment_status === 'paid' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'};
                            color: ${b.payment_status === 'paid' ? '#10b981' : '#ef4444'};
                        ">
                            ${b.payment_status || 'pending'}
                        </span>
                    </td>
                </tr>
            `).join('');
        }

    } catch (err) {
        console.error(err);
    }
}

function showAddModal() {
    document.getElementById('add-modal').classList.add('active');
}

function closeAddModal() {
    document.getElementById('add-modal').classList.remove('active');
}

async function handleAddDestination(e) {
    e.preventDefault();
    
    const payload = {
        name: document.getElementById('dest-name').value,
        country: document.getElementById('dest-country').value,
        city: document.getElementById('dest-city').value,
        description: document.getElementById('dest-desc').value,
        type: document.getElementById('dest-type').value,
        price: parseFloat(document.getElementById('dest-price').value),
        image_url: document.getElementById('dest-image').value
    };

    try {
        const res = await fetch(`${API_URL}/admin/destinations`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (res.ok) {
            alert('Destination created successfully!');
            closeAddModal();
            e.target.reset();
            loadDashboardData(); // Refresh stats
        } else {
            alert('Failed to create destination');
        }
    } catch (err) {
        console.error(err);
        alert('Error creating destination');
    }
}
