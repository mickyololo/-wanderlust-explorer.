const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const db = require('./database');
const path = require('path');

const app = express();
const PORT = 3002;
console.log("Starting server on port 3001...");

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '../public')));

// Register
app.post('/api/register', (req, res) => {
    const { username, email, password } = req.body;
    const hashedPassword = bcrypt.hashSync(password, 8);

    db.run("INSERT INTO users (username, email, password) VALUES (?, ?, ?)", [username, email, hashedPassword], function(err) {
        if (err) {
            return res.status(500).json({ error: "User already exists or error registering." });
        }
        res.status(200).json({ id: this.lastID, message: "User registered successfully!" });
    });
});

// Login
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    db.get("SELECT * FROM users WHERE username = ?", [username], (err, user) => {
        if (err) return res.status(500).json({ error: "Server error" });
        if (!user) return res.status(404).json({ error: "User not found" });

        const passwordIsValid = bcrypt.compareSync(password, user.password);
        if (!passwordIsValid) return res.status(401).json({ error: "Invalid password" });

        res.status(200).json({ auth: true, user: { id: user.id, username: user.username, is_admin: user.is_admin } });
    });
});

// Get Destinations (with optional search)
app.get('/api/destinations', (req, res) => {
    const search = req.query.search;
    let sql = "SELECT * FROM destinations";
    let params = [];

    if (search) {
        sql += " WHERE city LIKE ? OR country LIKE ? OR name LIKE ? OR type LIKE ?";
        const term = `%${search}%`;
        params = [term, term, term, term];
    }

    db.all(sql, params, (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ data: rows });
    });
});

// Book
app.post('/api/book', (req, res) => {
    const { userId, destinationId, date } = req.body;
    db.run("INSERT INTO bookings (user_id, destination_id, booking_date, status) VALUES (?, ?, ?, 'confirmed')", [userId, destinationId, date], function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.status(200).json({ message: "Booking confirmed!", bookingId: this.lastID });
    });
});

// Get User Bookings
app.get('/api/bookings/:userId', (req, res) => {
    const userId = req.params.userId;
    const sql = `
        SELECT bookings.id, bookings.booking_date, destinations.name, destinations.city, destinations.type, destinations.price 
        FROM bookings 
        JOIN destinations ON bookings.destination_id = destinations.id 
        WHERE bookings.user_id = ?
    `;
    db.all(sql, [userId], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ data: rows });
    });
});

// Cancel Booking
app.delete('/api/bookings/:id', (req, res) => {
    const id = req.params.id;
    db.run("DELETE FROM bookings WHERE id = ?", [id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Booking cancelled" });
    });
});

// Get Destination Details
app.get('/api/destinations/:id', (req, res) => {
    const id = req.params.id;
    db.get("SELECT * FROM destinations WHERE id = ?", [id], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: row });
    });
});

// Favorites
app.post('/api/favorites', (req, res) => {
    const { userId, destinationId } = req.body;
    db.run("INSERT INTO favorites (user_id, destination_id) VALUES (?, ?)", [userId, destinationId], function(err) {
        if (err) {
            // Ignore unique constraint error
            if (err.message.includes('UNIQUE constraint failed')) {
                return res.status(200).json({ message: "Already favorited" });
            }
            return res.status(500).json({ error: err.message });
        }
        res.json({ message: "Added to favorites" });
    });
});

app.delete('/api/favorites', (req, res) => {
    const { userId, destinationId } = req.body;
    db.run("DELETE FROM favorites WHERE user_id = ? AND destination_id = ?", [userId, destinationId], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Removed from favorites" });
    });
});

app.get('/api/users/:id/favorites', (req, res) => {
    const userId = req.params.id;
    const sql = `
        SELECT destinations.* 
        FROM favorites 
        JOIN destinations ON favorites.destination_id = destinations.id 
        WHERE favorites.user_id = ?
    `;
    db.all(sql, [userId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});

// Reviews
app.post('/api/reviews', (req, res) => {
    const { userId, destinationId, rating, comment } = req.body;
    const date = new Date().toISOString().split('T')[0];
    db.run("INSERT INTO reviews (user_id, destination_id, rating, comment, date) VALUES (?, ?, ?, ?, ?)", 
        [userId, destinationId, rating, comment, date], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Review added", id: this.lastID });
    });
});

app.get('/api/destinations/:id/reviews', (req, res) => {
    const destId = req.params.id;
    const sql = `
        SELECT reviews.*, users.username 
        FROM reviews 
        JOIN users ON reviews.user_id = users.id 
        WHERE reviews.destination_id = ?
        ORDER BY reviews.id DESC
    `;
    db.all(sql, [destId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});

// User Profile
app.get('/api/users/:id', (req, res) => {
    const id = req.params.id;
    db.get("SELECT id, username, email FROM users WHERE id = ?", [id], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: row });
    });
});

app.put('/api/users/:id', (req, res) => {
    const id = req.params.id;
    const { email } = req.body;
    db.run("UPDATE users SET email = ? WHERE id = ?", [email, id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Profile updated" });
    });
});

app.put('/api/users/:id/password', (req, res) => {
    const id = req.params.id;
    const { password } = req.body;
    const hashedPassword = bcrypt.hashSync(password, 8);
    db.run("UPDATE users SET password = ? WHERE id = ?", [hashedPassword, id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Password updated" });
    });
});

// Payments
app.post('/api/pay', (req, res) => {
    const { userId, destinationId, date, paymentDetails } = req.body;
    
    // In a real app, we would validate paymentDetails with Stripe/PayPal here.
    // For now, we assume success.
    
    // Get price
    db.get("SELECT price FROM destinations WHERE id = ?", [destinationId], (err, dest) => {
        if (err || !dest) return res.status(500).json({ error: "Destination not found" });
        
        const price = dest.price;
        
        db.run("INSERT INTO bookings (user_id, destination_id, booking_date, status, price, payment_status) VALUES (?, ?, ?, 'confirmed', ?, 'paid')", 
            [userId, destinationId, date, price], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: "Payment successful and booking confirmed", bookingId: this.lastID });
        });
    });
});

// Admin API
// Middleware to check admin status would go here in a real app

app.post('/api/admin/destinations', (req, res) => {
    const { name, country, city, description, type, price, image_url } = req.body;
    db.run("INSERT INTO destinations (name, country, city, description, type, price, image_url) VALUES (?, ?, ?, ?, ?, ?, ?)", 
        [name, country, city, description, type, price, image_url], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Destination created", id: this.lastID });
    });
});

app.get('/api/admin/bookings', (req, res) => {
    const sql = `
        SELECT bookings.id, bookings.booking_date, bookings.price, bookings.payment_status, 
               destinations.name as dest_name, users.username 
        FROM bookings 
        JOIN destinations ON bookings.destination_id = destinations.id 
        JOIN users ON bookings.user_id = users.id
        ORDER BY bookings.id DESC
    `;
    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});

// Helper to promote a user to admin for testing
app.post('/api/admin/promote', (req, res) => {
    const { username } = req.body;
    db.run("UPDATE users SET is_admin = 1 WHERE username = ?", [username], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: `User ${username} is now an admin` });
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
