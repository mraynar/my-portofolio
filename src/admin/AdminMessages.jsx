import { useState } from "react";
import { Icon, FloatingAlert, Pagination } from "../components";
import {
  AdminPageHeader,
  AdminBulkBar,
  AdminConfirmBar,
  AdminEmptyState,
} from "./ui/AdminPrimitives";
import { deleteContactMessagesBulk } from "../lib/supabase";

export default function AdminMessages({ initialMessages = [], onSaved }) {
  const [selectedIds, setSelectedIds] = useState([]);
  const [confirmState, setConfirmState] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const list = initialMessages || [];
  const totalPages = Math.max(1, Math.ceil(list.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageItems = list.slice((safePage - 1) * pageSize, safePage * pageSize);

  const validSelected = selectedIds.filter((id) => list.some((m) => m.id === id));

  const executeDelete = async () => {
    if (!confirmState) return;
    setDeleting(true);
    try {
      await deleteContactMessagesBulk(confirmState.ids);
      setSelectedIds([]);
      setConfirmState(null);
      await onSaved?.();
      setFeedback({ type: "success", text: `${confirmState.ids.length} message(s) deleted.` });
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Failed to delete messages." });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <AdminPageHeader
        title={`Messages (${list.length})`}
        subtitle="Project inquiries submitted via the Contact form."
      />

      <FloatingAlert feedback={feedback} onClose={() => setFeedback(null)} />

      {confirmState ? (
        <AdminConfirmBar
          message={`Delete ${confirmState.ids.length} selected message(s)?`}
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
            validSelected.length === list.length ? [] : list.map((m) => m.id)
          )
        }
        onRequestDelete={() => setConfirmState({ ids: validSelected })}
        onClear={() => setSelectedIds([])}
      />

      {list.length === 0 ? (
        <AdminEmptyState
          title="No messages yet"
          description="Incoming visitor messages appear here when submitted."
        />
      ) : (
        <div className="divide-y border-t border-b" style={{ borderColor: "var(--line)" }}>
          {pageItems.map((msg) => {
            const checked = validSelected.includes(msg.id);
            return (
              <div key={msg.id} className="space-y-2 py-5">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedIds((prev) =>
                          prev.includes(msg.id)
                            ? prev.filter((x) => x !== msg.id)
                            : [...prev, msg.id]
                        )
                      }
                      aria-label={`Select message from ${msg.name}`}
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
                      <div className="font-medium">{msg.subject || "Project Inquiry"}</div>
                      <div className="text-xs" style={{ color: "var(--muted)" }}>
                        {msg.name} ·{" "}
                        <a
                          href={`mailto:${msg.email}`}
                          className="inline-flex min-h-[44px] items-center underline"
                        >
                          {msg.email}
                        </a>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs" style={{ color: "var(--muted)" }}>
                      {msg.created_at ? new Date(msg.created_at).toLocaleDateString() : ""}
                    </span>
                    <button
                      type="button"
                      onClick={() => setConfirmState({ ids: [msg.id] })}
                      className="editorial-btn-secondary text-xs"
                      style={{ color: "var(--danger)" }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
                <p className="editorial-prose pl-0 text-sm sm:pl-[56px]">
                  {msg.message}
                </p>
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
        itemLabel="messages"
      />
    </div>
  );
}
