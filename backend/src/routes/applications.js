const express = require('express');
const router  = express.Router();
const pool    = require('../db');
const { validateApplication, validateStatus } = require('../middleware/validate');

// POST /api/applications — submit a new loan application
router.post('/', validateApplication, async (req, res) => {
  const { name, mobile, amount, purpose, language } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO applications (name, mobile, amount, purpose, language)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [name.trim(), mobile.trim(), parseFloat(amount), purpose.trim(), language]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('POST /applications error:', err.message);
    res.status(500).json({ error: 'Failed to create application' });
  }
});

// GET /api/applications — list all, latest first, optional ?status= filter + search
router.get('/', async (req, res) => {
  const { status, search } = req.query;
  const VALID_STATUSES = ['pending', 'approved', 'rejected'];

  const params  = [];
  const clauses = [];

  if (status) {
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        error: 'Invalid status filter',
        details: [`status must be one of: ${VALID_STATUSES.join(', ')}`],
      });
    }
    params.push(status);
    clauses.push(`status = $${params.length}`);
  }

  if (search && search.trim()) {
    params.push(`%${search.trim()}%`);
    clauses.push(`(name ILIKE $${params.length} OR mobile ILIKE $${params.length})`);
  }

  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';

  try {
    const result = await pool.query(
      `SELECT * FROM applications ${where} ORDER BY created_at DESC`,
      params
    );
    res.json(result.rows);
  } catch (err) {
    console.error('GET /applications error:', err.message);
    res.status(500).json({ error: 'Failed to fetch applications' });
  }
});

// PATCH /api/applications/:id/status — update application status
router.patch('/:id/status', validateStatus, async (req, res) => {
  const { id }     = req.params;
  const { status } = req.body;

  try {
    const result = await pool.query(
      `UPDATE applications SET status = $1 WHERE id = $2 RETURNING *`,
      [status, id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Application not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('PATCH /applications/:id/status error:', err.message);
    res.status(500).json({ error: 'Failed to update status' });
  }
});

module.exports = router;
