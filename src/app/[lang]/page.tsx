import { Footer } from "@/components/footer/Footer";
import { Header } from "@/components/header/Header";
import { Work } from "@/components/sections/Work";
import { LiveRegion } from "@/components/shell/LiveRegion";
import { PageMotion } from "@/components/shell/PageMotion";
import { SkipLink } from "@/components/shell/SkipLink";

export default function Page() {
  return (
    <>
      <SkipLink />
      <Header />
      <main id="main">
        <Work />
      </main>
      <Footer />
      <LiveRegion />
      <PageMotion />
    </>
  );
}
