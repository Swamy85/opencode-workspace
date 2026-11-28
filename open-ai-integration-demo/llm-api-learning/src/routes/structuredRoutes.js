import express from "express";

import {
    structuredController
} from "../controllers/structuredController.js";

import {
    authenticateAPI
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.post(
    "/",
    authenticateAPI,
    structuredController
);

export default router;