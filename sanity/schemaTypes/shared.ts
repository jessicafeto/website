import { defineField, defineType } from "sanity";
import { LinkIcon, SearchIcon } from "@sanity/icons";
import { requireEnglish } from "./locale";

/**
 * An image field with hotspot/crop and an alt text input. Alt text describes
 * the picture for screen readers and search engines.
 */
export function imageField(
  name: string,
  title: string,
  opts: { description?: string; required?: boolean; group?: string; fieldset?: string } = {},
) {
  return defineField({
    name,
    title,
    type: "image",
    description: opts.description,
    group: opts.group,
    fieldset: opts.fieldset,
    options: { hotspot: true },
    fields: [
      defineField({
        name: "alt",
        title: "Alt text",
        type: "localeString",
        description: "Describe the image in one sentence, for screen readers and Google.",
      }),
    ],
    validation: opts.required
      ? (r) => r.required().error("Upload an image — it is required here.")
      : undefined,
  });
}

/** A button or text link: label + where it goes. */
export const link = defineType({
  name: "link",
  title: "Link",
  type: "object",
  icon: LinkIcon,
  fields: [
    defineField({ name: "label", title: "Label", type: "localeString", validation: requireEnglish }),
    defineField({
      name: "href",
      title: "Goes to",
      type: "string",
      description:
        "A page on the site (e.g. /studio, /branding, /#contact for the contact form) or a full address (https://…).",
      validation: (r) => r.required(),
    }),
  ],
  preview: {
    select: { title: "label.en", subtitle: "href" },
  },
});

/** Search engine and social-sharing settings for a page. */
export const seo = defineType({
  name: "seo",
  title: "SEO & sharing",
  type: "object",
  icon: SearchIcon,
  options: { collapsible: true, collapsed: true },
  fields: [
    defineField({
      name: "title",
      title: "Page title",
      type: "localeString",
      description: "Shown in the browser tab and Google results. Ideally under 60 characters. Leave empty to use the page heading.",
    }),
    defineField({
      name: "description",
      title: "Meta description",
      type: "localeText",
      description: "The short summary Google shows under the title. Aim for 120–160 characters.",
    }),
    imageField("image", "Sharing image", {
      description: "Shown when the page is shared on LinkedIn, WhatsApp, etc. 1200 × 630 px works best.",
    }),
    defineField({
      name: "noIndex",
      title: "Hide from search engines",
      type: "boolean",
      initialValue: false,
    }),
  ],
});
