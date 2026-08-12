const { validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorArray = errors.array();
    return res.status(400).json({
      success: false,
      message: errorArray[0]?.msg || 'Validation failed',
      errors: errorArray.map((e) => ({ field: e.path || e.param, message: e.msg })),
    });
  }
  return next();
};

module.exports = validate;
