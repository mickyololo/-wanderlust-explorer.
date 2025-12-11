const API_URL = 'http://localhost:3002/api';
const urlParams = new URLSearchParams(window.location.search);
const destId = urlParams.get('destId');
const date = urlParams.get('date');
let currentUser = JSON.parse(localStorage.getItem('user'));

if (!currentUser || !destId || !date) {
    alert('Invalid checkout session');
    window.location.href = '/';
}

document.addEventListener('DOMContentLoaded', () => {
    loadOrderDetails();
    document.getElementById('payment-form').addEventListener('submit', handlePayment);
});

async function loadOrderDetails() {
    try {
        const res = await fetch(`${API_URL}/destinations/${destId}`);
        const { data } = await res.json();
        const container = document.getElementById('order-summary');
        
        container.innerHTML = `
            <div style="display: flex; gap: 10px; margin-bottom: 20px;">
                <img src="${data.image_url}" style="width: 80px; height: 80px; object-fit: cover; border-radius: 8px;">
                <div>
                    <h4 style="margin-bottom: 5px;">${data.name}</h4>
                    <small>${data.city}, ${data.country}</small>
                </div>
            </div>
            <div style="border-top: 1px solid var(--glass-border); padding-top: 15px;">
                <p style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                    <span>Date</span>
                    <strong>${date}</strong>
                </p>
                <p style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                    <span>Price</span>
                    <strong>$${data.price}</strong>
                </p>
                <p style="display: flex; justify-content: space-between; margin-top: 20px; font-size: 1.2rem; font-weight: 700;">
                    <span>Total</span>
                    <span>$${data.price}</span>
                </p>
            </div>
        `;
    } catch (err) {
        console.error(err);
    }
}

async function handlePayment(e) {
    e.preventDefault();
    
    // Simulate processing delay
    const btn = e.target.querySelector('button');
    const originalText = btn.textContent;
    btn.textContent = 'Processing...';
    btn.disabled = true;

    setTimeout(async () => {
        try {
            const res = await fetch(`${API_URL}/pay`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: currentUser.id,
                    destinationId: destId,
                    date: date,
                    paymentDetails: 'mock-card-token'
                })
            });

            if (res.ok) {
                alert('Payment Successful! Booking Confirmed.');
                window.location.href = 'dashboard.html';
            } else {
                alert('Payment failed. Please try again.');
                btn.textContent = originalText;
                btn.disabled = false;
            }
        } catch (err) {
            alert('Error processing payment');
            btn.textContent = originalText;
            btn.disabled = false;
        }
    }, 2000);
}
