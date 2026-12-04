"use client";

import { MotionConfig } from "framer-motion";
import Banner from "./Banner";
import Belief from "./Belief";
import Clients from "./Clients";
import Founder from "./Founder";
import SelectedWork from "./SelectedWork";
import Invitation from "./Invitation";
import Footer from "./Footer";
import type { HomeContent } from "@/lib/cms/types";

/**
 * Everything below the hero — read like a printed journal:
 * the clients → what we do → a banner (the studio's statement) → the
 * portfolio → the founder → the invitation. Content comes from Sanity → Homepage.
 */
export default function Home({ content }: { content: HomeContent }) {
  return (
    <MotionConfig reducedMotion="user">
      <main>
        <Clients content={content.clients} />
        <Belief intro={content.intro} services={content.services} />
        <Banner content={content.banner} />
        <SelectedWork content={content.work} />
        <Founder content={content.founder} />
        <Invitation content={content.contact} />
      </main>
      <Footer />
    </MotionConfig>
  );
}
