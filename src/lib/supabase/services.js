import { DEFAULT_SERVICES } from "../../data";
import { getLocalItem, setLocalItem } from "../localDb";
import {
  supabase,
  CACHE_KEYS,
  isValidUuid,
  generateRecordId,
  notifyDataChanged,
} from "./client";

function mapServiceRow(row) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    titleId: row.title_id || row.title,
    deliverable: row.deliverable,
    deliverableId: row.deliverable_id || row.deliverable,
    outcome: row.outcome || "",
    outcomeId: row.outcome_id || row.outcome || "",
    order_index: row.order_index ?? 0,
    status: row.status || "published",
  };
}

export async function getServices() {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("services")
        .select("*")
        .order("order_index", { ascending: true });

      if (!error && Array.isArray(data) && data.length > 0) {
        const mapped = data.map(mapServiceRow);
        try {
          await setLocalItem(CACHE_KEYS.SERVICES, mapped);
        } catch {
          // Ignore non-critical cache write failure
        }
        return mapped;
      }
    } catch {
      // Fall back safely when services table is not migrated yet
    }
  }

  const cached = await getLocalItem(CACHE_KEYS.SERVICES);
  if (Array.isArray(cached) && cached.length > 0) return cached;
  return DEFAULT_SERVICES;
}

export async function upsertService(service) {
  const current = await getServices();
  const id = service.id || generateRecordId();
  const slug =
    service.slug ||
    String(service.title || "service")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");
  const payload = { ...service, id, slug };

  const updated = current.some((s) => s.id === id || s.slug === slug)
    ? current.map((s) => (s.id === id || s.slug === slug ? payload : s))
    : [...current, payload];

  await setLocalItem(CACHE_KEYS.SERVICES, updated);

  if (supabase) {
    const dbPayload = {
      ...(isValidUuid(id) ? { id } : {}),
      slug,
      title: payload.title,
      title_id: payload.titleId || null,
      deliverable: payload.deliverable,
      deliverable_id: payload.deliverableId || null,
      outcome: payload.outcome || null,
      outcome_id: payload.outcomeId || null,
      order_index: payload.order_index ?? 0,
      status: payload.status === "draft" ? "draft" : "published",
    };
    const { error } = await supabase
      .from("services")
      .upsert(dbPayload, { onConflict: "slug" });
    if (error) throw new Error(error.message || "Failed to save service.");
  }

  notifyDataChanged();
  return payload;
}

export async function deleteService(id) {
  const current = await getServices();
  await setLocalItem(
    CACHE_KEYS.SERVICES,
    current.filter((s) => s.id !== id && s.slug !== id)
  );
  if (supabase && isValidUuid(id)) {
    const { error } = await supabase.from("services").delete().eq("id", id);
    if (error) throw new Error(error.message || "Failed to delete service.");
  }
  notifyDataChanged();
}
