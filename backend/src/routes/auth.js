const express = require('express')
const router = express.Router()
const Joi = require('joi')
const db = require('../db')
const { hashPassword, comparePassword } = require('../utils/hash')
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require('../utils/jwt')
const { refreshTokenExpiresIn } = require('../config')

const signupSchema = Joi.object({ email: Joi.string().email().required(), password: Joi.string().min(8).required(), display_name: Joi.string().max(100).allow('', null) })
const loginSchema = Joi.object({ email: Joi.string().email().required(), password: Joi.string().required() })

// POST /api/auth/signup
router.post('/signup', async (req, res) => {
  const { error, value } = signupSchema.validate(req.body)
  if (error) return res.status(400).json({ error: error.message })

  const { email, password, display_name } = value
  try {
    const password_hash = await hashPassword(password)
    const result = await db.query('INSERT INTO users (email, password_hash, display_name) VALUES ($1,$2,$3) RETURNING id, email, display_name, created_at', [email, password_hash, display_name])
    const user = result.rows[0]
    return res.status(201).json({ user })
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'Email already registered' })
    console.error(err)
    return res.status(500).json({ error: 'Server error' })
  }
})

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { error, value } = loginSchema.validate(req.body)
  if (error) return res.status(400).json({ error: error.message })

  const { email, password } = value
  try {
    const result = await db.query('SELECT id, password_hash FROM users WHERE email = $1', [email])
    const user = result.rows[0]
    if (!user) return res.status(401).json({ error: 'Invalid credentials' })

    const ok = await comparePassword(password, user.password_hash)
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' })

    const accessToken = signAccessToken({ sub: user.id })
    const refreshToken = signRefreshToken({ sub: user.id })

    // store refresh token in DB with expiry
    const expires_at = new Date(Date.now() + 1000 * 60 * 60 * 24 * 30) // approx 30 days
    await db.query('INSERT INTO refresh_tokens (user_id, token, user_agent, ip, expires_at) VALUES ($1,$2,$3,$4,$5)', [user.id, refreshToken, req.headers['user-agent'] || null, req.ip, expires_at])

    return res.json({ accessToken, refreshToken })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Server error' })
  }
})

// POST /api/auth/token - rotate refresh token
router.post('/token', async (req, res) => {
  const { refreshToken } = req.body
  if (!refreshToken) return res.status(400).json({ error: 'Missing refresh token' })

  try {
    const payload = verifyRefreshToken(refreshToken)
    // verify stored token exists and not revoked
    const rt = await db.query('SELECT id, revoked FROM refresh_tokens WHERE token = $1', [refreshToken])
    const row = rt.rows[0]
    if (!row || row.revoked) return res.status(401).json({ error: 'Invalid refresh token' })

    // rotate: revoke old token and create a new one
    await db.query('UPDATE refresh_tokens SET revoked = true WHERE id = $1', [row.id])
    const newRefreshToken = signRefreshToken({ sub: payload.sub })
    const expires_at = new Date(Date.now() + 1000 * 60 * 60 * 24 * 30)
    await db.query('INSERT INTO refresh_tokens (user_id, token, user_agent, ip, expires_at) VALUES ($1,$2,$3,$4,$5)', [payload.sub, newRefreshToken, req.headers['user-agent'] || null, req.ip, expires_at])

    const newAccessToken = signAccessToken({ sub: payload.sub })
    return res.json({ accessToken: newAccessToken, refreshToken: newRefreshToken })
  } catch (err) {
    console.error(err)
    return res.status(401).json({ error: 'Invalid or expired refresh token' })
  }
})

// POST /api/auth/logout
router.post('/logout', async (req, res) => {
  const { refreshToken } = req.body
  if (!refreshToken) return res.status(400).json({ error: 'Missing refresh token' })
  try {
    await db.query('UPDATE refresh_tokens SET revoked = true WHERE token = $1', [refreshToken])
    return res.json({ ok: true })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Server error' })
  }
})

module.exports = router
