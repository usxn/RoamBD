const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const crudRoutes = require('./crud');

const app = express();

app.use(cors());
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// Serve static assets from ../public and project root (..)
const publicDir = path.join(__dirname, '../public');
const rootDir = path.join(__dirname, '..');
app.use(express.static(publicDir));
app.use(express.static(rootDir));

// Mount CRUD & Auth API routes
app.use(crudRoutes);

// Explicit root fallback so GET / always finds index.html on Render
app.get('/', (req, res) => {
  const publicIndex = path.join(publicDir, 'index.html');
  const rootIndex = path.join(rootDir, 'index.html');
  if (fs.existsSync(publicIndex)) return res.sendFile(publicIndex);
  if (fs.existsSync(rootIndex)) return res.sendFile(rootIndex);
  res.status(404).send('index.html not found. Ensure index.html is inside public/ or the repo root.');
});

// Render automatically injects process.env.PORT
const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`RoamBD Node.js + MySQL Server running on port ${PORT}`);
});