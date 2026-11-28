
import express from "express";
import {
  handleModelSelection
} from "../controllers/modelController.js";

import {
  authenticateAPI
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", authenticateAPI, handleModelSelection);

export default router;
