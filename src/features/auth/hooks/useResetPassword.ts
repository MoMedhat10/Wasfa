import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { PasswordFormSchema } from "../schemas";
import { PasswordFormSchemaType, ResetPasswordStep } from "../types";
import { checkResetLink, resetPassword } from "../services";
import { apiMessage, isInvalidLinkError } from "../utils/apiError";

interface Options {
    /** Called on an invalid submit or a failed request — pair with a shake. */
    onFailure?: () => void;
}

/** Drives the reset-link page: /users/:userId/reset-password/:token */
export function useResetPassword({ onFailure }: Options = {}) {
    const { userId, token } = useParams<{ userId: string; token: string }>();
    const [step, setStep] = useState<ResetPasswordStep>("validating");
    const [serverError, setServerError] = useState<string | null>(null);
    const { mutateAsync: savePassword } = useMutation({
        mutationFn: (password: string) => resetPassword(userId!, token!, password),
    });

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
    const [password = "", confirm = ""] = watch(["password", "confirmPassword"]);

    // Check the link before showing the form.
    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                if (!userId || !token) throw new Error("Missing link parameters");
                await checkResetLink(userId, token);
                if (!cancelled) setStep("form");
            } catch {
                if (!cancelled) setStep("invalid");
            }
        })();
        return () => { cancelled = true; };
    }, [userId, token]);

    const onValid = async ({ password }: PasswordFormSchemaType) => {
        setServerError(null);
        try {
            await savePassword(password);
            setStep("done");
        } catch (error) {
            if (isInvalidLinkError(error)) {
                setStep("invalid");
                return;
            }
            setServerError(apiMessage(error, "We couldn't save your password. Please try again."));
            onFailure?.();
        }
    };

    return {
        step,
        password,
        confirm,
        serverError,
        register,
        errors,
        isSubmitting,
        onSubmit: handleSubmit(onValid, () => onFailure?.()),
    };
}
