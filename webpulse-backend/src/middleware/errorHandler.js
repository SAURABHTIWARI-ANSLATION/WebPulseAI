/**
 * Global error handler middleware.
 * Must be registered last with app.use(errorHandler).
 */
const errorHandler = (err, req, res, next) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || 'Internal Server Error';

    // Log all 5xx errors
    if (status >= 500) {
        console.error(`[ERROR] ${req.method} ${req.originalUrl} → ${status} ${message}`, err.stack);
    }

    res.status(status).json({
        error: {
            message,
            status,
            ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
        },
    });
};

/**
 * Async handler wrapper — eliminates try/catch boilerplate in controllers.
 * Usage: router.get('/route', asyncHandler(async (req, res) => { ... }))
 */
const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

/**
 * Create a standardized API error
 */
class AppError extends Error {
    constructor(message, status = 500) {
        super(message);
        this.status = status;
    }
}

module.exports = { errorHandler, asyncHandler, AppError };
