const response = (res, statusCode, message, data) => {
  const payload = {
    status: statusCode >= 400 ? 'failed' : 'success',
    message,
  };

  if (data !== undefined) {
    payload.data = data;
  }

  return res.status(statusCode).json(payload);
};

export default response;
