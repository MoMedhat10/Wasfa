import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import api from "@/common/api";
import { passwordScore, signUpSchema } from "../schemas";
import { SignUpFormInputs } from "../types";
import { useAuthScene } from "../context/AuthSceneContext";
import { useShake, useStaggerIn } from "../hooks/useStaggerIn";
import { apiMessage } from "../utils/apiError";
import AuthHeading from "../components/ui/AuthHeading";
import TextField from "../components/ui/TextField";
import NewPasswordFields from "../components/ui/NewPasswordFields";
import Checkbox from "../components/ui/Checkbox";
import AuthButton, { buttonClasses } from "../components/ui/AuthButton";
import TextLink from "../components/ui/TextLink";
import FormError from "../components/ui/FormError";
import { Link } from "react-router-dom";

type Step = "form" | "inbox";

export default function SignUp() {
    const [step, setStep] = useState<Step>("form");
    const [serverError, setServerError] = useState<string | null>(null);
    const [sentTo, setSentTo] = useState("");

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

    const [password, confirm] = watch(["password", "confirmPassword"]);

    useAuthScene({
        filled: step === "inbox" ? 3 : passwordScore(password ?? ""),
        order: [0, 1, 2, 3, 4],
        simmer: step === "inbox" ? 1 : 0,
        caption: step === "inbox" ? "Simmering…" : "Your pantry, your recipes.",
    });

    const containerRef = useRef<HTMLDivElement>(null);
    useStaggerIn(containerRef, step);
    const shake = useShake(containerRef);

    const onSubmit = async (data: SignUpFormInputs) => {
        setServerError(null);
        try {
            await api.post("/auth/register", data);
            setSentTo(data.email);
            setStep("inbox");
        } catch (error) {
            setServerError(apiMessage(error, "We couldn't create your account. Please try again."));
            shake();
        }
    };

    return (
        <div ref={containerRef}>
            {step === "form" && (
                <form noValidate onSubmit={handleSubmit(onSubmit, () => shake())} className="flex flex-col gap-5">
                    <AuthHeading title="Create your account">
                        Free to start. Find recipes from what's already in your kitchen.
                    </AuthHeading>

                    <div data-in data-fields className="flex flex-col gap-3.5">
                        <TextField
                            label="Username"
                            placeholder="sara_cooks"
                            autoComplete="username"
                            error={errors.username?.message}
                            {...register("username")}
                        />
                        <TextField
                            label="Email"
                            type="email"
                            placeholder="you@example.com"
                            autoComplete="email"
                            error={errors.email?.message}
                            {...register("email")}
                        />
                        <NewPasswordFields
                            passwordProps={register("password")}
                            confirmProps={register("confirmPassword")}
                            password={password ?? ""}
                            confirm={confirm ?? ""}
                            passwordError={errors.password?.message}
                            confirmError={errors.confirmPassword?.message}
                        />
                        <Checkbox error={errors.agreedToTerms?.message} {...register("agreedToTerms")}>
                            I agree to the{" "}
                            <span className="text-primary underline underline-offset-[3px]">Terms of Service</span> and{" "}
                            <span className="text-primary underline underline-offset-[3px]">Privacy Policy</span>
                        </Checkbox>
                    </div>

                    <div data-in className="flex flex-col gap-3.5">
                        <FormError message={serverError} />
                        <AuthButton type="submit" loading={isSubmitting} loadingText="Creating account…">
                            Create account
                        </AuthButton>
                        <p className="m-0 text-center text-sm text-ink-muted">
                            Already have an account? <TextLink to="/login">Sign in</TextLink>
                        </p>
                    </div>
                </form>
            )}

            {step === "inbox" && (
                <div className="flex flex-col gap-6" role="status">
                    <AuthHeading eyebrow="One last step" title="Check your inbox">
                        We sent a confirmation link to <b className="font-medium text-ink">{sentTo}</b>. Open it to activate your account.
                    </AuthHeading>
                    <div data-in className="flex flex-col gap-3.5">
                        <p className="m-0 text-sm text-ink-muted">
                            Can't find it? Check your spam or promotions folder.
                        </p>
                        <Link to="/login" className={buttonClasses("outline")}>I've confirmed — sign in</Link>
                        <p className="m-0 text-sm text-ink-muted">
                            Wrong email? <TextLink onClick={() => setStep("form")}>Go back</TextLink>
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
