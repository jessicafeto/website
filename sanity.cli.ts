/** Lets `npx sanity …` commands (dev, deploy, cors, datasets) find the project. */
import { defineCliConfig } from "sanity/cli";

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID,
    dataset: process.env.SANITY_STUDIO_DATASET || "production",
  },
  // The dashboard's address: https://<studioHost>.sanity.studio
  studioHost: process.env.SANITY_STUDIO_HOST || "noova-studio",
  deployment: { appId: "mx6h7dmg866tpakb763l1k1x" },
});
