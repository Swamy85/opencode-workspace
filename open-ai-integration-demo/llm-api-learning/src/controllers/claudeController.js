import { generateClaudeResponse } from "../services/claudeService.js";
import { readMessage } from "../utils/messageInput.js";

export const claudeController = async (req, res) => {
    try {
        const message = readMessage(req);

        if (!message) {
            return res.status(400).json({
                success: false,
                error: "Message is required",
                hint: 'Send a JSON body like {"message": "Hello"} with Content-Type: application/json.'
            });
        }

        const messages = [
            {
                role: "user",
                content: message
            }
        ];

        const result = await generateClaudeResponse(messages);

        res.status(200).json({
            success: true,
            provider: "Anthropic",
            model: result.model,
            reply: result.reply,
            usage: result.usage
        });

    } catch (error) {
        console.error(error);

        res.status(502).json({
            success: false,
            error: "Unable to generate Claude response. Check API key, model access and billing."
        });
    }
};