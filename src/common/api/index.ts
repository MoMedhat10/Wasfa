import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import useAuthStore from '@/features/auth/store/auth';
import { OriginalRequest } from '../interfacess';
import { isBannedError } from '@/features/auth/utils/apiError';

const base = import.meta.env.VITE_BASE_URL;

const api: AxiosInstance = axios.create({
    baseURL: base,
    withCredentials: true,
});


api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    const token: string | null = useAuthStore.getState().accessToken;
    console.log('🔑 Request interceptor - Token:', token ? 'EXISTS' : 'MISSING');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

/**
 * Sign-in requests: their 401 means wrong credentials (not an expired session) and their
 * 403 banned is shown by the sign-in hooks, so the handlers below leave them alone.
 */
const PUBLIC_AUTH_PATHS = ['/auth/login', '/auth/google'];
const isPublicAuthRequest = (url?: string) => PUBLIC_AUTH_PATHS.some((path) => url?.endsWith(path));

/** Sign the user out and show the banned page (a full reload, so no stale state survives). */
function sendToBannedPage() {
    useAuthStore.getState().removeAccessToken();
    useAuthStore.persist.clearStorage();
    if (window.location.pathname !== '/banned') {
        window.location.href = '/banned';
    }
}

// Refresh token logic
api.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
        const originalRequest: OriginalRequest = error.config as OriginalRequest;

        // A banned account: the backend answers 403 { isBanned: true } on every request.
        // Sign-in handles this itself (useLogin, useGoogleSignIn), so it isn't redirected here.
        if (isBannedError(error) && !isPublicAuthRequest(originalRequest?.url)) {
            sendToBannedPage();
            return Promise.reject(error);
        }

        // Handle 401 errors (unauthorized)
        if (error.response?.status === 401 && !originalRequest._retry && !isPublicAuthRequest(originalRequest.url)) {
            originalRequest._retry = true;

            try {
                console.log('Access token expired, attempting to refresh...');
                
                const res = await axios.post<{ token: string }>(
                    `${base}/auth/refresh-token`,
                    {},
                    { withCredentials: true }
                );

                const newToken: string = res.data.token;
                
                console. log('Token refreshed successfully');
                
                useAuthStore.getState().setAccessToken(newToken);

               
                return api.request(originalRequest);
            } catch (err) {
                console.error('Refresh token failed:', err);
                console.log('Response:', (err as AxiosError).response?.data);

                
                // Banned since logging in: the refresh is refused with 403 { isBanned: true }.
                if (isBannedError(err)) {
                    sendToBannedPage();
                    return Promise.reject(err);
                }

                useAuthStore.getState().removeAccessToken();
                useAuthStore.persist.clearStorage();
                 window.location.href = '/login';
                
                return Promise.reject(err);
            }
        }

        return Promise.reject(error);
    }
);

export default api;