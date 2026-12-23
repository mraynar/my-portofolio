import { AdminField } from "../ui/AdminPrimitives";

export function WorkflowStepsEditor({ steps = [], onChange }) {
  const updateStep = (idx, key, val) => {
    const next = steps.map((item, i) =>
      i === idx ? { ...item, [key]: val } : item
    );
    onChange(next);
  };

  return (
    <div className="space-y-4">
      <div className="text-xs font-medium uppercase tracking-wider" style={{ color: "var(--muted)" }}>
        How I work (4 editorial steps)
      </div>
      <div className="divide-y border-t border-b" style={{ borderColor: "var(--line)" }}>
        {steps.map((item, idx) => (
          <div key={item.key || idx} className="grid grid-cols-1 gap-4 py-5 sm:grid-cols-2">
            <AdminField label={`Step ${item.step || `0${idx + 1}`} Title (EN)`}>
              <input
                type="text"
                value={item.title || ""}
                onChange={(e) => updateStep(idx, "title", e.target.value)}
                className="editorial-input"
              />
            </AdminField>
            <AdminField label={`Step ${item.step || `0${idx + 1}`} Title (ID)`}>
              <input
                type="text"
                value={item.titleId || ""}
                onChange={(e) => updateStep(idx, "titleId", e.target.value)}
                className="editorial-input"
              />
            </AdminField>
            <AdminField label="Description (EN)">
              <textarea
                rows={2}
                value={item.description || ""}
                onChange={(e) => updateStep(idx, "description", e.target.value)}
                className="editorial-input resize-y"
              />
            </AdminField>
            <AdminField label="Description (ID)">
              <textarea
                rows={2}
                value={item.descriptionId || ""}
                onChange={(e) => updateStep(idx, "descriptionId", e.target.value)}
                className="editorial-input resize-y"
              />
            </AdminField>
          </div>
        ))}
      </div>
    </div>
  );
}
