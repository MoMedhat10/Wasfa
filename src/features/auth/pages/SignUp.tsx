import { useRef } from "react";
import { Link } from "react-router-dom";
import { passwordScore } from "../schemas";
import { useAuthScene } from "../context/AuthSceneContext";
import { useShake, useStaggerIn } from "../hooks/useStaggerIn";
import { useSignUp } from "../hooks/useSignUp";
import AuthHeading from "../components/ui/AuthHeading";
import TextField from "../components/ui/TextField";
import NewPasswordFields from "../components/ui/NewPasswordFields";
import Checkbox from "../components/ui/Checkbox";
import AuthButton, { buttonClasses } from "../components/ui/AuthButton";
import TextLink from "../components/ui/TextLink";
import FormError from "../components/ui/FormError";

export default function SignUp() {
    const containerRef = useRef<HTMLDivElement>(null);
    const shake = useShake(containerRef);
    const {
        step, sentTo, serverError, password, confirm,
        register, errors, isSubmitting, onSubmit, backToForm,
    } = useSignUp({ onFailure: shake });

    useAuthScene({
        filled: step === "inbox" ? 3 : passwordScore(password),
        order: [0, 1, 2, 3, 4],
        simmer: step === "inbox" ? 1 : 0,
        caption: step === "inbox" ? "Simmering…" : "Your pantry, your recipes.",
    });
    useStaggerIn(containerRef, step);

    return (
        <div ref={containerRef}>
            {step === "form" && (
                <form noValidate onSubmit={onSubmit} className="flex flex-col gap-5">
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
                            password={password}
                            confirm={confirm}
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
                            Wrong email? <TextLink onClick={backToForm}>Go back</TextLink>
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
