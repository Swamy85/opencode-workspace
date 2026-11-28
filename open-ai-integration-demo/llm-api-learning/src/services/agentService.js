
import {
  toolDefinitions,
  executeTool,
} from "../tools/toolRegistry.js";
import { apiRequest } from "../utils/apiRequest.js";

const OLLAMA_URL = `${process.env.OLLAMA_BASE_URL || "http://localhost:11434"}/api/chat`;
const MODEL = process.env.OLLAMA_MODEL || "llama3.1";

export const runToolAgent = async (prompt) => {
  if (!prompt || typeof prompt !== "string") {
    throw new Error("Prompt is required");
  }

  let totalInputTokens = 0;
  let totalOutputTokens = 0;
  let totalDurationNs = 0;
  let generationDurationNs = 0;

  const messages = [
    {
      role: "system",
      content: `
        You are a helpful AI assistant.

        Available tools:
        1. web_search: Search the internet for current information.
        2. calculator: Perform mathematical calculations.

        Use web_search for latest or current information.
        Use calculator for mathematical operations.

        Never invent search results.
        Explain tool results clearly.
      `,
    },
    {
      role: "user",
      content: prompt,
    },
  ];

  const maxRounds = 5;
  const sources = [];
  const toolsUsed = [];

  for (let round = 0; round < maxRounds; round++) {
    const response = await apiRequest(
      OLLAMA_URL,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: MODEL,
          messages,
          tools: toolDefinitions,
          stream: false,
        }),
      },
      120000
    );

    if (!response.ok) {
      throw new Error(`Ollama error: ${response.status}`);
    }

    const data = await response.json();
    const assistantMessage = data.message ?? {};

    totalInputTokens += data.prompt_eval_count || 0;
    totalOutputTokens += data.eval_count || 0;
    totalDurationNs += data.total_duration || 0;
    generationDurationNs += data.eval_duration || 0;

    messages.push(assistantMessage);

    const toolCalls = assistantMessage.tool_calls || [];

    if (toolCalls.length === 0) {
      return {
        answer: assistantMessage.content || "",
        toolsUsed: [...new Set(toolsUsed)],
        sources,
        rounds: round + 1,
        usage: {
          inputTokens: totalInputTokens,
          outputTokens: totalOutputTokens,
          totalTokens: totalInputTokens + totalOutputTokens,
          totalDurationMs: totalDurationNs / 1e6,
          generationDurationMs: generationDurationNs / 1e6,
          tokensPerSecond:
            generationDurationNs > 0
              ? Number(
                  (totalOutputTokens / (generationDurationNs / 1e9)).toFixed(2)
                )
              : 0,
        },
      };
    }

    const toolResults = await Promise.all(
      toolCalls.map(async (call) => {
        const name = call.function?.name;

        if (!name) {
          return {
            name: "unknown",
            result: { error: "Missing tool name" },
            success: false,
          };
        }

        let args = call.function?.arguments;

        if (typeof args === "string") {
          try {
            args = JSON.parse(args);
          } catch (error) {
            return {
              name,
              result: { error: `Invalid tool arguments: ${error.message}` },
              success: false,
            };
          }
        }

        try {
          const result = await executeTool(name, args);

          return { name, result, success: true };
        } catch (error) {
          return {
            name,
            result: { error: error.message },
            success: false,
          };
        }
      })
    );

    for (const item of toolResults) {
      toolsUsed.push(item.name);

      if (item.name === "web_search" && item.success) {
        sources.push(
          ...(item.result?.results || []).map((source) => ({
            title: source.title,
            url: source.url,
          }))
        );
      }

      messages.push({
        role: "tool",
        tool_name: item.name,
        content: JSON.stringify(item.result),
      });
    }
  }

  throw new Error("Maximum tool-calling rounds exceeded");
};