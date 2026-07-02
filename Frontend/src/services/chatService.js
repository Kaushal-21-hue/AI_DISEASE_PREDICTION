import api from "./api";

const chatService = {
    postMessage: async (payload) => {
        // POST /api/chat/message
        return api.post("/chat/message", payload);
    },

    getHistory: async ({ chatId } = {}) => {
        // GET /api/chat/history?chatId=...
        const params = chatId ? { chatId } : {};
        return api.get("/chat/history", { params });
    },

    clearChat: async ({ chatId } = {}) => {
        // DELETE /api/chat/clear?chatId=...
        const params = chatId ? { chatId } : {};
        return api.delete("/chat/clear", { params });
    },
};

export default chatService;

