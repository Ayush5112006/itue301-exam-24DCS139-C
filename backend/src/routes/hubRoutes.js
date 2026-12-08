import { Router } from "express";
import { listHubs, updateHub } from "../controllers/hubController.js";
import authGuard from "../middleware/authGuard.js";
import authorize from "../middleware/authorize.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = Router();
router.get("/", asyncHandler(listHubs));
router.patch("/:id", authGuard, authorize("agent"), asyncHandler(updateHub));
export default router;
