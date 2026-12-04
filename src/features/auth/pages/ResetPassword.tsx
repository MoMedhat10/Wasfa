import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import api from "@/common/api";
import { PasswordFormSchema, passwordScore } from "../schemas";
import { PasswordFormSchemaType } from "../types";
import { useAuthScene } from "../context/AuthSceneContext";
import { useShake, useStaggerIn } from "../hooks/useStaggerIn";
import { apiMessage, apiStatus } from "../utils/apiError";
import AuthHeading from "../components/ui/AuthHeading";
import NewPasswordFields from "../components/ui/NewPasswordFields";
import AuthButton, { buttonClasses } from "../components/ui/AuthButton";
import TextLink from "../components/ui/TextLink";
import FormError from "../components/ui/FormError";

type Step = "validating" | "form" | "done" | "invalid";

/** Landing page for the reset link: /users/:userId/reset-password/:token */
export default function ResetPassword() {
    const { userId, token } = useParams<{ userId: string; token: string }>();
    const [step, setStep] = useState<Step>("validating");
    const [serverError, setServerError] = useState<string | null>(null);
    const endpoint = `/password/reset-password/${userId}/${token}`;

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors, isSubmitting },
    } = useForm<PasswordFormSchemaType>({
        resolver: zodResolver(PasswordFormSchema),
        mode: "onTouched",
        defaultValues: { password: "", confirmPassword: "" },
    });
    const [password, confirm] = watch(["password", "confirmPassword"]);

    useAuthScene({
        filled: step === "done" ? 5 : step === "form" ? passwordScore(password ?? "") : 0,
        order: [0, 1, 2, 3, 4],
        caption:
            step === "done" ? "Back in the kitchen."
                : step === "invalid" ? "That one went cold."
                    : "Fresh start.",
        celebrate: step === "done",
    });

    const containerRef = useRef<HTMLDivElement>(null);
    useStaggerIn(containerRef, step);
    const shake = useShake(containerRef);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                if (!userId || !token) throw new Error("Missing link parameters");
                await api.get(endpoint);
                if (!cancelled) setStep("form");
            } catch {
                if (!cancelled) setStep("invalid");
            }
        })();
        return () => { cancelled = true; };
    }, [endpoint, userId, token]);

    const onSubmit = async ({ password }: PasswordFormSchemaType) => {
        setServerError(null);
        try {
            await api.post(endpoint, { password });
            setStep("done");
        } catch (error) {
            const status = apiStatus(error);
            if (status === 404 || (status === 400 && /invalid link/i.test(apiMessage(error, "")))) {
                setStep("invalid");
                return;
            }
            setServerError(apiMessage(error, "We couldn't save your password. Please try again."));
            shake();
        }
    };

    return (
        <div ref={containerRef}>
            {step === "validating" && (
                <div className="flex flex-col gap-2.5" role="status">
                    <AuthHeading eyebrow="Password reset" title="Checking your link…">This only takes a moment.</AuthHeading>
                </div>
            )}

            {step === "form" && (
                <form noValidate onSubmit={handleSubmit(onSubmit, () => shake())} className="flex flex-col gap-[26px]">
                    <AuthHeading title="Choose a new password">
                        Pick something you haven't used on Wasfa before.
                    </AuthHeading>
                    <div data-in data-fields className="flex flex-col gap-4">
                        <NewPasswordFields
                            passwordProps={register("password")}
                            confirmProps={register("confirmPassword")}
                            password={password ?? ""}
                            confirm={confirm ?? ""}
                            passwordError={errors.password?.message}
                            confirmError={errors.confirmPassword?.message}
                            passwordLabel="New password"
                            passwordPlaceholder="New password"
                        />
                    </div>
                    <div data-in className="flex flex-col gap-3.5">
                        <FormError message={serverError} />
                        <AuthButton type="submit" loading={isSubmitting} loadingText="Saving…">
                            Save password
                        </AuthButton>
                    </div>
                </form>
            )}

            {step === "done" && (
                <div className="flex flex-col gap-6" role="status">
                    <AuthHeading eyebrow="All set" tone="success" title="Password updated.">
                        Sign in with your new password.
                    </AuthHeading>
                    <div data-in>
                        <Link to="/login" className={buttonClasses("primary")}>Sign in</Link>
                    </div>
                </div>
            )}

            {step === "invalid" && (
                <div className="flex flex-col gap-6">
                    <AuthHeading eyebrow="Link expired" tone="danger" title="This link has expired">
                        Reset links only work once. Request a new one and use it straight away.
                    </AuthHeading>
                    <div data-in className="flex flex-col gap-3.5">
                        <Link to="/auth/forgot-password" className={buttonClasses("primary")}>Send a new link</Link>
                        <TextLink to="/login" tone="muted" className="self-center">Back to sign in</TextLink>
                    </div>
                </div>
            )}
        </div>
    );
}
