const ApiError = require('../utils/ApiError');

module.exports = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  // Handle Mongoose invalid ObjectId CastError
  if (err.name === 'CastError' || err.kind === 'ObjectId') {
    return res.status(400).json({
      success: false,
      message: 'Invalid resource ID',
    });
  }

  const status = err.status || 500;
  const message = err.message || 'Internal Server Error';

  if (process.env.NODE_ENV !== 'production') {
    console.error(err.stack || err);
  } else {
    console.error(`[Error] ${status}: ${message}`);
  }

  return res.status(status).json({
    success: false,
    message,
    ...(process.env.NODE_ENV !== 'production' && err.stack ? { stack: err.stack } : {}),
  });
};
