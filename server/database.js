const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.resolve(__dirname, 'tourguide_v2.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err);
    } else {
        console.log('Connected to the SQLite database.');
        initDb();
    }
});

function initDb() {
    db.serialize(() => {
        // Users Table
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE,
            password TEXT,
            email TEXT,
            is_admin INTEGER DEFAULT 0
        )`);

        // Destinations Table
        db.run(`CREATE TABLE IF NOT EXISTS destinations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            country TEXT,
            city TEXT,
            description TEXT,
            type TEXT, -- 'event', 'hotel', 'venue'
            price REAL,
            image_url TEXT
        )`);

        // Bookings Table
        db.run(`CREATE TABLE IF NOT EXISTS bookings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            destination_id INTEGER,
            booking_date TEXT,
            status TEXT,
            price REAL,
            payment_status TEXT,
            FOREIGN KEY(user_id) REFERENCES users(id),
            FOREIGN KEY(destination_id) REFERENCES destinations(id)
        )`);

        // Favorites Table
        db.run(`CREATE TABLE IF NOT EXISTS favorites (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            destination_id INTEGER,
            FOREIGN KEY(user_id) REFERENCES users(id),
            FOREIGN KEY(destination_id) REFERENCES destinations(id),
            UNIQUE(user_id, destination_id)
        )`);

        // Reviews Table
        db.run(`CREATE TABLE IF NOT EXISTS reviews (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            destination_id INTEGER,
            rating INTEGER,
            comment TEXT,
            date TEXT,
            FOREIGN KEY(user_id) REFERENCES users(id),
            FOREIGN KEY(destination_id) REFERENCES destinations(id)
        )`);
        
        // Seed Data if empty
        db.get("SELECT count(*) as count FROM destinations", [], (err, row) => {
            if (err) return console.error(err);
            if (row.count === 0) {
                console.log("Seeding database...");
                const stmt = db.prepare("INSERT INTO destinations (name, country, city, description, type, price, image_url) VALUES (?, ?, ?, ?, ?, ?, ?)");
                
                const seeds = [
                    ["Eiffel Tower Tour", "France", "Paris", "Experience the breathtaking views from the top of the Eiffel Tower.", "venue", 45.00, "https://images.unsplash.com/photo-1511739001486-6bfe10ce7859?q=80&w=1000&auto=format&fit=crop"],
                    ["Louvre Museum", "France", "Paris", "Skip the line ticket to the world's largest art museum.", "venue", 22.00, "https://images.unsplash.com/photo-1499856871940-a09627c6dcf6?q=80&w=1000&auto=format&fit=crop"],
                    ["Hotel Ritz Paris", "France", "Paris", "Luxury stay in the heart of Paris.", "hotel", 850.00, "https://images.unsplash.com/photo-1590381105924-c72589b9ef3f?q=80&w=1000&auto=format&fit=crop"],
                    ["Colosseum Night Tour", "Italy", "Rome", "Exclusive night access to the Colosseum underground.", "event", 75.00, "https://images.unsplash.com/photo-1552832230-c0197dd311b5?q=80&w=1000&auto=format&fit=crop"],
                    ["Santorini Sunset Cruise", "Greece", "Santorini", "Romantic sunset cruise with dinner.", "event", 120.00, "https://images.unsplash.com/photo-1613395877344-13d4c79e4284?q=80&w=1000&auto=format&fit=crop"],
                    ["Grand Canyon Helicopter Tour", "USA", "Arizona", "Flying over the majestic Grand Canyon.", "venue", 350.00, "https://images.unsplash.com/photo-1474044158918-58d67333d168?q=80&w=1000&auto=format&fit=crop"],
                    ["Kyoto Temple Stay", "Japan", "Kyoto", "Traditional stay at a Buddhist temple.", "hotel", 150.00, "https://images.unsplash.com/photo-1493976040375-85c1e1272765?q=80&w=1000&auto=format&fit=crop"],
                    ["Great Wall Hike", "China", "Beijing", "Guided private hiking tour on the Great Wall.", "event", 90.00, "https://images.unsplash.com/photo-1508804185872-d7badad00f7d?q=80&w=1000&auto=format&fit=crop"]
                ];

                seeds.forEach(seed => stmt.run(seed));
                stmt.finalize();
                console.log("Database seeded.");
            }
        });
    });
}

module.exports = db;
