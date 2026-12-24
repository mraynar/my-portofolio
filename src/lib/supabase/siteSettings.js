import { PERSONAL_INFO, WORKFLOW_STEPS } from "../../data";
import { getLocalItem, setLocalItem } from "../localDb";
import {
  supabase,
  CACHE_KEYS,
  isValidUuid,
  preserveLocalBeforeCloudSync,
  notifyDataChanged,
} from "./client";

function mapSettingsRow(data, cached = {}) {
  return {
    name: data.site_name || PERSONAL_INFO.name,
    kicker: data.kicker,
    role: data.role || PERSONAL_INFO.role,
    statusBadge: data.status_badge,
    headline: data.headline,
    headlineAccent: data.headline_accent,
    heroHeadlineEn: data.hero_headline_en || PERSONAL_INFO.heroHeadlineEn,
    heroHeadlineId:
      data.hero_headline_id ||
      cached.heroHeadlineId ||
      PERSONAL_INFO.heroHeadlineId,
    heroSubheadlineEn:
      data.hero_subheadline_en || PERSONAL_INFO.heroSubheadlineEn,
    heroSubheadlineId:
      data.hero_subheadline_id ||
      cached.heroSubheadlineId ||
      PERSONAL_INFO.heroSubheadlineId,
    heroMetaEn:
      data.hero_meta_en || cached.heroMetaEn || PERSONAL_INFO.heroMetaEn,
    heroMetaId:
      data.hero_meta_id || cached.heroMetaId || PERSONAL_INFO.heroMetaId,
    valueProp: data.value_prop || PERSONAL_INFO.valueProp,
    university: data.university || PERSONAL_INFO.university,
    avatar: data.photo_url || "",
    connectAvatar: data.connect_avatar_url || cached.connectAvatar || "",
    cvUrl: data.cv_url || "",
    github: data.github_url || PERSONAL_INFO.github,
    linkedin: data.linkedin_url || PERSONAL_INFO.linkedin,
    instagram:
      data.instagram_url || cached.instagram || PERSONAL_INFO.instagram,
    email: data.email || PERSONAL_INFO.email,
    location: data.location || PERSONAL_INFO.location,
    timezone: data.timezone || PERSONAL_INFO.timezone,
    status: data.availability_status || PERSONAL_INFO.status,
    aboutP1: data.about_p1 || PERSONAL_INFO.aboutP1,
    aboutP2: data.about_p2 || PERSONAL_INFO.aboutP2,
    aboutP3: data.about_p3 || PERSONAL_INFO.aboutP3,
    aboutBusinessMindset:
      data.about_business_mindset ||
      cached.aboutBusinessMindset ||
      PERSONAL_INFO.aboutBusinessMindset,
    aboutBusinessMindsetId:
      data.about_business_mindset_id ||
      cached.aboutBusinessMindsetId ||
      PERSONAL_INFO.aboutBusinessMindsetId,
    workflowSteps: Array.isArray(data.workflow_steps)
      ? data.workflow_steps
      : cached.workflowSteps || WORKFLOW_STEPS,
    experienceStripTitle:
      data.experience_strip_title ?? cached.experienceStripTitle ?? "",
    experienceStripTitleId:
      data.experience_strip_title_id ?? cached.experienceStripTitleId ?? "",
    experienceStripLimit:
      Number(data.experience_strip_limit) || cached.experienceStripLimit || 3,
    principleTitle: data.principle_title || PERSONAL_INFO.principleTitle,
    principleQuote: data.principle_quote || PERSONAL_INFO.principleQuote,
    customProjectCount: data.custom_project_count || "",
    customCertCount: data.custom_cert_count || "",
    startYear: data.start_year || "",
    codeQuality: data.code_quality || "",
    aboutSubtitle: data.about_subtitle || cached.aboutSubtitle || "",
    projectsSubtitle: data.projects_subtitle || cached.projectsSubtitle || "",
    expSubtitle: data.exp_subtitle || cached.expSubtitle || "",
    contactSubtitle: data.contact_subtitle || cached.contactSubtitle || "",
    rawId: data.id,
  };
}

// Fetch site settings with IndexedDB fallback
export async function getSiteSettings() {
  await preserveLocalBeforeCloudSync();
  const cached = (await getLocalItem(CACHE_KEYS.SETTINGS)) || {};

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("site_settings")
        .select("*")
        .limit(1)
        .maybeSingle();

      if (!error && data) {
        const mapped = mapSettingsRow(data, cached);
        try {
          await setLocalItem(CACHE_KEYS.SETTINGS, mapped);
        } catch {
          // Ignore non-critical cache write failure
        }
        return mapped;
      }
    } catch {
      // Fall through to cached settings
    }
  }

  return { ...PERSONAL_INFO, workflowSteps: WORKFLOW_STEPS, ...cached };
}

