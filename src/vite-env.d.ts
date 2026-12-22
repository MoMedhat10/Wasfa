/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_BASE_URL: string;
    readonly VITE_STRIPE_BASIC_PLAN_PRICE_ID: string;
    readonly VITE_STRIPE_PRO_PLAN_PRICE_ID: string;
    readonly VITE_STRIPE_PORTAL_ID?: string;
    readonly VITE_SUPPORT_EMAIL: string;
    /** OAuth Web client ID for "Sign in with Google". Empty: the Google button is hidden. */
    readonly VITE_GOOGLE_CLIENT_ID?: string;
    /** "true" shows the AI assistant (page, nav link, floating button). Anything else hides it. */
    readonly VITE_ASSISTANT_ENABLED?: string;
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}
