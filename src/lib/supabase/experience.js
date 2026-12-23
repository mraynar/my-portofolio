import { EXPERIENCE, sortExperiencesLatestFirst } from "../../data";
import { getLocalItem, setLocalItem } from "../localDb";
import {
  supabase,
  CACHE_KEYS,
  isValidUuid,
  generateRecordId,
  preserveLocalBeforeCloudSync,
  notifyDataChanged,
} from "./client";

export function normalizeExperienceItem(item) {
  const activeVal =
    item.active !== undefined ? Boolean(item.active) : Boolean(item.current);
  return {
    ...item,
    category: item.category || item.type || "Organization",
    type: item.type || item.category || "Organization",
    active: activeVal,
    current: activeVal,
    logoUrl: item.logoUrl || item.logo_url || "",
    stripLabel: item.stripLabel || item.strip_label || "",
    featuredStrip:
      item.featuredStrip !== undefined
        ? Boolean(item.featuredStrip)
        : item.featured_strip !== undefined
          ? Boolean(item.featured_strip)
          : true,
    summary: item.summary || "",
    status: item.status === "draft" ? "draft" : "published",
    bullets: Array.isArray(item.bullets) ? item.bullets : [],
    tags: Array.isArray(item.tags) ? item.tags : [],
    photo: item.photo || "",
    photoAlt: item.photoAlt || item.photo_alt || "",
    photo_alt: item.photo_alt || item.photoAlt || "",
    order_index: typeof item.order_index === "number" ? item.order_index : 0,
  };
}

function toDbPayload(item, id) {
  return {
    ...(isValidUuid(id) ? { id } : {}),
    role: item.role,
    org: item.org,
    org_url: item.org_url || null,
    logo_url: item.logoUrl || item.logo_url || null,
    strip_label: item.stripLabel || item.strip_label || null,
    featured_strip: item.featuredStrip !== undefined ? Boolean(item.featuredStrip) : true,
    summary: item.summary || null,
    period: item.period,
    type: item.type,
    category: item.category || null,
    current: Boolean(item.active),
    status: item.status === "draft" ? "draft" : "published",
    bullets: item.bullets,
    tags: item.tags,
    photo: item.photo || "",
    photo_alt: item.photoAlt || "",
    order_index: item.order_index,
  };
}

export async function getExperience() {
  await preserveLocalBeforeCloudSync();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("experience")
        .select("*")
        .order("order_index", { ascending: true });

      if (!error && Array.isArray(data)) {
        const sorted = sortExperiencesLatestFirst(data.map(normalizeExperienceItem));
        try {
          await setLocalItem(CACHE_KEYS.EXPERIENCE, sorted);
        } catch {
          // Ignore non-critical cache write failure
        }
        return sorted;
      }
    } catch {
      // Fall through to cached experience
    }
  }

  const cached = await getLocalItem(CACHE_KEYS.EXPERIENCE);
  if (Array.isArray(cached)) {
    return sortExperiencesLatestFirst(cached.map(normalizeExperienceItem));
  }
  return sortExperiencesLatestFirst(EXPERIENCE.map(normalizeExperienceItem));
}

