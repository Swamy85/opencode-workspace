import { llmService } from "../services/llmService.js";
import { readMessage } from "../utils/messageInput.js";

export const generateLLMResponse = async (req, res, next) => {
  try {
    const {
      task = "default",
      systemPrompt
    } = req.body ?? {};
    const prompt = readMessage(req, "prompt");

    if (!prompt) {
      return res.status(400).json({
        success: false,
        error: "A valid prompt is required",
        hint: 'Send a JSON body like {"prompt": "Hello"} with Content-Type: application/json.'
      });
    }

    if (!["simple", "complex", "default"].includes(task)) {
      return res.status(400).json({
        success: false,
        error: "Task must be simple, complex, or default"
      });
    }

    const result = await llmService.generate({
      prompt,
      task,
      systemPrompt
    });

    return res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};