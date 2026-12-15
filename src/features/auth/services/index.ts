import api from "@/common/api";
import { apiStatus } from "../utils/apiError";
import { GoogleLoginResponse, LoginFormInputs, LoginResponse, SignUpFormInputs } from "../types";


export async function login(data: LoginFormInputs) {
    const { data: res } = await api.post<LoginResponse>("/auth/login", data);
    return res;
}

/** Sign in (or sign up) with the ID token Google returned to the page. */
export async function googleLogin(credential: string) {
    const { data: res } = await api.post<GoogleLoginResponse>("/auth/google", { credential });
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
