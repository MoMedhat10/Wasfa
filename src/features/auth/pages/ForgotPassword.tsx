import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import api from "@/common/api";
import { EmailFormSchema, isEmailLike } from "../schemas";
import { EmailFormSchemaType } from "../types";
import { useAuthScene } from "../context/AuthSceneContext";
import { useShake, useStaggerIn } from "../hooks/useStaggerIn";
import { useCooldown } from "../hooks/useCooldown";
import { apiMessage, apiStatus } from "../utils/apiError";
import { latestResetSend, recordResetSend, resetLockUntil } from "../utils/sendLog";
import AuthHeading from "../components/ui/AuthHeading";
import TextField from "../components/ui/TextField";
import AuthButton from "../components/ui/AuthButton";
import TextLink from "../components/ui/TextLink";
import FormError from "../components/ui/FormError";

type Step = "form" | "sent";

/**
 * Sends the reset link. "User not found" (404) is shown as success too, so the
 * screen never reveals which emails have an account.
 */
async function requestResetLink(email: string) {
    try {
        await api.post("/password/reset-link", { email });
    } catch (error) {
        if (apiStatus(error) !== 404) throw error;
    }
}

export default function ForgotPassword() {
    const [searchParams, setSearchParams] = useSearchParams();
    // After a refresh on "?sent=1", bring back the "Check your inbox" screen for the last email sent.
    const [restored] = useState(() => (searchParams.get("sent") === "1" ? latestResetSend() : null));

    const [step, setStep] = useState<Step>(restored ? "sent" : "form");
    const [sentTo, setSentTo] = useState(restored?.email ?? "");
    const [serverError, setServerError] = useState<string | null>(null);
    const [resending, setResending] = useState(false);
    const cooldown = useCooldown(30, () => (restored ? resetLockUntil(restored.email) : 0));

    // "?sent=1" with nothing remembered (expired or storage blocked): show the plain form.
    useEffect(() => {
        if (searchParams.get("sent") === "1" && !restored) setSearchParams({}, { replace: true });
        // Only on first load.
    }, []);

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors, isSubmitting },
    } = useForm<EmailFormSchemaType>({
        resolver: zodResolver(EmailFormSchema),
        defaultValues: { email: restored?.email ?? "" },
    });
    const email = watch("email") ?? "";

    const { hop } = useAuthScene({
        filled: step === "sent" ? 2 : isEmailLike(email) ? 1 : 0,
        simmer: step === "sent" ? 1 : 0,
        caption: step === "sent" ? "Simmering…" : "Happens to every cook.",
    });

    const containerRef = useRef<HTMLDivElement>(null);
    useStaggerIn(containerRef, step);
    const shake = useShake(containerRef);

    const showSent = (email: string) => {
        setSentTo(email);
        setStep("sent");
        setSearchParams({ sent: "1" }, { replace: true });
    };

    const showForm = () => {
        setServerError(null);
        setStep("form");
        setSearchParams({}, { replace: true });
    };

    /**
     * Every send goes through here. If this email was sent to in the last 30 s
     * (this tab, a refresh, or another tab), skip the API and just resume the countdown.
     * Returns true when an email was actually requested.
     */
    const sendResetLink = async (email: string) => {
        const lockedUntil = resetLockUntil(email);
        if (lockedUntil) {
            cooldown.startUntil(lockedUntil);
            return false;
        }
        await requestResetLink(email);
        recordResetSend(email);
        cooldown.start();
        return true;
    };

    const onSubmit = async ({ email }: EmailFormSchemaType) => {
        setServerError(null);
        try {
            await sendResetLink(email);
            showSent(email);
        } catch (error) {
            setServerError(apiMessage(error, "We couldn't send the link. Please try again."));
            shake();
        }
    };

    const resend = async () => {
        if (cooldown.active || resending) return;
        setServerError(null);
        setResending(true);
        try {
            if (await sendResetLink(sentTo)) hop();
        } catch (error) {
            setServerError(apiMessage(error, "We couldn't send the link. Please try again."));
        } finally {
            setResending(false);
        }
    };

    return (
        <div ref={containerRef}>
            {step === "form" && (
                <form noValidate onSubmit={handleSubmit(onSubmit, () => shake())} className="flex flex-col gap-[26px]">
                    <div data-in className="self-start">
                        <TextLink to="/login" tone="muted">← Back to sign in</TextLink>
                    </div>
                    <AuthHeading title="Reset your password">
                        Enter the email you signed up with and we'll send you a link to choose a new one.
                    </AuthHeading>
                    <div data-in data-fields>
                        <TextField
                            label="Email"
                            type="email"
                            placeholder="you@example.com"
                            autoComplete="email"
                            error={errors.email?.message}
                            {...register("email")}
                        />
                    </div>
                    <div data-in className="flex flex-col gap-3.5">
                        <FormError message={serverError} />
                        <AuthButton type="submit" loading={isSubmitting} loadingText="Sending…">Send reset link</AuthButton>
                    </div>
                </form>
            )}

            {step === "sent" && (
                <div className="flex flex-col gap-6" role="status">
                    <AuthHeading eyebrow="Link sent" title="Check your inbox">
                        If an account exists for <b className="font-medium text-ink">{sentTo}</b>, a reset link is on its way.
                    </AuthHeading>
                    <div data-in className="flex flex-col gap-3.5">
                        <FormError message={serverError} />
                        <AuthButton
                            variant="outline"
                            onClick={resend}
                            waiting={cooldown.active}
                            loading={resending}
                            loadingText="Sending…"
                        >
                            {cooldown.active ? `Resend in ${cooldown.label}` : "Resend email"}
                        </AuthButton>
                        <p className="m-0 text-sm text-ink-muted">
                            <TextLink onClick={showForm}>Use a different email</TextLink>
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
