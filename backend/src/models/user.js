const db = require('../db')

async function createUser(email, password_hash, display_name) {
  const { rows } = await db.query('INSERT INTO users (email, password_hash, display_name) VALUES ($1,$2,$3) RETURNING id, email, display_name, created_at', [email, password_hash, display_name])
  return rows[0]
}

async function findUserByEmail(email) {
  const { rows } = await db.query('SELECT * FROM users WHERE email = $1', [email])
  return rows[0]
}

async function findUserById(id) {
  const { rows } = await db.query('SELECT id, email, display_name, is_admin, created_at FROM users WHERE id = $1', [id])
  return rows[0]
}

module.exports = { createUser, findUserByEmail, findUserById }
