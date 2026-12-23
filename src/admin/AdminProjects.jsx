import { useState } from "react";
import { Icon, FloatingAlert, Pagination } from "../components";
import {
  AdminPageHeader,
  AdminBulkBar,
  AdminConfirmBar,
  AdminEmptyState,
} from "./ui/AdminPrimitives";
import { ProjectForm } from "./projects/ProjectForm";
import {
  upsertProject,
  deleteProject,
  deleteProjectsBulk,
  reorderProjects,
} from "../lib/supabase";

export default function AdminProjects({ initialProjects = [], onSaved }) {
  const [editing, setEditing] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [confirmState, setConfirmState] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [page, setPage] = useState(1);
  const [dragIdx, setDragIdx] = useState(null);
  const pageSize = 8;

  const list = initialProjects || [];
  const totalPages = Math.max(1, Math.ceil(list.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageItems = list.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleId = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const validSelected = selectedIds.filter((id) => list.some((p) => p.id === id));

  const moveRow = async (fromIdx, toIdx) => {
    if (toIdx < 0 || toIdx >= list.length || fromIdx === toIdx) return;
    const copy = [...list];
    const [moved] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, moved);
    try {
      await reorderProjects(copy);
      await onSaved?.();
      setFeedback({ type: "success", text: "Project order updated." });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err?.message || "Failed to reorder projects.",
      });
    }
  };

  const executeDelete = async () => {
    if (!confirmState) return;
    setDeleting(true);
    try {
      if (confirmState.type === "bulk") {
        await deleteProjectsBulk(confirmState.ids);
        setSelectedIds([]);
        setFeedback({
          type: "success",
          text: `${confirmState.ids.length} projects deleted.`,
        });
      } else {
        await deleteProject(confirmState.id);
        setFeedback({ type: "success", text: "Project deleted." });
      }
      setConfirmState(null);
      await onSaved?.();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err?.message || "Failed to delete project(s).",
      });
    } finally {
      setDeleting(false);
    }
  };

  if (editing) {
    return (
      <ProjectForm
        initialProject={editing}
        onCancel={() => setEditing(null)}
        onSave={async (payload) => {
          await upsertProject(payload);
          setEditing(null);
          await onSaved?.();
          setFeedback({ type: "success", text: "Project saved." });
        }}
      />
    );
  }

  return (
    <div>
      <AdminPageHeader
        title={`Work / Projects (${list.length})`}
        subtitle="Manage project ownership, publication status, display order, and case studies."
        action={
          <button
            type="button"
            onClick={() =>
              setEditing({
                id: `project-${Date.now()}`,
                title: "",
                label: "Web App",
                projectType: "Personal",
                year: String(new Date().getFullYear()),
                featured: false,
                status: "draft",
                image: "",
                problem: "",
                solution: "",
                impact: "",
                badges: [],
                demoUrl: "",
                repoNotice: "",
                orderIndex: list.length + 1,
                caseStudy: { role: "Web & Mobile Developer", client: "", architecture: [] },
              })
            }
            className="editorial-btn-primary text-sm"
          >
            <Icon name="plus" size={16} />
            <span>Add project</span>
          </button>
        }
      />

      <FloatingAlert feedback={feedback} onClose={() => setFeedback(null)} />

      {confirmState ? (
        <AdminConfirmBar
          message={
            confirmState.type === "bulk"
              ? `Delete ${confirmState.ids.length} selected projects?`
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
            validSelected.length === list.length ? [] : list.map((p) => p.id)
          )
        }
        onRequestDelete={() =>
          setConfirmState({ type: "bulk", ids: validSelected })
        }
        onClear={() => setSelectedIds([])}
      />

      {list.length === 0 ? (
        <AdminEmptyState
          title="No projects found"
          description="Create a new personal, client, or internship case study."
        />
      ) : (
        <div
          className="divide-y border-t border-b"
          style={{ borderColor: "var(--line)" }}
        >
          {pageItems.map((proj, localIdx) => {
            const globalIdx = (safePage - 1) * pageSize + localIdx;
            const checked = validSelected.includes(proj.id);

            return (
              <div
                key={proj.id}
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
                    onClick={() => toggleId(proj.id)}
                    aria-label={`Select ${proj.title}`}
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
                      <span className="font-mono text-xs" style={{ color: "var(--muted)" }}>
                        #{globalIdx + 1}
                      </span>
                      <span className="truncate font-medium">{proj.title}</span>
                      {proj.featured ? (
                        <span
                          className="rounded border px-2 py-0.5 text-xs"
                          style={{ borderColor: "var(--line)" }}
                        >
                          Featured
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-1 text-xs" style={{ color: "var(--muted)" }}>
                      {[proj.projectType || "Personal", proj.year, proj.status || "published"]
                        .filter(Boolean)
                        .join(" · ")}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={globalIdx === 0}
                    onClick={() => moveRow(globalIdx, globalIdx - 1)}
                    aria-label={`Move ${proj.title} up`}
                    className="editorial-btn-secondary min-w-[44px] px-2.5 text-xs disabled:opacity-30"
                  >
                    <Icon name="arrow-up" size={14} />
                  </button>
                  <button
                    type="button"
                    disabled={globalIdx === list.length - 1}
                    onClick={() => moveRow(globalIdx, globalIdx + 1)}
                    aria-label={`Move ${proj.title} down`}
                    className="editorial-btn-secondary min-w-[44px] px-2.5 text-xs disabled:opacity-30"
                  >
                    <Icon name="arrow-down" size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(proj)}
                    className="editorial-btn-secondary text-xs"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmState({ type: "single", id: proj.id, title: proj.title })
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

      <Pagination
        currentPage={safePage}
        totalPages={totalPages}
        totalItems={list.length}
        itemsPerPage={pageSize}
        onPageChange={setPage}
        itemLabel="projects"
      />
    </div>
  );
}
