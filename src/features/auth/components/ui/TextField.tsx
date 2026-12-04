import { forwardRef, InputHTMLAttributes, ReactNode, useId } from "react";

export interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
    label: string;
    /** Rendered inline right after the label (e.g. a "?" help button). */
    labelHint?: ReactNode;
    /** Rendered at the right of the label row (e.g. "Forgot password?"). */
    labelAside?: ReactNode;
    /** Rendered inside the input on the right (e.g. a Show/Hide toggle). */
    trailing?: ReactNode;
    error?: string;
    /** Extra content under the input (strength meter, hints…). */
    children?: ReactNode;
}

export const inputClass =
    "h-[46px] w-full rounded-control border border-line bg-surface px-3.5 font-body text-[15px] text-ink outline-none " +
    "transition-[border-color,box-shadow] duration-150 focus:border-primary focus:shadow-focus " +
    "aria-invalid:border-danger";

/** Labelled input in the Wasfa auth style. Forwards its ref, so `{...register("x")}` works. */
const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
    { label, labelHint, labelAside, trailing, error, children, id, className = "", "aria-describedby": describedBy, ...inputProps },
    ref,
) {
    const autoId = useId();
    const inputId = id ?? autoId;
    const errorId = `${inputId}-error`;
    const describedByIds = [error ? errorId : null, describedBy].filter(Boolean).join(" ") || undefined;

    return (
        <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                    <label htmlFor={inputId} className="text-label font-medium text-ink">{label}</label>
                    {labelHint}
                </span>
                {labelAside}
            </div>
            <div className="relative">
                <input
                    ref={ref}
                    id={inputId}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={describedByIds}
                    className={`${inputClass} ${trailing ? "pr-16" : ""} ${className}`}
                    {...inputProps}
                />
                {trailing}
            </div>
            {error && <p id={errorId} className="m-0 text-[13px] text-danger">{error}</p>}
            {children}
        </div>
    );
});

export default TextField;
