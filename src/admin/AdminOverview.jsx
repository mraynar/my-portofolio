import { useState, useRef } from "react";
import { Icon, FloatingAlert } from "../components";
import {
  AdminPageHeader,
  AdminStatusBanner,
  AdminEmptyState,
} from "./ui/AdminPrimitives";
import {
  exportCmsSnapshot,
  importCmsSnapshot,
} from "../lib/supabase";

export default function AdminOverview({
  projectsCount = 0,
  servicesCount = 0,
  experienceCount = 0,
  skillsCount = 0,
  educationCount = 0,
  certificationsCount = 0,
  messages = [],
  onNavigateTab,
  onRefresh,
}) {
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [feedback, setFeedback] = useState(null);
  const importInputRef = useRef(null);

  const metrics = [
    { label: "Work / Projects", value: projectsCount, tab: "projects" },
    { label: "Services", value: servicesCount, tab: "services" },
    { label: "Experience", value: experienceCount, tab: "experience" },
    { label: "Skills", value: skillsCount, tab: "skills" },
    {
      label: "Education & Certs",
      value: educationCount + certificationsCount,
      tab: "education",
    },
    { label: "Messages", value: messages.length, tab: "messages" },
  ];

  const handleExport = async () => {
    setFeedback(null);
    try {
      const snapshot = await exportCmsSnapshot();
      const blob = new Blob([JSON.stringify(snapshot, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `mraynar-cms-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setFeedback({ type: "success", text: "JSON backup exported cleanly." });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err?.message || "Failed to export backup.",
      });
    }
  };

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    setBusy(true);
    setFeedback(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = await importCmsSnapshot(parsed, setProgress);
      await onRefresh?.();
      setFeedback({
        type: "success",
        text: `Imported ${res.projects} projects and ${res.experience} experiences.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err?.message || "Invalid JSON backup file.",
      });
    } finally {
      setBusy(false);
      setProgress("");
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="Overview"
        subtitle="Content inventory, recent client inquiries, and portable JSON backups."
        action={
          <button
            type="button"
            onClick={onRefresh}
            className="editorial-btn-secondary text-sm"
          >
            <Icon name="refresh" size={15} />
            <span>Refresh</span>
          </button>
        }
      />

      <FloatingAlert feedback={feedback} onClose={() => setFeedback(null)} />

      <div
        className="mb-10 grid grid-cols-2 divide-y border sm:grid-cols-3 sm:divide-x"
        style={{ borderColor: "var(--line)" }}
      >
        {metrics.map((m) => (
          <button
            key={m.tab}
            type="button"
            onClick={() => onNavigateTab?.(m.tab)}
            className="flex min-h-[104px] cursor-pointer flex-col justify-between p-5 text-left transition-colors duration-150 hover:bg-[var(--surface-alt)]"
            style={{ borderColor: "var(--line)" }}
          >
            <span className="text-xs font-medium uppercase tracking-wider" style={{ color: "var(--muted)" }}>
              {m.label}
            </span>
            <span className="font-mono text-2xl font-medium tabular-nums">
              {m.value}
            </span>
          </button>
        ))}
      </div>

      <section className="mb-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-medium">Recent inquiries</h2>
          <button
            type="button"
            onClick={() => onNavigateTab?.("messages")}
            className="editorial-btn-secondary text-xs"
          >
            View all messages
          </button>
        </div>

        {messages.length === 0 ? (
          <AdminEmptyState
            title="No messages yet"
            description="Visitor inquiries submitted from Start a project appear here."
          />
        ) : (
          <div
            className="divide-y border-t border-b"
            style={{ borderColor: "var(--line)" }}
          >
            {messages.slice(0, 5).map((msg, idx) => (
              <div
                key={msg.id || idx}
                className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">{msg.subject || "Inquiry"}</div>
                  <div className="truncate text-xs" style={{ color: "var(--muted)" }}>
                    {msg.name} · {msg.email}
                  </div>
                </div>
                <span className="font-mono text-xs" style={{ color: "var(--muted)" }}>
                  {msg.created_at ? new Date(msg.created_at).toLocaleDateString() : ""}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-md border p-5" style={{ borderColor: "var(--line)" }}>
        <h2 className="text-base font-medium">Portable CMS backup</h2>
        <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
          Export a JSON snapshot before large content edits. Importing replaces matching tables on the active environment.
        </p>

        {busy && progress ? (
          <div className="mt-4">
            <AdminStatusBanner variant="loading" title={progress} />
          </div>
        ) : null}

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="editorial-btn-secondary text-sm"
          >
            <Icon name="download" size={15} />
            <span>Export JSON backup</span>
          </button>

          <input
            ref={importInputRef}
            type="file"
            accept="application/json"
            onChange={handleImport}
            className="hidden"
          />
          <button
            type="button"
            disabled={busy}
            onClick={() => importInputRef.current?.click()}
            className="editorial-btn-secondary text-sm"
          >
            <Icon name="upload" size={15} />
            <span>Import JSON backup</span>
          </button>
        </div>
      </section>
    </div>
  );
}
