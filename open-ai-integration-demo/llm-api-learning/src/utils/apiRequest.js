
import { AppError } from "./AppError.js";
import { retryRequest } from "./retry.js";

export const apiRequest = async (url, options = {}, timeoutMs = 30000) => {
  return retryRequest(async () => {
    let response;

    try {
      response = await fetch(url, {
        ...options,
        signal: AbortSignal.timeout(timeoutMs)
      });
    } catch (error) {
      const timeout = error.name === "TimeoutError";

      const networkError = new AppError(
        timeout ? "External API request timed out" : "Unable to connect to external API",
        503,
        timeout ? "REQUEST_TIMEOUT" : "NETWORK_ERROR"
      );

      networkError.retryable = true;
      throw networkError;
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));

      const statusCode = response.status;

      const error = new AppError(
        errorData.detail ||
        errorData.message ||
        `External API returned ${statusCode}`,
        statusCode === 429 ? 429 :
          statusCode >= 500 ? 503 :
          statusCode,
        statusCode === 429 ? "RATE_LIMIT_EXCEEDED" :
          statusCode >= 500 ? "EXTERNAL_SERVICE_ERROR" :
          "EXTERNAL_API_ERROR"
      );

      error.retryable = statusCode === 429 || statusCode >= 500;

      throw error;
    }

    return response;
  }, 2);
};
