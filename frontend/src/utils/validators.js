/**
 * Client-side mirror of backend/utils/validators.js.
 * Keeping the exact same rules here means the form can show instant
 * feedback, while the backend remains the authoritative last line of defense.
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SPECIAL_CHAR_REGEX = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/;
const UPPERCASE_REGEX = /[A-Z]/;

export function validateName(name) {
  const trimmed = (name || '').trim();
  if (trimmed.length < 20) return 'Name must be at least 20 characters long.';
  if (trimmed.length > 60) return 'Name must not exceed 60 characters.';
  return null;
}

export function validateEmail(email) {
  if (!EMAIL_REGEX.test((email || '').trim())) return 'Please provide a valid email address.';
  return null;
}

export function validateAddress(address) {
  if (!address) return null; // optional
  if (address.length > 400) return 'Address must not exceed 400 characters.';
  return null;
}

export function validatePassword(password) {
  const value = password || '';
  if (value.length < 8 || value.length > 16) return 'Password must be between 8 and 16 characters.';
  if (!UPPERCASE_REGEX.test(value)) return 'Password must contain at least one uppercase letter.';
  if (!SPECIAL_CHAR_REGEX.test(value)) return 'Password must contain at least one special character.';
  return null;
}

export function validateRating(rating) {
  const num = Number(rating);
  if (!Number.isInteger(num) || num < 1 || num > 5) return 'Rating must be between 1 and 5.';
  return null;
}

/** Validates a full signup/user-creation form. Returns an errors object (empty = valid). */
export function validateUserForm({ name, email, address, password }) {
  const errors = {};
  const nameErr = validateName(name);
  const emailErr = validateEmail(email);
  const addressErr = validateAddress(address);
  const passwordErr = validatePassword(password);
  if (nameErr) errors.name = nameErr;
  if (emailErr) errors.email = emailErr;
  if (addressErr) errors.address = addressErr;
  if (passwordErr) errors.password = passwordErr;
  return errors;
}

export function validateStoreForm({ name, email, address }) {
  const errors = {};
  const nameErr = validateName(name);
  const emailErr = validateEmail(email);
  const addressErr = validateAddress(address);
  if (nameErr) errors.name = nameErr;
  if (emailErr) errors.email = emailErr;
  if (addressErr) errors.address = addressErr;
  return errors;
}
