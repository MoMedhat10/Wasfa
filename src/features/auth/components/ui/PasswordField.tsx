import { forwardRef, useState } from "react";
import TextField, { TextFieldProps } from "./TextField";

interface PasswordFieldProps extends Omit<TextFieldProps, "type" | "trailing"> {
    /** Controlled visibility — pass both to share one toggle between fields. */
    shown?: boolean;
    onToggleShown?: () => void;
}

/** TextField with a Show/Hide toggle. */
const PasswordField = forwardRef<HTMLInputElement, PasswordFieldProps>(function PasswordField(
    { shown: shownProp, onToggleShown, ...props },
    ref,
) {
    const [shownState, setShownState] = useState(false);
    const shown = shownProp ?? shownState;
    const toggle = onToggleShown ?? (() => setShownState((s) => !s));

    return (
        <TextField
            ref={ref}
            type={shown ? "text" : "password"}
            trailing={
                <button
                    type="button"
                    onClick={toggle}
                    aria-pressed={shown}
                    aria-label={shown ? "Hide password" : "Show password"}
                    className="absolute right-1.5 top-[7px] h-8 cursor-pointer rounded-control px-2 text-label font-medium text-ink-muted hover:text-ink focus-visible:shadow-focus focus-visible:outline-none"
                >
                    {shown ? "Hide" : "Show"}
                </button>
            }
            {...props}
        />
    );
});

export default PasswordField;
