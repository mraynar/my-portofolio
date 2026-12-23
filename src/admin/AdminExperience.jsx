import { useState } from "react";
import { Icon, FloatingAlert } from "../components";
import {
  isInternshipExperience,
  isProgramExperience,
} from "../data";
import {
  AdminPageHeader,
  AdminBulkBar,
  AdminConfirmBar,
  AdminEmptyState,
} from "./ui/AdminPrimitives";
import { ExperienceForm } from "./experience/ExperienceForm";
import {
  upsertExperience,
  deleteExperience,
  deleteExperiencesBulk,
  reorderExperience,
} from "../lib/supabase";

export default function AdminExperience({ initialExperience = [], onSaved }) {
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
      setFeedback({
        type: "error",
        text: err?.message || "Failed to reorder experience.",
      });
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
      setFeedback({
        type: "error",
        text: err?.message || "Failed to delete experience.",
      });
    } finally {
      setDeleting(false);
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
        subtitle="Manage internships, training cohorts, and organizations."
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
        <div
          className="divide-y border-t border-b"
          style={{ borderColor: "var(--line)" }}
        >
          {filtered.map((exp) => {
            const key = exp.id || exp.role;
            const globalIdx = list.findIndex((x) => (x.id || x.role) === key);
            const checked = validSelected.includes(key);

            return (
              <div
                key={key}
                className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <button
                    type="button"
                    onClick={() => toggleId(key)}
                    aria-label={`Select ${exp.role}`}
                    className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center"
                  >
                    <span
                      className="flex h-5 w-5 items-center justify-center rounded border"
                      style={{
                        borderColor: checked ? "var(--ink)" : "var(--muted)",
                        backgroundColor: checked ? "var(--ink)" : "transparent",
                        color: "var(--canvas)",
                      }}
                    >
                      {checked ? <Icon name="check" size={12} /> : null}
                    </span>
                  </button>

                  <div className="min-w-0">
                    <div className="truncate font-medium">{exp.role}</div>
                    <div className="mt-0.5 text-xs" style={{ color: "var(--muted)" }}>
                      {[exp.org, exp.period, exp.type].filter(Boolean).join(" · ")}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={globalIdx <= 0}
                    onClick={() => moveRow(globalIdx, globalIdx - 1)}
                    aria-label={`Move ${exp.role} up`}
                    className="editorial-btn-secondary min-w-[44px] px-2.5 text-xs disabled:opacity-30"
                  >
                    <Icon name="arrow-up" size={14} />
                  </button>
                  <button
                    type="button"
                    disabled={globalIdx >= list.length - 1}
                    onClick={() => moveRow(globalIdx, globalIdx + 1)}
                    aria-label={`Move ${exp.role} down`}
                    className="editorial-btn-secondary min-w-[44px] px-2.5 text-xs disabled:opacity-30"
                  >
                    <Icon name="arrow-down" size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(exp)}
                    className="editorial-btn-secondary text-xs"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmState({ type: "single", id: key, title: exp.role })
                    }
                    className="editorial-btn-secondary text-xs"
                    style={{ color: "var(--danger)" }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
