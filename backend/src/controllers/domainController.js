const { pool } = require('../config/db');

async function getDomains(req, res) {
  try {
    const [domains] = await pool.execute(`SELECT * FROM domains ORDER BY domain_id ASC`);
    return res.json({ success: true, domains });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

module.exports = {
  getDomains,
};
