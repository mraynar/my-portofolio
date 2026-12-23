import { useState } from "react";
import { Icon, FloatingAlert } from "../components";
import {
  AdminPageHeader,
  AdminEmptyState,
  AdminConfirmBar,
  AdminField,
  AdminStickyActions,
  AdminStatusBanner,
  AdminVisibilityButton,
} from "./ui/AdminPrimitives";
import { upsertService, deleteService } from "../lib/supabase";

export default function AdminServices({ initialServices = [], onSaved }) {
  const [editing, setEditing] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [feedback, setFeedback] = useState(null);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");
    try {
      await upsertService(editing);
      setEditing(null);
      await onSaved?.();
      setFeedback({ type: "success", text: "Service saved." });
    } catch (err) {
      setErrorMsg(err?.message || "Failed to save service.");
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    setErrorMsg("");
    try {
      await deleteService(confirmDelete.id || confirmDelete.slug);
      setConfirmDelete(null);
      await onSaved?.();
      setFeedback({ type: "success", text: "Service deleted." });
    } catch (err) {
      setErrorMsg(err?.message || "Failed to delete service.");
    } finally {
      setDeleting(false);
    }
  };

  const toggleVisibility = async (svc) => {
    const nextStatus = svc.status === "draft" ? "published" : "draft";
    try {
      await upsertService({ ...svc, status: nextStatus });
      await onSaved?.();
      setFeedback({
        type: "success",
        text: nextStatus === "draft" ? "Service hidden from public site." : "Service visible on public site.",
      });
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Failed to update visibility." });
    }
  };

  if (editing) {
    return (
      <div>
        <AdminPageHeader
          title={editing.id ? "Edit service" : "New service"}
          subtitle="Define client deliverables in English and Indonesian."
          action={
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="editorial-btn-secondary text-sm"
            >
              Cancel
            </button>
          }
        />

        {errorMsg ? (
          <div className="mb-6">
            <AdminStatusBanner variant="error" title="Error" message={errorMsg} />
          </div>
        ) : null}

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <AdminField label="Service Title (EN)">
              <input
                type="text"
                required
                value={editing.title || ""}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="editorial-input"
              />
            </AdminField>
            <AdminField label="Service Title (ID)">
              <input
                type="text"
                value={editing.titleId || ""}
                onChange={(e) => setEditing({ ...editing, titleId: e.target.value })}
                className="editorial-input"
              />
            </AdminField>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <AdminField label="Client Deliverable (EN)">
              <textarea
                rows={3}
                required
                value={editing.deliverable || ""}
                onChange={(e) => setEditing({ ...editing, deliverable: e.target.value })}
                className="editorial-input resize-y"
              />
            </AdminField>
            <AdminField label="Client Deliverable (ID)">
              <textarea
                rows={3}
                value={editing.deliverableId || ""}
                onChange={(e) => setEditing({ ...editing, deliverableId: e.target.value })}
                className="editorial-input resize-y"
              />
            </AdminField>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <AdminField label="Expected Outcome (EN)">
              <textarea
                rows={2}
                value={editing.outcome || ""}
                onChange={(e) => setEditing({ ...editing, outcome: e.target.value })}
                className="editorial-input resize-y"
              />
            </AdminField>
            <AdminField label="Expected Outcome (ID)">
              <textarea
                rows={2}
                value={editing.outcomeId || ""}
                onChange={(e) => setEditing({ ...editing, outcomeId: e.target.value })}
                className="editorial-input resize-y"
              />
            </AdminField>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <AdminField label="Status">
              <select
                value={editing.status || "published"}
                onChange={(e) => setEditing({ ...editing, status: e.target.value })}
                className="editorial-input"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </AdminField>
            <AdminField label="Order Index">
              <input
                type="number"
                value={editing.order_index ?? 0}
                onChange={(e) =>
                  setEditing({ ...editing, order_index: Number(e.target.value) })
                }
                className="editorial-input"
              />
            </AdminField>
          </div>

          <AdminStickyActions
            onCancel={() => setEditing(null)}
            isSaving={saving}
            saveLabel="Save service"
          />
        </form>
      </div>
    );
  }

  return (
    <div>
      <AdminPageHeader
        title="Services"
        subtitle="Editorial service offerings shown on the Home page."
        action={
          <button
            type="button"
            onClick={() =>
              setEditing({
                title: "",
                titleId: "",
                deliverable: "",
                deliverableId: "",
                outcome: "",
                outcomeId: "",
                status: "published",
                order_index: initialServices.length + 1,
              })
            }
            className="editorial-btn-primary text-sm"
          >
            <Icon name="plus" size={16} />
            <span>Add service</span>
          </button>
        }
      />

      <FloatingAlert feedback={feedback} onClose={() => setFeedback(null)} />

      {confirmDelete ? (
        <AdminConfirmBar
          message={`Delete "${confirmDelete.title}"?`}
          onConfirm={handleConfirmDelete}
          onCancel={() => setConfirmDelete(null)}
          busy={deleting}
        />
      ) : null}

      {initialServices.length === 0 ? (
        <AdminEmptyState
          title="No services configured"
          description="Add your core freelance deliverables such as Web applications, Mobile applications, or AI integration."
        />
      ) : (
        <div
          className="divide-y border-t border-b"
          style={{ borderColor: "var(--line)" }}
        >
          {initialServices.map((svc) => (
            <div
              key={svc.id || svc.slug}
              className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{svc.title}</span>
                  <span
                    className="rounded border px-2 py-0.5 font-mono text-xs"
                    style={{
                      borderColor: "var(--line)",
                      color: svc.status === "draft" ? "var(--danger)" : "var(--muted)",
                    }}
                  >
                    {svc.status === "draft" ? "Hidden" : svc.status || "published"}
                  </span>
                </div>
                <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
                  {svc.deliverable}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <AdminVisibilityButton
                  isHidden={svc.status === "draft"}
                  onClick={() => toggleVisibility(svc)}
                />
                <button
                  type="button"
                  onClick={() => setEditing(svc)}
                  className="editorial-btn-secondary text-xs"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(svc)}
                  className="editorial-btn-secondary text-xs"
                  style={{ color: "var(--danger)" }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
