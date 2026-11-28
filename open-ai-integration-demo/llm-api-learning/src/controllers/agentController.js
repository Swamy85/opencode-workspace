
import { runToolAgent } from "../services/agentService.js";
import { readMessage } from "../utils/messageInput.js";

export const handleAgentChat = async (req, res,next) => {
  try {
    const prompt = readMessage(req, "prompt");

    if (!prompt) {
      return res.status(400).json({
        success: false,
        error: "Prompt is required",
        hint: 'Send a JSON body like {"prompt": "Hello"} with Content-Type: application/json.',
      });
    }

const result = await runToolAgent(prompt);

    return res.status(200).json({
      success: true,
      data: result,
    });

  } catch (error) {
  next(error);
}
};
