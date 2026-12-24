import { useState } from "react";
import { Icon, FloatingAlert, Pagination } from "../components";
import {
  AdminPageHeader,
  AdminBulkBar,
  AdminConfirmBar,
  AdminEmptyState,
} from "./ui/AdminPrimitives";
import { ProjectForm } from "./projects/ProjectForm";
import { ProjectRow } from "./projects/ProjectRow";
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

  const toggleVisibility = async (proj) => {
    const nextStatus = proj.status === "draft" ? "published" : "draft";
    try {
      await upsertProject({ ...proj, status: nextStatus });
      await onSaved?.();
      setFeedback({
        type: "success",
        text:
          nextStatus === "draft"
            ? `"${proj.title}" hidden from public site.`
            : `"${proj.title}" visible on public site.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err?.message || "Failed to update visibility.",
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
          description="Create a new personal, client, internship, or organization case study."
        />
      ) : (
        <div
          className="divide-y border-t border-b"
          style={{ borderColor: "var(--line)" }}
        >
          {pageItems.map((proj, localIdx) => {
            const globalIdx = (safePage - 1) * pageSize + localIdx;
            return (
              <ProjectRow
                key={proj.id}
                proj={proj}
                globalIdx={globalIdx}
                total={list.length}
                checked={validSelected.includes(proj.id)}
                onToggleSelect={() => toggleId(proj.id)}
                onToggleVisibility={() => toggleVisibility(proj)}
                onMove={moveRow}
                onEdit={() => setEditing(proj)}
                onDelete={() =>
                  setConfirmState({ type: "single", id: proj.id, title: proj.title })
                }
                onDragStart={() => setDragIdx(globalIdx)}
                onDragDrop={() => {
                  if (dragIdx !== null) moveRow(dragIdx, globalIdx);
                  setDragIdx(null);
                }}
              />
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
