const express = require('express')
const router = express.Router()
const db = require('../db')

// GET /api/artists
router.get('/', async (req, res) => {
  try {
    const { rows } = await db.query('SELECT id, name, metadata FROM artists ORDER BY name LIMIT 100')
    res.json({ artists: rows })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
})

// GET /api/artists/:id
router.get('/:id', async (req, res) => {
  try {
    const { rows } = await db.query('SELECT * FROM artists WHERE id = $1', [req.params.id])
    if (!rows[0]) return res.status(404).json({ error: 'Not found' })
    res.json({ artist: rows[0] })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
})

module.exports = router
