const API_URL = 'http://localhost:3002/api';
let allDestinations = [];
let currentUser = JSON.parse(localStorage.getItem('user'));

document.addEventListener('DOMContentLoaded', () => {
    // Nav handled by layout.js, but we need to trigger update
    if (typeof updateNavUI === 'function') {
        updateNavUI(currentUser);
    }

    loadExploreData();

    // Listeners
    document.getElementById('price-range').addEventListener('input', (e) => {
        document.getElementById('price-val').textContent = e.target.value;
    });

    document.getElementById('explore-search').addEventListener('input', (e) => {
        applyFilters(e.target.value);
    });
});

async function loadExploreData() {
    try {
        const res = await fetch(`${API_URL}/destinations`);
        const { data } = await res.json();
        allDestinations = data;
        
        // Initial max price
        const maxPrice = Math.max(...data.map(d => d.price));
        const priceInput = document.getElementById('price-range');
        priceInput.max = maxPrice;
        priceInput.value = maxPrice;
        document.getElementById('price-val').textContent = maxPrice;

        renderGrid(data);
    } catch (err) {
        console.error(err);
        document.getElementById('explore-grid').innerHTML = '<p>Error loading data</p>';
    }
}

function renderGrid(data) {
    const grid = document.getElementById('explore-grid');
    grid.innerHTML = '';

    if (data.length === 0) {
        grid.innerHTML = '<p>No destinations match your filters.</p>';
        return;
    }

    data.forEach(dest => {
        const card = document.createElement('div');
        card.className = 'card';
        card.onclick = (e) => {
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
                    <a href="destination.html?id=${dest.id}" class="btn btn-primary">Details</a>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}

function applyFilters(searchQuery = '') {
    const search = searchQuery || document.getElementById('explore-search').value.toLowerCase();
    const maxPrice = parseFloat(document.getElementById('price-range').value);
    
    // Get checked types
    const checkedTypes = Array.from(document.querySelectorAll('.filter-type:checked')).map(cb => cb.value);

    const filtered = allDestinations.filter(dest => {
        const matchesType = checkedTypes.includes(dest.type);
        const matchesPrice = dest.price <= maxPrice;
        const matchesSearch = dest.name.toLowerCase().includes(search) || 
                              dest.city.toLowerCase().includes(search) || 
                              dest.country.toLowerCase().includes(search);
        
        return matchesType && matchesPrice && matchesSearch;
    });

    renderGrid(filtered);
}
