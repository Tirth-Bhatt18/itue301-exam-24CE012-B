function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error.name === 'ValidationError') {
    const details = Object.values(error.errors).map((item) => item.message);
    return res.status(400).json({ success: false, message: 'Validation failed', details });
  }

  if (error.code === 11000) {
    return res.status(409).json({ success: false, message: 'A record with this value already exists' });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'A provided ID or value is invalid' });
  }

  console.error(error.message);
  return res.status(500).json({ success: false, message: 'An unexpected server error occurred' });
}

module.exports = errorHandler;
