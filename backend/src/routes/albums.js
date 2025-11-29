const express = require('express')
const router = express.Router()
const db = require('../db')

// GET /api/albums
router.get('/', async (req, res) => {
  try {
    const { rows } = await db.query('SELECT id, title, artist_id, release_date FROM albums ORDER BY release_date DESC LIMIT 50')
    res.json({ albums: rows })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
})

// GET /api/albums/:id
router.get('/:id', async (req, res) => {
  try {
    const { rows } = await db.query('SELECT * FROM albums WHERE id = $1', [req.params.id])
    if (!rows[0]) return res.status(404).json({ error: 'Not found' })
    res.json({ album: rows[0] })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
})

module.exports = router
