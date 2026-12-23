import { SKILL_CATEGORIES } from "../../data";
import { getLocalItem, setLocalItem } from "../localDb";
import {
  supabase,
  CACHE_KEYS,
  isValidUuid,
  generateRecordId,
  notifyDataChanged,
} from "./client";

export async function getSkillCategories() {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("skill_categories")
        .select("*")
        .order("order_index", { ascending: true });

      if (!error && Array.isArray(data)) {
        try {
          await setLocalItem(CACHE_KEYS.SKILLS, data);
        } catch {
          // Ignore non-critical cache write failure
        }
        return data;
      }
    } catch {
      // Fall through to local store
    }
  }

  const cached = await getLocalItem(CACHE_KEYS.SKILLS);
  if (Array.isArray(cached)) return cached;
  return SKILL_CATEGORIES;
}

export async function upsertSkillCategory(cat) {
  const current = await getSkillCategories();
  const id = cat.id || generateRecordId();
  const payload = { ...cat, id };
  const exists = current.some((c) => c.id === id || c.name === cat.name);
  const updated = exists
    ? current.map((c) => (c.id === id || c.name === cat.name ? payload : c))
    : [...current, payload];

  await setLocalItem(CACHE_KEYS.SKILLS, updated);

  if (supabase) {
    const dbPayload = {
      ...(isValidUuid(id) ? { id } : {}),
      name: payload.name,
      skills: payload.skills || [],
      order_index: payload.order_index ?? 0,
    };
    const { error } = await supabase.from("skill_categories").upsert(dbPayload);
    if (error) throw new Error(error.message || "Failed to save skill category.");
  }

  notifyDataChanged();
  return payload;
}

export async function reorderSkillCategories(orderedList = []) {
  const updated = orderedList.map((item, idx) => ({
    ...item,
    id: item.id || generateRecordId(),
    order_index: idx + 1,
  }));
  await setLocalItem(CACHE_KEYS.SKILLS, updated);

  if (supabase) {
    const updates = updated.map((item) => ({
      ...(isValidUuid(item.id) ? { id: item.id } : {}),
      name: item.name,
      skills: item.skills || [],
      order_index: item.order_index,
    }));
    const { error } = await supabase.from("skill_categories").upsert(updates);
    if (error) throw new Error(error.message || "Failed to reorder skills.");
  }

  notifyDataChanged();
  return updated;
}

export async function deleteSkillCategory(id) {
  const current = await getSkillCategories();
  await setLocalItem(
    CACHE_KEYS.SKILLS,
    current.filter((c) => c.id !== id && c.name !== id)
  );
  if (supabase) {
    const { error } = isValidUuid(id)
      ? await supabase.from("skill_categories").delete().eq("id", id)
      : await supabase.from("skill_categories").delete().eq("name", id);
    if (error) throw new Error(error.message || "Failed to delete category.");
  }
  notifyDataChanged();
}

export async function deleteSkillCategoriesBulk(ids = []) {
  const uniqueIds = [...new Set(ids.filter(Boolean))];
  if (uniqueIds.length === 0) return 0;

  const current = await getSkillCategories();
  const idSet = new Set(uniqueIds);
  await setLocalItem(
    CACHE_KEYS.SKILLS,
    current.filter((c) => !idSet.has(c.id) && !idSet.has(c.name))
  );

  if (supabase) {
    const uuidIds = uniqueIds.filter(isValidUuid);
    const names = uniqueIds.filter((val) => !isValidUuid(val));
    if (uuidIds.length > 0) {
      const { error } = await supabase
        .from("skill_categories")
        .delete()
        .in("id", uuidIds);
      if (error) throw new Error(error.message || "Failed to delete skills.");
    }
    if (names.length > 0) {
      const { error } = await supabase
        .from("skill_categories")
        .delete()
        .in("name", names);
      if (error) throw new Error(error.message || "Failed to delete skills.");
    }
  }

  notifyDataChanged();
  return uniqueIds.length;
}
