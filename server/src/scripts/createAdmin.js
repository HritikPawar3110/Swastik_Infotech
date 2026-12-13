import "dotenv/config";
import bcrypt from "bcryptjs";
import { pool } from "../config/database.js";

const [fullName, emailArg, password] = process.argv.slice(2);
if (!fullName || !emailArg || !password || password.length < 12) {
  console.error('Usage: npm run create-admin -- "Full Name" email@example.com "StrongPassword12!"');
  console.error("Use a unique password of at least 12 characters.");
  process.exit(1);
}
try {
  const email = emailArg.trim().toLowerCase();
  const [roles] = await pool.execute("SELECT id FROM roles WHERE name = 'Admin' LIMIT 1");
  if (!roles[0]) throw new Error("Admin role missing. Import database/schema.sql first.");
  const hash = await bcrypt.hash(password, 12);
  await pool.execute(
    "INSERT INTO users (full_name, email, password_hash, role_id) VALUES (?, ?, ?, ?)",
    [fullName.trim(), email, hash, roles[0].id]
  );
  console.log(`Admin account created for ${email}`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
