import { useRef } from "react";
import useDocumentMeta from "@/common/hooks/useDocumentMeta";
import { isEmailLike } from "../schemas";
import { useAuthScene } from "../context/AuthSceneContext";
import { useShake, useStaggerIn } from "../hooks/useStaggerIn";
import { useLogin } from "../hooks/useLogin";
import { useGoogleSignIn } from "../hooks/useGoogleSignIn";
import AuthHeading from "../components/ui/AuthHeading";
import TextField from "../components/ui/TextField";
import PasswordField from "../components/ui/PasswordField";
import Checkbox from "../components/ui/Checkbox";
import AuthButton from "../components/ui/AuthButton";
import TextLink from "../components/ui/TextLink";
import FormError from "../components/ui/FormError";
import GoogleSignInButton, { googleSignInEnabled } from "../components/ui/GoogleSignInButton";
import OrDivider from "../components/ui/OrDivider";

export default function Login() {
    useDocumentMeta({ title: "Sign in", path: "/login" });
    const containerRef = useRef<HTMLDivElement>(null);
    const shake = useShake(containerRef);
    const {
        step, showWelcome, clearServerError, email, password, serverError, fieldError,
        register, errors, isSubmitting, onSubmit,
    } = useLogin({ onFailure: shake });
    const google = useGoogleSignIn({ showWelcome, onFailure: shake, onStart: clearServerError });
    // Whichever method was tried last owns the error line.
    const submit: typeof onSubmit = (e) => { google.clearError(); return onSubmit(e); };

    useAuthScene({
        filled: step === "welcome" ? 3 : (isEmailLike(email) ? 1 : 0) + (password ? 1 : 0),
        order: [0, 2, 1, 3, 4],
        caption: step === "welcome" ? "Dinner, sorted." : "Cook with what you already have.",
        celebrate: step === "welcome",
    });
    useStaggerIn(containerRef, step);

    return (
        <div ref={containerRef}>
            {step === "form" && (
                <form noValidate onSubmit={submit} className="flex flex-col gap-7">
                    <AuthHeading title="Welcome back">Sign in to your recipes and favourites.</AuthHeading>

                    <div data-in data-fields className="flex flex-col gap-4">
                        <TextField
                            label="Email"
                            type="email"
                            placeholder="you@example.com"
                            autoComplete="email"
                            aria-invalid={errors.email ? true : undefined}
                            {...register("email")}
                        />
                        <PasswordField
                            label="Password"
                            placeholder="Your password"
                            autoComplete="current-password"
                            aria-invalid={errors.password ? true : undefined}
                            labelAside={<TextLink to="/auth/forgot-password" underline={false} className="text-[13px]">Forgot password?</TextLink>}
                            {...register("password")}
                        />
                        <Checkbox {...register("rememberMe")}>Keep me signed in</Checkbox>
                    </div>

                    <div data-in className="flex flex-col gap-3.5">
                        <FormError message={google.error ?? serverError ?? fieldError} />
                        <AuthButton type="submit" loading={isSubmitting} loadingText="Signing in…">Sign in</AuthButton>
                        {googleSignInEnabled && (
                            <>
                                <OrDivider />
                                <GoogleSignInButton
                                    text="signin_with"
                                    onCredential={google.onCredential}
                                    onError={google.onError}
                                    pending={google.isPending}
                                />
                            </>
                        )}
                        <p className="m-0 text-center text-sm text-ink-muted">
                            New to Wasfa? <TextLink to="/register">Create an account</TextLink>
                        </p>
                    </div>
                </form>
            )}

            {step === "welcome" && (
                <div className="flex flex-col gap-3.5" role="status">
                    <AuthHeading eyebrow="Signed in" tone="success" title={google.isNewUser ? "Welcome to Wasfa." : "Welcome back."}>
                        Taking you to your kitchen…
                    </AuthHeading>
                </div>
            )}
        </div>
    );
}
