import express from "express";

import {
    claudeController
} from "../controllers/claudeController.js";

const router = express.Router();

router.post("/", claudeController);

export default router;