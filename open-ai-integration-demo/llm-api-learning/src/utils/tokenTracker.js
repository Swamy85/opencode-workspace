
export const calculateTokenUsage = (ollamaResponse) => {
  const inputTokens =
    ollamaResponse.prompt_eval_count || 0;

  const outputTokens =
    ollamaResponse.eval_count || 0;

  const totalTokens = inputTokens + outputTokens;

  const promptDuration =
    ollamaResponse.prompt_eval_duration || 0;

  const generationDuration =
    ollamaResponse.eval_duration || 0;

  const totalDuration =
    ollamaResponse.total_duration || 0;

  const tokensPerSecond =
    generationDuration > 0
      ? outputTokens / (generationDuration / 1e9)
      : 0;

  return {
    inputTokens,
    outputTokens,
    totalTokens,

    promptDurationMs: promptDuration / 1e6,
    generationDurationMs: generationDuration / 1e6,
    totalDurationMs: totalDuration / 1e6,

    tokensPerSecond: Number(
      tokensPerSecond.toFixed(2)
    )
  };
};
