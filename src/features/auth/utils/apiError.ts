import { AxiosError } from "axios";

interface ApiErrorBody {
    message?: string;
    errors?: (string | { field?: string; message?: string })[];
}

/** HTTP status of an API error, or undefined for network failures / non-axios errors. */
export function apiStatus(err: unknown): number | undefined {
    return err instanceof AxiosError ? err.response?.status : undefined;
}

/** The `code` a Wasfa API error carries ("AGENT_LIMIT", "SEARCH_LIMIT", …), or undefined. */
export function apiErrorCode(err: unknown): string | undefined {
    if (!(err instanceof AxiosError)) return undefined;
    const code = (err.response?.data as { code?: unknown } | undefined)?.code;
    return typeof code === "string" ? code : undefined;
}

/** Best human-readable message from a Wasfa API error. */
export function apiMessage(err: unknown, fallback = "Something went wrong. Please try again."): string {
    if (!(err instanceof AxiosError)) return fallback;
    if (!err.response) return "We couldn't reach Wasfa. Check your connection and try again.";
    const body = err.response.data as ApiErrorBody | undefined;
    const first = body?.errors?.[0];
    const detail = typeof first === "string" ? first : first?.message;
    const message = detail || body?.message;
    // Backend messages are often lower-case ("invalid email or password.").
    return message ? message.charAt(0).toUpperCase() + message.slice(1) : fallback;
}

/** True when the API refused the request because the account is banned (403 { isBanned: true }). */
export function isBannedError(err: unknown): boolean {
    if (!(err instanceof AxiosError) || err.response?.status !== 403) return false;
    return (err.response.data as { isBanned?: boolean } | undefined)?.isBanned === true;
}

export const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** True when the API says a reset / verification link is unknown, used or expired. */
export function isInvalidLinkError(err: unknown): boolean {
    const status = apiStatus(err);
    return status === 404 || (status === 400 && /invalid link/i.test(apiMessage(err, "")));
}
