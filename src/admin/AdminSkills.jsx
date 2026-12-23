import { useState } from "react";
import { Icon, FloatingAlert } from "../components";
import {
  AdminPageHeader,
  AdminBulkBar,
  AdminConfirmBar,
  AdminEmptyState,
  AdminField,
  AdminStickyActions,
  AdminVisibilityButton,
} from "./ui/AdminPrimitives";
import {
  upsertSkillCategory,
  deleteSkillCategory,
  deleteSkillCategoriesBulk,
  reorderSkillCategories,
} from "../lib/supabase";

export default function AdminSkills({ initialCategories = [], onSaved }) {
  const [editing, setEditing] = useState(null);
  const [skillsText, setSkillsText] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [confirmState, setConfirmState] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const list = initialCategories || [];
  const validSelected = selectedIds.filter((id) =>
    list.some((c) => (c.id || c.name) === id)
  );

  const openEditor = (cat) => {
    setEditing(cat);
    setSkillsText(Array.isArray(cat.skills) ? cat.skills.join(", ") : "");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const skills = skillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      await upsertSkillCategory({ ...editing, skills });
      setEditing(null);
      await onSaved?.();
      setFeedback({ type: "success", text: "Skill category saved." });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err?.message || "Failed to save skill category.",
      });
    } finally {
      setSaving(false);
    }
  };

  const moveRow = async (fromIdx, toIdx) => {
    if (toIdx < 0 || toIdx >= list.length || fromIdx === toIdx) return;
    const copy = [...list];
    const [moved] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, moved);
    try {
      await reorderSkillCategories(copy);
      await onSaved?.();
      setFeedback({ type: "success", text: "Skill category order updated." });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err?.message || "Failed to reorder skill categories.",
      });
    }
  };

  const toggleVisibility = async (cat) => {
    const nextStatus = cat.status === "draft" ? "published" : "draft";
    try {
      await upsertSkillCategory({ ...cat, status: nextStatus });
      await onSaved?.();
      setFeedback({
        type: "success",
        text: nextStatus === "draft" ? `"${cat.name}" hidden.` : `"${cat.name}" visible.`,
      });
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Failed to update visibility." });
    }
  };

  const executeDelete = async () => {
    if (!confirmState) return;
    setDeleting(true);
    try {
      if (confirmState.type === "bulk") {
        await deleteSkillCategoriesBulk(confirmState.ids);
        setSelectedIds([]);
      } else {
        await deleteSkillCategory(confirmState.id);
      }
      setConfirmState(null);
      await onSaved?.();
      setFeedback({ type: "success", text: "Deleted." });
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Delete failed." });
    } finally {
      setDeleting(false);
    }
  };

  if (editing) {
    return (
      <div>
        <AdminPageHeader
          title={editing.id ? `Edit: ${editing.name}` : "New skill category"}
          subtitle="Manage technical stack groups stored in CMS."
        />
        <form onSubmit={handleSave} className="space-y-5">
          <AdminField label="Category Name">
            <input
              type="text"
              required
              value={editing.name || ""}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              className="editorial-input"
            />
          </AdminField>
          <AdminField label="Skills (comma separated)">
            <textarea
              rows={3}
              required
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              placeholder="React, TypeScript, Tailwind CSS, Node.js"
              className="editorial-input resize-y"
            />
          </AdminField>
          <AdminStickyActions
            onCancel={() => setEditing(null)}
            isSaving={saving}
            saveLabel="Save category"
          />
        </form>
      </div>
    );
  }

  return (
    <div>
      <AdminPageHeader
        title={`Skills (${list.length})`}
        subtitle="Organized technical competencies stored in Supabase."
        action={
          <button
            type="button"
            onClick={() => openEditor({ name: "", skills: [], order_index: list.length + 1 })}
            className="editorial-btn-primary text-sm"
          >
            <Icon name="plus" size={16} />
            <span>Add category</span>
          </button>
        }
      />

      <FloatingAlert feedback={feedback} onClose={() => setFeedback(null)} />

      {confirmState ? (
        <AdminConfirmBar
          message={
            confirmState.type === "bulk"
              ? `Delete ${confirmState.ids.length} categories?`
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
            validSelected.length === list.length ? [] : list.map((c) => c.id || c.name)
          )
        }
        onRequestDelete={() => setConfirmState({ type: "bulk", ids: validSelected })}
        onClear={() => setSelectedIds([])}
      />

      {list.length === 0 ? (
        <AdminEmptyState title="No skill categories" description="Add categories to organize your stack." />
      ) : (
        <div className="divide-y border-t border-b" style={{ borderColor: "var(--line)" }}>
          {list.map((cat, idx) => {
            const key = cat.id || cat.name;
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
                    aria-label={`Select ${cat.name}`}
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
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">{cat.name}</span>
                      {cat.status === "draft" ? (
                        <span
                          className="rounded border px-2 py-0.5 font-mono text-xs"
                          style={{ borderColor: "var(--line)", color: "var(--danger)" }}
                        >
                          Hidden
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-0.5 text-xs" style={{ color: "var(--muted)" }}>
                      {Array.isArray(cat.skills) ? cat.skills.join(" · ") : ""}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <AdminVisibilityButton
                    isHidden={cat.status === "draft"}
                    onClick={() => toggleVisibility(cat)}
                  />
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveRow(idx, idx - 1)}
                    aria-label={`Move ${cat.name} up`}
                    className="editorial-btn-secondary min-w-[44px] px-2.5 text-xs disabled:opacity-30"
                  >
                    <Icon name="arrow-up" size={14} />
                  </button>
                  <button
                    type="button"
                    disabled={idx === list.length - 1}
                    onClick={() => moveRow(idx, idx + 1)}
                    aria-label={`Move ${cat.name} down`}
                    className="editorial-btn-secondary min-w-[44px] px-2.5 text-xs disabled:opacity-30"
                  >
                    <Icon name="arrow-down" size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditor(cat)}
                    className="editorial-btn-secondary text-xs"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmState({ type: "single", id: key, title: cat.name })}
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
