import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { EmailVerificationStep } from "../types";
import { resendVerification, verifyEmail } from "../services";
import { apiMessage, wait } from "../utils/apiError";
import { recordVerifyResend, verifyLockUntil } from "../utils/sendLog";
import { useSendWithCooldown } from "./useSendWithCooldown";

/** Keep "Checking your link…" on screen at least this long so it can be read. */
const MIN_CHECKING_MS = 1000;

interface Options {
    /** Called after a new confirmation email was sent — pair with a hop. */
    onResent?: () => void;
}

/** Drives the email-verification page: /users/:userId/verify/:token */
export function useEmailVerification({ onResent }: Options = {}) {
    const { userId, token } = useParams<{ userId: string; token: string }>();
    const [step, setStep] = useState<EmailVerificationStep>("checking");
    const [resent, setResent] = useState(false);
    const [resendError, setResendError] = useState<string | null>(null);
    const { mutateAsync: requestResend, isPending: isResending } = useMutation({ mutationFn: resendVerification });

    // Resumes a resend lock that started before a refresh.
    const { cooldown, send } = useSendWithCooldown({
        lockUntil: verifyLockUntil,
        record: recordVerifyResend,
        initialKey: userId,
    });

    // Verify once, even under StrictMode's double effect run: the token is single-use.
    const attempted = useRef(false);
    useEffect(() => {
        if (attempted.current) return;
        attempted.current = true;

        (async () => {
            const started = Date.now();
            let ok = false;
            try {
                if (userId && token) {
                    await verifyEmail(userId, token);
                    ok = true;
                }
            } catch {
                ok = false;
            }
            await wait(Math.max(0, MIN_CHECKING_MS - (Date.now() - started)));
            setStep(ok ? "verified" : "invalid");
        })();
    }, [userId, token]);

    const resend = async () => {
        if (cooldown.active || isResending || !userId) return;
        try {
            const sent = await send(userId, () => {
                setResent(false);
                setResendError(null);
                return requestResend(userId);
            });
            if (sent) {
                setResent(true);
                onResent?.();
            }
        } catch (error) {
            setResent(false);
            setResendError(apiMessage(error, "We couldn't send a new link. Please try again."));
        }
    };

    return { step, resend, resent, resendError, isResending, cooldown };
}
