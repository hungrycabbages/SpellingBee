const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Serve the main HTML file
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'OK', message: 'Spelling Bee app is running!' });
});

// Start server
app.listen(PORT, () => {
    console.log(`🐝 Spelling Bee app is running on http://localhost:${PORT}`);
    console.log(`📖 Open your browser and navigate to the URL above`);
});

module.exports = app;