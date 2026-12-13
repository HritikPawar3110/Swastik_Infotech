import { pool } from "../config/database.js";

const allowedStatuses = ["New", "Contacted", "Site visit", "Quotation sent", "Negotiation", "Won", "Lost"];

export async function listLeads(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT id, lead_code, customer_name, phone, location, service_required, lead_source,
              status, estimated_value, next_follow_up, notes, created_at
       FROM leads ORDER BY created_at DESC LIMIT 500`
    );
    res.json({ leads: rows });
  } catch (error) { next(error); }
}

export async function createLead(req, res, next) {
  try {
    const body = req.body || {};
    const name = String(body.customerName || "").trim();
    const phone = String(body.phone || "").trim();
    const location = String(body.location || "Malegaon").trim();
    const service = String(body.serviceRequired || "CCTV Installation").trim();
    const source = String(body.leadSource || "Phone").trim();
    const status = String(body.status || "New");
    const value = Number(body.estimatedValue || 0);
    const followUp = body.nextFollowUp || null;
    const notes = String(body.notes || "").trim();

    if (!name || !phone) return res.status(400).json({ message: "Customer name and phone are required" });
    if (!allowedStatuses.includes(status)) return res.status(400).json({ message: "Invalid lead status" });
    if (!Number.isFinite(value) || value < 0) return res.status(400).json({ message: "Estimated value must be zero or greater" });

    const [result] = await pool.execute(
      `INSERT INTO leads
       (lead_code, customer_name, phone, location, service_required, lead_source, status, estimated_value, next_follow_up, notes, created_by)
       VALUES (CONCAT('SW-LD-', DATE_FORMAT(NOW(), '%y%m%d'), '-', LPAD(FLOOR(RAND()*9999), 4, '0')), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, phone, location, service, source, status, value, followUp, notes, req.user.sub]
    );
    const [rows] = await pool.execute(
      `SELECT id, lead_code, customer_name, phone, location, service_required, lead_source,
              status, estimated_value, next_follow_up, notes, created_at FROM leads WHERE id = ?`,
      [result.insertId]
    );
    res.status(201).json({ lead: rows[0] });
  } catch (error) { next(error); }
}

export async function updateLeadStatus(req, res, next) {
  try {
    const status = String(req.body.status || "");
    if (!allowedStatuses.includes(status)) return res.status(400).json({ message: "Invalid lead status" });
    const [result] = await pool.execute("UPDATE leads SET status = ?, updated_at = NOW() WHERE id = ?", [status, req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: "Lead not found" });
    res.json({ message: "Lead status updated" });
  } catch (error) { next(error); }
}
