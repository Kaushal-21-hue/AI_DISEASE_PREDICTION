import api from "./api";

export const notificationService = {
    getNotifications: (params = {}) => api.get("/notifications", { params }),
    getNotificationById: (id) => api.get(`/notifications/${id}`),
    markRead: (id) => api.put(`/notifications/read/${id}`),
    markAllRead: () => api.put("/notifications/read-all"),
    deleteNotification: (id) => api.delete(`/notifications/${id}`),
    deleteAll: () => api.delete("/notifications"),
};
