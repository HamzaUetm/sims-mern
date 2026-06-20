const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// MUST be set BEFORE connecting
mongoose.set('bufferCommands', false);
mongoose.set('strictQuery', false);

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/products', require('./routes/products'));

// Basic Route
app.get('/', (req, res) => {
    res.send('SIMS Backend is running...');
});

// Connect to MongoDB FIRST, then start server
const startServer = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ MongoDB Connected successfully!');
        app.listen(PORT, () => {
            console.log(`🚀 Server is running on port ${PORT}`);
        });
    } catch (err) {
        console.error('❌ CRITICAL DATABASE ERROR:', err.message);
        console.error('Fix: Check your MONGODB_URI in .env and IP Whitelist in Atlas.');
        process.exit(1);
    }
};

startServer();
