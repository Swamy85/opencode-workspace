
export const retryRequest = async (
  requestFunction,
  maxRetries = 2
) => {
  let lastError;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await requestFunction();
    } catch (error) {
      lastError = error;

      // Retry only temporary failures.
      const retryable =
        error.retryable === true ||
        error.statusCode === 429 ||
        error.statusCode >= 500;

      if (!retryable || attempt === maxRetries) {
        throw error;
      }

      const delay = 500 * Math.pow(2, attempt);

      console.log(
        `Retrying request: attempt ${attempt + 1}, delay ${delay}ms`
      );

      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  throw lastError;
};
