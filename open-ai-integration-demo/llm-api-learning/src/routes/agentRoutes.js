
import express from "express";
import { handleAgentChat } from "../controllers/agentController.js";
import { authenticateAPI } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", authenticateAPI, handleAgentChat);

export default router;
