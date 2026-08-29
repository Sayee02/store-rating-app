/**
 * Central validation rules for the whole app.
 * Mirrors exactly what the React frontend enforces (utils/validators.js there)
 * so the same constraints are never out of sync between client and server.
 *
 * Rules:
 *  - Name: 20-60 characters
 *  - Address: max 400 characters
 *  - Password: 8-16 chars, at least 1 uppercase + 1 special character
 *  - Email: standard email format
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SPECIAL_CHAR_REGEX = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/;
const UPPERCASE_REGEX = /[A-Z]/;

function validateName(name) {
  if (typeof name !== 'string') return 'Name is required.';
  const trimmed = name.trim();
  if (trimmed.length < 20) return 'Name must be at least 20 characters long.';
  if (trimmed.length > 60) return 'Name must not exceed 60 characters.';
  return null;
}

function validateEmail(email) {
  if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    return 'Please provide a valid email address.';
  }
  return null;
}

function validateAddress(address) {
  if (address === undefined || address === null) return null; // optional field
  if (typeof address !== 'string') return 'Address must be text.';
  if (address.length > 400) return 'Address must not exceed 400 characters.';
  return null;
}

function validatePassword(password) {
  if (typeof password !== 'string') return 'Password is required.';
  if (password.length < 8 || password.length > 16) {
    return 'Password must be between 8 and 16 characters.';
  }
  if (!UPPERCASE_REGEX.test(password)) {
    return 'Password must contain at least one uppercase letter.';
  }
  if (!SPECIAL_CHAR_REGEX.test(password)) {
    return 'Password must contain at least one special character.';
  }
  return null;
}

function validateRating(rating) {
  const num = Number(rating);
  if (!Number.isInteger(num) || num < 1 || num > 5) {
    return 'Rating must be an integer between 1 and 5.';
  }
  return null;
}

/**
 * Runs a set of field validators and returns { valid, errors }.
 * `fields` is an object like { name, email, address, password }.
 */
function validateSignupFields({ name, email, address, password }) {
  const errors = {};
  const nameErr = validateName(name);
  const emailErr = validateEmail(email);
  const addressErr = validateAddress(address);
  const passwordErr = validatePassword(password);

  if (nameErr) errors.name = nameErr;
  if (emailErr) errors.email = emailErr;
  if (addressErr) errors.address = addressErr;
  if (passwordErr) errors.password = passwordErr;

  return { valid: Object.keys(errors).length === 0, errors };
}

module.exports = {
  validateName,
  validateEmail,
  validateAddress,
  validatePassword,
  validateRating,
  validateSignupFields,
};
