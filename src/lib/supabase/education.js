import { EDUCATION } from "../../data";
import { getLocalItem, setLocalItem } from "../localDb";
import {
  supabase,
  CACHE_KEYS,
  isValidUuid,
  generateRecordId,
  notifyDataChanged,
} from "./client";

export async function getEducation() {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("education")
        .select("*")
        .order("order_index", { ascending: true });

      if (!error && Array.isArray(data)) {
        const mapped = data.map((item, idx) => {
          const fallback = EDUCATION[idx] || {};
          return {
            ...item,
            score: item.score || item.ipk || fallback.score || "",
            scoreLabel:
              item.score_label || item.scoreLabel || fallback.scoreLabel || "",
            status: item.status || "published",
          };
        });
        try {
          await setLocalItem(CACHE_KEYS.EDUCATION, mapped);
        } catch {
          // Ignore non-critical cache write failure
        }
        return mapped;
      }
    } catch {
      // Fall through to cached education
    }
  }

  const cached = await getLocalItem(CACHE_KEYS.EDUCATION);
  if (Array.isArray(cached)) return cached;
  return EDUCATION;
}

export async function upsertEducation(item) {
  const current = await getEducation();
  const id = item.id || generateRecordId();
  const payload = { ...item, id, status: item.status === "draft" ? "draft" : "published" };
  const exists = current.some((e) => e.id === id || e.school === item.school);
  const updated = exists
    ? current.map((e) =>
        e.id === id || e.school === item.school ? payload : e
      )
    : [...current, payload];

  await setLocalItem(CACHE_KEYS.EDUCATION, updated);

  if (supabase) {
    const dbPayload = {
      ...(isValidUuid(id) ? { id } : {}),
      school: payload.school || "",
      degree: payload.degree || "",
      period: payload.period || "",
      focus: payload.focus || "",
      active: Boolean(payload.active),
      status: payload.status,
      order_index: payload.order_index ?? payload.orderIndex ?? 0,
      score: payload.score || payload.ipk || null,
      score_label: payload.scoreLabel || payload.score_label || null,
    };
    const { error } = await supabase.from("education").upsert(dbPayload);
    if (error && (error.message?.includes("score") || error.message?.includes("status") || error.code === "42703")) {
      const fallback = { ...dbPayload };
      delete fallback.score;
      delete fallback.score_label;
      delete fallback.status;
      const retry = await supabase.from("education").upsert(fallback);
      if (retry.error) throw new Error(retry.error.message);
    } else if (error) {
      throw new Error(error.message || "Failed to save education.");
    }
  }

  notifyDataChanged();
  return payload;
}

export async function deleteEducation(id) {
  const current = await getEducation();
  await setLocalItem(
    CACHE_KEYS.EDUCATION,
    current.filter((e) => e.id !== id && e.school !== id)
  );
  if (supabase) {
    const { error } = await supabase.from("education").delete().eq("id", id);
    if (error) throw new Error(error.message || "Failed to delete education.");
  }
  notifyDataChanged();
}

export async function deleteEducationBulk(ids = []) {
  const uniqueIds = [...new Set(ids.filter(Boolean))];
  if (uniqueIds.length === 0) return 0;

  const current = await getEducation();
  const idSet = new Set(uniqueIds);
  await setLocalItem(
    CACHE_KEYS.EDUCATION,
    current.filter((e) => !idSet.has(e.id) && !idSet.has(e.school))
  );

  if (supabase) {
    const uuidIds = uniqueIds.filter(isValidUuid);
    const schools = uniqueIds.filter((val) => !isValidUuid(val));
    if (uuidIds.length > 0) {
      const { error } = await supabase.from("education").delete().in("id", uuidIds);
      if (error) throw new Error(error.message || "Failed to delete education.");
    }
    if (schools.length > 0) {
      const { error } = await supabase.from("education").delete().in("school", schools);
      if (error) throw new Error(error.message || "Failed to delete education.");
    }
  }

  notifyDataChanged();
  return uniqueIds.length;
}
