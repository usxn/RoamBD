const mysql = require('mysql2');

// Create a MySQL connection pool configured for FreeDB.tech cloud hosting
const pool = mysql.createPool({
  connectionLimit: 5,                // Keep at 5 to stay safely within FreeDB.tech's free tier limit
  host: 'sql.freedb.tech',           // FreeDB.tech cloud MySQL host
  port: 3306,                        // Standard MySQL port
  user: 'u_G7IINb',      // <-- Paste your FreeDB.tech Username here
  password: 'DrAQmIS7KFNA',  // <-- Paste your FreeDB.tech Password here
  database: 'freedb_p7AIGKhO',      // <-- Paste your FreeDB.tech Database Name here
  waitForConnections: true,
  queueLimit: 0
});

// Verify the connection immediately when the server starts
pool.getConnection((err, connection) => {
  if (err) {
    console.error('FreeDB MySQL Connection Failed:', err.message);
    return;
  }
  console.log('Connected Successfully to FreeDB.tech Cloud MySQL!');
  connection.release();
});

module.exports = pool;