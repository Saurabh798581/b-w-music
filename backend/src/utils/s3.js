const { S3Client, PutObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3')
const { S3_ENDPOINT, S3_REGION, S3_BUCKET, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY } = process.env

// NOTE: This client is a placeholder. In production, configure credentials via environment or IAM roles.
const s3 = new S3Client({
  region: S3_REGION || 'us-east-1',
  credentials: AWS_ACCESS_KEY_ID && AWS_SECRET_ACCESS_KEY ? { accessKeyId: AWS_ACCESS_KEY_ID, secretAccessKey: AWS_SECRET_ACCESS_KEY } : undefined,
  endpoint: S3_ENDPOINT || undefined,
})

async function uploadBuffer(buffer, key, contentType) {
  const cmd = new PutObjectCommand({ Bucket: S3_BUCKET, Key: key, Body: buffer, ContentType: contentType })
  return s3.send(cmd)
}

// Generate signed URLs should be implemented with @aws-sdk/s3-request-presigner or server-side signed URLs
module.exports = { s3, uploadBuffer }
