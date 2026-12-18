import type { CSSProperties, ReactNode } from "react";
import { PortableText, type PortableTextComponents } from "next-sanity";

import type { SITE_SETTINGS_QUERY_RESULT } from "@/sanity.types";

const JEANS = "var(--color-blue-jeans)";
const MAYA = "var(--color-maya-blue)";
const PALE = "#cfeeff";

type AboutBody = NonNullable<NonNullable<SITE_SETTINGS_QUERY_RESULT>["aboutBody"]>;

const DEFAULT_HEADLINE =
  "I build intelligent systems and compete in programming contests for fun.";
const DEFAULT_CTA = "If you have something hard that needs building, write to me.";

function Hl({ c, children }: { c: string; children: ReactNode }) {
  return (
    <mark className="hl" style={{ backgroundColor: c } as CSSProperties}>
      {children}
    </mark>
  );
}

function ContactLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      className="press font-medium text-black underline decoration-2 underline-offset-4 hover:text-[color:var(--accent-text)]"
    >
      {children}
    </a>
  );
}

/** Used until siteSettings.aboutBody is filled in Sanity. */
function DefaultBody() {
  return (
    <>
      I graduated in Data Science from <Hl c={JEANS}>Cairo University</Hl>,
      where I led a six-person team on <Hl c={MAYA}>SymplifAI</Hl>, an AutoML
      pipeline we benchmarked on 97 datasets. Since October 2024 I have worked
      at <Hl c={PALE}>Cegedim</Hl>. There I rewrote a pipeline that processes
      more than <Hl c={JEANS}>100 million FHIR records</Hl> and cut its run time
      from <Hl c={MAYA}>twelve hours to under two</Hl>. Before that I interned at
      Nestlé on the H2R contact-centre problem, and since 2019 I have built
      client websites as a junior developer. I am a{" "}
      <Hl c={PALE}>Codeforces Specialist</Hl> and a finalist at the Egyptian
      Collegiate Programming Contest, and right now I am building Roomba, an
      agentic AI for coding tasks.
    </>
  );
}

/**
 * One statement at lead size, then the record in two justified columns on the
 * right. Highlighted words mark the facts a scanning reader wants; the last
 * sentence is the way to the contact field. Text comes from siteSettings
 * (aboutHeadline / aboutBody / aboutCta), with the defaults above as fallback.
 */
export function About({
  contactHref,
  headline,
  body,
  cta,
}: {
  contactHref: string;
  headline?: string | null;
  body?: AboutBody | null;
  cta?: string | null;
}) {
  const ctaText = cta?.trim() || DEFAULT_CTA;
  const blocks = body?.length ? body : null;
  const textClass =
    "hyphens-auto text-[1.0625rem] leading-[1.6] text-ink md:text-justify";

  const components: PortableTextComponents = {
    marks: {
      hlJeans: ({ children }) => <Hl c={JEANS}>{children}</Hl>,
      hlMaya: ({ children }) => <Hl c={MAYA}>{children}</Hl>,
      hlPale: ({ children }) => <Hl c={PALE}>{children}</Hl>,
    },
    block: {
      // The contact sentence sits at the end of the last paragraph.
      normal: ({ children, index }) => (
        <p className={`${textClass} [&:not(:first-child)]:mt-4`}>
          {children}
          {blocks && index === blocks.length - 1 ? (
            <>
              {" "}
              <ContactLink href={contactHref}>{ctaText}</ContactLink>
            </>
          ) : null}
        </p>
      ),
    },
  };

  return (
    <section aria-labelledby="about-heading" className="page-margin py-24 md:py-40">
      <h2 id="about-heading" className="sr-only">
        About
      </h2>
      <p className="reveal text-[length:var(--step-lead)] font-medium leading-[1.18] text-black md:max-w-[38ch]">
        {headline?.trim() || DEFAULT_HEADLINE}
      </p>
      {blocks ? (
        <div className="reveal mt-12 md:ml-[44%] md:columns-2 md:gap-8">
          <PortableText value={blocks} components={components} />
        </div>
      ) : (
        <p className={`reveal mt-12 md:ml-[44%] md:columns-2 md:gap-8 ${textClass}`}>
          <DefaultBody />{" "}
          <ContactLink href={contactHref}>{ctaText}</ContactLink>
        </p>
      )}
    </section>
  );
}
