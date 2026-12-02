import type { ReactNode } from "react";
import { Link } from "@/lib/router-compat";
import { PageSEO } from "@/components/seo/PageSEO";
import { Button } from "@/components/ui/button";

/**
 * Dec 1 2026: "Where is the serial number on X?" guides. Shared layout for model-by-model serial
 * number location pages. Every fact on these pages must come from the maker's own support page,
 * or the governing regulation where makers publish none (named in the page's code comment), and every picture must be SafeOrStolen's own illustration
 * in /public/images/guides, never a maker's photo.
 */
export interface GuideFigure {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
}

export interface GuideSection {
  id: string;
  heading: string;
  body?: ReactNode[];
  list?: ReactNode[];
  figure?: GuideFigure;
  table?: { columns: string[]; rows: string[][] };
}

export interface SerialLocationGuideProps {
  path: string;
  title: string;
  description: string;
  keywords: string;
  h1: string;
  dateModified: string;
  intro: ReactNode;
  quickAnswer: { question: string; answer: string };
  heroFigure: GuideFigure;
  steps: { name: string; text: string; image?: string }[];
  stepsHeading: string;
  sections: GuideSection[];
  faqs: { question: string; answer: string }[];
  checkPath: string;
  checkLabel: string;
  checkBlurb: string;
  related: { to: string; label: string }[];
  breadcrumbName: string;
}

const SITE = "https://safeorstolen.com";

function Figure({
  figure,
  priority,
}: {
  figure: GuideFigure;
  priority?: boolean;
}) {
  return (
    <figure className="my-6 rounded-xl border border-border bg-white p-2">
      <img
        src={figure.src}
        alt={figure.alt}
        width={figure.width}
        height={figure.height}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className="w-full h-auto rounded-lg"
      />
      <figcaption className="px-2 pt-2 text-sm text-gray-600">
        {figure.caption}
      </figcaption>
    </figure>
  );
}

