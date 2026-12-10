import type { Metadata } from "next";
import Image from "next/image";
import { setRequestLocale } from "next-intl/server";
import SiteHeader from "@/components/SiteHeader";
import Footer from "@/components/home/Footer";
import { FadeUp } from "@/components/home/Motion";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: "The Team",
    description:
      "The people behind noova, a creative and data studio working between London and Tirana: Jessica Feto, Founder & Creative Director, and Leo K., Business Development.",
    alternates: { canonical: locale === "en" ? "/team" : `/${locale}/team` },
  };
}

type Person = {
  name: string;
  role: string;
  line: string;
  paragraphs: string[];
  focus: string[];
  photo?: { src: string; alt: string; pos?: string };
  initials: string;
};

const PEOPLE: Person[] = [
  {
    name: "Jessica Feto",
    role: "Founder & Creative Director",
    line: "Creative and data strategist.",
    paragraphs: [
      "Jessica founded noova to bring two worlds that rarely meet into one studio: creative direction and data, so every brand looks right and can prove it works.",
      "She trained as a computer engineer and holds a master's in Data Science and Analytics. Her career has spanned brands, campaigns and the numbers behind them.",
      "She leads the creative direction of every project and builds the measurement in from the start, so each decision is backed by evidence.",
    ],
    focus: ["Brand strategy & identity", "Creative direction", "Websites & digital", "Data & insight"],
    photo: {
      src: "/img/team-jessica.webp",
      alt: "Jessica Feto, founder and creative director of noova, seated in a black suit against a warm grey backdrop.",
      pos: "50% 30%",
    },
    initials: "JF",
  },
  {
    name: "Leo K.",
    role: "Business Development",
    line: "The commercial and financial side of the studio.",
    paragraphs: [
      "Leo leads noova's business development: new business, partnerships and the client relationships that keep projects moving between London and Tirana.",
      "He runs the studio's commercial and financial side, from proposals and pricing to budgets and financial planning, so every engagement starts on clear ground.",
      "Driven and motivating, he keeps the team focused on what matters and makes sure that good ideas turn into real results for our clients.",
    ],
    focus: ["New business", "Partnerships", "Client relationships", "Commercial & finance"],
    photo: {
      src: "/img/team-leo-k.webp",
      alt: "Leo K., business development at noova, seated in a black suit against a grey backdrop.",
      pos: "50% 30%",
    },
    initials: "LK",
  },
];

/** The Team page: who is behind noova and what each person does. */
export default async function TeamPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <SiteHeader />

      <main className="bg-white">
        {/* Opening */}
        <section className="wrap pt-[calc(82px+clamp(3.5rem,10vh,7rem))] pb-[clamp(3rem,7vh,5rem)]">
          <div className="mx-auto max-w-[46rem] text-center">
            <FadeUp>
              <p className="eyebrow text-grey">The Team</p>
            </FadeUp>
            <FadeUp delay={0.1}>
              <h1 className="mt-8 font-serif text-ink leading-[1.08] text-[clamp(2.4rem,5vw,4rem)]">
                A small team, by design.
              </h1>
            </FadeUp>
            <FadeUp delay={0.22}>
              <p className="mx-auto mt-10 max-w-[46ch] font-sans text-[1.0625rem] leading-[1.85] text-grey">
                noova is a creative and data studio working between London and Tirana. You work directly
                with the people below, never handed down to a junior team.
              </p>
            </FadeUp>
          </div>
        </section>

        {/* People */}
        <section className="wrap pb-[clamp(4rem,10vh,7rem)]">
          {/* On desktop both columns share one set of rows (CSS subgrid), so the photos, titles,
              each paragraph and the tags line up across the two people. Keep the same number of
              paragraphs per person. */}
          <div className="grid gap-20 md:grid-cols-2 md:gap-x-12 md:gap-y-0 lg:gap-x-20">
            {PEOPLE.map((p, i) => (
              <FadeUp
                key={p.name}
                delay={i * 0.08}
                className="md:row-span-8 md:grid md:[grid-template-rows:subgrid]"
              >
                <article
                  className="flex flex-col md:row-span-8 md:grid md:[grid-template-rows:subgrid] md:gap-y-0"
                >
                  <div className="group relative aspect-[4/5] overflow-hidden rounded-[0.75rem] bg-ink">
                    {p.photo ? (
                      <Image
                        src={p.photo.src}
                        alt={p.photo.alt}
                        fill
                        sizes="(max-width:768px) 100vw, 46vw"
                        className="object-cover grayscale transition-[filter] duration-700 ease-out group-hover:grayscale-0"
                        style={p.photo.pos ? { objectPosition: p.photo.pos } : undefined}
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center" aria-hidden>
                        <span className="font-serif font-light tracking-[0.08em] text-white/90 text-[clamp(3.5rem,8vw,6.5rem)]">
                          {p.initials}
                        </span>
                      </div>
                    )}
                  </div>

                  <p className="eyebrow mt-10 text-grey">{p.role}</p>
                  <h2 className="mt-4 font-serif font-light leading-[1] tracking-[-0.03em] text-ink text-[clamp(2.2rem,3.6vw,3.2rem)]">
                    {p.name}
                  </h2>
                  <p className="mt-4 font-sans text-[1.0625rem] font-bold text-ink">{p.line}</p>

                  {p.paragraphs.map((para, j) => (
                    <p key={j} className="mt-5 font-sans text-[1.0625rem] leading-[1.8] text-grey">
                      {para}
                    </p>
                  ))}

                  <ul className="mt-8 flex flex-wrap content-start gap-2">
                    {p.focus.map((f) => (
                      <li
                        key={f}
                        className="rounded-full border border-rule px-4 py-1.5 font-sans text-[0.8125rem] text-ink"
                      >
                        {f}
                      </li>
                    ))}
                  </ul>

                </article>
              </FadeUp>
            ))}
          </div>
        </section>

        {/* Collaborators */}
        <section className="border-t border-rule">
          <div className="wrap py-[clamp(4rem,10vh,7rem)]">
            <div className="mx-auto max-w-[46rem] text-center">
              <FadeUp>
                <p className="eyebrow text-grey">Specialists</p>
              </FadeUp>
              <FadeUp delay={0.08}>
                <h2 className="mt-6 font-sans font-bold tracking-[-0.01em] text-[clamp(1.4rem,2.3vw,1.9rem)] leading-tight text-ink">
                  The right people for each project.
                </h2>
              </FadeUp>
              <FadeUp delay={0.14}>
                <p className="mt-6 font-sans text-[1.0625rem] leading-[1.85] text-grey">
                  When a project needs it, we bring in trusted specialists, such as photographers,
                  filmmakers and developers, under noova&rsquo;s creative direction and to the same standard.
                </p>
              </FadeUp>
              <FadeUp delay={0.2}>
                <a
                  href="/#contact"
                  className="eyebrow mt-12 inline-block text-ink transition-opacity duration-500 hover:opacity-60"
                >
                  Start a conversation →
                </a>
              </FadeUp>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
