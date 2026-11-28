export const llmConfig = {
  provider: process.env.LLM_PROVIDER || "ollama",

  ollama: {
    baseUrl: process.env.OLLAMA_BASE_URL,
    defaultModel: process.env.OLLAMA_MODEL,
    fastModel: process.env.OLLAMA_FAST_MODEL,
    smartModel: process.env.OLLAMA_SMART_MODEL
  }
};