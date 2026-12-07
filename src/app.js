const path = require('path');
const express = require('express');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const logger = require('./middleware/logger');
const { notFoundHandler, globalErrorHandler } = require('./middleware/errorHandler');
const taskRoutes = require('./routes/taskRoutes');
const reportRoutes = require('./routes/reportRoutes');

const swaggerDocument = YAML.load(path.join(__dirname, '..', 'docs', 'openapi.yaml'));
const app = express();

app.use(express.json());
app.use(logger); // every route uses logger middleware
//before routes

// Redirect root to interactive Swagger UI docs
app.get('/', (req, res) => {
    res.redirect('/api-docs');
});

// Interactive OpenAPI / Swagger UI documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, {
    customSiteTitle: 'TASKFLOW API Docs',
}));

app.get('/api/health', (req, res) => {
    res.json({ success: true, message: 'Server is working!', uptime: process.uptime(), timestamp: new Date().toISOString()});
});

// The 6 CRUD endpoints for Tasks
app.use('/api/tasks', taskRoutes);

// The 3 GET endpoints for reports
app.use('/api/reports', reportRoutes);

//after routes
app.use(notFoundHandler);
app.use(globalErrorHandler);

module.exports = app;