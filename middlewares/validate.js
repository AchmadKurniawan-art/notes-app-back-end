export const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body);

  if (error) {
    return res.status(400).json({
      status: 'failed',
      message: error.details[0].message,
    });
  }

  req.validated = value;
  return next();
};
