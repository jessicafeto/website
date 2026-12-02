"use client";

import { MotionConfig } from "framer-motion";
import Banner from "./Banner";
import Belief from "./Belief";
import ClientsBand from "./ClientsBand";
import Founder from "./Founder";
import SelectedWork from "./SelectedWork";
import Invitation from "./Invitation";
import Footer from "./Footer";
import type { HomeContent } from "@/lib/cms/types";

/**
 * Everything below the hero — read like a printed journal:
 * the clients → a banner → what we build → the work → the founder →
 * the invitation. Content comes from Sanity → Homepage.
 */
export default function Home({ content }: { content: HomeContent }) {
  return (
    <MotionConfig reducedMotion="user">
      <main>
        <ClientsBand content={content.clients} />
        <Banner content={content.banner} />
        <Belief intro={content.intro} services={content.services} />
        <SelectedWork content={content.work} />
        <Founder content={content.founder} />
        <Invitation content={content.contact} />
      </main>
      <Footer />
    </MotionConfig>
  );
}
