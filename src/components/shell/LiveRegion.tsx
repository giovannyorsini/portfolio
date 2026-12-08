import { LIVE_REGION_ID } from "@/lib/announce";

export function LiveRegion() {
  return <div className="sr-only" aria-live="polite" id={LIVE_REGION_ID} />;
}
