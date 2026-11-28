import "dotenv/config";

import express from "express";
import cors from "cors";

import connectDB from "./src/config/db.js";
import chatRoutes from "./src/routes/chatRoutes.js";
import structuredRoutes from "./src/routes/structuredRoutes.js";
import functionRoutes from "./src/routes/functionRoutes.js";
import agentRoutes from "./src/routes/agentRoutes.js";
import modelRoutes from "./src/routes/modelRoutes.js";
import { rateLimit } from "./src/middleware/rateLimitMiddleware.js";
import { errorMiddleware } from "./src/middleware/errorMiddleware.js";
import llmRoutes from "./src/routes/llmRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use((err, req, res, next) => {
    const isInvalidJson =
        err && (
            err.type === "entity.parse.failed" ||
            err.code === "ERR_INVALID_JSON" ||
            err.name === "SyntaxError"
        );

    if (isInvalidJson) {
        return res.status(400).json({
            success: false,
            error: "Invalid JSON payload",
            code: "INVALID_JSON"
        });
    }

    next(err);
});

app.use("/api/structured", structuredRoutes);
app.use("/api/functions", functionRoutes);
app.use("/api/models",modelRoutes);
app.use("/api/llm", llmRoutes);

app.get("/", (req, res) => {
    res.json({
        message: "LLM API server is running!"
    });
});

app.use("/api/chat", chatRoutes);
app.use(
  "/api/agent",
  rateLimit({
    windowMs: 60 * 1000,
    maxRequests: 20
  }),
  agentRoutes
);
app.use(errorMiddleware);

const startServer = async () => {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}`);
    });
};

startServer();