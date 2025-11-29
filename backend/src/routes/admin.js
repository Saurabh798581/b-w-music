const express = require('express')
const router = express.Router()
const multer = require('multer')
const path = require('path')
const fs = require('fs/promises')
const { uploadBuffer } = require('../utils/s3')
const { Queue } = require('bullmq')
const db = require('../db')
const authenticate = require('../middleware/auth')

// store uploads temporarily
const uploadDir = path.join(require('os').tmpdir(), 'bw_uploads')
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    try { await fs.mkdir(uploadDir, { recursive: true }) } catch (e) {}
    cb(null, uploadDir)
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random()*1e6)
    cb(null, `${unique}-${file.originalname}`)
  }
})
const upload = multer({ storage })

const REDIS_URL = process.env.REDIS_URL || null
const queue = new Queue('transcode', REDIS_URL ? { connection: { url: REDIS_URL } } : undefined)

// POST /api/admin/upload
router.post('/upload', authenticate, upload.fields([{ name: 'audio', maxCount: 1 }, { name: 'cover', maxCount: 1 }]), async (req, res) => {
  try {
    // check admin
    const userId = req.user && req.user.id
    if (!userId) return res.status(401).json({ error: 'Unauthorized' })
    const { rows } = await db.query('SELECT is_admin FROM users WHERE id = $1', [userId])
    if (!rows[0] || !rows[0].is_admin) return res.status(403).json({ error: 'Forbidden' })

    const audioFile = req.files['audio'] && req.files['audio'][0]
    if (!audioFile) return res.status(400).json({ error: 'Missing audio file' })
    const coverFile = req.files['cover'] && req.files['cover'][0]

    const { title, artist } = req.body


    // upload original and cover to S3, then enqueue a transcode job
    const uploads = {}
    const origBuf = await fs.readFile(audioFile.path)
    const origKey = `audio/originals/${path.basename(audioFile.filename)}`
    await uploadBuffer(origBuf, origKey, audioFile.mimetype)
    uploads.original = origKey

    let coverKey = null
    if (coverFile) {
      const coverBuf = await fs.readFile(coverFile.path)
      coverKey = `covers/${path.basename(coverFile.filename)}`
      await uploadBuffer(coverBuf, coverKey, coverFile.mimetype)
    }

    // save metadata to DB with processing status
    const insert = await db.query(
      `INSERT INTO songs (album_id, artist_id, title, duration_seconds, s3_key, bitrate_options, cover_s3_key, metadata)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id`,
      [null, null, title || path.basename(audioFile.originalname), null, uploads.original, JSON.stringify({}), coverKey, JSON.stringify({ uploaded_by: userId, artist_name: artist || null, status: 'processing' })]
    )
    const songId = insert.rows[0].id

    // enqueue transcode job
    const job = await queue.add('transcode', { origKey, songId })

    // cleanup temp files
    try { await fs.unlink(audioFile.path) } catch (e) {}
    if (coverFile) try { await fs.unlink(coverFile.path) } catch (e) {}

    return res.json({ ok: true, songId, jobId: job.id })
  } catch (err) {
    console.error('Admin upload error', err)
    return res.status(500).json({ error: 'Upload failed', detail: err.message })
  }
})

// GET /api/admin/jobs/:id - job status and song metadata
router.get('/jobs/:id', authenticate, async (req, res) => {
  try {
    const jobId = req.params.id
    const job = await queue.getJob(jobId)
    if (!job) return res.status(404).json({ error: 'Job not found' })
    const state = await job.getState()
    const data = job.data || {}
    const songId = data.songId
    let song = null
    if (songId) {
      const { rows } = await db.query('SELECT * FROM songs WHERE id = $1', [songId])
      song = rows[0] || null
    }
    return res.json({ ok: true, job: { id: job.id, state, data }, song })
  } catch (err) {
    console.error('Job status error', err)
    return res.status(500).json({ error: 'Failed to get job status' })
  }
})

module.exports = router

