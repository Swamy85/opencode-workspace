import Conversation from "../models/Conversation.js";
import { generateResponse } from "../services/ollamaService.js";
import { buildConversationContext } from "../services/contextService.js";
import { readMessage } from "../utils/messageInput.js";

import {
  updateConversationMemory,
  buildMemoryContext
} from "../services/conversationMemoryService.js";

export const chatController = async (req, res) => {
    try {
        const { conversationId } = req.body ?? {};
        const message = readMessage(req);

        if (!message) {
            return res.status(400).json({
                success: false,
                error: "Message is required",
                hint: 'Send a JSON body like {"message": "Hello"} with Content-Type: application/json.'
            });
        }

        let conversation;

        // Find existing conversation or create new one
        if (conversationId) {
            conversation = await Conversation.findById(conversationId);

            if (!conversation) {
                return res.status(404).json({
                    success: false,
                    error: "Conversation not found"
                });
            }
        } else {
            conversation = await Conversation.create({
                title: message.slice(0, 50),
                messages: []
            });
        }

        // 1. Save the latest user message first.
        conversation.messages.push({
            role: "user",
            content: message
        });

        await conversation.save();

        // 2. Update the summary when the threshold is reached.
        // Summarization failure should not prevent normal chat.
        try {
            await updateConversationMemory(conversation);
        } catch (error) {
            console.error("Conversation summarization failed:", error.message);
        }

        // 3. Build context using the summary and recent messages.
        const memoryMessages = buildMemoryContext({
            conversation,
            systemPrompt: "You are a helpful AI assistant. Answer clearly."
        });

        // 4. Trim the context to fit the token budget.
        const contextResult = buildConversationContext({
            messages: memoryMessages.slice(1),
            systemPrompt: memoryMessages[0].content,
            maxContextTokens: Number(
                process.env.CONTEXT_TOKEN_BUDGET || 4096
            ),
            reservedOutputTokens: Number(
                process.env.RESERVED_OUTPUT_TOKENS || 512
            ),
            safetyMargin: Number(
                process.env.CONTEXT_SAFETY_TOKENS || 256
            )
        });

        // 5. Generate the assistant response.
        const reply = await generateResponse(contextResult.messages);

        // 6. Save the assistant message.
        conversation.messages.push({
            role: "assistant",
            content: reply
        });

        await conversation.save();

        res.status(200).json({
            success: true,
            conversationId: conversation._id,
            title: conversation.title,
            reply
        });

    } catch (error) {
        console.error("Chat Controller Error:", error.message);

        res.status(error.statusCode || 500).json({
            success: false,
            error: error.isOperational
                ? error.message
                : "Unable to process chat request"
        });
    }
};


export const getChatHistory = async (req, res) => {
    try {
        const conversations = await Conversation.find()
            .sort({ updatedAt: -1 })
            .select("title createdAt updatedAt");

        res.status(200).json({
            success: true,
            conversations
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: "Unable to retrieve conversations"
        });
    }
};

export const getConversationById = async (req, res) => {
    try {
        const conversation = await Conversation.findById(
            req.params.id
        );

        if (!conversation) {
            return res.status(404).json({
                success: false,
                error: "Conversation not found"
            });
        }

        res.status(200).json({
            success: true,
            conversation
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            error: "Invalid conversation ID"
        });
    }
};

export const deleteConversation = async (req, res) => {
    try {
        const conversation = await Conversation.findByIdAndDelete(
            req.params.id
        );

        if (!conversation) {
            return res.status(404).json({
                success: false,
                error: "Conversation not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Conversation deleted successfully"
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            error: "Invalid conversation ID"
        });
    }
};
