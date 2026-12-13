"use client";

import { MotionConfig } from "framer-motion";
import Banner from "./Banner";
import Belief from "./Belief";
import Clients from "./Clients";
import Founder from "./Founder";
import SelectedWork from "./SelectedWork";
import Invitation from "./Invitation";
import { BookCallBand } from "@/components/booking/BookCall";
import Footer from "./Footer";
import type { HomeContent } from "@/lib/cms/types";

/**
 * Everything below the hero — read like a printed journal:
 * the clients → a banner (the studio's statement) → what we do → the
 * portfolio → the founder → the invitation. Content comes from Sanity → Homepage.
 */
export default function Home({ content }: { content: HomeContent }) {
  return (
    <MotionConfig reducedMotion="user">
      <main>
        <Clients content={content.clients} />
        <Banner content={content.banner} />
        <Belief intro={content.intro} services={content.services} />
        <SelectedWork content={content.work} />
        <Founder content={content.founder} />
        <BookCallBand source="home" />
        <Invitation content={content.contact} />
      </main>
      <Footer />
    </MotionConfig>
  );
}
