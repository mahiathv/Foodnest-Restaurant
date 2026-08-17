// seedAdmin.js
// Run once with: npm run seed:admin
// Creates the default admin account (email: admin@foodnest.com / password: Admin@123)

const bcrypt = require("bcryptjs");
const pool = require("./config/db");

async function seedAdmin() {
  try {
    const email = "admin@foodnest.com";
    const password = "Admin@123";

    const [existing] = await pool.query("SELECT id FROM users WHERE email = ?", [email]);
    if (existing.length > 0) {
      console.log("Admin account already exists. Skipping.");
      process.exit(0);
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await pool.query(
      "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'admin')",
      ["Foodnest Admin", email, hashedPassword]
    );

    console.log("Admin account created successfully!");
    console.log(`   Email: ${email}`);
    console.log(`   Password: ${password}`);
    process.exit(0);
  } catch (err) {
    console.error("Failed to seed admin:", err.message);
    process.exit(1);
  }
}

seedAdmin();
