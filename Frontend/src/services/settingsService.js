import api from "./api";

export const settingsService = {
    getProfileSettings: () => api.get("/settings/profile"),
    updateProfileSettings: (payload) => api.put("/settings/profile", payload),
    updatePassword: (payload) => api.put("/settings/password", payload),
    updateEmail: (payload) => api.put("/settings/email", payload),
    deleteAccount: () => api.delete("/settings/account"),
    logoutAllDevices: () => api.post("/settings/logout-all"),
    uploadProfilePicture: (payload) => api.post("/settings/profile/upload", payload),
    getSecurity: () => api.get("/settings/security"),
    updateSecurity: (payload) => api.put("/settings/security", payload),
    downloadHealthData: () => api.post("/settings/security/download"),
    deleteMedicalHistory: () => api.delete("/settings/security/history"),
};
