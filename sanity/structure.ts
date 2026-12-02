import type { StructureResolver } from "sanity/structure";
import {
  CalendarIcon,
  CaseIcon,
  CogIcon,
  DocumentTextIcon,
  EnvelopeIcon,
  HomeIcon,
  ProjectsIcon,
  UserIcon,
  UsersIcon,
} from "@sanity/icons";
import { orderableDocumentListDeskItem } from "@sanity/orderable-document-list";

/** A fixed, one-of-a-kind page (no "create new" / "delete"). */
const singleton = (S: Parameters<StructureResolver>[0], type: string, title: string, icon: typeof HomeIcon) =>
  S.listItem()
    .title(title)
    .icon(icon)
    .id(type)
    .child(S.document().schemaType(type).documentId(type).title(title));

/**
 * The left-hand menu of the noova dashboard, organised like the website.
 */
export const structure: StructureResolver = (S, context) =>
  S.list()
    .title("noova")
    .items([
      singleton(S, "homepage", "Homepage", HomeIcon),
      orderableDocumentListDeskItem({ type: "service", title: "Services", icon: CaseIcon, S, context }),
      orderableDocumentListDeskItem({ type: "project", title: "Portfolio", icon: ProjectsIcon, S, context }),
      S.documentTypeListItem("event").title("Events").icon(CalendarIcon),
      singleton(S, "about", "About", UsersIcon),
      singleton(S, "contact", "Contact", EnvelopeIcon),
      S.divider(),
      S.listItem()
        .title("Insights (blog)")
        .icon(DocumentTextIcon)
        .child(
          S.list()
            .title("Insights")
            .items([
              S.documentTypeListItem("post").title("Articles").icon(DocumentTextIcon),
              S.documentTypeListItem("author").title("Authors").icon(UserIcon),
            ]),
        ),
      S.divider(),
      singleton(S, "siteSettings", "Website settings", CogIcon),
    ]);
