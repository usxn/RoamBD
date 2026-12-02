const express = require('express');
const router = express.Router();
const db = require('./connection');

// 1. READ: Fetch all active destinations
router.get('/api/destinations', (req, res) => {
  const query = 'SELECT * FROM destinations WHERE is_active = 1 ORDER BY id DESC';
  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// 2. CREATE: Add a new destination (Admin Desk)
router.post('/api/destinations', (req, res) => {
  const { title, district, category, image_url, description } = req.body;
  const query = `
    INSERT INTO destinations (title, district, category, image_url, description, subtitle)
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  db.query(query, [title, district, category, image_url, description, `${district} • Curated Spot`], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ id: result.insertId, message: 'Destination created' });
  });
});

// 3. UPDATE: Edit destination details (Admin Desk)
router.put('/api/destinations/:id', (req, res) => {
  const { title, district, category, rating, description } = req.body;
  const query = `
    UPDATE destinations
    SET title = ?, district = ?, category = ?, rating = ?, description = ?
    WHERE id = ?
  `;
  db.query(query, [title, district, category, rating, description, req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Destination updated' });
  });
});

// 4. DELETE (Soft Delete): Archive destination
router.delete('/api/destinations/:id', (req, res) => {
  const query = 'UPDATE destinations SET is_active = 0 WHERE id = ?';
  db.query(query, [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Destination removed' });
  });
});

// 5. READ & CREATE: Community Field Notes & Guide Reviews
router.get('/api/field-notes', (req, res) => {
  db.query('SELECT * FROM field_notes ORDER BY created_at DESC LIMIT 15', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

router.post('/api/field-notes', (req, res) => {
  const { author_name, author_role, region, content } = req.body;
  const query = 'INSERT INTO field_notes (author_name, author_role, region, content) VALUES (?, ?, ?, ?)';
  db.query(query, [author_name, author_role, region, content], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ id: result.insertId, message: 'Field note saved' });
  });
});

// 6. AUTH REGISTER: Save new user account into FreeDB MySQL `users` table
router.post('/api/register', (req, res) => {
  const { full_name, email, password, phone, role } = req.body;
  const safeRole = role === 'guide' ? 'guide' : 'tourist';
  const query = 'INSERT INTO users (full_name, email, password, phone, role) VALUES (?, ?, ?, ?, ?)';
  db.query(query, [full_name, email, password, phone, safeRole], (err, result) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ error: 'An account with this email already exists.' });
      }
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json({ id: result.insertId, full_name, email, phone, role: safeRole });
  });
});

// 7. AUTH LOGIN: Verify credentials against FreeDB MySQL `users` table
router.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const query = 'SELECT id, full_name, email, phone, role FROM users WHERE email = ? AND password = ? LIMIT 1';
  db.query(query, [email, password], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!results || results.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    res.json(results[0]);
  });
});

module.exports = router;