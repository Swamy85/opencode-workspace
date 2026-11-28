import Anthropic from "@anthropic-ai/sdk";

export const generateClaudeResponse = async (messages) => {
    try {
        const client = new Anthropic({
            apiKey: process.env.ANTHROPIC_API_KEY
        });

        const response = await client.messages.create({
            model: process.env.ANTHROPIC_MODEL,
            max_tokens: 1024,
            messages: messages
        });

        const reply = response.content
            .filter(block => block.type === "text")
            .map(block => block.text)
            .join("\n");

        return {
            reply,
            usage: response.usage,
            model: response.model
        };

    } catch (error) {
        console.error("Claude API Error:", error.message);
        throw error;
    }
};