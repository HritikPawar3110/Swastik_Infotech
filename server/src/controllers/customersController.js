import { pool } from "../config/database.js";

export async function listCustomers(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT id, customer_code, full_name, phone, email, location, address, customer_type, notes, created_at
       FROM customers ORDER BY created_at DESC LIMIT 500`
    );
    res.json({ customers: rows });
  } catch (error) { next(error); }
}

export async function createCustomer(req, res, next) {
  try {
    const body = req.body || {};
    const fullName = String(body.fullName || "").trim();
    const phone = String(body.phone || "").trim();
    const email = String(body.email || "").trim().toLowerCase() || null;
    const location = String(body.location || "Malegaon").trim();
    const address = String(body.address || "").trim() || null;
    const customerType = String(body.customerType || "Residential");
    const notes = String(body.notes || "").trim() || null;

    if (!fullName || !phone) return res.status(400).json({ message: "Customer name and phone are required" });
    if (!["Residential", "Commercial"].includes(customerType)) {
      return res.status(400).json({ message: "Customer type must be Residential or Commercial" });
    }

    const [existing] = await pool.execute("SELECT id FROM customers WHERE phone = ? LIMIT 1", [phone]);
    if (existing.length) return res.status(409).json({ message: "A customer with this phone number already exists" });

    const [result] = await pool.execute(
      `INSERT INTO customers (customer_code, full_name, phone, email, location, address, customer_type, notes, created_by)
       VALUES (CONCAT('SW-CU-', DATE_FORMAT(NOW(), '%y%m%d'), '-', LPAD(FLOOR(RAND()*9999), 4, '0')), ?, ?, ?, ?, ?, ?, ?, ?)`,
      [fullName, phone, email, location, address, customerType, notes, req.user.sub]
    );
    const [rows] = await pool.execute(
      `SELECT id, customer_code, full_name, phone, email, location, address, customer_type, notes, created_at
       FROM customers WHERE id = ?`,
      [result.insertId]
    );
    res.status(201).json({ customer: rows[0] });
  } catch (error) { next(error); }
}
