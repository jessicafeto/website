"use client";

import { MotionConfig } from "framer-motion";
import Belief from "./Belief";
import Clients from "./Clients";
import Founder from "./Founder";
import SelectedWork from "./SelectedWork";
import Invitation from "./Invitation";
import Footer from "./Footer";
import type { HomeContent } from "@/lib/cms/types";

/**
 * Everything below the hero — read like a printed journal:
 * what we build → the work → who we've worked with → the founder →
 * the invitation. Content comes from Sanity → Homepage.
 */
export default function Home({ content }: { content: HomeContent }) {
  return (
    <MotionConfig reducedMotion="user">
      <main>
        <Belief intro={content.intro} services={content.services} />
        <SelectedWork content={content.work} />
        <Clients content={content.clients} />
        <Founder content={content.founder} />
        <Invitation content={content.contact} />
      </main>
      <Footer />
    </MotionConfig>
  );
}
