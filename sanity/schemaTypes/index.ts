import type { SchemaTypeDefinition } from "sanity";
import { localeString, localeStringList, localeText } from "./locale";
import { link, seo } from "./shared";
import { sectionTypes } from "./sections";
import { about, author, contact, event, homepage, post, project, service, siteSettings } from "./documents";

export const schemaTypes: SchemaTypeDefinition[] = [
  // documents
  homepage,
  service,
  project,
  event,
  about,
  contact,
  post,
  author,
  siteSettings,
  // building blocks
  localeString,
  localeText,
  localeStringList,
  link,
  seo,
  ...sectionTypes,
];

export { SINGLETON_TYPES } from "./documents";
