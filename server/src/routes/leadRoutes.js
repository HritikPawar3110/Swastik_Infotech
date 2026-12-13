import { Router } from "express";
import { createLead, listLeads, updateLeadStatus } from "../controllers/leadsController.js";
import { allowRoles, requireAuth } from "../middleware/auth.js";
const router = Router();
router.use(requireAuth);
router.get("/", listLeads);
router.post("/", allowRoles("Admin", "Partner"), createLead);
router.patch("/:id/status", allowRoles("Admin", "Partner"), updateLeadStatus);
export default router;
