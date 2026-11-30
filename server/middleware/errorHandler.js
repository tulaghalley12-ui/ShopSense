export function errorHandler(err, req, res, next) {
  // If headers already sent, delegate to default Express handler
  if (res.headersSent) {
    return next(err);
  }

  console.error(`[Error] ${req.method} ${req.originalUrl}:`, err);

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(val => val.message);
    return res.status(400).json({
      message: messages.join('. '),
      errors: messages
    });
  }

  // Duplicate key error (e.g. unique email or orderNumber)
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'record';
    return res.status(409).json({
      message: `A ${field} with this value already exists.`
    });
  }

  // Cast error (invalid ObjectId or number)
  if (err.name === 'CastError') {
    return res.status(400).json({
      message: `Invalid format for field: ${err.path}`
    });
  }

  // JSON parsing error
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      message: 'Malformed JSON payload.'
    });
  }

  const status = err.statusCode || err.status || 500;
  const message = err.message || 'Internal server error.';

  return res.status(status).json({
    message
  });
}
