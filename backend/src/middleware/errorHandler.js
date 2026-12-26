import multer from 'multer';

export function notFound(req, res) {
  res.status(404).json({ message: 'Not found' });
}

// Every error ends up here, so all error replies look the same: { message }.
// Express needs all four arguments to treat this as an error handler.
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err instanceof multer.MulterError) {
    const tooBig = err.code === 'LIMIT_FILE_SIZE';
    return res
      .status(tooBig ? 413 : 400)
      .json({ message: tooBig ? 'Image must be smaller than 3 MB' : 'Could not read the upload' });
  }
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: Object.values(err.errors)[0].message });
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern)[0];
    return res.status(409).json({ message: `That ${field} is already taken` });
  }

  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ message: status >= 500 ? 'Something went wrong' : err.message });
}
