/** A thin rule with "or" in the middle, between the Google button and the email form. */
export default function OrDivider() {
    return (
        <div className="flex items-center gap-3 text-xs uppercase tracking-wide text-ink-subtle" role="separator" aria-label="or">
            <span className="h-px flex-1 bg-line" />
            <span aria-hidden="true">or</span>
            <span className="h-px flex-1 bg-line" />
        </div>
    );
}
