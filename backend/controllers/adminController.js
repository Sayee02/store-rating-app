const bcrypt = require('bcrypt');
const pool = require('../config/db');

const SALT_ROUNDS = 10;
const VALID_ROLES = ['ADMIN', 'NORMAL_USER', 'STORE_OWNER'];

/**
 * GET /api/admin/dashboard
 * Aggregate counters shown as dashboard metric cards.
 */
async function getDashboardMetrics(req, res) {
  try {
    const [usersCount, storesCount, ratingsCount] = await Promise.all([
      pool.query('SELECT COUNT(*)::int AS count FROM users'),
      pool.query('SELECT COUNT(*)::int AS count FROM stores'),
      pool.query('SELECT COUNT(*)::int AS count FROM ratings'),
    ]);

    return res.json({
      totalUsers: usersCount.rows[0].count,
      totalStores: storesCount.rows[0].count,
      totalRatings: ratingsCount.rows[0].count,
    });
  } catch (err) {
    console.error('Dashboard metrics error:', err);
    return res.status(500).json({ message: 'Server error while fetching dashboard metrics.' });
  }
}

/**
 * POST /api/admin/users
 * Admin creates a user of ANY role (Normal User, Admin, or Store Owner).
 * Body: { name, email, password, address, role }
 */
async function createUser(req, res) {
  const { name, email, password, address, role = 'NORMAL_USER' } = req.body;

  if (!VALID_ROLES.includes(role)) {
    return res.status(400).json({ message: `Role must be one of: ${VALID_ROLES.join(', ')}` });
  }

  try {
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email.toLowerCase()]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash, address, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, email, address, role, created_at`,
      [name.trim(), email.toLowerCase().trim(), passwordHash, address ? address.trim() : '', role]
    );

    return res.status(201).json({ user: result.rows[0] });
  } catch (err) {
    console.error('Admin create user error:', err);
    return res.status(500).json({ message: 'Server error while creating user.' });
  }
}

module.exports = { getDashboardMetrics, createUser };
