const express = require('express');
const app = express();
app.use(express.json());

app.get('/api/health', (req, res) => {
    res.json({ success: true, message: 'Server is working!', uptime: process.uptime(), timestamp: new Date().toISOString()});
});

module.exports = app;