
import { webSearch } from "../services/webSearchService.js";
import { calculatorTools } from "./calculatorTools.js";
import { webSearchTool } from "./webSearchTool.js";

export const toolDefinitions = [
  webSearchTool,
  {
    type: "function",
    function: {
      name: "calculator",
      description: "Perform basic mathematical calculations.",
      parameters: {
        type: "object",
        properties: {
          operation: {
            type: "string",
            enum: ["add", "subtract", "multiply", "divide"]
          },
          a: { type: "number" },
          b: { type: "number" }
        },
        required: ["operation", "a", "b"],
        additionalProperties: false
      }
    }
  }
];

export const executeTool = async (name, args) => {
  switch (name) {
    case "web_search":
      if (
        typeof args?.query !== "string" ||
        !args.query.trim()
      ) {
        throw new Error("Invalid search query");
      }

      return await webSearch(args.query);

    case "calculator": {
      const { operation, a, b } = args;

      if (
        !Number.isFinite(a) ||
        !Number.isFinite(b)
      ) {
        throw new Error("Invalid calculator arguments");
      }

      const calculator = calculatorTools[operation];

      if (typeof calculator !== "function") {
        throw new Error("Unsupported calculator operation");
      }

      return calculator({ a, b });
    }

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
};
