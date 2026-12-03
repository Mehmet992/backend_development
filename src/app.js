const express = require('express');
const logger = require('./middleware/logger');
const { notFoundHandler, globalErrorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(express.json());
app.use(logger); // every route uses logger middleware
//before routes

app.get('/api/health', (req, res) => {
    res.json({ success: true, message: 'Server is working!', uptime: process.uptime(), timestamp: new Date().toISOString()});
});

//after routes
app.use(notFoundHandler);
app.use(globalErrorHandler);

module.exports = app;