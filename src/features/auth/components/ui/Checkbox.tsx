import { forwardRef, InputHTMLAttributes, ReactNode, useId } from "react";

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
    children: ReactNode;
    error?: string;
}

/** Native checkbox with a terracotta accent. Forwards its ref for react-hook-form. */
const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox({ children, error, id, ...props }, ref) {
    const autoId = useId();
    const inputId = id ?? autoId;
    const errorId = `${inputId}-error`;

    return (
        <div className="flex flex-col gap-1.5">
            <label htmlFor={inputId} className="flex cursor-pointer items-start gap-2 text-sm leading-snug text-ink-muted">
                <input
                    ref={ref}
                    id={inputId}
                    type="checkbox"
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? errorId : undefined}
                    className="mt-0.5 h-4 w-4 flex-none cursor-pointer accent-primary"
                    {...props}
                />
                <span>{children}</span>
            </label>
            {error && <p id={errorId} className="m-0 text-[13px] text-danger">{error}</p>}
        </div>
    );
});

export default Checkbox;
