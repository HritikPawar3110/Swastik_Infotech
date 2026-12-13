import { Router } from "express";
import { createCustomer, listCustomers } from "../controllers/customersController.js";
import { allowRoles, requireAuth } from "../middleware/auth.js";
const router = Router();
router.use(requireAuth);
router.get("/", listCustomers);
router.post("/", allowRoles("Admin", "Partner"), createCustomer);
export default router;
