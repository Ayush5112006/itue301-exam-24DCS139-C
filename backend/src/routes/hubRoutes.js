import { Router } from "express";
import { createHub, listHubs, updateHub } from "../controllers/hubController.js";
import authGuard from "../middleware/authGuard.js";
import authorize from "../middleware/authorize.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = Router();
router.get("/", asyncHandler(listHubs));
router.post("/", authGuard, authorize("admin"), asyncHandler(createHub));
router.patch("/:id", authGuard, authorize("agent", "admin"), asyncHandler(updateHub));
export default router;
