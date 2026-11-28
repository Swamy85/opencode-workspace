import { llmConfig } from "../config/llmConfig.js";
import { ollamaProvider } from "../providers/ollamaProvider.js";

const providers = {
  ollama: ollamaProvider
};

export const llmService = {
  async generate({ prompt, task = "default", systemPrompt }) {
    const provider = providers[llmConfig.provider];

    if (!provider) {
      throw new Error(
        `Unsupported LLM provider: ${llmConfig.provider}`
      );
    }

    let model = llmConfig.ollama.defaultModel;

    if (task === "simple") {
      model = llmConfig.ollama.fastModel;
    } else if (task === "complex") {
      model = llmConfig.ollama.smartModel;
    }

    const result = await provider.generate({
      prompt,
      model,
      systemPrompt
    });

    return {
      provider: llmConfig.provider,
      ...result
    };
  }
};