import { generateJSON } from "../services/structuredService.js";
import { readMessage } from "../utils/messageInput.js";

import {
    schemaRegistry
} from "../schemas/schemaRegistry.js";

export const structuredController = async (req, res) => {
    try {
        const {
            mode = "json",
            schemaName
        } = req.body ?? {};
        const prompt = readMessage(req, "prompt");

        if (!prompt) {
            return res.status(400).json({
                success: false,
                error: "Prompt is required",
                hint: 'Send a JSON body like {"prompt": "Hello"} with Content-Type: application/json.'
            });
        }

        let schema = null;

        if (mode === "schema") {
            schema = schemaRegistry[schemaName];

            if (!schema) {
                return res.status(400).json({
                    success: false,
                    error: "Unknown schema name"
                });
            }
        } else if (mode !== "json") {
            return res.status(400).json({
                success: false,
                error: "Invalid mode"
            });
        }

        console.log("Selected mode:", mode);
        console.log("Selected schema:", schemaName || "JSON Mode");

        const result = await generateJSON({
            prompt,
            schema
        });

        res.status(200).json({
            success: true,
            mode,
            schemaName: schemaName || null,
            data: result
        });

    } catch (error) {
        console.error(error.message);

        res.status(502).json({
            success: false,
            error: "Unable to generate structured response"
        });
    }
};