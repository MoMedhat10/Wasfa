import { useCallback, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { signUpSchema } from "../schemas";
import { SignUpFormInputs, SignUpStep } from "../types";
import { register as registerRequest } from "../services";
import { apiMessage } from "../utils/apiError";

interface Options {
    /** Called on an invalid submit or a failed request — pair with a shake. */
    onFailure?: () => void;
}

export function useSignUp({ onFailure }: Options = {}) {
    const [step, setStep] = useState<SignUpStep>("form");
    const [serverError, setServerError] = useState<string | null>(null);
    const [sentTo, setSentTo] = useState("");
    const showWelcome = useCallback(() => setStep("welcome"), []);
    const { mutateAsync: createAccount } = useMutation({ mutationFn: registerRequest });

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors, isSubmitting },
    } = useForm<SignUpFormInputs>({
        resolver: zodResolver(signUpSchema),
        mode: "onTouched",
        defaultValues: { username: "", email: "", password: "", confirmPassword: "", agreedToTerms: false },
    });
    const [password = "", confirm = ""] = watch(["password", "confirmPassword"]);

    const onValid = async (data: SignUpFormInputs) => {
        setServerError(null);
        try {
            await createAccount(data);
            setSentTo(data.email);
            setStep("inbox");
        } catch (error) {
            setServerError(apiMessage(error, "We couldn't create your account. Please try again."));
            onFailure?.();
        }
    };

    return {
        step,
        showWelcome,
        clearServerError: useCallback(() => setServerError(null), []),
        sentTo,
        serverError,
        password,
        confirm,
        register,
        errors,
        isSubmitting,
        onSubmit: handleSubmit(onValid, () => onFailure?.()),
        backToForm: () => setStep("form"),
    };
}
