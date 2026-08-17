// config/db.js
// Creates a reusable MySQL connection pool using mysql2

const mysql = require("mysql2/promise");
require("dotenv").config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "foodnest_db",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// quick check on startup so errors show up early instead of on first request
pool
  .getConnection()
  .then((conn) => {
    console.log("MySQL connected successfully");
    conn.release();
  })
  .catch((err) => {
    console.error("MySQL connection failed:", err.message);
  });

module.exports = pool;
