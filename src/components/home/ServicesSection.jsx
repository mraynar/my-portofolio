import { Container, Section } from "../ui/LayoutPrimitives";
import { Icon } from "../icons/Icon";
import { useLanguage } from "../../context/LanguageContext";

const SERVICE_ICONS = ["globe", "layout", "sparkles"];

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

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {visible.map((service, idx) => {
            const title = isEn
              ? service.title
              : service.titleId || service.title;
            const deliverable = isEn
              ? service.deliverable
              : service.deliverableId || service.deliverable;
            const outcome = isEn
              ? service.outcome
              : service.outcomeId || service.outcome;
            const num = String(idx + 1).padStart(2, "0");
            const iconName = SERVICE_ICONS[idx % SERVICE_ICONS.length];

            return (
              <div
                key={service.id || service.slug}
                className="group flex flex-col justify-between rounded-md border border-[var(--line)] bg-[var(--surface)] p-6 transition-[border-color,background-color,transform] duration-200 ease-out hover:-translate-y-1 hover:border-[var(--ink)] hover:bg-[var(--surface-alt)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[var(--line)] bg-[var(--surface-alt)] text-[var(--ink)] transition-colors duration-200 group-hover:border-[var(--ink)] group-hover:bg-[var(--ink)] group-hover:text-[var(--canvas)]"
                    >
                      <Icon name={iconName} size={18} />
                    </span>
                    <span
                      className="font-mono text-xs tabular-nums"
                      style={{ color: "var(--muted)" }}
                    >
                      {num}
                    </span>
                  </div>

                  <h3
                    className="mt-6 text-xl font-medium tracking-tight"
                    style={{ color: "var(--ink)" }}
                  >
                    {title}
                  </h3>

                  <p
                    className="mt-3 text-[15px] leading-relaxed"
                    style={{ color: "var(--ink)" }}
                  >
                    {deliverable}
                  </p>

                  {outcome ? (
                    <p
                      className="mt-2.5 text-sm leading-relaxed"
                      style={{ color: "var(--muted)" }}
                    >
                      {outcome}
                    </p>
                  ) : null}
                </div>

                <div
                  className="mt-6 border-t pt-5"
                  style={{ borderColor: "var(--line)" }}
                >
                  <button
                    type="button"
                    onClick={() => onInquireService?.(title)}
                    className="group/btn inline-flex min-h-[44px] w-full cursor-pointer items-center justify-between rounded-md border border-[var(--line)] bg-[var(--canvas)] px-4 text-xs font-medium text-[var(--ink)] transition-colors duration-150 hover:border-[var(--ink)] hover:bg-[var(--surface-alt)]"
                  >
                    <span>
                      {isEn ? "Discuss this service" : "Diskusikan layanan"}
                    </span>
                    <Icon
                      name="arrow-up-right"
                      size={14}
                      className="transition-transform duration-150 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
                    />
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
