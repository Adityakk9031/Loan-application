const express = require('express');
const router  = express.Router();
const pool    = require('../db');

// GET /api/summary — dashboard stats
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        COUNT(*)                                              AS total_applications,
        COALESCE(SUM(amount), 0)                             AS total_amount,
        COUNT(*) FILTER (WHERE status = 'pending')           AS pending_count,
        COUNT(*) FILTER (WHERE status = 'approved')          AS approved_count,
        COUNT(*) FILTER (WHERE status = 'rejected')          AS rejected_count
      FROM applications
    `);

    const row = result.rows[0];
    res.json({
      totalApplications: parseInt(row.total_applications, 10),
      totalAmount:       parseFloat(row.total_amount),
      byStatus: {
        pending:  parseInt(row.pending_count,  10),
        approved: parseInt(row.approved_count, 10),
        rejected: parseInt(row.rejected_count, 10),
      },
    });
  } catch (err) {
    console.error('GET /summary error:', err.message);
    res.status(500).json({ error: 'Failed to fetch summary' });
  }
});

module.exports = router;
