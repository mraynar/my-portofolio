import { Container, Section } from "../ui/LayoutPrimitives";
import { Icon } from "../icons/Icon";
import { useLanguage } from "../../context/LanguageContext";

export function ServicesSection({ services = [], onInquireService }) {
  const { language, t } = useLanguage();
  const isEn = language === "en";
  const visible = services.filter(
    (s) => !s.status || String(s.status).toLowerCase() === "published"
  );

  if (visible.length === 0) return null;

  return (
    <Section id="services" bordered>
      <Container>
        <div className="mb-12 max-w-2xl">
          <h2 className="editorial-h2">{t("services_title", "Services")}</h2>
          <p className="editorial-prose mt-3">
            {t(
              "services_subtitle",
              "Practical engineering deliverables scoped for founders and product teams."
            )}
          </p>
        </div>

        <div
          className="divide-y border-t border-b"
          style={{ borderColor: "var(--line)" }}
        >
          {visible.map((service) => {
            const title = isEn
              ? service.title
              : service.titleId || service.title;
            const deliverable = isEn
              ? service.deliverable
              : service.deliverableId || service.deliverable;
            const outcome = isEn
              ? service.outcome
              : service.outcomeId || service.outcome;

            return (
              <div
                key={service.id || service.slug}
                className="group grid grid-cols-1 gap-4 px-3 -mx-3 rounded-md py-7 transition-colors duration-150 hover:bg-[var(--surface-alt)] md:grid-cols-12 md:items-center md:gap-8"
              >
                <h3
                  className="text-xl font-medium tracking-tight md:col-span-4"
                  style={{ color: "var(--ink)" }}
                >
                  {title}
                </h3>
                <div className="space-y-2 md:col-span-6">
                  <p className="editorial-prose" style={{ color: "var(--ink)" }}>
                    {deliverable}
                  </p>
                  {outcome ? (
                    <p className="text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                      {outcome}
                    </p>
                  ) : null}
                </div>
                <div className="flex md:col-span-2 md:justify-end">
                  <button
                    type="button"
                    onClick={() => onInquireService?.(title)}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border px-4 text-xs font-medium transition-colors duration-150 hover:border-[var(--ink)]"
                    style={{
                      borderColor: "var(--line)",
                      color: "var(--ink)",
                      backgroundColor: "var(--canvas)",
                    }}
                  >
                    <span>{isEn ? "Inquire" : "Diskusikan"}</span>
                    <Icon name="arrow-up-right" size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}
