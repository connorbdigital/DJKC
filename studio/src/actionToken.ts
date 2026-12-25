const KEY = "studio-action-token";

/** Keep the operator-supplied action token only for this browser tab. */
export function actionToken(): string {
  try {
    const existing = sessionStorage.getItem(KEY) ?? "";
    if (existing) return existing;
    const entered = window.prompt("Enter the Studio action token to continue. It is configured as STUDIO_ACTION_TOKEN in Vercel.")?.trim() ?? "";
    if (entered) sessionStorage.setItem(KEY, entered);
    return entered;
  } catch {
    return "";
  }
}
