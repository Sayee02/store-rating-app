const pool = require('../config/db');

const SORTABLE_COLUMNS = {
  name: 'name',
  email: 'email',
  address: 'address',
  role: 'role',
  created_at: 'created_at',
};

function resolveSort(sortBy, order) {
  const column = SORTABLE_COLUMNS[sortBy] || SORTABLE_COLUMNS.name;
  const direction = String(order).toLowerCase() === 'desc' ? 'DESC' : 'ASC';
  return { column, direction };
}

/**
 * GET /api/users
 * Admin-only. Server-side filters on name/email/address/role + sorting.
 * Query params: name, email, address, role, sortBy, order
 */
async function listUsers(req, res) {
  const { name = '', email = '', address = '', role = '' } = req.query;
  const { column, direction } = resolveSort(req.query.sortBy, req.query.order);

  try {
    const conditions = [];
    const values = [];
    let idx = 1;

    if (name) { conditions.push(`name ILIKE '%' || $${idx++} || '%'`); values.push(name); }
    if (email) { conditions.push(`email ILIKE '%' || $${idx++} || '%'`); values.push(email); }
    if (address) { conditions.push(`address ILIKE '%' || $${idx++} || '%'`); values.push(address); }
    if (role) { conditions.push(`role = $${idx++}`); values.push(role); }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const result = await pool.query(
      `SELECT id, name, email, address, role, created_at
       FROM users
       ${whereClause}
       ORDER BY ${column} ${direction}`,
      values
    );
    return res.json({ users: result.rows });
  } catch (err) {
    console.error('List users error:', err);
    return res.status(500).json({ message: 'Server error while fetching users.' });
  }
}

/**
 * GET /api/users/:id
 * Admin-only detail view. If the user is a STORE_OWNER, also returns their
 * store's rating metrics so the modal can display them inline.
 */
async function getUserById(req, res) {
  const { id } = req.params;
  try {
    const userResult = await pool.query(
      'SELECT id, name, email, address, role, created_at FROM users WHERE id = $1',
      [id]
    );
    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }
    const user = userResult.rows[0];

    let store = null;
    if (user.role === 'STORE_OWNER') {
      const storeResult = await pool.query(
        `SELECT s.id, s.name, s.email, s.address,
                COALESCE(ROUND(AVG(r.rating)::numeric, 2), 0) AS overall_rating,
                COUNT(r.id) AS rating_count
         FROM stores s
         LEFT JOIN ratings r ON r.store_id = s.id
         WHERE s.owner_id = $1
         GROUP BY s.id`,
        [id]
      );
      store = storeResult.rows[0] || null;
    }

    return res.json({ user, store });
  } catch (err) {
    console.error('Get user error:', err);
    return res.status(500).json({ message: 'Server error while fetching user.' });
  }
}

module.exports = { listUsers, getUserById };
