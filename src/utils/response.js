'use strict';

/**
 * Standard success response
 */
function success(res, data, statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    data,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Standard error response
 */
function error(res, message, statusCode = 500, details = null) {
  const body = {
    success: false,
    error: message,
    timestamp: new Date().toISOString(),
  };
  if (details) body.details = details;
  return res.status(statusCode).json(body);
}

module.exports = { success, error };