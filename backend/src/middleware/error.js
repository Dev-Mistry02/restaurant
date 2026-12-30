exports.notFound = (req, res) => res.status(404).json({ message: 'Route not found' });

exports.errorHandler = (error, req, res, next) => {
  let status = error.status || 500;
  let message = error.message || 'Server error';
  if (error.name === 'ValidationError') status = 400;
  if (error.code === 11000) { status = 409; message = 'Duplicate value'; }
  if (error.name === 'CastError') { status = 400; message = 'Invalid identifier'; }
  if (process.env.NODE_ENV !== 'test') console.error(error);
  res.status(status).json({ message });
};
