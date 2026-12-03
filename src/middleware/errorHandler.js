// GlobalErrorHandler and errorHandlers

const notFoundHandler = (req, res) => { // If a path is not found, this handler comes there.
    res.status(404).json({
        msg: 'Not found!',
        success: false, 
        url: req.originalUrl, 
        method: req.method
    });
};

const globalErrorHandler = (err, req, res, next) => { // 4 parameters make this errorHandler to be known by the programa as the GlobalErrorHandler
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        res.status(400).json({
            error: 'Invalid JSON format',
            status: 400
        });
    } else {
        res.status(err.status || 500).json({
            error: err.message || 'Internal Server Error!',
            status: err.status || 500,
        });
    }
    console.error('Error:', err.message);
};

module.exports = { notFoundHandler, globalErrorHandler };