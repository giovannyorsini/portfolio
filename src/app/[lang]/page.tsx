import { LiveRegion } from "@/components/shell/LiveRegion";
import { SkipLink } from "@/components/shell/SkipLink";

export default function Page() {
  return (
    <>
      <SkipLink />
      <main id="main" />
      <LiveRegion />
    </>
  );
}
