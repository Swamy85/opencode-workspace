
export const webSearchTool = {
  type: "function",
  function: {
    name: "web_search",
    description:
      "Search the internet for current information, recent events, latest news, and facts that may have changed. Use this tool whenever the user asks for live or up-to-date information.",
    parameters: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "The search query to send to the web search engine",
        },
      },
      required: ["query"],
      additionalProperties: false,
    },
  },
};
