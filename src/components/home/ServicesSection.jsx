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
                className="editorial-service-card flex flex-col justify-between rounded-md border p-6 sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="svc-badge inline-flex h-10 w-10 items-center justify-center rounded-md border">
                      <Icon name={iconName} size={18} />
                    </span>
                    <span className="svc-muted font-mono text-xs tabular-nums">
                      {num}
                    </span>
                  </div>

                  <h3 className="mt-6 text-xl font-medium tracking-tight">
                    {title}
                  </h3>

                  <p className="mt-3 text-[15px] leading-relaxed">
                    {deliverable}
                  </p>

                  {outcome ? (
                    <p className="svc-muted mt-2.5 text-sm leading-relaxed">
                      {outcome}
                    </p>
                  ) : null}
                </div>

                <div className="svc-divider mt-6 border-t pt-5">
                  <button
                    type="button"
                    onClick={() => onInquireService?.(title)}
                    className="svc-cta inline-flex min-h-[44px] w-full cursor-pointer items-center justify-between rounded-md border px-4 text-xs font-medium"
                  >
                    <span>
                      {isEn ? "Discuss this service" : "Diskusikan layanan"}
                    </span>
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
