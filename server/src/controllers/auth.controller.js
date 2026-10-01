import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { pool } from '../config/db.js'

function makeToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' })
}

export async function register(req, res) {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' })
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' })
    }

    const existing = await pool.query('select id from users where email = $1', [email])
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'This email is already registered' })
    }

    const passwordHash = await bcrypt.hash(password, 10)
    const result = await pool.query(
      'insert into users (email, password_hash) values ($1, $2) returning id, email',
      [email, passwordHash]
    )

    const user = result.rows[0]
    res.status(201).json({ token: makeToken(user.id), user })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' })
    }

    const result = await pool.query(
      'select id, email, password_hash from users where email = $1',
      [email]
    )
    const user = result.rows[0]

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: 'Wrong email or password' })
    }

    res.json({ token: makeToken(user.id), user: { id: user.id, email: user.email } })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}