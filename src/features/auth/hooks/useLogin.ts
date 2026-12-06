import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { loginSchema } from "../schemas";
import { LoginFormInputs, LoginStep } from "../types";
import { login } from "../services";
import useAuthStore from "../store/auth";
import { apiMessage, wait } from "../utils/apiError";

const WELCOME_MS = 1100;

interface Options {
    onFailure?: () => void;
}

export function useLogin({ onFailure }: Options = {}) {
    const navigate = useNavigate();
    const setAccessToken = useAuthStore((s) => s.setAccessToken);
    const [step, setStep] = useState<LoginStep>("form");
    const [serverError, setServerError] = useState<string | null>(null);
    const { mutateAsync: signIn } = useMutation({ mutationFn: login });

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

    const onValid = async (data: LoginFormInputs) => {
        setServerError(null);
        try {
            const res = await signIn(data);

            if (res.isBanned) {
                navigate("/banned", { replace: true });
                return;
            }

            setStep("welcome");
            await wait(WELCOME_MS);
            // Store the token only now: the /login route redirects as soon as a token exists.
            setAccessToken(res.token);
            navigate(res.isAdmin ? "/admin" : "/", { replace: true });
        } catch (error) {
            setServerError(apiMessage(error, "We couldn't sign you in. Please try again."));
            onFailure?.();
        }
    };

    const onInvalid = () => {
        setServerError(null);
        onFailure?.();
    };

    return {
        step,
        email,
        password,
        serverError,
        /** First field error, shown in the single error line under the form. */
        fieldError: errors.email?.message ?? errors.password?.message,
        register,
        errors,
        isSubmitting,
        onSubmit: handleSubmit(onValid, onInvalid),
    };
}