// Persist site settings to Supabase before updating local cache
export async function saveSiteSettings(id, fields) {
  const current = await getSiteSettings();
  const updated = {
    ...current,
    ...fields,
    rawId: id || current.rawId || "default-site-settings",
  };

  if (supabase) {
    const payload = {
      site_name: fields.name || updated.name || PERSONAL_INFO.name,
      kicker: fields.kicker || updated.kicker || "",
      role: fields.role || updated.role || PERSONAL_INFO.role,
      status_badge: fields.statusBadge || updated.statusBadge || "",
      headline: fields.headline || updated.headline || "",
      headline_accent: fields.headlineAccent || updated.headlineAccent || "",
      hero_headline_en:
        fields.heroHeadlineEn ?? updated.heroHeadlineEn ?? null,
      hero_headline_id:
        fields.heroHeadlineId ?? updated.heroHeadlineId ?? null,
      hero_subheadline_en:
        fields.heroSubheadlineEn ?? updated.heroSubheadlineEn ?? null,
      hero_subheadline_id:
        fields.heroSubheadlineId ?? updated.heroSubheadlineId ?? null,
      hero_meta_en: fields.heroMetaEn ?? updated.heroMetaEn ?? null,
      hero_meta_id: fields.heroMetaId ?? updated.heroMetaId ?? null,
      code_card_title: fields.codeCardTitle || updated.codeCardTitle || "",
      value_prop: fields.valueProp || updated.valueProp || "",
      university: fields.university || updated.university || "",
      photo_url: fields.avatar ?? updated.avatar ?? "",
      connect_avatar_url: fields.connectAvatar ?? updated.connectAvatar ?? "",
      cv_url: fields.cvUrl ?? updated.cvUrl ?? "",
      github_url: fields.github ?? updated.github ?? "",
      linkedin_url: fields.linkedin ?? updated.linkedin ?? "",
      instagram_url: fields.instagram ?? updated.instagram ?? "",
      email: fields.email ?? updated.email ?? "",
      location: fields.location ?? updated.location ?? "",
      timezone: fields.timezone ?? updated.timezone ?? "",
      availability_status: fields.status ?? updated.status ?? "",
      about_p1: fields.aboutP1 ?? updated.aboutP1 ?? "",
      about_p2: fields.aboutP2 ?? updated.aboutP2 ?? "",
      about_p3: fields.aboutP3 ?? updated.aboutP3 ?? "",
      about_business_mindset:
        fields.aboutBusinessMindset ?? updated.aboutBusinessMindset ?? null,
      about_business_mindset_id:
        fields.aboutBusinessMindsetId ?? updated.aboutBusinessMindsetId ?? null,
      workflow_steps: fields.workflowSteps ?? updated.workflowSteps ?? null,
      experience_strip_title:
        fields.experienceStripTitle ?? updated.experienceStripTitle ?? null,
      experience_strip_title_id:
        fields.experienceStripTitleId ?? updated.experienceStripTitleId ?? null,
      experience_strip_limit:
        Number(fields.experienceStripLimit ?? updated.experienceStripLimit) || 3,
      principle_title: fields.principleTitle ?? updated.principleTitle ?? "",
      principle_quote: fields.principleQuote ?? updated.principleQuote ?? "",
      custom_project_count:
        fields.customProjectCount ?? updated.customProjectCount ?? "",
      custom_cert_count:
        fields.customCertCount ?? updated.customCertCount ?? "",
      updated_at: new Date().toISOString(),
    };

    const targetId = isValidUuid(id) ? id : null;
    const { error } = targetId
      ? await supabase.from("site_settings").update(payload).eq("id", targetId)
      : await supabase.from("site_settings").upsert(payload);

    if (error && (error.code === "42703" || error.message?.includes("column"))) {
      const optionalCols = [
        "connect_avatar_url",
        "hero_meta_en",
        "hero_meta_id",
        "hero_headline_id",
        "hero_subheadline_id",
      ];
      const matchedCol = optionalCols.find((col) => error.message?.includes(col));
      if (matchedCol) {
        const fallback = { ...payload };
        optionalCols.forEach((col) => delete fallback[col]);
        const retry = targetId
          ? await supabase.from("site_settings").update(fallback).eq("id", targetId)
          : await supabase.from("site_settings").upsert(fallback);
        if (retry.error) {
          throw new Error(retry.error.message || "Failed to save settings.");
        }
        await setLocalItem(CACHE_KEYS.SETTINGS, updated);
        notifyDataChanged();
        const hadCustomOptional = optionalCols.some(
          (col) => error.message?.includes(col) && String(payload[col] || "").trim()
        );
        if (hadCustomOptional) {
          throw new Error(
            `Other profile changes saved, but column ${matchedCol} is missing in Supabase.`
          );
        }
        return updated;
      }
      throw new Error(
        error.message ||
          "Database columns are missing in Supabase (code 42703). Run the v2 SQL migrations in Supabase SQL Editor first."
      );
    } else if (error) {
      throw new Error(error.message || "Failed to save settings.");
    }
  }

  await setLocalItem(CACHE_KEYS.SETTINGS, updated);
  notifyDataChanged();
  return updated;
}
