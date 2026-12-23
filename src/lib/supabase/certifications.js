import { getLocalItem, setLocalItem } from "../localDb";
import {
  supabase,
  CACHE_KEYS,
  isValidUuid,
  generateRecordId,
  notifyDataChanged,
} from "./client";

export const LEGACY_STATIC_CERT_IDS = [
  "BABFA59PQ6P1",
  "O4E735ED1C19",
  "OPIQUC835DYO",
  "UC-806f4b45-0109-4c65-9720-389fff8ca068",
  "KNX-DA-001",
];

function stripImageUrl(row) {
  const copy = { ...row };
  delete copy.image_url;
  return copy;
}

export async function getCertifications() {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("certifications")
        .select("*")
        .order("order_index", { ascending: true });

      if (!error && Array.isArray(data)) {
        const mapped = data.map((c) => ({
          title: c.title,
          issuer: c.issuer,
          provider: c.provider,
          credentialId: c.credential_id,
          credentialUrl: c.credential_url,
          date: c.date,
          id: c.id,
          status: c.status || "published",
          orderIndex: c.order_index ?? 0,
          image: c.image_url || c.image || "",
        }));
        try {
          await setLocalItem(CACHE_KEYS.CERTS, mapped);
        } catch {
          // Ignore non-critical cache write failure
        }
        return mapped;
      }
    } catch {
      // Fall through to cached certs
    }
  }

  const cached = await getLocalItem(CACHE_KEYS.CERTS);
  return Array.isArray(cached) ? cached : [];
}

export async function upsertCertification(cert) {
  const current = await getCertifications();
  const id = cert.id || generateRecordId();
  const payload = { ...cert, id, status: cert.status === "draft" ? "draft" : "published" };
  const exists = current.some(
    (c) => c.id === id || (cert.credentialId && c.credentialId === cert.credentialId)
  );
  const updated = exists
    ? current.map((c) =>
        c.id === id || (cert.credentialId && c.credentialId === cert.credentialId)
          ? payload
          : c
      )
    : [...current, payload];

  await setLocalItem(CACHE_KEYS.CERTS, updated);

  if (supabase) {
    const dbPayload = {
      ...(isValidUuid(id) ? { id } : {}),
      title: payload.title || "Certification",
      issuer: payload.issuer || "",
      provider: payload.provider || "Other",
      credential_id: payload.credentialId || payload.credential_id || "-",
      credential_url: payload.credentialUrl || payload.credential_url || "#",
      date: payload.date || "",
      status: payload.status,
      order_index: payload.orderIndex ?? payload.order_index ?? 0,
      image_url: payload.image || payload.imageUrl || null,
    };
    let res = await supabase.from("certifications").upsert(dbPayload).select("id").maybeSingle();
    if (res.error?.message?.includes("image_url") || res.error?.message?.includes("status") || res.error?.code === "42703") {
      const fallback = stripImageUrl(dbPayload);
      delete fallback.status;
      res = await supabase
        .from("certifications")
        .upsert(fallback)
        .select("id")
        .maybeSingle();
    }
    if (res.error) throw new Error(res.error.message || "Failed to save certification.");
    if (res.data?.id && res.data.id !== id) {
      await setLocalItem(
        CACHE_KEYS.CERTS,
        updated.map((c) => (c.id === id ? { ...payload, id: res.data.id } : c))
      );
      notifyDataChanged();
      return { ...payload, id: res.data.id };
    }
  }

  notifyDataChanged();
  return payload;
}

export async function reorderCertifications(orderedList = []) {
  const updated = orderedList.map((item, idx) => ({
    ...item,
    id: item.id || generateRecordId(),
    orderIndex: idx + 1,
    order_index: idx + 1,
  }));
  await setLocalItem(CACHE_KEYS.CERTS, updated);

  if (supabase && updated.length > 0) {
    const rows = updated.map((item) => ({
      ...(isValidUuid(item.id) ? { id: item.id } : {}),
      title: item.title || "Certification",
      issuer: item.issuer || "",
      provider: item.provider || "Other",
      credential_id: item.credentialId || item.credential_id || "-",
      credential_url: item.credentialUrl || item.credential_url || "#",
      date: item.date || "",
      order_index: item.orderIndex,
      image_url: item.image || item.imageUrl || null,
      status: item.status === "draft" ? "draft" : "published",
    }));
    let res = await supabase.from("certifications").upsert(rows);
    if (res.error?.message?.includes("image_url")) {
      res = await supabase.from("certifications").upsert(rows.map(stripImageUrl));
    }
    if (res.error && (res.error.code === "42703" || res.error.message?.includes("status"))) {
      res = await supabase.from("certifications").upsert(
        rows.map((r) => {
          const rest = { ...r };
          delete rest.status;
          return rest;
        })
      );
    }
    if (res.error) throw new Error(res.error.message || "Failed to reorder certifications.");
  }

  notifyDataChanged();
  return updated;
}

export async function deleteCertification(identifier) {
  const current = await getCertifications();
  const target = current.find(
    (c) => c.id === identifier || c.credentialId === identifier || c.title === identifier
  );
  await setLocalItem(
    CACHE_KEYS.CERTS,
    current.filter(
      (c) => c.id !== identifier && c.credentialId !== identifier && c.title !== identifier
    )
  );

  if (supabase) {
    const targetId = target?.id || identifier;
    const { error } = isValidUuid(targetId)
      ? await supabase.from("certifications").delete().eq("id", targetId)
      : await supabase.from("certifications").delete().eq("credential_id", target?.credentialId || identifier);
    if (error) throw new Error(error.message || "Failed to delete certification.");
  }
  notifyDataChanged();
}

export async function deleteCertificationsBulk(identifiers = []) {
  const uniqueIds = [...new Set(identifiers.filter(Boolean))];
  if (uniqueIds.length === 0) return 0;

  const current = await getCertifications();
  const idSet = new Set(uniqueIds);
  const targets = current.filter(
    (c) => idSet.has(c.id) || idSet.has(c.credentialId) || idSet.has(c.title)
  );
  await setLocalItem(
    CACHE_KEYS.CERTS,
    current.filter((c) => !idSet.has(c.id) && !idSet.has(c.credentialId) && !idSet.has(c.title))
  );

  if (supabase) {
    const uuidIds = [...new Set([...targets.map((t) => t.id), ...uniqueIds].filter(isValidUuid))];
    const credIds = [
      ...new Set(targets.filter((t) => !isValidUuid(t.id) && t.credentialId).map((t) => t.credentialId)),
    ];
    if (uuidIds.length > 0) {
      const { error } = await supabase.from("certifications").delete().in("id", uuidIds);
      if (error) throw new Error(error.message || "Failed to delete certifications.");
    }
    if (credIds.length > 0) {
      const { error } = await supabase.from("certifications").delete().in("credential_id", credIds);
      if (error) throw new Error(error.message || "Failed to delete certifications.");
    }
  }

  notifyDataChanged();
  return uniqueIds.length;
}

export async function purgeLegacyStaticCertifications() {
  const current = await getCertifications();
  const legacySet = new Set(LEGACY_STATIC_CERT_IDS);
  const remaining = current.filter((c) => !legacySet.has(c.credentialId));
  await setLocalItem(CACHE_KEYS.CERTS, remaining);

  if (supabase) {
    const { error } = await supabase
      .from("certifications")
      .delete()
      .in("credential_id", LEGACY_STATIC_CERT_IDS);
    if (error) throw new Error(error.message || "Failed to purge legacy certifications.");
  }

  notifyDataChanged();
  return current.length - remaining.length;
}
