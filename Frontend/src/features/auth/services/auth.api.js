import api from "../../../services/api"

function throwApiError(error, fallbackMessage) {
    throw new Error(error.response?.data?.message || fallbackMessage, { cause: error })
}

export async function register({ username, email, password }) {
    try {
        const response = await api.post("/api/auth/register", { username, email, password })
        return response.data
    } catch (error) {
        throwApiError(error, "Unable to register")
    }
}

export async function login({ email, password }) {
    try {
        const response = await api.post("/api/auth/login", { email, password })
        return response.data
    } catch (error) {
        throwApiError(error, "Unable to login")
    }
}

export async function logout() {
    try {
        const response = await api.get("/api/auth/logout")
        return response.data
    } catch (error) {
        throwApiError(error, "Unable to logout")
    }
}

export async function getMe() {
    const response = await api.get("/api/auth/get-me")
    return response.data
}