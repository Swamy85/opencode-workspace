import { apiRequest } from "../utils/apiRequest.js";
import { AppError } from "../utils/AppError.js";

export const webSearch = async (query) => {
  if (typeof query !== "string" || !query.trim()) {
    throw new AppError(
      "A valid search query is required",
      400,
      "INVALID_SEARCH_QUERY"
    );
  }

  if (!process.env.TAVILY_API_KEY) {
    throw new AppError(
      "Tavily API key is not configured",
      500,
      "MISSING_TAVILY_API_KEY"
    );
  }

  try {
    const response = await apiRequest(
      "https://api.tavily.com/search",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          api_key: process.env.TAVILY_API_KEY,
          query: query.trim(),
          search_depth: "basic",
          topic: "general",
          max_results: 5,
          include_answer: false
        })
      },
      30000
    );

    const data = await response.json();

    return {
      query: data.query || query.trim(),
      results: (data.results || []).map((item) => ({
        title: item.title,
        url: item.url,
        content: item.content,
        score: item.score
      }))
    };
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    console.error("Web Search Error:", error.message);
    throw new AppError(
      error.message || "Web search failed",
      502,
      "WEB_SEARCH_ERROR"
    );
  }
};
