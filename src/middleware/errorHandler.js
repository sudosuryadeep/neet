'use strict';

const { error } = require('../utils/response');

/**
 * Global error handler middleware
 */
function errorHandler(err, req, res, next) {
  console.error(`[Error] ${req.method} ${req.path} —`, err.message);

  if (res.headersSent) return next(err);

  const statusCode = err.statusCode || err.status || 500;
  const message    = err.message || 'Internal server error';

  return error(res, message, statusCode);
}

/**
 * 404 handler
 */
function notFound(req, res) {
  return error(res, `Route not found: ${req.method} ${req.path}`, 404);
}

module.exports = { errorHandler, notFound };