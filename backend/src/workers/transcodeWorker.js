const path = require('path')
const fs = require('fs/promises')
const os = require('os')
const { Worker, QueueScheduler } = require('bullmq')
const { S3Client, GetObjectCommand } = require('@aws-sdk/client-s3')
const ffmpeg = require('fluent-ffmpeg')
const stream = require('stream')
const { promisify } = require('util')
const pipeline = promisify(stream.pipeline)
const db = require('../db')
const { s3 } = require('../utils/s3')
const ffprobe = (file) => new Promise((resolve, reject) => ffmpeg.ffprobe(file, (err, info) => err ? reject(err) : resolve(info)))

const REDIS_URL = process.env.REDIS_URL || null
const queueName = 'transcode'

// Ensure a QueueScheduler is running (required for delayed/retry)
new QueueScheduler(queueName, { connection: REDIS_URL ? { url: REDIS_URL } : undefined })

async function downloadFromS3(key, outPath) {
  const bucket = process.env.S3_BUCKET
  const cmd = new GetObjectCommand({ Bucket: bucket, Key: key })
  const res = await s3.send(cmd)
  const bodyStream = res.Body
  await pipeline(bodyStream, require('fs').createWriteStream(outPath))
}

async function uploadDirToS3(dirPath, s3BaseKey) {
  const files = await fs.readdir(dirPath)
  const uploaded = {}
  for (const f of files) {
    const full = path.join(dirPath, f)
    const stat = await fs.stat(full)
    if (!stat.isFile()) continue
    const buf = await fs.readFile(full)
    const key = `${s3BaseKey}/${f}`
    await require('../utils/s3').uploadBuffer(buf, key, 'application/octet-stream')
    uploaded[f] = key
  }
  return uploaded
}

async function generateHLS(inputPath, outDir, variant) {
  // variant: { bitrate: '128k', name: '128k' }
  await fs.mkdir(outDir, { recursive: true })
  const playlist = path.join(outDir, `${variant.name}.m3u8`)
  return new Promise((resolve, reject) => {
    ffmpeg(inputPath)
      .noVideo()
      .audioCodec('aac')
      .audioBitrate(variant.bitrate.replace('k',''))
      .format('hls')
      .outputOptions([
        '-hls_time 10',
        '-hls_playlist_type vod',
        `-hls_segment_filename ${path.join(outDir, variant.name + '-%03d.ts')}`
      ])
      .output(playlist)
      .on('end', () => resolve(playlist))
      .on('error', (err) => reject(err))
      .run()
  })
}

async function processJob(job) {
  const { origKey, songId } = job.data
  const tmp = path.join(os.tmpdir(), `bw-job-${songId}`)
  await fs.mkdir(tmp, { recursive: true })
  const inputPath = path.join(tmp, 'input')

  await downloadFromS3(origKey, inputPath)

  // extract duration using ffprobe
  let durationSeconds = null
  try {
    const info = await ffprobe(inputPath)
    if (info && info.format && info.format.duration) {
      durationSeconds = Math.round(info.format.duration)
    }
  } catch (e) {
    console.warn('ffprobe failed to get duration', e.message)
  }

  const variants = [
    { bitrate: '320k', name: '320k' },
    { bitrate: '192k', name: '192k' },
    { bitrate: '128k', name: '128k' },
  ]

  // generate HLS per variant
  for (const v of variants) {
    await generateHLS(inputPath, tmp, v)
  }

  // upload all files in tmp to S3 under hls/<songId>
  const s3Base = `hls/${songId}`
  const uploaded = await uploadDirToS3(tmp, s3Base)

  // create master playlist referencing variants
  const masterLines = ['#EXTM3U']
  // approximate BANDWIDTH values
  const bwMap = { '320k': 256000, '192k': 192000, '128k': 128000 }
  for (const v of variants) {
    const uri = `${s3Base}/${v.name}.m3u8`
    masterLines.push(`#EXT-X-STREAM-INF:BANDWIDTH=${bwMap[v.name]}`)
    masterLines.push(uri)
  }
  const masterContent = masterLines.join('\n')
  const masterKey = `${s3Base}/master.m3u8`
  await require('../utils/s3').uploadBuffer(Buffer.from(masterContent), masterKey, 'application/vnd.apple.mpegurl')

  // update DB
  const bitrate_options = {}
  for (const v of variants) {
    bitrate_options[v.name] = `${s3Base}/${v.name}.m3u8`
  }

  await db.query(
    `UPDATE songs SET hls_key=$1, bitrate_options=$2, duration_seconds=$3, metadata = COALESCE(metadata, '{}'::jsonb) || $4 WHERE id = $5`,
    [masterKey, JSON.stringify(bitrate_options), durationSeconds, JSON.stringify({ status: 'ready' }), songId]
  )

  // cleanup
  try { await fs.rm(tmp, { recursive: true, force: true }) } catch (e) {}
}

// start worker
const worker = new Worker(queueName, async (job) => {
  try {
    await processJob(job)
    return { ok: true }
  } catch (err) {
    console.error('Transcode job failed', err)
    // mark song metadata as failed
    try {
      const songId = job.data.songId
      if (songId) await db.query("UPDATE songs SET metadata = COALESCE(metadata, '{}'::jsonb) || $1 WHERE id = $2", [JSON.stringify({ status: 'failed', error: err.message }), songId])
    } catch (e) {}
    throw err
  }
}, { connection: REDIS_URL ? { url: REDIS_URL } : undefined })

worker.on('failed', (job, err) => console.error('Job failed', job.id, err))

console.log('Transcode worker started')

module.exports = { }
