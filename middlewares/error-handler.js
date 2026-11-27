import ClientError from '../exceptions/client-error.js';

export const errorHandler = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error instanceof ClientError) {
    return res.status(error.statusCode).json({
      status: 'failed',
      message: error.message,
    });
  }

  console.error(error);
  return res.status(500).json({
    status: 'error',
    message: 'Terjadi kesalahan pada server',
  });
};
