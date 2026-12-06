const mysql = require('mysql2');

const pool = mysql.createPool({
  connectionLimit: 5,
  host: process.env.DB_HOST || 'sql.freedb.tech',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'u_G7IINb',
  password: process.env.DB_PASSWORD || 'DrAQmIS7KFNA',
  database: process.env.DB_NAME || 'freedb_p7AIGKhO',
  waitForConnections: true,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000
});

// Automatically ensure required tables exist in FreeDB MySQL on startup
const initTables = [
  `CREATE TABLE IF NOT EXISTS destinations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    district VARCHAR(255),
    category VARCHAR(100),
    season VARCHAR(100) DEFAULT 'Nov-Mar',
    image_url TEXT,
    rating DECIMAL(3,1) DEFAULT 4.8,
    subtitle VARCHAR(255),
    description TEXT,
    is_active TINYINT(1) DEFAULT 1
  )`,
  `CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    role VARCHAR(50) DEFAULT 'tourist',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS field_notes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    author_name VARCHAR(255),
    author_role VARCHAR(50),
    region VARCHAR(255),
    content TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`
];

pool.getConnection((err, connection) => {
  if (err) {
    console.error('FreeDB MySQL Connection Failed:', err.message);
    return;
  }
  console.log('Connected Successfully to FreeDB.tech Cloud MySQL!');
  initTables.forEach(sql => connection.query(sql));
  connection.release();
});

module.exports = pool;