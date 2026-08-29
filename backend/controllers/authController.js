const bcrypt = require('bcrypt');
const pool = require('../config/db');
const { signToken } = require('../utils/jwt');
const { validatePassword } = require('../utils/validators');

const SALT_ROUNDS = 10;

/**
 * POST /api/auth/signup
 * Public registration — always creates a NORMAL_USER account.
 * (Admin-created users of any role go through /api/admin/users instead.)
 */
async function signup(req, res) {
  const { name, email, address, password } = req.body;
  try {
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email.toLowerCase()]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash, address, role)
       VALUES ($1, $2, $3, $4, 'NORMAL_USER')
       RETURNING id, name, email, address, role, created_at`,
      [name.trim(), email.toLowerCase().trim(), passwordHash, address ? address.trim() : '']
    );

    const user = result.rows[0];
    const token = signToken({ id: user.id, role: user.role, name: user.name, email: user.email });
    return res.status(201).json({ token, user });
  } catch (err) {
    console.error('Signup error:', err);
    return res.status(500).json({ message: 'Server error during signup.' });
  }
}

/**
 * POST /api/auth/login
 * Single entry point for ALL roles. The JWT payload's `role` claim is what
 * the frontend uses to route to the correct dashboard after login.
 */
async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  try {
    const result = await pool.query(
      'SELECT id, name, email, password_hash, address, role FROM users WHERE email = $1',
      [email.toLowerCase().trim()]
    );
    if (result.rows.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const user = result.rows[0];
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signToken({ id: user.id, role: user.role, name: user.name, email: user.email });
    delete user.password_hash;
    return res.json({ token, user });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ message: 'Server error during login.' });
  }
}

/**
 * PUT /api/auth/password
 * Logged-in user (any role) updates their own password.
 */
async function updateOwnPassword(req, res) {
  const { currentPassword, newPassword } = req.body;
  const userId = req.user.id;

  const passwordErr = validatePassword(newPassword);
  if (passwordErr) {
    return res.status(400).json({ message: 'Validation failed.', errors: { newPassword: passwordErr } });
  }

  try {
    const result = await pool.query('SELECT password_hash FROM users WHERE id = $1', [userId]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const match = await bcrypt.compare(currentPassword || '', result.rows[0].password_hash);
    if (!match) {
      return res.status(401).json({ message: 'Current password is incorrect.' });
    }

    const newHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
    await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [newHash, userId]);
    return res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    console.error('Password update error:', err);
    return res.status(500).json({ message: 'Server error while updating password.' });
  }
}

/** GET /api/auth/me — returns the current authenticated user's profile. */
async function getProfile(req, res) {
  try {
    const result = await pool.query(
      'SELECT id, name, email, address, role, created_at FROM users WHERE id = $1',
      [req.user.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }
    return res.json({ user: result.rows[0] });
  } catch (err) {
    console.error('Get profile error:', err);
    return res.status(500).json({ message: 'Server error.' });
  }
}

module.exports = { signup, login, updateOwnPassword, getProfile };
