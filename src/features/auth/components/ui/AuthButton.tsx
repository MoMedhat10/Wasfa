import { ButtonHTMLAttributes, forwardRef, MouseEvent } from "react";
import IngredientDots from "./IngredientDots";

export type ButtonVariant = "primary" | "outline" | "dark";

const variantClass: Record<ButtonVariant, { base: string; hover: string }> = {
    primary: { base: "border border-transparent bg-primary text-white", hover: "hover:bg-primary-hover" },
    outline: { base: "border border-ink bg-transparent text-ink", hover: "hover:bg-ink/5" },
    dark: { base: "border border-transparent bg-ink text-canvas", hover: "hover:bg-ink-dark" },
};

/**
 * Class string for anything that should look like an auth button (e.g. a <Link> or <a>).
 * `busy` = loading or waiting: the button turns lighter and loses its hover colour.
 */
export function buttonClasses(variant: ButtonVariant = "primary", busy = false) {
    const { base, hover } = variantClass[variant];
    return (
        "inline-flex h-12 w-full items-center justify-center rounded-control px-4 font-body text-[15px] font-medium no-underline " +
        "transition-[background-color,opacity] duration-150 focus-visible:shadow-focus focus-visible:outline-none " +
        `${base} ${busy ? "cursor-progress opacity-70" : `cursor-pointer ${hover}`}`
    );
}

interface AuthButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    /** Request in flight: lighter, shows the ingredient dots, ignores presses. */
    loading?: boolean;
    loadingText?: string;
    /** Temporarily unavailable (e.g. a resend cooldown): lighter and ignores presses, no dots. */
    waiting?: boolean;
}

const AuthButton = forwardRef<HTMLButtonElement, AuthButtonProps>(function AuthButton(
    { variant = "primary", loading = false, loadingText, waiting = false, className = "", children, type = "button", onClick, ...props },
    ref,
) {
    const busy = loading || waiting;

    const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
        // Block repeat presses: this also cancels Enter-key submission, which arrives as a click on the submit button.
        if (busy) {
            e.preventDefault();
            return;
        }
        onClick?.(e);
    };

    return (
        <button
            ref={ref}
            type={type}
            aria-disabled={busy || undefined}
            aria-busy={loading || undefined}
            className={`${buttonClasses(variant, busy)} ${className}`}
            onClick={handleClick}
            {...props}
        >
            {loading ? (
                <span className="inline-flex items-center gap-2.5">
                    <IngredientDots tone={variant === "outline" ? "dark" : "light"} />
                    <span>{loadingText ?? children}</span>
                </span>
            ) : (
                children
            )}
        </button>
    );
});

export default AuthButton;
