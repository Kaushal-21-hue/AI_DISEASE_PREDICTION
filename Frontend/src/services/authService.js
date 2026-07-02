import axios from "axios";

const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const authApi = axios.create({
    baseURL: API_URL,
});

export const register = async (payload) => {
    return authApi.post("/auth/register", payload);
};

export const login = async (payload) => {
    return authApi.post("/auth/login", payload);
};

