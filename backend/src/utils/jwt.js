const jwt = require('jsonwebtoken')
const { accessTokenSecret, refreshTokenSecret, accessTokenExpiresIn, refreshTokenExpiresIn } = require('../config')

function signAccessToken(payload) {
  return jwt.sign(payload, accessTokenSecret, { expiresIn: accessTokenExpiresIn })
}

function signRefreshToken(payload) {
  return jwt.sign(payload, refreshTokenSecret, { expiresIn: refreshTokenExpiresIn })
}

function verifyAccessToken(token) {
  return jwt.verify(token, accessTokenSecret)
}

function verifyRefreshToken(token) {
  return jwt.verify(token, refreshTokenSecret)
}

module.exports = { signAccessToken, signRefreshToken, verifyAccessToken, verifyRefreshToken }
