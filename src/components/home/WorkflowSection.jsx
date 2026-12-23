import { WORKFLOW_STEPS } from "../../data";
import { Container, Section } from "../ui/LayoutPrimitives";
import { useLanguage } from "../../context/LanguageContext";

export function WorkflowSection({ info = {} }) {
  const { language, t } = useLanguage();
  const isEn = language === "en";
  const steps =
    Array.isArray(info.workflowSteps) && info.workflowSteps.length > 0
      ? info.workflowSteps
      : WORKFLOW_STEPS;

  return (
    <Section id="process" bordered>
      <Container>
        <div className="mb-12 max-w-2xl">
          <h2 className="editorial-h2">{t("workflow_title", "How I work")}</h2>
          <p className="editorial-prose mt-3">
            {t(
              "workflow_subtitle",
              "A clear four-step process from early discovery to production handover."
            )}
          </p>
        </div>

        <ol
          className="grid grid-cols-1 gap-8 border-t pt-8 sm:grid-cols-2 lg:grid-cols-4"
          style={{ borderColor: "var(--line)" }}
        >
          {steps.map((item, idx) => {
            const num = item.step || String(idx + 1).padStart(2, "0");
            const title = isEn ? item.title : item.titleId || item.title;
            const desc = isEn
              ? item.description
              : item.descriptionId || item.description;

            return (
              <li key={item.key || num} className="space-y-3">
                <div
                  className="text-xs font-medium tabular-nums"
                  style={{ color: "var(--muted)" }}
                >
                  {num}
                </div>
                <h3
                  className="text-xl font-medium tracking-tight"
                  style={{ color: "var(--ink)" }}
                >
                  {title}
                </h3>
                <p className="text-[15px] leading-relaxed" style={{ color: "var(--muted)" }}>
                  {desc}
                </p>
              </li>
            );
          })}
        </ol>
      </Container>
    </Section>
  );
}
