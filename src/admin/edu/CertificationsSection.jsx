import { useState } from "react";
import { Icon, Pagination } from "../../components";
import {
  AdminBulkBar,
  AdminConfirmBar,
  AdminEmptyState,
  AdminVisibilityButton,
} from "../ui/AdminPrimitives";
import { CertificationForm } from "./CertificationForm";
import {
  upsertCertification,
  deleteCertification,
  deleteCertificationsBulk,
  reorderCertifications,
} from "../../lib/supabase";

export function CertificationsSection({ list = [], onSaved, onNotify }) {
  const [editing, setEditing] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [confirmState, setConfirmState] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [page, setPage] = useState(1);
  const [dragIdx, setDragIdx] = useState(null);
  const pageSize = 8;

  const totalPages = Math.max(1, Math.ceil(list.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageItems = list.slice((safePage - 1) * pageSize, safePage * pageSize);

  const validSelected = selectedIds.filter((id) =>
    list.some((c) => (c.id || c.credentialId || c.title) === id)
  );

  const moveRow = async (fromIdx, toIdx) => {
    if (toIdx < 0 || toIdx >= list.length || fromIdx === toIdx) return;
    const copy = [...list];
    const [moved] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, moved);
    try {
      await reorderCertifications(copy);
      await onSaved?.();
      onNotify?.({ type: "success", text: "Certification order updated." });
    } catch (err) {
      onNotify?.({ type: "error", text: err?.message || "Reorder failed." });
    }
  };

  const toggleVisibility = async (cert) => {
    const nextStatus = cert.status === "draft" ? "published" : "draft";
    try {
      await upsertCertification({ ...cert, status: nextStatus });
      await onSaved?.();
      onNotify?.({
        type: "success",
        text:
          nextStatus === "draft"
            ? `"${cert.title}" hidden from public site.`
            : `"${cert.title}" visible on public site.`,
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
        await deleteCertificationsBulk(confirmState.ids);
        setSelectedIds([]);
      } else {
        await deleteCertification(confirmState.id);
      }
      setConfirmState(null);
      await onSaved?.();
      onNotify?.({ type: "success", text: "Certification deleted." });
    } catch (err) {
      onNotify?.({ type: "error", text: err?.message || "Delete failed." });
    } finally {
      setDeleting(false);
    }
  };

  if (editing) {
    return (
      <CertificationForm
        initialCert={editing}
        onCancel={() => setEditing(null)}
        onNotify={onNotify}
        onSave={async (payload) => {
          await upsertCertification(payload);
          setEditing(null);
          await onSaved?.();
          onNotify?.({ type: "success", text: "Certification saved." });
        }}
      />
    );
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-medium">Certifications ({list.length})</h2>
        <button
          type="button"
          onClick={() =>
            setEditing({
              title: "",
              issuer: "",
              provider: "Coursera",
              credentialId: "",
              credentialUrl: "",
              date: String(new Date().getFullYear()),
              orderIndex: list.length + 1,
              image: "",
            })
          }
          className="editorial-btn-primary text-sm"
        >
          <Icon name="plus" size={15} />
          <span>Add certification</span>
        </button>
      </div>

      {confirmState ? (
        <AdminConfirmBar
          message={
            confirmState.type === "bulk"
              ? `Delete ${confirmState.ids.length} certifications?`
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
            validSelected.length === list.length
              ? []
              : list.map((c) => c.id || c.credentialId || c.title)
          )
        }
        onRequestDelete={() => setConfirmState({ type: "bulk", ids: validSelected })}
        onClear={() => setSelectedIds([])}
      />

      {list.length === 0 ? (
        <AdminEmptyState title="No certifications" description="Add verified credentials." />
      ) : (
        <div className="divide-y border-t border-b" style={{ borderColor: "var(--line)" }}>
          {pageItems.map((cert, localIdx) => {
            const globalIdx = (safePage - 1) * pageSize + localIdx;
            const key = cert.id || cert.credentialId || cert.title;
            const checked = validSelected.includes(key);
            return (
              <div
                key={key}
                draggable
                onDragStart={() => setDragIdx(globalIdx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragIdx !== null) moveRow(dragIdx, globalIdx);
                  setDragIdx(null);
                }}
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
                    aria-label={`Select ${cert.title}`}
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
                      <span className="truncate font-medium">{cert.title}</span>
                      {cert.status === "draft" ? (
                        <span
                          className="rounded border px-2 py-0.5 font-mono text-xs"
                          style={{ borderColor: "var(--line)", color: "var(--danger)" }}
                        >
                          Hidden
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-0.5 text-xs" style={{ color: "var(--muted)" }}>
                      {[cert.issuer, cert.provider, cert.date].filter(Boolean).join(" · ")}
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <AdminVisibilityButton
                    isHidden={cert.status === "draft"}
                    onClick={() => toggleVisibility(cert)}
                  />
                  <button
                    type="button"
                    disabled={globalIdx === 0}
                    onClick={() => moveRow(globalIdx, globalIdx - 1)}
                    aria-label={`Move ${cert.title} up`}
                    className="editorial-btn-secondary min-w-[44px] px-2.5 text-xs disabled:opacity-30"
                  >
                    <Icon name="arrow-up" size={14} />
                  </button>
                  <button
                    type="button"
                    disabled={globalIdx === list.length - 1}
                    onClick={() => moveRow(globalIdx, globalIdx + 1)}
                    aria-label={`Move ${cert.title} down`}
                    className="editorial-btn-secondary min-w-[44px] px-2.5 text-xs disabled:opacity-30"
                  >
                    <Icon name="arrow-down" size={14} />
                  </button>
                  <button type="button" onClick={() => setEditing(cert)} className="editorial-btn-secondary text-xs">
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmState({ type: "single", id: key, title: cert.title })}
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

      <Pagination
        currentPage={safePage}
        totalPages={totalPages}
        totalItems={list.length}
        itemsPerPage={pageSize}
        onPageChange={setPage}
        itemLabel="certifications"
      />
    </div>
  );
}
