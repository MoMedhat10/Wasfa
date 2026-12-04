/** Form-level error line, announced to screen readers. */
export default function FormError({ message }: { message?: string | null }) {
    if (!message) return null;
    return <p role="alert" className="m-0 text-sm text-danger">{message}</p>;
}
