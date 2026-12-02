const express = require('express');
const cors = require('cors');
const path = require('path');
// Serve static assets from ../public, ../Public, and project root (..)
const publicDirLower = path.join(__dirname, '../public');
const publicDirUpper = path.join(__dirname, '../Public');
const rootDir = path.join(__dirname, '..');
app.use(express.static(publicDirLower));
app.use(express.static(publicDirUpper));
app.use(express.static(rootDir));

// Mount CRUD & Auth API routes
app.use(crudRoutes);

// Explicit root fallback so GET / finds index.html regardless of folder capitalization on Linux
app.get('/', (req, res) => {
  const candidates = [
    path.join(publicDirLower, 'index.html'),
    path.join(publicDirUpper, 'index.html'),
    path.join(rootDir, 'index.html'),
    path.join(__dirname, 'public/index.html'),
    path.join(__dirname, 'Public/index.html'),
    path.join(__dirname, 'index.html')
  ];
  for (const filePath of candidates) {
    if (fs.existsSync(filePath)) return res.sendFile(filePath);
  }
  res.status(404).send('index.html not found. Checked: ' + candidates.join(' | '));
});

// Render automatically injects process.env.PORT
const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`RoamBD Node.js + MySQL Server running on port ${PORT}`);
});