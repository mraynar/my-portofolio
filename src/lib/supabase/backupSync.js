import { PERSONAL_INFO, sortExperiencesLatestFirst } from "../../data";
import { getLocalItem, setLocalItem, removeLocalItem } from "../localDb";
import {
  supabase,
  CACHE_KEYS,
  PRE_CLOUD_BACKUP_KEY,
  isValidUuid,
  generateRecordId,
  notifyDataChanged,
} from "./client";
import { checkIsAdmin } from "./auth";
import { getSiteSettings, saveSiteSettings } from "./siteSettings";
import { getProjects, reorderProjects } from "./projects";
import {
  getExperience,
  normalizeExperienceItem,
  reorderExperience,
} from "./experience";
import { getSkillCategories, reorderSkillCategories } from "./skills";
import { getEducation, upsertEducation } from "./education";
import { getCertifications, upsertCertification } from "./certifications";

async function dataUrlToFile(dataUrl, baseName) {
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  const mime = blob.type || "image/jpeg";
  const ext = mime.includes("png") ? "png" : mime.includes("webp") ? "webp" : "jpg";
  return new File([blob], `${baseName}.${ext}`, { type: mime });
}

async function uploadInlineImageIfNeeded(value, folder, slug) {
  if (!supabase || typeof value !== "string" || !value.startsWith("data:image/")) {
    return { url: value || "", uploaded: false };
  }
  try {
    const safeSlug = String(slug || "asset")
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, "-")
      .slice(0, 40);
    const file = await dataUrlToFile(value, safeSlug);
    const filePath = `${folder}/${Date.now()}-${safeSlug}.${file.name.split(".").pop()}`;
    const { error } = await supabase.storage
      .from("media")
      .upload(filePath, file, { cacheControl: "3600", upsert: true });
    if (!error) {
      const {
        data: { publicUrl },
      } = supabase.storage.from("media").getPublicUrl(filePath);
      if (publicUrl) return { url: publicUrl, uploaded: true };
    }
  } catch {
    // Keep Data URL if bucket upload fails
  }
  return { url: value, uploaded: false };
}

export async function getPreCloudBackupInfo() {
  const backup = await getLocalItem(PRE_CLOUD_BACKUP_KEY);
  if (!backup) return null;
  return {
    savedAt: backup.savedAt || null,
    counts: {
      projects: Array.isArray(backup.projects) ? backup.projects.length : 0,
      experience: Array.isArray(backup.experience) ? backup.experience.length : 0,
      skills: Array.isArray(backup.skills) ? backup.skills.length : 0,
      education: Array.isArray(backup.education) ? backup.education.length : 0,
      certifications: Array.isArray(backup.certifications)
        ? backup.certifications.length
        : 0,
    },
  };
}

export async function exportCmsSnapshot() {
  const [settings, projects, experience, skills, education, certifications] =
    await Promise.all([
      getSiteSettings(),
      getProjects(),
      getExperience(),
      getSkillCategories(),
      getEducation(),
      getCertifications(),
    ]);

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    settings,
    projects,
    experience,
    skills,
    education,
    certifications,
  };
}

