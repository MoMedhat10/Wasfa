import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "@/common/api";
import { useAuthScene } from "../context/AuthSceneContext";
import { useStaggerIn } from "../hooks/useStaggerIn";
import { useCooldown } from "../hooks/useCooldown";
import { apiMessage, wait } from "../utils/apiError";
import { recordVerifyResend, verifyLockUntil } from "../utils/sendLog";
import AuthHeading from "../components/ui/AuthHeading";
import AuthButton, { buttonClasses } from "../components/ui/AuthButton";
import TextLink from "../components/ui/TextLink";
import FormError from "../components/ui/FormError";

type Step = "checking" | "verified" | "invalid";

const MIN_CHECKING_MS = 1000;

/** Landing page for the email-verification link: /users/:userId/verify/:token */
export default function EmailConfirmation() {
    const { userId, token } = useParams<{ userId: string; token: string }>();
    const [step, setStep] = useState<Step>("checking");
    const [resendState, setResendState] = useState<{ sending: boolean; sent: boolean; error: string | null }>({
        sending: false, sent: false, error: null,
    });
    // Resume a resend lock that started before a refresh.
    const cooldown = useCooldown(30, () => (userId ? verifyLockUntil(userId) : 0));

    const { hop } = useAuthScene({
        filled: step === "checking" ? 3 : step === "verified" ? 5 : 0,
        simmer: step === "checking" ? 2 : 0,
        caption: step === "checking" ? "Nearly ready." : step === "verified" ? "Let’s cook." : "That one went cold.",
        celebrate: step === "verified",
    });

    const containerRef = useRef<HTMLDivElement>(null);
    useStaggerIn(containerRef, step);

    // Verify once, even under StrictMode's double effect run.
    const attempted = useRef(false);
    useEffect(() => {
        if (attempted.current) return;
        attempted.current = true;

        (async () => {
            const started = Date.now();
            let ok = false;
            try {
                if (userId && token) {
                    await api.get(`/auth/users/${userId}/verify/${token}`);
                    ok = true;
                }
            } catch {
                ok = false;
            }
            // Let the "checking" state read before switching.
            await wait(Math.max(0, MIN_CHECKING_MS - (Date.now() - started)));
            setStep(ok ? "verified" : "invalid");
        })();
    }, [userId, token]);

    const resend = async () => {
        if (cooldown.active || resendState.sending || !userId) return;
        // Another tab may have resent in the last 30 s.
        const lockedUntil = verifyLockUntil(userId);
        if (lockedUntil) {
            cooldown.startUntil(lockedUntil);
            return;
        }
        setResendState({ sending: true, sent: false, error: null });
        try {
            await api.post(`/auth/users/${userId}/resend-verification-token`);
            recordVerifyResend(userId);
            setResendState({ sending: false, sent: true, error: null });
            cooldown.start();
            hop();
        } catch (error) {
            setResendState({ sending: false, sent: false, error: apiMessage(error, "We couldn't send a new link. Please try again.") });
        }
    };

    return (
        <div ref={containerRef}>
            {step === "checking" && (
                <div className="flex flex-col gap-2.5" role="status">
                    <AuthHeading eyebrow="Confirming" title="Checking your link…">This only takes a moment.</AuthHeading>
                </div>
            )}

            {step === "verified" && (
                <div className="flex flex-col gap-6" role="status">
                    <AuthHeading eyebrow="Email confirmed" tone="success" title="You're in.">
                        Your account is active. Sign in to start cooking.
                    </AuthHeading>
                    <div data-in>
                        <Link to="/login" className={buttonClasses("primary")}>Sign in</Link>
                    </div>
                </div>
            )}

            {step === "invalid" && (
                <div className="flex flex-col gap-6">
                    <AuthHeading eyebrow="Link expired" tone="danger" title="This link has expired">
                        Confirmation links only work once. If you've already confirmed, just sign in. Otherwise we can send you a fresh one.
                    </AuthHeading>
                    <div data-in className="flex flex-col gap-3.5">
                        <FormError message={resendState.error} />
                        {resendState.sent && (
                            <p role="status" className="m-0 text-sm text-success">New link sent. Check your inbox.</p>
                        )}
                        <AuthButton
                            variant="outline"
                            onClick={resend}
                            waiting={cooldown.active}
                            loading={resendState.sending}
                            loadingText="Sending…"
                        >
                            {cooldown.active ? `Resend in ${cooldown.label}` : "Send a new confirmation email"}
                        </AuthButton>
                        <TextLink to="/login" tone="muted" className="self-center">Back to sign in</TextLink>
                    </div>
                </div>
            )}
        </div>
    );
}
