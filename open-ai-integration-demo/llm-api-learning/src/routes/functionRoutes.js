import express from "express";
import { handleFunctionCall } from "../controllers/functionController.js";
import { authenticateAPI } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", authenticateAPI, handleFunctionCall);

export default router;