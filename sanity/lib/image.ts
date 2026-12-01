import { createImageUrlBuilder, type SanityImageSource } from "@sanity/image-url";
import { dataset, projectId } from "../env";

const builder = createImageUrlBuilder({ projectId: projectId || "unconfigured", dataset });

/**
 * The image's address on Sanity's image CDN (cdn.sanity.io), with the
 * editor's crop applied. Next.js <Image> then resizes it per screen.
 */
export function imageUrl(source: SanityImageSource): string {
  return builder.image(source).auto("format").url();
}
