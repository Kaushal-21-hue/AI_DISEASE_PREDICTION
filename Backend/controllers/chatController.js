import Chat from "../models/Chat.js";
import Message from "../models/Message.js";
import { generateAssistantReply } from "../services/chatbotService.js";

const getOrCreateActiveChat = async (userId) => {
    let chat = await Chat.findOne({ userId, active: true }).sort({ createdAt: -1 });

    if (!chat) {
        chat = await Chat.create({ userId, title: "Health Assistant", active: true });
    }

    return chat;
};

/**
 * POST /api/chat/message
 * Body: { chatId?, message, language? }
 */
export const postMessage = async (req, res) => {
    try {
        const userId = req.user?._id;
        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const { chatId, message, language } = req.body || {};

        if (!message || typeof message !== "string" || message.trim().length === 0) {
            return res.status(400).json({ message: "Message is required" });
        }

        let chat = chatId
            ? await Chat.findOne({ _id: chatId, userId })
            : await getOrCreateActiveChat(userId);

        if (!chat) {
            // If chatId was invalid or belongs to someone else, fallback to new chat.
            chat = await getOrCreateActiveChat(userId);
        }

        // Save user message
        const userMsg = await Message.create({
            chatId: chat._id,
            userId,
            role: "user",
            content: message.trim(),
            language: language || "en",
            sentiment: "neutral",
        });

        // Generate assistant reply (rule-based)
        const { reply, disclaimer, meta } =
            (await generateAssistantReply({ userId, message, language })) || {};

        const assistantContent = disclaimer && !reply?.includes(disclaimer)
            ? `${reply}\n\n${disclaimer}`
            : reply || "I’m here to help. Please ask your question.";

        const assistantMsg = await Message.create({
            chatId: chat._id,
            userId,
            role: "assistant",
            content: assistantContent,
            language: language || "en",
            sentiment: meta?.sentiment || "neutral",
            riskContext:
                meta?.riskLevel || meta?.hasLatest
                    ? { riskLevel: meta?.riskLevel, hasLatest: meta?.hasLatest }
                    : {},
        });

        res.status(201).json({
            chatId: chat._id,
            message: {
                user: {
                    id: userMsg._id,
                    role: userMsg.role,
                    content: userMsg.content,
                },
                assistant: {
                    id: assistantMsg._id,
                    role: assistantMsg.role,
                    content: assistantMsg.content,
                },
            },
        });
    } catch (error) {
        console.error("postMessage error:", error);
        res.status(500).json({ message: error.message || "Failed to send message" });
    }
};

/**
 * GET /api/chat/history?chatId=...
 */
export const getHistory = async (req, res) => {
    try {
        const userId = req.user?._id;
        if (!userId) return res.status(401).json({ message: "Unauthorized" });

        const { chatId } = req.query || {};

        let chat;
        if (chatId) {
            chat = await Chat.findOne({ _id: chatId, userId });
        } else {
            chat = await Chat.findOne({ userId, active: true }).sort({ createdAt: -1 });
        }

        if (!chat) {
            return res.json({ chatId: null, messages: [] });
        }

        const messages = await Message.find({ chatId: chat._id })
            .sort({ createdAt: 1 })
            .limit(200);

        res.json({
            chatId: chat._id,
            messages: messages.map((m) => ({
                id: m._id,
                role: m.role,
                content: m.content,
                language: m.language,
                sentiment: m.sentiment,
                createdAt: m.createdAt,
            })),
        });
    } catch (error) {
        console.error("getHistory error:", error);
        res.status(500).json({ message: error.message || "Failed to get chat history" });
    }
};

/**
 * DELETE /api/chat/clear?chatId=...
 */
export const clearChat = async (req, res) => {
    try {
        const userId = req.user?._id;
        if (!userId) return res.status(401).json({ message: "Unauthorized" });

        const { chatId } = req.query || {};

        let chat;
        if (chatId) {
            chat = await Chat.findOne({ _id: chatId, userId });
        } else {
            chat = await Chat.findOne({ userId, active: true }).sort({ createdAt: -1 });
        }

        if (!chat) {
            return res.json({ message: "No active chat to clear" });
        }

        await Message.deleteMany({ chatId: chat._id });

        // Mark chat inactive and create a new one on demand.
        chat.active = false;
        await chat.save();

        res.json({ message: "Chat cleared" });
    } catch (error) {
        console.error("clearChat error:", error);
        res.status(500).json({ message: error.message || "Failed to clear chat" });
    }
};

