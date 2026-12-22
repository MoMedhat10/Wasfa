import { MAX_MESSAGE_LENGTH } from "../constants";

// Copied from Wasfa-backend/src/modules/agent/agent.validation.ts (D-054, FD-007): keep in step.

/** Control and invisible characters: C0 except \n and \t, DEL, ZWSP, word joiner, BOM, bidi overrides and isolates.
 *  Kept: LRM/RLM (U+200E/U+200F) and ZWNJ/ZWJ (U+200C/U+200D), which Arabic text and emoji need. */
const UNSAFE_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B\u2060\uFEFF\u202A-\u202E\u2066-\u2069]/g;

/** The text the server will actually store: the composer counts and sends this, not the raw text. */
export const cleanMessage = (text: string) =>
    text.replace(/\r\n?/g, "\n").replace(UNSAFE_CHARS, "").replace(/\n{3,}/g, "\n\n").trim();

/** Something to send, and not over the limit, once cleaned. */
export const canSend = (text: string) => {
    const length = cleanMessage(text).length;
    return length >= 1 && length <= MAX_MESSAGE_LENGTH;
};
