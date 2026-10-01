import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { pool } from './config/db.js'
import authRoutes from './routes/auth.routes.js'
import { requireAuth } from './middleware/auth.js'

const app = express()
app.use(cors())
app.use(express.json())

app.get('/api/health', (req, res) => {
  res.json({ status: 'Aarambh server is running' })
})

app.get('/api/db-test', async (req, res) => {
  try {
    const result = await pool.query('select now()')
    res.json({ connected: true, time: result.rows[0].now })
  } catch (err) {
    res.status(500).json({ connected: false, error: err.message })
  }
})

app.use('/api/auth', authRoutes)

// Temporary route to test the token
app.get('/api/me', requireAuth, (req, res) => {
  res.json({ message: 'You are logged in', userId: req.user.id })
})

app.listen(process.env.PORT || 5000, () =>
  console.log('Server on http://localhost:5000')
)