import { getLocalItem, setLocalItem } from "../localDb";
import { supabase, CACHE_KEYS, isValidUuid, notifyDataChanged } from "./client";

function compressImageToDataUrl(file, maxDim = 2400, quality = 0.94) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = (err) => reject(err);
    reader.onload = () => {
      const rawDataUrl = reader.result;
      if (typeof rawDataUrl !== "string") {
        reject(new Error("Failed to read image file."));
        return;
      }
      if (file.type === "image/svg+xml" || file.size <= 180 * 1024) {
        resolve(rawDataUrl);
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(rawDataUrl);
      img.onload = () => {
        try {
          const nw = img.naturalWidth || 1;
          const nh = img.naturalHeight || 1;
          const scale = Math.min(1, maxDim / Math.max(nw, nh));
          const w = Math.max(1, Math.round(nw * scale));
          const h = Math.max(1, Math.round(nh * scale));
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            resolve(rawDataUrl);
            return;
          }
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = "high";
          ctx.drawImage(img, 0, 0, w, h);
          const webpUrl = canvas.toDataURL("image/webp", quality);
          if (webpUrl.startsWith("data:image/webp") && webpUrl.length < rawDataUrl.length) {
            resolve(webpUrl);
            return;
          }
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          const jpegUrl = canvas.toDataURL("image/jpeg", quality);
          resolve(jpegUrl.length < rawDataUrl.length ? jpegUrl : rawDataUrl);
        } catch {
          resolve(rawDataUrl);
        }
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export async function submitContactMessage(form) {
  if (supabase) {
    try {
      const { error } = await supabase.from("contact_messages").insert([
        {
          name: form.name,
          email: form.email,
          subject: form.subject || "Portfolio inquiry",
          message: form.message,
        },
      ]);
      if (!error) return { success: true };
    } catch {
      // Fall through to local store
    }
  }

  const list = (await getLocalItem(CACHE_KEYS.MESSAGES)) || [];
  list.unshift({
    id: `msg-${Date.now()}`,
    name: form.name,
    email: form.email,
    subject: form.subject || "Portfolio inquiry",
    message: form.message,
    created_at: new Date().toISOString(),
  });
  await setLocalItem(CACHE_KEYS.MESSAGES, list);
  return { success: true, simulated: true };
}

export async function getContactMessages() {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("contact_messages")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data) return data;
    } catch {
      // Fall through to cached list
    }
  }

  const list = await getLocalItem(CACHE_KEYS.MESSAGES);
  return Array.isArray(list) ? list : [];
}

export async function deleteContactMessagesBulk(ids = []) {
  const uniqueIds = [...new Set(ids.filter(Boolean))];
  if (uniqueIds.length === 0) return 0;

  const list = (await getLocalItem(CACHE_KEYS.MESSAGES)) || [];
  const idSet = new Set(uniqueIds);
  await setLocalItem(
    CACHE_KEYS.MESSAGES,
    list.filter((m) => !idSet.has(m.id))
  );

  if (supabase) {
    const uuidIds = uniqueIds.filter(isValidUuid);
    if (uuidIds.length > 0) {
      const { error } = await supabase
        .from("contact_messages")
        .delete()
        .in("id", uuidIds);
      if (error) throw new Error(error.message || "Failed to delete messages.");
    }
  }

  notifyDataChanged();
  return uniqueIds.length;
}

export async function uploadStorageFile(bucket, filePath, file) {
  if (supabase) {
    try {
      const { error } = await supabase.storage
        .from(bucket)
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: true,
          contentType: file?.type || undefined,
        });
      if (!error) {
        const {
          data: { publicUrl },
        } = supabase.storage.from(bucket).getPublicUrl(filePath);
        if (publicUrl) return publicUrl;
      }
    } catch {
      // Fallback to compressed Data URL
    }
  }

  if (
    typeof document !== "undefined" &&
    file instanceof Blob &&
    file.type &&
    file.type.startsWith("image/")
  ) {
    return compressImageToDataUrl(file);
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}
