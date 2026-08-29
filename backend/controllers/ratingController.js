const pool = require('../config/db');

/**
 * POST /api/ratings/:storeId
 * NORMAL_USER submits a new rating or modifies their existing one.
 * Relies on the UNIQUE(user_id, store_id) constraint for a clean upsert.
 */
async function submitOrUpdateRating(req, res) {
  const { storeId } = req.params;
  const { rating } = req.body;
  const userId = req.user.id;

  try {
    const storeCheck = await pool.query('SELECT id FROM stores WHERE id = $1', [storeId]);
    if (storeCheck.rows.length === 0) {
      return res.status(404).json({ message: 'Store not found.' });
    }

    const result = await pool.query(
      `INSERT INTO ratings (user_id, store_id, rating)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, store_id)
       DO UPDATE SET rating = EXCLUDED.rating, updated_at = NOW()
       RETURNING id, user_id, store_id, rating, created_at, updated_at`,
      [userId, storeId, rating]
    );

    return res.status(200).json({ rating: result.rows[0] });
  } catch (err) {
    console.error('Submit rating error:', err);
    return res.status(500).json({ message: 'Server error while submitting rating.' });
  }
}

module.exports = { submitOrUpdateRating };
