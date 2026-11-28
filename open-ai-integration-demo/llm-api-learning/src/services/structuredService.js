import Ajv from "ajv";

const ajv = new Ajv({
    allErrors: true
});

export const generateJSON = async ({
    prompt,
    schema = null
}) => {
    try {
        const requestBody = {
            model: process.env.OLLAMA_MODEL,

            messages: [
                {
                    role: "system",
                    content: schema
                        ? "Return data matching the provided JSON schema. Follow the requested structure exactly."
                        : "Return only valid JSON. Do not include markdown or explanations."
                },
                {
                    role: "user",
                    content: prompt
                }
            ],

            stream: false,

            options: {
                temperature: 0
            }
        };

        // JSON Mode or JSON Schema
        requestBody.format = schema || "json";

        const response = await fetch(
            `${process.env.OLLAMA_BASE_URL}/api/chat`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(requestBody)
            }
        );

        if (!response.ok) {
            throw new Error(`Ollama error: ${response.status}`);
        }

        const data = await response.json();

        const result = JSON.parse(data.message.content);

        // Validate only when a schema is provided
        if (schema) {
            const validate = ajv.compile(schema);

            if (!validate(result)) {
                throw new Error(
                    `Schema validation failed: ${
                        ajv.errorsText(validate.errors)
                    }`
                );
            }
        }

        return result;

    } catch (error) {
        console.error("JSON Generation Error:", error.message);
        throw error;
    }
};