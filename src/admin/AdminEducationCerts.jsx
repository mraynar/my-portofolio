import { useState } from "react";
import { FloatingAlert } from "../components";
import { AdminPageHeader } from "./ui/AdminPrimitives";
import { EducationSection } from "./edu/EducationSection";
import { CertificationsSection } from "./edu/CertificationsSection";

export default function AdminEducationCerts({
  initialEducation = [],
  initialCerts = [],
  onSaved,
}) {
  const [subTab, setSubTab] = useState("education");
  const [feedback, setFeedback] = useState(null);

  return (
    <div>
      <AdminPageHeader
        title="Education & Certifications"
        subtitle="Manage formal academic records and verified industry credentials."
      />

      <FloatingAlert feedback={feedback} onClose={() => setFeedback(null)} />

      <div className="mb-6 flex flex-wrap gap-2">
        {[
          { id: "education", label: `Education (${initialEducation.length})` },
          { id: "certifications", label: `Certifications (${initialCerts.length})` },
        ].map((tab) => {
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className="inline-flex min-h-[44px] cursor-pointer items-center rounded-md border px-4 text-sm font-medium"
              style={{
                backgroundColor: active ? "var(--ink)" : "transparent",
                color: active ? "var(--canvas)" : "var(--ink)",
                borderColor: active ? "var(--ink)" : "var(--line)",
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {subTab === "education" ? (
        <EducationSection
          list={initialEducation}
          onSaved={onSaved}
          onNotify={setFeedback}
        />
      ) : (
        <CertificationsSection
          list={initialCerts}
          onSaved={onSaved}
          onNotify={setFeedback}
        />
      )}
    </div>
  );
}
