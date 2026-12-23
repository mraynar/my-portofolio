import { useState } from "react";
import { Icon, FloatingAlert } from "../components";
import { isInternshipExperience, isProgramExperience } from "../data";
import {
  AdminPageHeader,
  AdminBulkBar,
  AdminConfirmBar,
  AdminEmptyState,
} from "./ui/AdminPrimitives";
import { ExperienceForm } from "./experience/ExperienceForm";
import { ExperienceRow } from "./experience/ExperienceRow";
import { HighlightStripPanel } from "./experience/HighlightStripPanel";
import {
  upsertExperience,
  deleteExperience,
  deleteExperiencesBulk,
  reorderExperience,
} from "../lib/supabase";

export default function AdminExperience({
  initialExperience = [],
  initialSettings = null,
  onSaved,
}) {
  const [editing, setEditing] = useState(null);
  const [filterType, setFilterType] = useState("all");
  const [selectedIds, setSelectedIds] = useState([]);
  const [confirmState, setConfirmState] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const list = initialExperience || [];
  const filtered = list.filter((item) => {
    if (filterType === "internship") return isInternshipExperience(item);
    if (filterType === "program") return !isInternshipExperience(item) && isProgramExperience(item);
    if (filterType === "organization") return !isInternshipExperience(item) && !isProgramExperience(item);
    return true;
  });

  const validSelected = selectedIds.filter((id) => list.some((e) => (e.id || e.role) === id));

  const toggleId = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const moveRow = async (fromIdx, toIdx) => {
    if (toIdx < 0 || toIdx >= list.length || fromIdx === toIdx) return;
    const copy = [...list];
    const [moved] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, moved);
    try {
      await reorderExperience(copy);
      await onSaved?.();
      setFeedback({ type: "success", text: "Experience order updated." });
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Failed to reorder experience." });
    }
  };

  const executeDelete = async () => {
    if (!confirmState) return;
    setDeleting(true);
    try {
      if (confirmState.type === "bulk") {
        await deleteExperiencesBulk(confirmState.ids);
        setSelectedIds([]);
        setFeedback({ type: "success", text: `${confirmState.ids.length} entries deleted.` });
      } else {
        await deleteExperience(confirmState.id);
        setFeedback({ type: "success", text: "Experience entry deleted." });
      }
      setConfirmState(null);
      await onSaved?.();
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Failed to delete experience." });
    } finally {
      setDeleting(false);
    }
  };

  const toggleStripHighlight = async (exp) => {
    try {
      await upsertExperience({ ...exp, featuredStrip: exp.featuredStrip === false });
      await onSaved?.();
      setFeedback({
        type: "success",
        text:
          exp.featuredStrip === false
            ? `"${exp.org}" highlighted in Home strip.`
            : `"${exp.org}" hidden from Home strip.`,
      });
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Failed to update highlight toggle." });
    }
  };

  const toggleVisibility = async (exp) => {
    const nextStatus = exp.status === "draft" ? "published" : "draft";
    try {
      await upsertExperience({ ...exp, status: nextStatus });
      await onSaved?.();
      setFeedback({
        type: "success",
        text:
          nextStatus === "draft"
            ? `"${exp.role}" hidden from public site.`
            : `"${exp.role}" visible on public site.`,
      });
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Failed to update visibility." });
    }
  };

  if (editing) {
    return (
      <ExperienceForm
        initialItem={editing}
        onCancel={() => setEditing(null)}
        onSave={async (payload) => {
          await upsertExperience(payload);
          setEditing(null);
          await onSaved?.();
          setFeedback({ type: "success", text: "Experience saved." });
        }}
      />
    );
  }

  return (
    <div>
      <AdminPageHeader
        title={`Experience (${list.length})`}
        subtitle="Manage internships, cohorts, organizations, and Home highlight strip visibility."
        action={
          <button
            type="button"
            onClick={() =>
              setEditing({
                role: "",
                org: "",
                period: "",
                type: "Internship",
                category: "Internship",
                active: false,
                summary: "",
                bullets: [],
                logoUrl: "",
                stripLabel: "",
                featuredStrip: true,
                photo: "",
                order_index: list.length + 1,
              })
            }
            className="editorial-btn-primary text-sm"
          >
            <Icon name="plus" size={16} />
            <span>Add experience</span>
          </button>
        }
      />

      <FloatingAlert feedback={feedback} onClose={() => setFeedback(null)} />

      <HighlightStripPanel
        key={`${initialSettings?.experienceStripLimit || 3}-${initialSettings?.experienceStripTitle || ""}`}
        settings={initialSettings}
        experience={list}
        onSaved={onSaved}
        onNotify={setFeedback}
      />

      <div className="mb-5 flex flex-wrap gap-2">
        {[
          { id: "all", label: "All" },
          { id: "internship", label: "Internships" },
          { id: "program", label: "Programs & Cohorts" },
          { id: "organization", label: "Organizations" },
        ].map((tab) => {
          const active = filterType === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterType(tab.id)}
              className="inline-flex min-h-[44px] cursor-pointer items-center rounded-md border px-3.5 text-sm font-medium"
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

      {confirmState ? (
        <AdminConfirmBar
          message={
            confirmState.type === "bulk"
              ? `Delete ${confirmState.ids.length} selected entries?`
              : `Delete "${confirmState.title}"?`
          }
          onConfirm={executeDelete}
          onCancel={() => setConfirmState(null)}
          busy={deleting}
        />
      ) : null}

      <AdminBulkBar
        totalCount={list.length}
        selectedCount={validSelected.length}
        allSelected={list.length > 0 && validSelected.length === list.length}
        onToggleAll={() =>
          setSelectedIds(
            validSelected.length === list.length ? [] : list.map((e) => e.id || e.role)
          )
        }
        onRequestDelete={() => setConfirmState({ type: "bulk", ids: validSelected })}
        onClear={() => setSelectedIds([])}
      />

      {filtered.length === 0 ? (
        <AdminEmptyState
          title="No experience entries"
          description="Add internships, programs such as Dicoding ASAH, or organizations."
        />
      ) : (
        <div className="divide-y border-t border-b" style={{ borderColor: "var(--line)" }}>
          {filtered.map((exp) => {
            const key = exp.id || exp.role;
            const globalIdx = list.findIndex((x) => (x.id || x.role) === key);
            return (
              <ExperienceRow
                key={key}
                exp={exp}
                index={globalIdx}
                total={list.length}
                checked={validSelected.includes(key)}
                onToggleSelect={() => toggleId(key)}
                onToggleStrip={() => toggleStripHighlight(exp)}
                onToggleVisibility={() => toggleVisibility(exp)}
                onMove={moveRow}
                onEdit={() => setEditing(exp)}
                onDelete={() => setConfirmState({ type: "single", id: key, title: exp.role })}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
