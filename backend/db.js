require('dotenv').config();
const mysql = require('mysql2/promise');

// Parse MYSQL_PUBLIC_URL
const dbUrl = new URL(process.env.MYSQL_PUBLIC_URL);

const pool = mysql.createPool({
  host: dbUrl.hostname,
  port: Number(dbUrl.port),
  user: dbUrl.username,
  password: dbUrl.password,
  database: dbUrl.pathname.replace('/', ''), // remove leading slash
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Create users table if not exists
async function initDB() {
  try {
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        city VARCHAR(100) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    const connection = await pool.getConnection();
    await connection.query(createTableQuery);
    connection.release();
    console.log("✅ Users table is ready.");
  } catch (err) {
    console.error("❌ Error creating users table:", err);
  }
}

initDB();

module.exports = pool;