export function SerialLocationGuide(props: SerialLocationGuideProps) {
  const url = `${SITE}${props.path}`;
  const images = [
    props.heroFigure,
    ...props.sections.flatMap((s) => (s.figure ? [s.figure] : [])),
  ];
  const imageObjects = images.map((f) => ({
    "@type": "ImageObject",
    url: `${SITE}${f.src}`,
    contentUrl: `${SITE}${f.src}`,
    caption: f.caption,
    width: f.width,
    height: f.height,
    creator: { "@type": "Organization", name: "SafeOrStolen" },
    creditText: "SafeOrStolen",
    copyrightNotice: "SafeOrStolen",
  }));

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      headline: props.h1,
      description: props.description,
      url,
      mainEntityOfPage: url,
      dateModified: props.dateModified,
      datePublished: props.dateModified,
      inLanguage: "en-US",
      image: imageObjects,
      author: { "@type": "Organization", name: "SafeOrStolen", url: SITE },
      publisher: { "@type": "Organization", name: "SafeOrStolen", url: SITE },
    },
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: props.stepsHeading,
      image: `${SITE}${props.heroFigure.src}`,
      step: props.steps.map((s, i) => ({
        "@type": "HowToStep",
        position: i + 1,
        name: s.name,
        text: s.text,
        url: `${url}#steps`,
        ...(s.image ? { image: `${SITE}${s.image}` } : {}),
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [props.quickAnswer, ...props.faqs].map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    },
  ];

  return (
    <>
      <PageSEO
        title={props.title}
        description={props.description}
        keywords={props.keywords}
        canonical={props.path}
        type="article"
        modifiedTime={props.dateModified}
        publishedTime={props.dateModified}
        breadcrumbs={[
          { name: "Home", url: "/" },
          {
            name: "Where to find the serial number",
            url: "/where-to-find-serial-number",
          },
          { name: props.breadcrumbName, url: props.path },
        ]}
        speakableSelectors={["#quick-answer"]}
        structuredData={structuredData}
      />
      <div className="min-h-screen bg-background text-foreground pt-20">
        <article className="px-4 py-12">
          <div className="max-w-3xl mx-auto">
            <nav
              aria-label="Breadcrumb"
              className="text-sm text-muted-foreground mb-4"
            >
              <Link to="/" className="hover:underline">
                Home
              </Link>
              {" / "}
              <Link
                to="/where-to-find-serial-number"
                className="hover:underline"
              >
                Where to find the serial number
              </Link>
              {" / "}
              <span>{props.breadcrumbName}</span>
            </nav>
            <h1 className="text-3xl md:text-5xl font-bold mb-5 leading-tight">
              {props.h1}
            </h1>
            <div className="text-lg text-muted-foreground leading-relaxed mb-3">
              {props.intro}
            </div>
            <p className="text-sm text-muted-foreground mb-6">
              Updated{" "}
              {new Date(`${props.dateModified}T12:00:00Z`).toLocaleDateString(
                "en-US",
                {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                  timeZone: "UTC",
                },
              )}{" "}
              by the SafeOrStolen team. Diagrams are our own illustrations.
            </p>

            <section
              id="quick-answer"
              className="rounded-xl border border-primary/40 bg-primary/5 p-5 mb-6"
            >
              <h2 className="text-xl font-bold mb-2">
                {props.quickAnswer.question}
              </h2>
              <p className="leading-relaxed">{props.quickAnswer.answer}</p>
            </section>

            <Figure figure={props.heroFigure} priority />

            <section id="steps" className="mt-10">
              <h2 className="text-2xl font-bold mb-4">{props.stepsHeading}</h2>
              <ol className="space-y-3">
                {props.steps.map((s, i) => (
                  <li
                    key={s.name}
                    className="rounded-xl border border-border bg-card/60 p-4"
                  >
                    <p className="font-semibold mb-1">
                      {i + 1}. {s.name}
                    </p>
                    <p className="text-muted-foreground">{s.text}</p>
                  </li>
                ))}
              </ol>
            </section>

            {props.sections.map((s) => (
              <section key={s.id} id={s.id} className="mt-12">
                <h2 className="text-2xl font-bold mb-4">{s.heading}</h2>
                {s.body?.map((p, i) => (
                  <p
                    key={i}
                    className="text-muted-foreground leading-relaxed mb-4"
                  >
                    {p}
                  </p>
                ))}
                {s.table && (
                  <div className="overflow-x-auto my-4">
                    <table className="w-full text-sm border border-border">
                      <thead className="bg-card">
                        <tr>
                          {s.table.columns.map((c) => (
                            <th
                              key={c}
                              scope="col"
                              className="text-left p-3 border-b border-border"
                            >
                              {c}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {s.table.rows.map((r) => (
                          <tr key={r[0]} className="align-top">
                            {r.map((cell, i) =>
                              i === 0 ? (
                                <th
                                  key={i}
                                  scope="row"
                                  className="text-left p-3 border-b border-border font-semibold"
                                >
                                  {cell}
                                </th>
                              ) : (
                                <td
                                  key={i}
                                  className="p-3 border-b border-border text-muted-foreground"
                                >
                                  {cell}
                                </td>
                              ),
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {s.list && (
                  <ul className="list-disc pl-6 space-y-2 text-muted-foreground mb-4">
                    {s.list.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                )}
                {s.figure && <Figure figure={s.figure} />}
              </section>
            ))}

            <section className="mt-12 rounded-xl border border-border bg-card/60 p-6">
              <h2 className="text-xl font-bold mb-2">
                Found the serial number? Check it before you buy.
              </h2>
              <p className="text-muted-foreground mb-4">{props.checkBlurb}</p>
              <div className="flex flex-wrap gap-3">
                <Button size="lg" asChild>
                  <Link to={props.checkPath}>{props.checkLabel}</Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link to="/verify">Check any item</Link>
                </Button>
              </div>
            </section>

            <section id="faq" className="mt-12">
              <h2 className="text-2xl font-bold mb-6">Questions people ask</h2>
              <div className="space-y-6">
                {props.faqs.map((f) => (
                  <div key={f.question}>
                    <h3 className="font-semibold mb-2">{f.question}</h3>
                    <p className="text-muted-foreground leading-relaxed">
                      {f.answer}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <nav
              aria-label="Related guides"
              className="mt-12 border-t border-border pt-6"
            >
              <h2 className="text-lg font-semibold mb-3">Related guides</h2>
              <ul className="grid gap-2 sm:grid-cols-2">
                {props.related.map((r) => (
                  <li key={r.to}>
                    <Link to={r.to} className="text-primary underline">
                      {r.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </article>
      </div>
    </>
  );
}
