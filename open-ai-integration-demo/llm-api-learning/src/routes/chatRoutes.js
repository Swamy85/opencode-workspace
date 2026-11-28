import express from "express";
import {
    streamChatController
} from "../controllers/streamController.js";
import {
    chatController,
    getChatHistory,
    getConversationById,
    deleteConversation
} from "../controllers/chatController.js";

import { authenticateAPI } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", authenticateAPI, chatController);

router.post("/stream", authenticateAPI, streamChatController);

router.get("/history", authenticateAPI, getChatHistory);

router.get("/:id", authenticateAPI, getConversationById);

router.delete("/:id", authenticateAPI, deleteConversation);

export default router;