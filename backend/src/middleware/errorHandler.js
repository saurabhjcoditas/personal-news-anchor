/**
 * Global Error Handler Middleware
 */
function errorHandler(err, req, res, _next) {
  console.error('❌ Error:', err.message);
  if (process.env.NODE_ENV !== 'production') {
    console.error(err.stack);
  }

  // Sequelize validation errors
  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({
      error: 'Validation Error',
      details: err.errors.map(e => e.message),
    });
  }

  // Sequelize unique constraint
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      error: 'User with this email already exists',
      details: err.errors.map(e => e.message),
    });
  }

  // Sequelize database errors (missing columns, etc.)
  if (err.name === 'SequelizeDatabaseError') {
    const errorMsg = err.message || 'A database error occurred';
    // Check if it's a missing column error
    if (errorMsg.includes('no such column') || errorMsg.includes('column') && errorMsg.includes('does not exist')) {
      return res.status(500).json({
        error: 'Database schema out of date',
        message: 'The database schema needs to be updated. Please restart the backend server to sync the schema.',
        details: errorMsg,
      });
    }
    return res.status(500).json({
      error: 'Database Error',
      message: errorMsg,
    });
  }

  // AI SDK errors
  if (err.message?.includes('API key')) {
    return res.status(500).json({
      error: 'AI Service Configuration Error',
      message: 'OpenAI API key is missing or invalid. Check your .env file.',
    });
  }

  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
  });
}

module.exports = errorHandler;




