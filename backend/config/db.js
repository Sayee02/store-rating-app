const { Pool } = require('pg');
require('dotenv').config();

// Single shared connection pool. All controllers query through this.
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

pool.on('error', (err) => {
  // Unexpected error on idle client — log and let the process manager restart if needed.
  console.error('Unexpected PostgreSQL pool error:', err);
});

module.exports = pool;
