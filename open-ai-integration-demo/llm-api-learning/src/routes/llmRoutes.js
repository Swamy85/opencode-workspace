import express from "express";
import { generateLLMResponse } from "../controllers/llmController.js";

// Change this import path if your authentication middleware
// has a different filename or export name.
import { authenticateAPI } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/chat", authenticateAPI, generateLLMResponse);

export default router;