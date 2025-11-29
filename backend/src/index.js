const express = require('express')
const helmet = require('helmet')
const cors = require('cors')
const rateLimit = require('express-rate-limit')
const { port } = require('./config')
const health = require('./routes/health')
const auth = require('./routes/auth')
const artists = require('./routes/artists')
const albums = require('./routes/albums')
const songs = require('./routes/songs')
const playlists = require('./routes/playlists')
const admin = require('./routes/admin')
// background workers are started separately as a service/process (see docker-compose)

const app = express()

app.use(helmet())
app.use(cors())
app.use(express.json())

// basic rate limiter
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
})
app.use(limiter)

app.use('/api/health', health)
app.use('/api/auth', auth)
app.use('/api/artists', artists)
app.use('/api/albums', albums)
app.use('/api/songs', songs)
app.use('/api/playlists', playlists)
app.use('/api/admin', admin)

app.get('/', (req, res) => res.send('Black & White Music Backend'))

app.listen(port, () => console.log(`Server running on port ${port}`))
