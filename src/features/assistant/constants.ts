// Copied from the backend: keep them in step with Wasfa-backend/src/modules/agent (FD-007).

/** agent.validation.ts: MAX_MESSAGE_LENGTH, counted after cleanMessage(). */
export const MAX_MESSAGE_LENGTH = 1000;

/** memory/types.ts: TITLE_LENGTH. Also the longest title a rename may send. */
export const TITLE_LENGTH = 60;

/** GET /agent/sessions default page size (the server allows up to 50). */
export const SESSIONS_PAGE_SIZE = 20;

/** Starter prompts for an empty chat, one per skill the assistant has (FD-017). */
export const SUGGESTIONS = [
    "What can I cook with eggs, tomatoes and onions?",
    "Add what I need for koshari to my shopping list",
    "What does my plan include?",
    "Find me a quick dinner under 30 minutes",
] as const;
