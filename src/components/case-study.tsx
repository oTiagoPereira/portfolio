import { useTranslations } from "next-intl";

const SECTIONS = ["problem", "decision", "challenge", "result"] as const;

export type CaseStudyContent = Record<(typeof SECTIONS)[number], string>;

export function CaseStudy({ content }: { content: CaseStudyContent }) {
  const t = useTranslations("Projects.caseStudy");

  return (
    <details className="mt-4 text-sm">
      <summary className="cursor-pointer font-semibold text-primary">
        {t("title")}
      </summary>
      <dl className="mt-3 space-y-3">
        {SECTIONS.map((section) => (
          <div key={section}>
            <dt className="font-semibold text-foreground">{t(section)}</dt>
            <dd className="mt-1 leading-relaxed text-muted-foreground">
              {content[section]}
            </dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
