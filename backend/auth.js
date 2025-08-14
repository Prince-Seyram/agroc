const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('./db');
const router = express.Router();
const JWT_SECRET = "your_super_secret_jwt_key"; 


router.post('/register', async (req, res) => {
  const { name, email, password, city } = req.body;
  if (!name || !email || !password || !city) {
    return res.status(400).json({ success: false, error: "All fields required." });
  }
  try {
    
    const [existing] = await db.query("SELECT id FROM users WHERE email = ?", [email]);
    if (existing.length > 0) {
      return res.status(400).json({ success: false, error: "Email already taken." });
    }
    
    const password_hash = await bcrypt.hash(password, 10);
    
    const [result] = await db.query(
      "INSERT INTO users (name, email, password_hash, city) VALUES (?, ?, ?, ?)",
      [name, email, password_hash, city]
    );
    
    const user = {
      id: result.insertId,
      name,
      email,
      city
    };
    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email },
      JWT_SECRET,
      { expiresIn: '1d' }
    );
    
    return res.json({ success: true, message: "Registration successful.", token, user });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: "Registration failed." });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const [users] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
  const user = users[0];
  if (!user) return res.status(401).json({ error: "Invalid credentials." });

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) return res.status(401).json({ error: "Invalid credentials." });

  const token = jwt.sign(
    { id: user.id, name: user.name, email: user.email },
    JWT_SECRET, { expiresIn: '7d' }
  );
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, city: user.city } });
});

module.exports = router;