import { Router } from "express";
import asyncHandler from "../utils/asyncHandler.js";
import authGuard from "../middleware/authGuard.js";
import authorize from "../middleware/authorize.js";
import { listUsers, login, register, updateUserRole } from "../controllers/authController.js";

const router = Router();
router.post("/register", asyncHandler(register));
router.post("/login", asyncHandler(login));
router.get("/users", authGuard, authorize("admin"), asyncHandler(listUsers));
router.patch("/users/:id/role", authGuard, authorize("admin"), asyncHandler(updateUserRole));
export default router;
