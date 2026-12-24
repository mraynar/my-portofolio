import { PROJECTS } from "../../data";
import { getLocalItem, setLocalItem } from "../localDb";
import {
  supabase,
  CACHE_KEYS,
  preserveLocalBeforeCloudSync,
  notifyDataChanged,
} from "./client";

function parseArchitectureField(value) {
  if (Array.isArray(value)) return value;
  if (typeof value === "string" && value.trim().startsWith("[")) {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      return value;
    }
  }
  return value;
}

function inferProjectType(row) {
  if (row.project_type) return row.project_type;
  const notice = `${row.repo_notice || ""} ${row.case_study_client || ""}`.toLowerCase();
  if (notice.includes("intern") || notice.includes("magang")) return "Internship";
  if (notice.includes("organi")) return "Organization";
  if (notice.includes("klien") || notice.includes("client") || notice.includes("komersial")) {
    return "Client";
  }
  return "Personal";
}

function mapProjectRow(p) {
  return {
    id: p.id,
    title: p.title,
    label: p.label,
    projectType: inferProjectType(p),
    year: p.year || p.case_study_duration || "",
    featured: p.featured,
    image: p.image,
    problem: p.problem,
    solution: p.solution,
    impact: p.impact,
    badges: p.badges || [],
    demoUrl: p.demo_url,
    repoNotice: p.repo_notice,
    repoReason: p.repo_reason,
    status: p.status,
    orderIndex: p.order_index ?? 0,
    caseStudy: {
      role: p.case_study_role,
      client: p.case_study_client,
      duration: p.case_study_duration,
      background: p.case_study_background,
      solution: p.case_study_solution,
      architecture: parseArchitectureField(p.case_study_architecture),
      impact: p.case_study_impact,
      result: p.case_study_result || p.case_study_impact || p.impact,
    },
  };
}

function toDbPayload(payload, orderIndex) {
  return {
    id: payload.id,
    title: payload.title || "Untitled Project",
    label: payload.label || "Web App",
    project_type: payload.projectType || "Personal",
    year: payload.year || payload.caseStudy?.duration || "",
    featured: Boolean(payload.featured),
    image: payload.image || "",
    problem: payload.problem || "",
    solution: payload.solution || "",
    impact: payload.impact || "",
    badges: Array.isArray(payload.badges) ? payload.badges : [],
    demo_url: payload.demoUrl || null,
    repo_notice: payload.repoNotice || payload.repo_notice || "",
    repo_reason: payload.repoReason || payload.repo_reason || "",
    case_study_role: payload.caseStudy?.role || "Web & Mobile Developer",
    case_study_client: payload.caseStudy?.client || null,
    case_study_duration: payload.caseStudy?.duration || payload.year || "",
    case_study_background: payload.caseStudy?.background || null,
    case_study_solution: payload.caseStudy?.solution || null,
    case_study_architecture: payload.caseStudy?.architecture || null,
    case_study_impact: payload.caseStudy?.impact || null,
    case_study_result: payload.caseStudy?.result || payload.impact || null,
    status: payload.status === "draft" ? "draft" : "published",
    order_index: orderIndex ?? payload.orderIndex ?? 0,
  };
}

export async function getProjects() {
  await preserveLocalBeforeCloudSync();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .order("order_index", { ascending: true });

      if (!error && Array.isArray(data)) {
        const mapped = data.map(mapProjectRow);
        try {
          await setLocalItem(CACHE_KEYS.PROJECTS, mapped);
        } catch {
          // Ignore non-critical cache failures
        }
        return mapped;
      }
    } catch {
      // Fall through to local cache
    }
  }

  const cached = await getLocalItem(CACHE_KEYS.PROJECTS);
  if (Array.isArray(cached)) return cached;
  return PROJECTS;
}

export async function upsertProject(project) {
  const current = await getProjects();
  const id = project.id || `project-${Date.now()}`;
  const payload = { ...project, id };
  const exists = current.some((p) => p.id === id);
  const updated = exists
    ? current.map((p) => (p.id === id ? payload : p))
    : [...current, payload];

  await setLocalItem(CACHE_KEYS.PROJECTS, updated);

  if (supabase) {
    const dbPayload = toDbPayload(payload);
    let res = await supabase.from("projects").upsert(dbPayload);
    if (res.error && (res.error.code === "42703" || res.error.message?.includes("column"))) {
      const fallback = { ...dbPayload };
      delete fallback.project_type;
      delete fallback.year;
      delete fallback.case_study_result;
      res = await supabase.from("projects").upsert(fallback);
    }
    if (res.error) {
      throw new Error(res.error.message || "Failed to save project.");
    }
  }

  notifyDataChanged();
  return payload;
}

export async function deleteProject(id) {
  const current = await getProjects();
  await setLocalItem(
    CACHE_KEYS.PROJECTS,
    current.filter((p) => p.id !== id)
  );
  if (supabase) {
    const { error } = await supabase.from("projects").delete().eq("id", id);
    if (error) throw new Error(error.message || "Failed to delete project.");
  }
  notifyDataChanged();
}

export async function deleteProjectsBulk(ids = []) {
  const uniqueIds = [...new Set(ids.filter(Boolean))];
  if (uniqueIds.length === 0) return 0;

  const current = await getProjects();
  const idSet = new Set(uniqueIds);
  await setLocalItem(
    CACHE_KEYS.PROJECTS,
    current.filter((p) => !idSet.has(p.id))
  );

  if (supabase) {
    const { error } = await supabase
      .from("projects")
      .delete()
      .in("id", uniqueIds);
    if (error) throw new Error(error.message || "Failed to delete projects.");
  }
  notifyDataChanged();
  return uniqueIds.length;
}

export async function reorderProjects(orderedList = []) {
  const updated = orderedList.map((item, idx) => ({
    ...item,
    orderIndex: idx + 1,
  }));
  await setLocalItem(CACHE_KEYS.PROJECTS, updated);

  if (supabase) {
    const rows = updated.map((item) => toDbPayload(item, item.orderIndex));
    let res = await supabase.from("projects").upsert(rows);
    if (res.error && (res.error.code === "42703" || res.error.message?.includes("column"))) {
      const cleanRows = rows.map((r) => {
        const copy = { ...r };
        delete copy.project_type;
        delete copy.year;
        delete copy.case_study_result;
        return copy;
      });
      res = await supabase.from("projects").upsert(cleanRows);
    }
    if (res.error) throw new Error(res.error.message || "Failed to reorder.");
  }

  notifyDataChanged();
  return updated;
}
