const express = require("express");
const mysql = require("mysql2");
const path = require("path");

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// Database connection
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "appointment_db"
});

db.connect(err => {
    if (err) return console.error("DB connection error:", err);
    console.log("Database connected");
});

// Handle appointment submission
app.post("/appointment", (req, res) => {
    const { name, email, day, date, time } = req.body;

    // Simple validations
    if (!/^[A-Za-z\s]+$/.test(name)) return res.json({ message: "Name must be letters only" });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.json({ message: "Invalid email" });
    if (!date || !time) return res.json({ message: "Date & time required" });

    // Backend safety: check day matches date
    const dayNames = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
    const actualDay = dayNames[new Date(date).getDay()];
    if (day !== actualDay) return res.json({ message: `Day does not match the date. It is actually ${actualDay}` });

    const query = "INSERT INTO appointments (name,email,day,date,time) VALUES (?,?,?,?,?)";
    db.query(query, [name,email,day,date,time], err => {
        if (err) return res.json({ message: "Database error" });
        res.json({ message: "Appointment booked!" });
    });
});

// Start server
app.listen(3000, () => console.log("Server running at http://localhost:3000"));
