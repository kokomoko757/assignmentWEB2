/**
 * FR8: Reusable validation middleware used in the routes for POST, PUT, and PATCH.
 * Returns 400 with details if validation fails.
 * Validation rules are defined in the model and passed to this factory.
 *
 * @param {Function} validatorFn - The validation function from the model.
 * @param {Object} options - Options to pass to validator (e.g. { isPatch: true }).
 * @returns {import('express').RequestHandler}
 */
function validate(validatorFn, options = {}) {
  return (req, res, next) => {
    const { isValid, errors, data } = validatorFn(req.body, options);
    if (!isValid) {
      return res.status(400).json({
        error: {
          status: 400,
          message: 'Validation failed',
          details: errors,
        },
      });
    }
    req.validatedData = data;
    next();
  };
}

module.exports = { validate };
