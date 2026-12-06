import api from "@/common/api";
import { apiStatus } from "../utils/apiError";
import { LoginFormInputs, LoginResponse, SignUpFormInputs } from "../types";

/**
 * Raw API calls for the auth screens. Errors are re-thrown untouched (AxiosError)
 * so callers can read the status / message with utils/apiError.
 */

export async function login(data: LoginFormInputs) {
    const { data: res } = await api.post<LoginResponse>("/auth/login", data);
    return res;
}

export async function register(data: SignUpFormInputs) {
    await api.post("/auth/register", data);
}

export async function verifyEmail(userId: string, token: string) {
    await api.get(`/auth/users/${userId}/verify/${token}`);
}

export async function resendVerification(userId: string) {
    await api.post(`/auth/users/${userId}/resend-verification-token`);
}

/**
 * Sends the reset link. "User not found" (404) is treated as success too, so the
 * screen never reveals which emails have an account.
 */
export async function requestResetLink(email: string) {
    try {
        await api.post("/password/reset-link", { email });
    } catch (error) {
        if (apiStatus(error) !== 404) throw error;
    }
}

const resetEndpoint = (userId: string, token: string) => `/password/reset-password/${userId}/${token}`;

export async function checkResetLink(userId: string, token: string) {
    await api.get(resetEndpoint(userId, token));
}

export async function resetPassword(userId: string, token: string, password: string) {
    await api.post(resetEndpoint(userId, token), { password });
}