export async function upsertExperience(item) {
  const current = await getExperience();
  const id = item.id || generateRecordId();
  const payload = normalizeExperienceItem({ ...item, id });
  const hasIdMatch = current.some((e) => e.id && e.id === id);
  const exists = hasIdMatch
    ? true
    : current.some(
        (e) => !item.id && item.role && item.org && e.role === item.role && e.org === item.org
      );

  const updated = exists
    ? current.map((e) =>
        hasIdMatch
          ? e.id === id
            ? payload
            : e
          : e.role === item.role && e.org === item.org
            ? payload
            : e
      )
    : [...current, payload];

  const sorted = sortExperiencesLatestFirst(updated);
  await setLocalItem(CACHE_KEYS.EXPERIENCE, sorted);

  if (supabase) {
    const dbPayload = toDbPayload(payload, id);
    let res = await supabase.from("experience").upsert(dbPayload).select().maybeSingle();
    if (res.error && (res.error.code === "42703" || res.error.message?.includes("column"))) {
      const fallback = { ...dbPayload };
      ["category", "org_url", "logo_url", "summary", "featured_strip", "strip_label", "status"].forEach((col) => delete fallback[col]);
      res = await supabase.from("experience").upsert(fallback).select().maybeSingle();
    }
    if (res.error) throw new Error(res.error.message || "Failed to save experience.");
    if (res.data?.id && res.data.id !== id) {
      await setLocalItem(
        CACHE_KEYS.EXPERIENCE,
        sorted.map((e) => (e.id === id ? { ...payload, id: res.data.id } : e))
      );
      notifyDataChanged();
      return { ...payload, id: res.data.id };
    }
  }

  notifyDataChanged();
  return payload;
}

export async function deleteExperience(id) {
  const current = await getExperience();
  await setLocalItem(
    CACHE_KEYS.EXPERIENCE,
    sortExperiencesLatestFirst(current.filter((e) => e.id !== id && e.role !== id))
  );
  if (supabase) {
    const { error } = isValidUuid(id)
      ? await supabase.from("experience").delete().eq("id", id)
      : await supabase.from("experience").delete().eq("role", id);
    if (error) throw new Error(error.message || "Failed to delete experience.");
  }
  notifyDataChanged();
}

export async function deleteExperiencesBulk(ids = []) {
  const uniqueIds = [...new Set(ids.filter(Boolean))];
  if (uniqueIds.length === 0) return 0;

  const current = await getExperience();
  const idSet = new Set(uniqueIds);
  await setLocalItem(
    CACHE_KEYS.EXPERIENCE,
    sortExperiencesLatestFirst(current.filter((e) => !idSet.has(e.id) && !idSet.has(e.role)))
  );

  if (supabase) {
    const uuidIds = uniqueIds.filter(isValidUuid);
    const roles = uniqueIds.filter((val) => !isValidUuid(val));
    if (uuidIds.length > 0) {
      const { error } = await supabase.from("experience").delete().in("id", uuidIds);
      if (error) throw new Error(error.message || "Failed to delete experience.");
    }
    if (roles.length > 0) {
      const { error } = await supabase.from("experience").delete().in("role", roles);
      if (error) throw new Error(error.message || "Failed to delete experience.");
    }
  }
  notifyDataChanged();
  return uniqueIds.length;
}

export async function reorderExperience(orderedList = []) {
  const updated = orderedList.map((item, idx) =>
    normalizeExperienceItem({ ...item, id: item.id || generateRecordId(), order_index: idx + 1 })
  );
  await setLocalItem(CACHE_KEYS.EXPERIENCE, updated);

  if (supabase) {
    const syncedList = [...updated];
    for (let i = 0; i < updated.length; i += 1) {
      const item = updated[i];
      const dbPayload = toDbPayload(item, item.id);
      let res = await supabase.from("experience").upsert(dbPayload).select("id").maybeSingle();
      if (res.error && (res.error.code === "42703" || res.error.message?.includes("column"))) {
        const fallback = { ...dbPayload };
        ["category", "org_url", "logo_url", "summary", "featured_strip", "strip_label", "status"].forEach((col) => delete fallback[col]);
        res = await supabase.from("experience").upsert(fallback).select("id").maybeSingle();
      }
      if (res.error) throw new Error(res.error.message || "Failed to reorder experience.");
      if (res.data?.id && res.data.id !== item.id) {
        syncedList[i] = { ...item, id: res.data.id };
      }
    }
    await setLocalItem(CACHE_KEYS.EXPERIENCE, syncedList);
    notifyDataChanged();
    return syncedList;
  }

  notifyDataChanged();
  return updated;
}
