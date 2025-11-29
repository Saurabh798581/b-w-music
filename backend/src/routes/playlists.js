const express = require('express')
const router = express.Router()
const db = require('../db')

// GET /api/playlists?user_id=...
router.get('/', async (req, res) => {
  try {
    const { user_id } = req.query
    let rows
    if (user_id) {
      const result = await db.query('SELECT * FROM playlists WHERE user_id = $1 ORDER BY created_at DESC', [user_id])
      rows = result.rows
    } else {
      const result = await db.query('SELECT id, title, is_public, created_at FROM playlists WHERE is_public = true ORDER BY created_at DESC LIMIT 50')
      rows = result.rows
    }
    res.json({ playlists: rows })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
})

// GET /api/playlists/:id
router.get('/:id', async (req, res) => {
  try {
    const p = await db.query('SELECT * FROM playlists WHERE id = $1', [req.params.id])
    if (!p.rows[0]) return res.status(404).json({ error: 'Not found' })
    const items = await db.query('SELECT pi.position, s.* FROM playlist_items pi JOIN songs s ON pi.song_id = s.id WHERE pi.playlist_id = $1 ORDER BY pi.position', [req.params.id])
    res.json({ playlist: p.rows[0], items: items.rows })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
})

module.exports = router
