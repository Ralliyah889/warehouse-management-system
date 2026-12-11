/**
 * Handle unmatched routes with 404 JSON response.
 */
function notFound(req, res, next) {
  const err = new Error(`Route not found: ${req.originalUrl}`);
  res.status(404);
  next(err);
}

/**
 * Centralized Express error handler.
 */
function errorHandler(err, req, res, _next) {
  let statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  let message = err.message || 'Internal Server Error';
  let errors = null;

  if (err.name === 'ValidationError') {
    statusCode = 400;
    errors = {};
    Object.keys(err.errors).forEach((key) => {
      errors[key] = err.errors[key].message;
    });
    message = Object.values(errors)[0] || 'Validation failed';
  } else if (err.code === 11000) {
    statusCode = 400;
    const duplicateField = Object.keys(err.keyValue || {})[0] || 'field';
    message = `A record with this ${duplicateField.toUpperCase()} already exists.`;
    errors = { [duplicateField]: message };
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid resource identifier format.';
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors ? { errors } : {}),
  });
}

module.exports = { notFound, errorHandler };
