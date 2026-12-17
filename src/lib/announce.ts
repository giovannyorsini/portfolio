export const LIVE_REGION_ID = "live-region";

// Clear first so screen readers announce a repeated message too.
export function say(message: string): void {
  const live = document.getElementById(LIVE_REGION_ID);
  if (!live) return;
  live.textContent = "";
  setTimeout(() => (live.textContent = message), 60);
}
