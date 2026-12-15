import { useLayoutEffect, useRef, useState } from "react";
import { GoogleLogin, CredentialResponse } from "@react-oauth/google";
import IngredientDots from "./IngredientDots";

export const googleSignInEnabled = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID);

interface Props {
    text: "signin_with" | "signup_with" | "continue_with";
    onCredential: (response: CredentialResponse) => void;
    onError: () => void;
    /** The API is checking the credential. */
    pending?: boolean;
}

// Google renders its button in an iframe and only accepts widths of 200–400px.
const clampWidth = (px: number) => Math.round(Math.min(400, Math.max(200, px)));

/**
 * Google's own "Sign in with Google" button (its branding rules require their rendering),
 * sized to the form. Hidden when no client ID is configured.
 */
export default function GoogleSignInButton({ text, onCredential, onError, pending = false }: Props) {
    const boxRef = useRef<HTMLDivElement>(null);
    const [width, setWidth] = useState(400);

    useLayoutEffect(() => {
        const box = boxRef.current;
        if (!box) return;
        const observer = new ResizeObserver(([entry]) => setWidth(clampWidth(entry.contentRect.width)));
        observer.observe(box);
        return () => observer.disconnect();
    }, []);

    if (!googleSignInEnabled) return null;

    return (
        <div ref={boxRef} className="relative flex min-h-12 w-full justify-center" aria-busy={pending || undefined}>
            <GoogleLogin
                onSuccess={onCredential}
                onError={onError}
                text={text}
                theme="outline"
                size="large"
                shape="rectangular"
                logo_alignment="center"
                width={width}
            />
            {pending && (
                <div className="absolute inset-0 flex cursor-progress items-center justify-center gap-2.5 rounded-control bg-canvas/80 text-sm text-ink">
                    <IngredientDots tone="dark" />
                    <span>Signing in with Google…</span>
                </div>
            )}
        </div>
    );
}
