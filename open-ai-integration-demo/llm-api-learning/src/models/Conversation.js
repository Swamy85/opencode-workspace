import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
    role: {
        type: String,
        enum: ["user", "assistant"],
        required: true
    },

    content: {
        type: String,
        required: true
    }
}, {
    timestamps: true
});

const conversationSchema = new mongoose.Schema({
    title: {
        type: String,
        default: "New Chat"
    },

    messages: {
        type: [messageSchema],
        default: []
    },
    summary: {
    type: String,
    default: ""
    },

    summaryThrough: {
    type: Number,
    default: 0
    },
}, {
    timestamps: true
});

const Conversation = mongoose.model(
    "Conversation",
    conversationSchema
);

export default Conversation;