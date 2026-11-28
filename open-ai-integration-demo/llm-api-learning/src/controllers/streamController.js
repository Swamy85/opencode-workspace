import Conversation from "../models/Conversation.js";
import { streamResponse } from "../services/ollamaService.js";
import { readMessage } from "../utils/messageInput.js";

export const streamChatController = async (req, res) => {
    const abortController = new AbortController();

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

        // Find an existing conversation
        if (conversationId) {
            conversation = await Conversation.findById(conversationId);

            if (!conversation) {
                return res.status(404).json({
                    success: false,
                    error: "Conversation not found"
                });
            }
        } else {
            // Create a new conversation
            conversation = await Conversation.create({
                title: message.slice(0, 50),
                messages: []
            });
        }

        // Save the user message
        conversation.messages.push({
            role: "user",
            content: message
        });

        await conversation.save();

        // Prepare model context
        const messages = [
            {
                role: "system",
                content: "You are a helpful AI assistant."
            },
            ...conversation.messages.map(msg => ({
                role: msg.role,
                content: msg.content
            }))
        ];

        // Configure SSE response
        res.setHeader(
            "Content-Type",
            "text/event-stream; charset=utf-8"
        );

        res.setHeader("Cache-Control", "no-cache, no-transform");
        res.setHeader("Connection", "keep-alive");
        res.setHeader("X-Accel-Buffering", "no");

        res.flushHeaders();

        // Send conversation information
        res.write(
            `event: start\ndata: ${JSON.stringify({
                conversationId: conversation._id
            })}\n\n`
        );

        let fullReply = "";

        // Stop upstream generation if client disconnects
        res.on("close", () => {
            if (!res.writableEnded) {
                abortController.abort();
            }
        });

        // Receive Ollama chunks progressively
        for await (
            const chunk of streamResponse(
                messages,
                abortController.signal
            )
        ) {
            if (chunk.message?.content) {
                const token = chunk.message.content;

                fullReply += token;

                res.write(
                    `event: token\ndata: ${JSON.stringify({
                        token
                    })}\n\n`
                );
            }

            if (chunk.done) {
                // Store the complete assistant response
                conversation.messages.push({
                    role: "assistant",
                    content: fullReply
                });

                await conversation.save();

                res.write(
                    `event: done\ndata: ${JSON.stringify({
                        conversationId: conversation._id,
                        usage: {
                            promptTokens: chunk.prompt_eval_count,
                            completionTokens: chunk.eval_count
                        }
                    })}\n\n`
                );
            }
        }

        res.end();

    } catch (error) {
        console.error("Streaming Error:", error.message);

        if (!res.headersSent) {
            return res.status(502).json({
                success: false,
                error: "Unable to generate streaming response"
            });
        }

        if (!res.destroyed && !res.writableEnded) {
            res.write(
                `event: error\ndata: ${JSON.stringify({
                    error: "Streaming failed"
                })}\n\n`
            );

            res.end();
        }
    }
};