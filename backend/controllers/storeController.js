const pool = require('../config/db');

const SORTABLE_COLUMNS = {
  name: 's.name',
  email: 's.email',
  address: 's.address',
  overall_rating: 'overall_rating',
};

function resolveSort(sortBy, order) {
  const column = SORTABLE_COLUMNS[sortBy] || SORTABLE_COLUMNS.name;
  const direction = String(order).toLowerCase() === 'desc' ? 'DESC' : 'ASC';
  return { column, direction };
}

/**
 * GET /api/stores
 * Available to NORMAL_USER (and others) — lists all stores with:
 *   - overall average rating (aggregated from `ratings`)
 *   - the requesting user's own previously submitted rating, if any
 * Supports ?search= (matches name OR address), ?sortBy=, ?order=
 */
async function listStores(req, res) {
  const { search = '' } = req.query;
  const { column, direction } = resolveSort(req.query.sortBy, req.query.order);
  const requestingUserId = req.user ? req.user.id : null;

  try {
    const result = await pool.query(
      `SELECT
          s.id,
          s.name,
          s.email,
          s.address,
          COALESCE(ROUND(AVG(r.rating)::numeric, 2), 0)   AS overall_rating,
          COUNT(r.id)                                      AS rating_count,
          ur.rating                                        AS user_rating
       FROM stores s
       LEFT JOIN ratings r ON r.store_id = s.id
       LEFT JOIN ratings ur ON ur.store_id = s.id AND ur.user_id = $1
       WHERE ($2 = '' OR s.name ILIKE '%' || $2 || '%' OR s.address ILIKE '%' || $2 || '%')
       GROUP BY s.id, ur.rating
       ORDER BY ${column} ${direction}`,
      [requestingUserId, search.trim()]
    );
    return res.json({ stores: result.rows });
  } catch (err) {
    console.error('List stores error:', err);
    return res.status(500).json({ message: 'Server error while fetching stores.' });
  }
}

/**
 * GET /api/stores/:id
 * Store detail including aggregated rating — used by admin's user-detail modal
 * (when the user is a STORE_OWNER) and by the Store Owner's own dashboard.
 */
async function getStoreById(req, res) {
  const { id } = req.params;
  try {
    const storeResult = await pool.query(
      `SELECT
          s.id, s.name, s.email, s.address, s.owner_id,
          COALESCE(ROUND(AVG(r.rating)::numeric, 2), 0) AS overall_rating,
          COUNT(r.id) AS rating_count
       FROM stores s
       LEFT JOIN ratings r ON r.store_id = s.id
       WHERE s.id = $1
       GROUP BY s.id`,
      [id]
    );
    if (storeResult.rows.length === 0) {
      return res.status(404).json({ message: 'Store not found.' });
    }
    return res.json({ store: storeResult.rows[0] });
  } catch (err) {
    console.error('Get store error:', err);
    return res.status(500).json({ message: 'Server error while fetching store.' });
  }
}

/**
 * GET /api/stores/:id/raters
 * Store Owner's "activity feed" — every normal user who rated their store.
 */
async function getStoreRaters(req, res) {
  const { id } = req.params;

  try {
    // Ownership check: a STORE_OWNER may only view raters for their own store.
    if (req.user.role === 'STORE_OWNER') {
      const ownsStore = await pool.query('SELECT id FROM stores WHERE id = $1 AND owner_id = $2', [id, req.user.id]);
      if (ownsStore.rows.length === 0) {
        return res.status(403).json({ message: 'You do not own this store.' });
      }
    }

    const result = await pool.query(
      `SELECT u.id AS user_id, u.name, u.email, r.rating, r.created_at, r.updated_at
       FROM ratings r
       JOIN users u ON u.id = r.user_id
       WHERE r.store_id = $1
       ORDER BY r.updated_at DESC`,
      [id]
    );
    return res.json({ raters: result.rows });
  } catch (err) {
    console.error('Get store raters error:', err);
    return res.status(500).json({ message: 'Server error while fetching raters.' });
  }
}

/**
 * GET /api/stores/mine
 * Convenience endpoint: resolves the logged-in Store Owner's own store.
 */
async function getMyStore(req, res) {
  try {
    const result = await pool.query(
      `SELECT s.id, s.name, s.email, s.address,
              COALESCE(ROUND(AVG(r.rating)::numeric, 2), 0) AS overall_rating,
              COUNT(r.id) AS rating_count
       FROM stores s
       LEFT JOIN ratings r ON r.store_id = s.id
       WHERE s.owner_id = $1
       GROUP BY s.id`,
      [req.user.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'No store is linked to this owner account yet.' });
    }
    return res.json({ store: result.rows[0] });
  } catch (err) {
    console.error('Get my store error:', err);
    return res.status(500).json({ message: 'Server error while fetching your store.' });
  }
}

/**
 * POST /api/stores
 * Admin-only: register a new store, optionally linked to an existing
 * STORE_OWNER user account via ownerId.
 */
async function createStore(req, res) {
  const { name, email, address, ownerId } = req.body;
  try {
    if (ownerId) {
      const ownerCheck = await pool.query('SELECT id, role FROM users WHERE id = $1', [ownerId]);
      if (ownerCheck.rows.length === 0) {
        return res.status(400).json({ message: 'Provided ownerId does not exist.' });
      }
      if (ownerCheck.rows[0].role !== 'STORE_OWNER') {
        return res.status(400).json({ message: 'Linked owner must have the STORE_OWNER role.' });
      }
    }

    const existing = await pool.query('SELECT id FROM stores WHERE email = $1', [email.toLowerCase()]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: 'A store with this email already exists.' });
    }

    const result = await pool.query(
      `INSERT INTO stores (name, email, address, owner_id)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, address, owner_id, created_at`,
      [name.trim(), email.toLowerCase().trim(), address ? address.trim() : '', ownerId || null]
    );
    return res.status(201).json({ store: result.rows[0] });
  } catch (err) {
    console.error('Create store error:', err);
    return res.status(500).json({ message: 'Server error while creating store.' });
  }
}

module.exports = { listStores, getStoreById, getStoreRaters, getMyStore, createStore };
