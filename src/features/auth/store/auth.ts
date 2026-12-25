import { jwtDecode } from 'jwt-decode';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AuthStore } from '../interfaces';

/** The saved token, or null if it can't be decoded. */
function readableToken(saved: unknown): string | null {
    const token = (saved as Partial<AuthStore> | undefined)?.accessToken;
    if (!token) return null;
    try {
        jwtDecode(token);
        return token;
    } catch {
        return null;
    }
}

const useAuthStore = create<AuthStore>()(
    persist(
        (set) => ({
            accessToken: null,

            setAccessToken: (newToken) => set({ accessToken: newToken }),
            removeAccessToken: () => set({ accessToken: null }),
        }),
        {
            name: 'auth-storage',
            // Many components decode the token while rendering, so a damaged one would crash every page on every visit.
            // Dropping it here just signs the visitor out.
            merge: (saved, current) => ({ ...current, accessToken: readableToken(saved) }),
        }
    )
)

export default useAuthStore
