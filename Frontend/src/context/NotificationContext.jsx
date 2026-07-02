import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { notificationService } from "../services/notificationService";

const NotificationContext = createContext({
    notifications: [],
    unreadCount: 0,
    loading: false,
    refresh: () => { },
    markAllRead: () => { },
});

export const NotificationProvider = ({ children }) => {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(false);

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            const response = await notificationService.getNotifications({ limit: 10 });
            const items = response.data.notifications || [];
            setNotifications(items);
            setUnreadCount(items.filter((item) => !item.read).length);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const markAllRead = async () => {
        await notificationService.markAllRead();
        setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
        setUnreadCount(0);
    };

    const value = useMemo(() => ({ notifications, unreadCount, loading, refresh: fetchNotifications, markAllRead }), [notifications, unreadCount, loading]);

    return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
};

export const useNotifications = () => useContext(NotificationContext);
