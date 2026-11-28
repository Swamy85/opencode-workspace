import { AppError } from "../utils/AppError.js";

const DEFAULT_CONTEXT_BUDGET = Number(
  process.env.CONTEXT_TOKEN_BUDGET || 4096
);

const DEFAULT_RESERVED_OUTPUT = Number(
  process.env.RESERVED_OUTPUT_TOKENS || 512
);

const DEFAULT_SAFETY_MARGIN = Number(
  process.env.CONTEXT_SAFETY_TOKENS || 256
);

const DEFAULT_SYSTEM_PROMPT = "You are a helpful AI assistant.";

const VALID_ROLES = new Set(["user", "assistant"]);

/**
 * Rough token estimation.
 *
 * This is a heuristic, not an exact tokenizer.
 * Actual token counts depend on the model and content.
 */
export const estimateTokens = (text = "") => {
  const content = typeof text === "string" ? text : String(text ?? "");

  return Math.ceil(content.length / 4);
};

const isUsableMessage = (message) =>
  message &&
  VALID_ROLES.has(message.role) &&
  typeof message.content === "string" &&
  message.content.trim().length > 0;

/**
 * Build a model-ready message list that fits inside the context budget.
 *
 * The system prompt is always preserved, invalid roles are dropped, and the
 * newest messages are prioritized. The latest message is never dropped: if it
 * cannot fit on its own, a 413 error is thrown.
 */
export const buildConversationContext = ({
  messages = [],
  systemPrompt = DEFAULT_SYSTEM_PROMPT,
  maxContextTokens = DEFAULT_CONTEXT_BUDGET,
  reservedOutputTokens = DEFAULT_RESERVED_OUTPUT,
  safetyMargin = DEFAULT_SAFETY_MARGIN
} = {}) => {
  const availableTokens = Math.max(
    0,
    maxContextTokens - reservedOutputTokens - safetyMargin
  );

  const prompt =
    typeof systemPrompt === "string" && systemPrompt.trim()
      ? systemPrompt.trim()
      : DEFAULT_SYSTEM_PROMPT;

  const systemTokens = estimateTokens(prompt);
  const conversationBudget = Math.max(0, availableTokens - systemTokens);

  const validMessages = (Array.isArray(messages) ? messages : [])
    .filter(isUsableMessage)
    .map((message) => ({
      role: message.role,
      content: message.content
    }));

  const included = [];
  let usedTokens = 0;

  for (let index = validMessages.length - 1; index >= 0; index--) {
    const message = validMessages[index];
    const messageTokens = estimateTokens(message.content);

    if (usedTokens + messageTokens <= conversationBudget) {
      included.unshift(message);
      usedTokens += messageTokens;
      continue;
    }

    if (index === validMessages.length - 1) {
      throw new AppError(
        "The latest message is too large for the context window",
        413,
        "MESSAGE_TOO_LARGE"
      );
    }

    break;
  }

  return {
    messages: [{ role: "system", content: prompt }, ...included],
    usage: {
      estimatedInputTokens: systemTokens + usedTokens,
      availableTokens,
      maxContextTokens,
      reservedOutputTokens,
      includedMessages: included.length,
      excludedMessages: validMessages.length - included.length
    }
  };
};
