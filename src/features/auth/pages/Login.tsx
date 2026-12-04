import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
import api from "@/common/api";
import { isEmailLike, loginSchema } from "../schemas";
import { LoginFormInputs } from "../types";
import useAuthStore from "../store/auth";
import { useAuthScene } from "../context/AuthSceneContext";
import { useShake, useStaggerIn } from "../hooks/useStaggerIn";
import { apiMessage, wait } from "../utils/apiError";
import AuthHeading from "../components/ui/AuthHeading";
import TextField from "../components/ui/TextField";
import PasswordField from "../components/ui/PasswordField";
import Checkbox from "../components/ui/Checkbox";
import AuthButton from "../components/ui/AuthButton";
import TextLink from "../components/ui/TextLink";
import FormError from "../components/ui/FormError";

type Step = "form" | "welcome";

interface LoginResponse {
    token: string;
    message: string;
    isAdmin: boolean;
    isBanned: boolean;
}

export default function Login() {
    const navigate = useNavigate();
    const { setAccessToken } = useAuthStore();
    const [step, setStep] = useState<Step>("form");
    const [serverError, setServerError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors, isSubmitting },
    } = useForm<LoginFormInputs>({
        resolver: zodResolver(loginSchema),
        defaultValues: { email: "", password: "", rememberMe: true },
    });

    const email = watch("email") ?? "";
    const password = watch("password") ?? "";

    useAuthScene({
        filled: step === "welcome" ? 3 : (isEmailLike(email) ? 1 : 0) + (password ? 1 : 0),
        order: [0, 2, 1, 3, 4],
        caption: step === "welcome" ? "Dinner, sorted." : "Cook with what you already have.",
        celebrate: step === "welcome",
    });

    const containerRef = useRef<HTMLDivElement>(null);
    useStaggerIn(containerRef, step);
    const shake = useShake(containerRef);

    const onSubmit = async (data: LoginFormInputs) => {
        setServerError(null);
        try {
            const { data: res } = await api.post<LoginResponse>("/auth/login", data);

            if (res.isBanned) {
                navigate("/banned", { replace: true });
                return;
            }

            setStep("welcome");
            await wait(1100);
            // Store the token only now: the /login route redirects as soon as a token exists.
            setAccessToken(res.token);
            navigate(res.isAdmin ? "/admin" : "/", { replace: true });
        } catch (error) {
            setServerError(apiMessage(error, "We couldn't sign you in. Please try again."));
            shake();
        }
    };

    const onInvalid = () => {
        setServerError(null);
        shake();
    };

    const fieldError = errors.email?.message ?? errors.password?.message;

    return (
        <div ref={containerRef}>
            {step === "form" && (
                <form noValidate onSubmit={handleSubmit(onSubmit, onInvalid)} className="flex flex-col gap-7">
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
                        <FormError message={serverError ?? fieldError} />
                        <AuthButton type="submit" loading={isSubmitting} loadingText="Signing in…">Sign in</AuthButton>
                        <p className="m-0 text-center text-sm text-ink-muted">
                            New to Wasfa? <TextLink to="/register">Create an account</TextLink>
                        </p>
                    </div>
                </form>
            )}

            {step === "welcome" && (
                <div className="flex flex-col gap-3.5" role="status">
                    <AuthHeading eyebrow="Signed in" tone="success" title="Welcome back.">
                        Taking you to your kitchen…
                    </AuthHeading>
                </div>
            )}
        </div>
    );
}
