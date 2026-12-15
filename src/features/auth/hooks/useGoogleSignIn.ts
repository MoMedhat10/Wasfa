import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import type { CredentialResponse } from "@react-oauth/google";
import { googleLogin } from "../services";
import { apiMessage, isBannedError } from "../utils/apiError";
import { useCompleteSignIn } from "./useCompleteSignIn";

interface Options {
    /** Switch the page to its welcome step. */
    showWelcome: () => void;
    /** Called when Google or the API refuses — pair with a shake. */
    onFailure?: () => void;
    /** Called when a Google attempt starts — clear the email form's error. */
    onStart?: () => void;
}

/** "Sign in with Google": sends Google's ID token to the API and finishes like a password login. */
export function useGoogleSignIn({ showWelcome, onFailure, onStart }: Options) {
    const navigate = useNavigate();
    const complete = useCompleteSignIn(showWelcome);
    const [error, setError] = useState<string | null>(null);
    const [isNewUser, setIsNewUser] = useState(false);
    const { mutateAsync: signIn, isPending } = useMutation({ mutationFn: googleLogin });

    const onCredential = useCallback(async ({ credential }: CredentialResponse) => {
        setError(null);
        onStart?.();
        if (!credential) {
            setError("Google didn't return your account. Please try again.");
            onFailure?.();
            return;
        }
        try {
            const res = await signIn(credential);
            setIsNewUser(res.isNewUser);
            await complete(res);
        } catch (err) {
            if (isBannedError(err)) {
                navigate("/banned", { replace: true });
                return;
            }
            setError(apiMessage(err, "Google sign-in failed. Please try again."));
            onFailure?.();
        }
    }, [signIn, complete, navigate, onFailure, onStart]);

    const onError = useCallback(() => {
        onStart?.();
        setError("Google sign-in was cancelled or blocked. Please try again.");
        onFailure?.();
    }, [onFailure, onStart]);

    const clearError = useCallback(() => setError(null), []);

    return { onCredential, onError, clearError, isPending, error, isNewUser };
}