export async function syncLocalDataToSupabase(
  onProgress = () => {},
  customSnapshot = null
) {
  if (!supabase) throw new Error("Supabase credentials not configured.");
  if (!(await checkIsAdmin())) throw new Error("Admin session required.");

  const preBackup = await getLocalItem(PRE_CLOUD_BACKUP_KEY);
  const snapshot = customSnapshot || preBackup || (await exportCmsSnapshot());
  let uploadedImages = 0;

  onProgress("Uploading profile settings...");
  const settingsData = { ...(snapshot.settings || PERSONAL_INFO) };
  if (settingsData.avatar) {
    const res = await uploadInlineImageIfNeeded(settingsData.avatar, "profile", "avatar");
    settingsData.avatar = res.url;
    if (res.uploaded) uploadedImages += 1;
  }
  const { data: settingsRows } = await supabase
    .from("site_settings")
    .select("id")
    .order("updated_at", { ascending: false });
  if (settingsRows?.length > 1) {
    await supabase.from("site_settings").delete().in("id", settingsRows.slice(1).map((r) => r.id));
  }
  await saveSiteSettings(settingsRows?.[0]?.id || null, settingsData);

  const rawProjects = Array.isArray(snapshot.projects) ? snapshot.projects : [];
  onProgress(`Syncing ${rawProjects.length} projects...`);
  const preparedProjects = [];
  for (let i = 0; i < rawProjects.length; i += 1) {
    const p = rawProjects[i];
    const imgRes = await uploadInlineImageIfNeeded(p.image, "projects", p.id || `project-${i + 1}`);
    if (imgRes.uploaded) uploadedImages += 1;
    preparedProjects.push({ ...p, id: p.id || `project-${Date.now()}-${i}`, image: imgRes.url, orderIndex: i + 1 });
  }
  const { data: existingProjRows } = await supabase.from("projects").select("id");
  const keepProj = new Set(preparedProjects.map((p) => p.id));
  const staleProj = (existingProjRows || []).map((r) => r.id).filter((id) => !keepProj.has(id));
  if (staleProj.length > 0) await supabase.from("projects").delete().in("id", staleProj);
  await reorderProjects(preparedProjects);

  const rawExp = Array.isArray(snapshot.experience) ? snapshot.experience : [];
  onProgress(`Syncing ${rawExp.length} experiences...`);
  const preparedExp = [];
  for (let i = 0; i < rawExp.length; i += 1) {
    const item = normalizeExperienceItem(rawExp[i]);
    const photoRes = await uploadInlineImageIfNeeded(item.photo, "experience", item.role || `exp-${i + 1}`);
    if (photoRes.uploaded) uploadedImages += 1;
    preparedExp.push({ ...item, id: isValidUuid(item.id) ? item.id : generateRecordId(), photo: photoRes.url, order_index: i + 1 });
  }
  const { data: existingExp } = await supabase.from("experience").select("id");
  const keepExp = new Set(preparedExp.map((e) => e.id));
  const staleExp = (existingExp || []).map((r) => r.id).filter((id) => !keepExp.has(id));
  if (staleExp.length > 0) await supabase.from("experience").delete().in("id", staleExp);
  await reorderExperience(preparedExp);

  const rawSkills = Array.isArray(snapshot.skills) ? snapshot.skills : [];
  const preparedSkills = rawSkills.map((s, idx) => ({ ...s, id: isValidUuid(s.id) ? s.id : generateRecordId(), order_index: idx + 1 }));
  const { data: existingSkills } = await supabase.from("skill_categories").select("id");
  const keepSkills = new Set(preparedSkills.map((s) => s.id));
  const staleSkills = (existingSkills || []).map((r) => r.id).filter((id) => !keepSkills.has(id));
  if (staleSkills.length > 0) await supabase.from("skill_categories").delete().in("id", staleSkills);
  await reorderSkillCategories(preparedSkills);

  const rawEdu = Array.isArray(snapshot.education) ? snapshot.education : [];
  const preparedEdu = rawEdu.map((ed, idx) => ({ ...ed, id: isValidUuid(ed.id) ? ed.id : generateRecordId(), order_index: idx + 1 }));
  const { data: existingEdu } = await supabase.from("education").select("id");
  const keepEdu = new Set(preparedEdu.map((e) => e.id));
  const staleEdu = (existingEdu || []).map((r) => r.id).filter((id) => !keepEdu.has(id));
  if (staleEdu.length > 0) await supabase.from("education").delete().in("id", staleEdu);
  for (let i = 0; i < preparedEdu.length; i += 1) await upsertEducation(preparedEdu[i]);

  const rawCerts = Array.isArray(snapshot.certifications) ? snapshot.certifications : [];
  const preparedCerts = [];
  for (let i = 0; i < rawCerts.length; i += 1) {
    const c = rawCerts[i];
    const certImg = await uploadInlineImageIfNeeded(c.image || c.imageUrl, "certificates", c.credentialId || `cert-${i + 1}`);
    if (certImg.uploaded) uploadedImages += 1;
    preparedCerts.push({ ...c, id: isValidUuid(c.id) ? c.id : generateRecordId(), image: certImg.url, orderIndex: i + 1 });
  }
  const { data: existingCerts } = await supabase.from("certifications").select("id");
  const keepCerts = new Set(preparedCerts.map((c) => c.id));
  const staleCerts = (existingCerts || []).map((r) => r.id).filter((id) => !keepCerts.has(id));
  if (staleCerts.length > 0) await supabase.from("certifications").delete().in("id", staleCerts);
  for (let i = 0; i < preparedCerts.length; i += 1) await upsertCertification(preparedCerts[i]);

  await removeLocalItem(PRE_CLOUD_BACKUP_KEY);
  notifyDataChanged();

  return {
    projects: preparedProjects.length,
    experience: preparedExp.length,
    skills: preparedSkills.length,
    education: preparedEdu.length,
    certifications: preparedCerts.length,
    uploadedImages,
  };
}

export async function importCmsSnapshot(snapshot, onProgress = () => {}) {
  if (!snapshot || typeof snapshot !== "object") {
    throw new Error("Invalid backup JSON format.");
  }
  onProgress("Saving backup locally...");
  if (snapshot.settings) await setLocalItem(CACHE_KEYS.SETTINGS, snapshot.settings);
  if (Array.isArray(snapshot.projects)) await setLocalItem(CACHE_KEYS.PROJECTS, snapshot.projects);
  if (Array.isArray(snapshot.experience)) {
    await setLocalItem(CACHE_KEYS.EXPERIENCE, sortExperiencesLatestFirst(snapshot.experience.map(normalizeExperienceItem)));
  }
  if (Array.isArray(snapshot.skills)) await setLocalItem(CACHE_KEYS.SKILLS, snapshot.skills);
  if (Array.isArray(snapshot.education)) await setLocalItem(CACHE_KEYS.EDUCATION, snapshot.education);
  if (Array.isArray(snapshot.certifications)) await setLocalItem(CACHE_KEYS.CERTS, snapshot.certifications);

  if (supabase) return syncLocalDataToSupabase(onProgress, snapshot);

  notifyDataChanged();
  return {
    projects: snapshot.projects?.length || 0,
    experience: snapshot.experience?.length || 0,
    skills: snapshot.skills?.length || 0,
    education: snapshot.education?.length || 0,
    certifications: snapshot.certifications?.length || 0,
    uploadedImages: 0,
  };
}
