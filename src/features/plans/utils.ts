/** "Renews Jan 12, 2027" (or "Ends …" when cancelling), or null when the date is missing or already past. */
export function renewalNote(periodEnd: string | undefined, cancelling: boolean | undefined): string | null {
    if (!periodEnd) return null;
    const d = new Date(periodEnd);
    if (Number.isNaN(d.getTime()) || d.getTime() < Date.now()) return null;
    const date = d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    return `${cancelling ? "Ends" : "Renews"} ${date}`;
}

/** "Jan 12, 2027", or null when the date is missing or unreadable. */
export function shortDate(iso: string | undefined): string | null {
    if (!iso) return null;
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
