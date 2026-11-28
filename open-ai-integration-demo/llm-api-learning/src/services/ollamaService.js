const OLLAMA_URL = process.env.OLLAMA_BASE_URL || "http://localhost:11434";
const MODEL = process.env.OLLAMA_MODEL || "llama3";

export const generateResponse = async (messages) => {
    try {
        const response = await fetch(`${OLLAMA_URL}/api/chat`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: MODEL,
                messages,
                stream: false
            }),
            signal: AbortSignal.timeout(120000)
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Ollama error: ${response.status} ${errorText}`);
        }

        const data = await response.json();

        return data.message?.content || "";

    } catch (error) {
        console.error("Ollama Service Error:", error.message);
        throw error;
    }
};

export async function* streamResponse(messages, signal) {
    const response = await fetch(`${OLLAMA_URL}/api/chat`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            model: MODEL,
            messages,
            stream: true
        }),
        signal
    });

    if (!response.ok) {
        throw new Error(`Ollama error: ${response.status}`);
    }

    if (!response.body) {
        throw new Error("Ollama returned an empty response stream");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    let buffer = "";

    try {
        while (true) {
            const { value, done } = await reader.read();

            if (done) break;

            buffer += decoder.decode(value, { stream: true });

            const lines = buffer.split("\n");

            buffer = lines.pop() || "";

            for (const line of lines) {
                if (!line.trim()) continue;

                const chunk = JSON.parse(line);

                if (chunk.error) {
                    throw new Error(chunk.error);
                }

                yield chunk;
            }
        }

        buffer += decoder.decode();

        if (buffer.trim()) {
            const chunk = JSON.parse(buffer);

            if (chunk.error) {
                throw new Error(chunk.error);
            }

            yield chunk;
        }

    } finally {
        reader.releaseLock();
    }
}