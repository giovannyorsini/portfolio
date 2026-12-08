import { Footer } from "@/components/footer/Footer";
import { Header } from "@/components/header/Header";
import { Hero } from "@/components/hero/Hero";
import { Channel } from "@/components/overlays/Channel";
import { MeasureButton, MeasureOverlay } from "@/components/overlays/Measure";
import { About } from "@/components/sections/About";
import { Beyond } from "@/components/sections/Beyond";
import { Contact } from "@/components/sections/Contact";
import { How } from "@/components/sections/How";
import { Stack } from "@/components/sections/Stack";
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
        <Channel />
        <Hero />
        <Work />
        <Stack />
        <How />
        <About />
        <Beyond />
        <Contact />
        <MeasureButton />
      </main>
      <Footer />
      <MeasureOverlay />
      <LiveRegion />
      <PageMotion />
    </>
  );
}
