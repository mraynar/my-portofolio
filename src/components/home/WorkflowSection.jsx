import { useState } from "react";
import { WORKFLOW_STEPS } from "../../data";
import { Container, Section } from "../ui/LayoutPrimitives";
import { useLanguage } from "../../context/LanguageContext";

export function WorkflowSection({ info = {} }) {
  const { language, t } = useLanguage();
  const [activeIdx, setActiveIdx] = useState(0);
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
          className="grid grid-cols-1 divide-y border-t border-b sm:grid-cols-2 sm:gap-6 sm:divide-y-0 sm:border-t-0 sm:border-b-0 lg:grid-cols-4"
          style={{ borderColor: "var(--line)" }}
        >
          {steps.map((item, idx) => {
            const num = item.step || String(idx + 1).padStart(2, "0");
            const title = isEn ? item.title : item.titleId || item.title;
            const desc = isEn
              ? item.description
              : item.descriptionId || item.description;
            const active = activeIdx === idx;

            return (
              <li
                key={item.key || num}
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => setActiveIdx(idx)}
                className="grid cursor-pointer grid-cols-[36px_1fr] gap-x-4 rounded-md px-3 py-5 transition-all duration-200 ease-out hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:block sm:space-y-3 sm:border-t sm:p-4"
                style={{
                  borderColor: active ? "var(--ink)" : "var(--line)",
                  backgroundColor: active ? "var(--surface-alt)" : "transparent",
                }}
              >
                <div
                  className="pt-1 text-xs font-medium tabular-nums transition-colors duration-150 sm:pt-0"
                  style={{ color: active ? "var(--ink)" : "var(--muted)" }}
                >
                  {num}
                </div>
                <div className="space-y-2 sm:space-y-3">
                  <h3
                    className="text-lg font-medium tracking-tight sm:text-xl"
                    style={{ color: "var(--ink)" }}
                  >
                    {title}
                  </h3>
                  <p className="text-[15px] leading-relaxed" style={{ color: "var(--muted)" }}>
                    {desc}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </Container>
    </Section>
  );
}
