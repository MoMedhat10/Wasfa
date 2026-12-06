import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { EmailFormSchema } from "../schemas";
import { EmailFormSchemaType, ForgotPasswordStep } from "../types";
import { requestResetLink } from "../services";
import { apiMessage } from "../utils/apiError";
import { latestResetSend, recordResetSend, resetLockUntil } from "../utils/sendLog";
import { useSendWithCooldown } from "./useSendWithCooldown";

const SEND_ERROR = "We couldn't send the link. Please try again.";

interface Options {
    /** Called on an invalid submit or a failed send — pair with a shake. */
    onFailure?: () => void;
    /** Called after the link was sent again — pair with a hop. */
    onResent?: () => void;
}

export function useForgotPassword({ onFailure, onResent }: Options = {}) {
    const [searchParams, setSearchParams] = useSearchParams();
    // After a refresh on "?sent=1", bring back the "Check your inbox" screen for the last email sent.
    const [restored] = useState(() => (searchParams.get("sent") === "1" ? latestResetSend() : null));

    const [step, setStep] = useState<ForgotPasswordStep>(restored ? "sent" : "form");
    const [sentTo, setSentTo] = useState(restored?.email ?? "");
    const [serverError, setServerError] = useState<string | null>(null);
    const { mutateAsync: sendLink, isPending: isSending } = useMutation({ mutationFn: requestResetLink });

    const { cooldown, send } = useSendWithCooldown({
        lockUntil: resetLockUntil,
        record: recordResetSend,
        initialKey: restored?.email,
    });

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

    const onValid = async ({ email }: EmailFormSchemaType) => {
        setServerError(null);
        try {
            await send(email, () => sendLink(email));
            showSent(email);
        } catch (error) {
            setServerError(apiMessage(error, SEND_ERROR));
            onFailure?.();
        }
    };

    const resend = async () => {
        if (cooldown.active || isSending) return;
        setServerError(null);
        try {
            if (await send(sentTo, () => sendLink(sentTo))) onResent?.();
        } catch (error) {
            setServerError(apiMessage(error, SEND_ERROR));
        }
    };

    return {
        step,
        email,
        sentTo,
        serverError,
        register,
        errors,
        isSubmitting,
        onSubmit: handleSubmit(onValid, () => onFailure?.()),
        resend,
        isResending: step === "sent" && isSending,
        cooldown,
        showForm,
    };
}
