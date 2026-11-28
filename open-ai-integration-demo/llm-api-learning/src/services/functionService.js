import { generateJSON } from "./structuredService.js";
import { calculatorTools } from "../tools/calculatorTools.js";

const toolSchema = {
  type: "object",
  properties: {
    tool: {
      type: "string",
      enum: ["add", "subtract", "multiply", "divide", "none"],
    },
    arguments: {
      type: "object",
      properties: {
        a: { type: "number" },
        b: { type: "number" },
      },
      required: ["a", "b"],
      additionalProperties: false,
    },
  },
  required: ["tool", "arguments"],
  additionalProperties: false,
};

export const executeFunctionCall = async (prompt) => {
  const decision = await generateJSON({
    prompt: `
      You are a calculator assistant.

      Select the correct calculator tool for the user's request.

      Tools:
      - add: adds two numbers
      - subtract: subtracts b from a
      - multiply: multiplies two numbers
      - divide: divides a by b

      If no calculation is requested, use "none".

      User request: ${prompt}

      Return only the required JSON.
    `,
    schema: toolSchema,
  });

  const { tool, arguments: args } = decision;

  if (tool === "none") {
    return {
      tool,
      result: null,
      message: "No calculator function is required.",
    };
  }

  if (!Object.hasOwn(calculatorTools, tool)) {
    throw new Error("Unsupported function");
  }

  if (
    !Number.isFinite(args?.a) ||
    !Number.isFinite(args?.b)
  ) {
    throw new Error("Invalid calculator arguments");
  }

  const result = calculatorTools[tool](args);

  return {
    tool,
    arguments: args,
    result,
  };
};