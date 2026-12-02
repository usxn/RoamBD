const express = require('express');
const cors = require('cors');
const path = require('path');
const crudRoutes = require('./crud');

const app = express();

app.use(cors());
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// Serve your index.html frontend from ../public
app.use(express.static(path.join(__dirname, '../public')));

// Mount CRUD & Auth API routes
app.use(crudRoutes);

// Render automatically injects process.env.PORT
const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`RoamBD Node.js + MySQL Server running on port ${PORT}`);
});