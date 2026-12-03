// Logger middleware

const logger = (req, res, next) => {
    const start = Date.now(); // Number, to calculate the time between start and end
    const time = new Date().toISOString() // Date

    res.on('finish', () => { // after the request is finished, run this scope
        console.log(`[${time}]  ${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - start}ms))`);
    });
    next();
};

module.exports = logger;