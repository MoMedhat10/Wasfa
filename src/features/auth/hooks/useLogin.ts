import { useCallback, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { loginSchema } from "../schemas";
import { LoginFormInputs, LoginStep } from "../types";
import { login } from "../services";
import { apiMessage, isBannedError } from "../utils/apiError";
import { useCompleteSignIn } from "./useCompleteSignIn";

interface Options {
    onFailure?: () => void;
}

export function useLogin({ onFailure }: Options = {}) {
    const navigate = useNavigate();
    const [step, setStep] = useState<LoginStep>("form");
    const showWelcome = useCallback(() => setStep("welcome"), []);
    const complete = useCompleteSignIn(showWelcome);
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
            await complete(res);
        } catch (error) {
            // The backend refuses a banned account's login with 403 { isBanned: true }.
            if (isBannedError(error)) {
                navigate("/banned", { replace: true });
                return;
            }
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
        showWelcome,
        clearServerError: useCallback(() => setServerError(null), []),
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
