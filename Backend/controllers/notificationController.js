import Notification from "../models/Notification.js";

export const getNotifications = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const filter = { userId: req.user._id, archived: false };
        if (req.query.filter === "unread") filter.read = false;
        if (req.query.filter === "read") filter.read = true;
        if (req.query.category) filter.category = req.query.category;

        const notifications = await Notification.find(filter)
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        const total = await Notification.countDocuments(filter);
        res.json({ notifications, total, page, pages: Math.ceil(total / limit) });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getNotificationById = async (req, res) => {
    try {
        const notification = await Notification.findOne({ _id: req.params.id, userId: req.user._id });
        if (!notification) return res.status(404).json({ message: "Notification not found." });
        res.json({ notification });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createNotification = async (req, res) => {
    try {
        const notification = await Notification.create({ userId: req.user._id, ...req.body });
        res.status(201).json({ notification });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const markNotificationRead = async (req, res) => {
    try {
        const notification = await Notification.findOneAndUpdate(
            { _id: req.params.id, userId: req.user._id },
            { read: true },
            { new: true }
        );
        if (!notification) return res.status(404).json({ message: "Notification not found." });
        res.json({ notification });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const markAllNotificationsRead = async (req, res) => {
    try {
        await Notification.updateMany({ userId: req.user._id }, { read: true });
        res.json({ message: "All notifications marked as read." });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteNotification = async (req, res) => {
    try {
        await Notification.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
        res.json({ message: "Notification deleted." });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteAllNotifications = async (req, res) => {
    try {
        await Notification.deleteMany({ userId: req.user._id });
        res.json({ message: "Notifications cleared." });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
