import { llmConfig } from "../config/llmConfig.js";

const { baseUrl } = llmConfig.ollama;

export const ollamaProvider = {
  async generate({ prompt, model, systemPrompt }) {
    const selectedModel = model || llmConfig.ollama.defaultModel;

    const messages = [];

    if (systemPrompt) {
      messages.push({
        role: "system",
        content: systemPrompt
      });
    }

    messages.push({
      role: "user",
      content: prompt
    });

    const response = await fetch(`${baseUrl}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: selectedModel,
        messages,
        stream: false
      }),
      signal: AbortSignal.timeout(120000)
    });

    if (!response.ok) {
      const errorText = await response.text();

      const error = new Error(
        `Ollama request failed: ${errorText}`
      );

      error.statusCode = response.status;
      throw error;
    }

    const data = await response.json();

    return {
      content: data.message?.content || "",
      model: data.model || selectedModel,
      usage: {
        inputTokens: data.prompt_eval_count || 0,
        outputTokens: data.eval_count || 0
      }
    };
  }
};