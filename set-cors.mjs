import { Storage } from '@google-cloud/storage'

const storage = new Storage({ projectId: 'ds-edu-d1cf4' })
const bucket = storage.bucket('ds-edu-d1cf4.firebasestorage.app')

await bucket.setCorsConfiguration([
  {
    origin: ['http://localhost:5173', 'https://djnsc.com'],
    method: ['GET', 'POST', 'PUT', 'DELETE', 'HEAD'],
    maxAgeSeconds: 3600,
    responseHeader: [
      'Content-Type',
      'Authorization',
      'Content-Length',
      'User-Agent',
      'x-goog-resumable',
    ],
  },
])

console.log('CORS 설정 완료')
