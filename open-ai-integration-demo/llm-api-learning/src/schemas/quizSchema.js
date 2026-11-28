export const quizSchema = {
    type: "object",

    properties: {
        quiz: {
            type: "object",

            properties: {
                title: {
                    type: "string"
                },

                difficulty: {
                    type: "string",
                    enum: ["Beginner", "Intermediate", "Advanced"]
                },

                questions: {
                    type: "array",

                    items: {
                        type: "object",

                        properties: {
                            question: {
                                type: "string"
                            },

                            options: {
                                type: "array",
                                items: {
                                    type: "string"
                                },
                                minItems: 4,
                                maxItems: 4
                            },

                            correctAnswer: {
                                type: "string"
                            },

                            explanation: {
                                type: "string"
                            }
                        },

                        required: [
                            "question",
                            "options",
                            "correctAnswer",
                            "explanation"
                        ],

                        additionalProperties: false
                    }
                }
            },

            required: [
                "title",
                "difficulty",
                "questions"
            ],

            additionalProperties: false
        }
    },

    required: ["quiz"],
    additionalProperties: false
};