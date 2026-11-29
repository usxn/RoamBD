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

// Mount CRUD API routes
app.use(crudRoutes);

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`RoamBD Node.js + MySQL Server running at http://localhost:3306`);
});