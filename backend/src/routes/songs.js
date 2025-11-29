const express = require('express')
const router = express.Router()
const db = require('../db')

// GET /api/songs - list latest songs
router.get('/', async (req, res) => {
  try {
    const { rows } = await db.query('SELECT id, title, artist_id, album_id, duration_seconds FROM songs ORDER BY created_at DESC LIMIT 50')
    res.json({ songs: rows })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
})

// GET /api/songs/:id - metadata only
router.get('/:id', async (req, res) => {
  try {
    const { rows } = await db.query('SELECT * FROM songs WHERE id = $1', [req.params.id])
    if (!rows[0]) return res.status(404).json({ error: 'Not found' })
    res.json({ song: rows[0] })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
})

module.exports = router
