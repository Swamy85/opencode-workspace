
export const modelConfig = {
  fast: process.env.OLLAMA_FAST_MODEL,
  smart: process.env.OLLAMA_SMART_MODEL,
  default: process.env.OLLAMA_MODEL
};

export const selectModel = (task) => {
  switch (task) {
    case "simple":
      return modelConfig.fast;

    case "complex":
      return modelConfig.smart;

    default:
      return modelConfig.default;
  }
};
