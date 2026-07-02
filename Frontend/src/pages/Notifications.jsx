import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import NotificationCard from "../components/NotificationCard";
import { notificationService } from "../services/notificationService";
import "./Notifications.css";

const categories = ["All", "Health", "Appointment", "Medicine", "Lab Reports", "Vaccination", "Emergency", "AI", "Community", "System"];
const statusFilters = ["All", "Unread", "Read"];

const Notifications = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [status, setStatus] = useState("All");
    const [sort, setSort] = useState("newest");

    const loadNotifications = async () => {
        try {
            setLoading(true);
            const response = await notificationService.getNotifications({ limit: 50, filter: "all" });
            setItems(response.data.notifications || []);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadNotifications();
    }, []);

    const filtered = useMemo(() => {
        const query = search.toLowerCase();
        const next = items.filter((item) => {
            const matchesCategory = category === "All" || item.category === category;
            const matchesStatus = status === "All" || (status === "Unread" ? !item.read : item.read);
            const matchesSearch = item.title.toLowerCase().includes(query) || item.message.toLowerCase().includes(query);
            return matchesCategory && matchesStatus && matchesSearch;
        });
        return next.sort((a, b) => {
            if (sort === "priority") return (b.priority === "High" ? 1 : 0) - (a.priority === "High" ? 1 : 0);
            return sort === "newest" ? new Date(b.createdAt) - new Date(a.createdAt) : new Date(a.createdAt) - new Date(b.createdAt);
        });
    }, [category, items, search, sort, status]);

    const handleRead = async (id) => {
        await notificationService.markRead(id);
        setItems((prev) => prev.map((item) => (item._id === id ? { ...item, read: true } : item)));
    };

    const handleDelete = async (id) => {
        await notificationService.deleteNotification(id);
        setItems((prev) => prev.filter((item) => item._id !== id));
    };

    const handleMarkAllRead = async () => {
        await notificationService.markAllRead();
        setItems((prev) => prev.map((item) => ({ ...item, read: true })));
    };

    const handleDeleteAll = async () => {
        await notificationService.deleteAll();
        setItems([]);
    };

    return (
        <div className="settings-page">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="settings-shell">
                <div className="settings-header">
                    <div>
                        <p className="eyebrow">Notification Center</p>
                        <h2>Notifications</h2>
                        <p>Stay informed on predictions, appointments, medicine reminders, and account activity.</p>
                    </div>
                </div>

                <div className="notification-toolbar">
                    <input placeholder="Search notifications" value={search} onChange={(e) => setSearch(e.target.value)} />
                    <select value={status} onChange={(e) => setStatus(e.target.value)}>
                        {statusFilters.map((option) => <option key={option} value={option}>{option}</option>)}
                    </select>
                    <select value={category} onChange={(e) => setCategory(e.target.value)}>
                        {categories.map((item) => <option key={item} value={item}>{item}</option>)}
                    </select>
                    <select value={sort} onChange={(e) => setSort(e.target.value)}>
                        <option value="newest">Newest</option>
                        <option value="oldest">Oldest</option>
                        <option value="priority">Priority</option>
                    </select>
                    <button className="btn-secondary" onClick={handleMarkAllRead}>Mark All Read</button>
                    <button className="btn-danger" onClick={handleDeleteAll}>Delete All</button>
                </div>

                {loading ? <div className="settings-loading"><div className="spinner" /></div> : (
                    <div className="notification-list">
                        {filtered.length ? filtered.map((notification) => (
                            <NotificationCard key={notification._id} notification={notification} onRead={handleRead} onDelete={handleDelete} />
                        )) : <div className="empty-state">No notifications match your current filters.</div>}
                    </div>
                )}
            </motion.div>
        </div>
    );
};

export default Notifications;
