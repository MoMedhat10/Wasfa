import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import useAuthStore from "../store/auth";
import { LoginResponse } from "../types";
import { wait } from "../utils/apiError";

const WELCOME_MS = 1100;

/**
 * What every successful sign-in does, whatever the method (password or Google):
 * banned accounts go to /banned; others see the welcome step, then land on their home.
 */
export function useCompleteSignIn(showWelcome: () => void) {
    const navigate = useNavigate();
    const setAccessToken = useAuthStore((s) => s.setAccessToken);

    return useCallback(async (res: LoginResponse) => {
        if (res.isBanned) {
            navigate("/banned", { replace: true });
            return;
        }

        showWelcome();
        await wait(WELCOME_MS);
        // Store the token only now: the /login and /register routes redirect as soon as a token exists.
        setAccessToken(res.token);
        navigate(res.isAdmin ? "/admin" : "/", { replace: true });
    }, [navigate, setAccessToken, showWelcome]);
}
