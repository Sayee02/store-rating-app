const {
  validateName,
  validateEmail,
  validateAddress,
  validatePassword,
  validateRating,
} = require('../utils/validators');

/**
 * Validates the payload used when creating/registering a user
 * (covers self-signup and admin-created users/stores' owner accounts).
 */
function validateUserPayload(req, res, next) {
  const { name, email, address, password } = req.body;
  const errors = {};

  const nameErr = validateName(name);
  const emailErr = validateEmail(email);
  const addressErr = validateAddress(address);
  const passwordErr = validatePassword(password);

  if (nameErr) errors.name = nameErr;
  if (emailErr) errors.email = emailErr;
  if (addressErr) errors.address = addressErr;
  if (passwordErr) errors.password = passwordErr;

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ message: 'Validation failed.', errors });
  }
  return next();
}

/** Validates the payload for creating a store (no password involved). */
function validateStorePayload(req, res, next) {
  const { name, email, address } = req.body;
  const errors = {};

  const nameErr = validateName(name);
  const emailErr = validateEmail(email);
  const addressErr = validateAddress(address);

  if (nameErr) errors.name = nameErr;
  if (emailErr) errors.email = emailErr;
  if (addressErr) errors.address = addressErr;

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ message: 'Validation failed.', errors });
  }
  return next();
}

/** Validates a password-update payload. */
function validatePasswordUpdatePayload(req, res, next) {
  const { newPassword } = req.body;
  const err = validatePassword(newPassword);
  if (err) {
    return res.status(400).json({ message: 'Validation failed.', errors: { newPassword: err } });
  }
  return next();
}

/** Validates a rating submission payload. */
function validateRatingPayload(req, res, next) {
  const { rating } = req.body;
  const err = validateRating(rating);
  if (err) {
    return res.status(400).json({ message: 'Validation failed.', errors: { rating: err } });
  }
  return next();
}

module.exports = {
  validateUserPayload,
  validateStorePayload,
  validatePasswordUpdatePayload,
  validateRatingPayload,
};
