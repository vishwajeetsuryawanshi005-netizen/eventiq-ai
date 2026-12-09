import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import eventRoutes from './routes/eventRoutes.js'

dotenv.config()

const app = express()
const port = Number(process.env.PORT) || 3001
const clientBuildPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../client/dist')

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }))
app.use(express.json({ limit: '100kb' }))
app.get('/api/health', (_request, response) => response.json({ status: 'ok' }))
app.use('/api/events', eventRoutes)
app.use(express.static(clientBuildPath))
app.use((error, _request, response, _next) => {
  console.error('Event planning request failed:', error.message)
  response.status(502).json({ error: `Event plan generation failed: ${error.message}` })
})

app.listen(port, () => {
  console.log(`EVENTIQ AI server listening at http://localhost:${port}`)
})
