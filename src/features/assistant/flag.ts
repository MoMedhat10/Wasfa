/**
 * The assistant is shown only when VITE_ASSISTANT_ENABLED is exactly "true" (FD-051).
 * Off hides the nav item, the /assistant route, the floating button, the upgrade reason
 * and the compare row. Vite reads it at build time, so changing it needs a redeploy.
 */
export const assistantEnabled = import.meta.env.VITE_ASSISTANT_ENABLED === "true";
