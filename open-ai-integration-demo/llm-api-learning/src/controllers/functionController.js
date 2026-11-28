import { executeFunctionCall } from "../services/functionService.js";
import { readMessage } from "../utils/messageInput.js";

export const handleFunctionCall = async (req, res) => {
  try {
    const prompt = readMessage(req, "prompt");

    if (!prompt) {
      return res.status(400).json({
        success: false,
        error: "Prompt is required",
        hint: 'Send a JSON body like {"prompt": "Hello"} with Content-Type: application/json.',
      });
    }

    const result = await executeFunctionCall(prompt);

    return res.status(200).json({
      success: true,
      data: result,
    });

  } catch (error) {
    console.error("Function calling error:", error);

    return res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};