import { useState } from "react";
import { Icon } from "../../components";
import {
  AdminBulkBar,
  AdminConfirmBar,
  AdminEmptyState,
  AdminField,
  AdminStickyActions,
  AdminVisibilityButton,
} from "../ui/AdminPrimitives";
import {
  upsertEducation,
  deleteEducation,
  deleteEducationBulk,
} from "../../lib/supabase";

export function EducationSection({ list = [], onSaved, onNotify }) {
  const [editing, setEditing] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [confirmState, setConfirmState] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const validSelected = selectedIds.filter((id) =>
    list.some((e) => (e.id || e.school) === id)
  );

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await upsertEducation(editing);
      setEditing(null);
      await onSaved?.();
      onNotify?.({ type: "success", text: "Education record saved." });
    } catch (err) {
      onNotify?.({ type: "error", text: err?.message || "Failed to save." });
    } finally {
      setSaving(false);
    }
  };

  const toggleVisibility = async (edu) => {
    const nextStatus = edu.status === "draft" ? "published" : "draft";
    try {
      await upsertEducation({ ...edu, status: nextStatus });
      await onSaved?.();
      onNotify?.({
        type: "success",
        text: nextStatus === "draft" ? "Education hidden from public site." : "Education visible on public site.",
      });
    } catch (err) {
      onNotify?.({ type: "error", text: err?.message || "Failed to update visibility." });
    }
  };

  const executeDelete = async () => {
    if (!confirmState) return;
    setDeleting(true);
    try {
      if (confirmState.type === "bulk") {
        await deleteEducationBulk(confirmState.ids);
        setSelectedIds([]);
      } else {
        await deleteEducation(confirmState.id);
      }
      setConfirmState(null);
      await onSaved?.();
      onNotify?.({ type: "success", text: "Education record deleted." });
    } catch (err) {
      onNotify?.({ type: "error", text: err?.message || "Delete failed." });
    } finally {
      setDeleting(false);
    }
  };

  if (editing) {
    return (
      <form onSubmit={handleSave} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <AdminField label="Degree / Major">
            <input
              type="text"
              required
              value={editing.degree || ""}
              onChange={(e) => setEditing({ ...editing, degree: e.target.value })}
              className="editorial-input"
            />
          </AdminField>
          <AdminField label="Institution / School">
            <input
              type="text"
              required
              value={editing.school || ""}
              onChange={(e) => setEditing({ ...editing, school: e.target.value })}
              className="editorial-input"
            />
          </AdminField>
          <AdminField label="Period">
            <input
              type="text"
              required
              value={editing.period || ""}
              onChange={(e) => setEditing({ ...editing, period: e.target.value })}
              placeholder="2024 - Present"
              className="editorial-input"
            />
          </AdminField>
          <AdminField label="GPA / Score (optional)">
            <input
              type="text"
              value={editing.score || ""}
              onChange={(e) => setEditing({ ...editing, score: e.target.value })}
              placeholder="3.84 / 4.00"
              className="editorial-input"
            />
          </AdminField>
        </div>

        <AdminField label="Score Label (e.g. GPA)">
          <input
            type="text"
            value={editing.scoreLabel || ""}
            onChange={(e) => setEditing({ ...editing, scoreLabel: e.target.value })}
            className="editorial-input"
          />
        </AdminField>

        <AdminField label="Academic Focus">
          <textarea
            rows={2}
            value={editing.focus || ""}
            onChange={(e) => setEditing({ ...editing, focus: e.target.value })}
            className="editorial-input resize-y"
          />
        </AdminField>

        <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={Boolean(editing.active)}
            onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
            className="h-5 w-5 accent-[var(--ink)]"
          />
          <span>Currently enrolled</span>
        </label>

        <AdminStickyActions
          onCancel={() => setEditing(null)}
          isSaving={saving}
          saveLabel="Save education"
        />
      </form>
    );
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-medium">Education ({list.length})</h2>
        <button
          type="button"
          onClick={() =>
            setEditing({
              degree: "",
              school: "",
              period: "",
              focus: "",
              score: "",
              scoreLabel: "GPA",
              active: false,
              order_index: list.length + 1,
            })
          }
          className="editorial-btn-primary text-sm"
        >
          <Icon name="plus" size={15} />
          <span>Add education</span>
        </button>
      </div>

      {confirmState ? (
        <AdminConfirmBar
          message={
            confirmState.type === "bulk"
              ? `Delete ${confirmState.ids.length} education entries?`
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
            validSelected.length === list.length ? [] : list.map((e) => e.id || e.school)
          )
        }
        onRequestDelete={() => setConfirmState({ type: "bulk", ids: validSelected })}
        onClear={() => setSelectedIds([])}
      />

      {list.length === 0 ? (
        <AdminEmptyState title="No education history" description="Add academic records." />
      ) : (
        <div className="divide-y border-t border-b" style={{ borderColor: "var(--line)" }}>
          {list.map((edu) => {
            const key = edu.id || edu.school;
            const checked = validSelected.includes(key);
            return (
              <div
                key={key}
                className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedIds((prev) =>
                        prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key]
                      )
                    }
                    aria-label={`Select ${edu.degree}`}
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
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">{edu.degree}</span>
                      {edu.status === "draft" ? (
                        <span
                          className="rounded border px-2 py-0.5 font-mono text-xs"
                          style={{ borderColor: "var(--line)", color: "var(--danger)" }}
                        >
                          Hidden
                        </span>
                      ) : null}
                    </div>
                    <div className="text-xs" style={{ color: "var(--muted)" }}>
                      {[edu.school, edu.period, edu.score].filter(Boolean).join(" · ")}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <AdminVisibilityButton
                    isHidden={edu.status === "draft"}
                    onClick={() => toggleVisibility(edu)}
                  />
                  <button type="button" onClick={() => setEditing(edu)} className="editorial-btn-secondary text-xs">
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmState({ type: "single", id: key, title: edu.degree })}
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
