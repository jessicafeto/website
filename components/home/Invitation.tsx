"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { FadeUp } from "./Motion";
import type { ContactContent } from "@/lib/cms/types";

const fieldClass =
  "mt-2 w-full rounded-[0.75rem] border border-ink/20 bg-white px-4 py-3 font-sans text-[1rem] text-ink outline-none transition-colors duration-300 placeholder:text-light hover:border-ink/40 focus:border-oxblood";

function Field({
  label,
  name,
  type = "text",
  textarea = false,
  required = false,
  className = "",
}: {
  label: string;
  name: string;
  type?: string;
  textarea?: boolean;
  required?: boolean;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="eyebrow text-grey">
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </span>
      {textarea ? (
        <textarea name={name} rows={3} required={required} className={`${fieldClass} resize-none`} />
      ) : (
        <input name={name} type={type} required={required} className={fieldClass} />
      )}
    </label>
  );
}

function Choices({
  label,
  name,
  options,
  multiple = false,
  className = "",
}: {
  label: string;
  name: string;
  options: string[];
  /** Tick boxes (several answers) or radio buttons (one answer). */
  multiple?: boolean;
  className?: string;
}) {
  return (
    <fieldset className={`block ${className}`}>
      <legend className="eyebrow text-grey">{label}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o} className="cursor-pointer">
            <input type={multiple ? "checkbox" : "radio"} name={name} value={o} className="peer sr-only" />
            <span className="inline-block rounded-full border border-ink/20 px-4 py-2 font-sans text-[0.92rem] text-ink transition-colors duration-300 hover:border-ink/40 peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink">
              {o}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const FORMSPREE_ENDPOINT = "https://formspree.io/f/xkolzzyy";

/**
 * Work with us: the closing invitation and contact form, in the same
 * language as the "What we do" section. On the left the label, a large light
 * heading, the introduction, the email address and the location; on the
 * right the enquiry form: a short version of the client project brief (about
 * you, your business, services, goals, timing), sent with an ink pill button.
 * Also closes every service page (with `engagement` set), so the form is the
 * same everywhere. Copy: Sanity → Contact; field labels: messages/*.json.
 */
export default function Invitation({
  content,
  id = "contact",
  engagement,
}: {
  content: ContactContent;
  /** Anchor for the section; service pages use "enquire". */
  id?: string;
  /** On a service page, which service the enquiry is about (sent with the form). */
  engagement?: string;
}) {
  const t = useTranslations("contact");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus("sending");
    try {
      // Several ticked services arrive as one line, so the email stays readable.
      const data = new FormData(form);
      const services = data.getAll("services").join(", ");
      data.delete("services");
      if (services) data.set("services", services);
      const res = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        setStatus("sent");
        form.reset();
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  return (
    <section id={id} className="scroll-mt-24 border-t border-rule bg-white">
      <div className="wrap grid gap-12 py-[clamp(4.5rem,11svh,7rem)] lg:grid-cols-12 lg:gap-10">
        {/* Left: the invitation */}
        <div className="flex flex-col lg:col-span-5">
          <FadeUp>
            <p className="eyebrow text-grey">{t("label")}</p>
          </FadeUp>
          <FadeUp delay={0.1}>
            <h2 className="mt-6 font-serif font-light leading-[0.95] tracking-[-0.03em] text-ink text-[clamp(2.8rem,5vw,4.6rem)]">
              {content.heading}
            </h2>
          </FadeUp>
          <FadeUp delay={0.18}>
            <p className="mt-6 max-w-[26rem] font-sans text-[1.02rem] leading-[1.75] text-grey">{content.intro}</p>
          </FadeUp>
          <FadeUp delay={0.25} className="mt-8 lg:mt-auto">
            {content.email && (
              <a
                href={`mailto:${content.email}`}
                className="font-serif text-[1.25rem] text-ink underline decoration-rule underline-offset-[6px] transition-colors duration-300 hover:decoration-oxblood"
              >
                {content.email}
              </a>
            )}
            {content.location && <p className="eyebrow mt-4 text-grey">{content.location}</p>}
          </FadeUp>
        </div>

        {/* Right: the form */}
        <FadeUp delay={0.2} className="lg:col-span-6 lg:col-start-7">
          {status === "sent" ? (
            <div className="flex h-full items-center rounded-[0.75rem] border border-rule bg-white p-10">
              <p className="font-serif font-light text-[1.6rem] leading-[1.25] text-ink">{t("sent")}</p>
            </div>
          ) : (
            <form action={FORMSPREE_ENDPOINT} method="POST" onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
              {engagement && (
                <>
                  <input type="hidden" name="engagement" value={engagement} />
                  <input type="hidden" name="_subject" value={`New ${engagement} enquiry — noova`} />
                </>
              )}
              <Field label={t("fieldName")} name="name" required />
              <Field label={t("fieldEmail")} name="email" type="email" required />
              <Field label={t("fieldCompany")} name="company" required className="sm:col-span-2" />
              <Field label={t("fieldLink")} name="link" className="sm:col-span-2" />
              <Field label={t("fieldSell")} name="what_you_sell" textarea required className="sm:col-span-2" />
              <Choices
                label={t("fieldServices")}
                name="services"
                options={t.raw("servicesOptions") as string[]}
                multiple
                className="sm:col-span-2"
              />
              <Field label={t("fieldGoals")} name="goals" textarea className="sm:col-span-2" />
              <Choices
                label={t("fieldStart")}
                name="start"
                options={t.raw("startOptions") as string[]}
                className="sm:col-span-2"
              />
              <Field label={t("fieldNotes")} name="message" textarea className="sm:col-span-2" />

              <div className="flex flex-col items-start gap-4 pt-1 sm:col-span-2 sm:flex-row sm:items-center">
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="hero-btn hero-btn--pill hero-btn--oxblood whitespace-nowrap disabled:opacity-60"
                >
                  {status === "sending" ? t("sending") : content.buttonLabel}
                </button>
                <p className="font-sans text-[0.85rem] text-grey">{t("requiredNote")}</p>
                {status === "error" && <p className="font-sans text-[0.9rem] text-oxblood">{t("error")}</p>}
              </div>
            </form>
          )}
        </FadeUp>
      </div>
    </section>
  );
}
