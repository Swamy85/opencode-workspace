export const learningSchema = {
    type: "object",

    properties: {
        topic: {
            type: "string"
        },

        definition: {
            type: "string"
        },

        examples: {
            type: "array",
            items: {
                type: "string"
            }
        },

        difficulty: {
            type: "string",
            enum: ["Beginner", "Intermediate", "Advanced"]
        }
    },

    required: [
        "topic",
        "definition",
        "examples",
        "difficulty"
    ],

    additionalProperties: false
};