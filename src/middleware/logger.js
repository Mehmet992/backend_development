const fs = require('fs').promises;
const path = require('path');

const logPath = path.join(__dirname, '..', '..', 'logs', 'requests.log');

const logger = (req, res, next) => {
    const start = Date.now(); // Number, to calculate the time between start and end
    const time = new Date().toISOString() // Date

    res.on('finish', () => { // after the request is finished, run this scope
        const logLine = `[${time}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - start}ms)`;

        // writes the log on console
        console.log(logLine);

        // writes the log on file named requests.log
        fs.mkdir(path.dirname(logPath), { recursive: true })
        .then(() => fs.appendFile(logPath, logLine + '\n', 'utf8'))
        .catch((err) => console.error('Log write error:', err.message));
    });
    next();
};

module.exports = logger;