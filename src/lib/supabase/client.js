/* global __SUPABASE_URL__, __SUPABASE_PUBLISHABLE_KEY__ */
import { createClient } from "@supabase/supabase-js";
import {
  PERSONAL_INFO,
  PROJECTS,
  EXPERIENCE,
  SKILL_CATEGORIES,
  EDUCATION,
  CERTIFICATIONS,
} from "../../data";
import { getLocalItem, setLocalItem, broadcastDataSync } from "../localDb";

const PUBLIC_SUPABASE_URL = "https://jodkbpgzoptjibxkbbks.supabase.co";
const PUBLIC_SUPABASE_KEY = "sb_publishable_FQJSWNQO6wfOEwLdVxjoFw_8nBQWR9l";

const envUrl =
  import.meta.env.VITE_SUPABASE_URL ||
  (typeof __SUPABASE_URL__ !== "undefined" ? __SUPABASE_URL__ : "");
const envKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  (typeof __SUPABASE_PUBLISHABLE_KEY__ !== "undefined"
    ? __SUPABASE_PUBLISHABLE_KEY__
    : "");

const supabaseUrl = (envUrl || PUBLIC_SUPABASE_URL).trim();
const supabaseAnonKey = (envKey || PUBLIC_SUPABASE_KEY).trim();

export const supabase =
  supabaseUrl.length > 0 && supabaseAnonKey.length > 0
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

export const isSupabaseConfigured = Boolean(supabase);

export const PRE_CLOUD_BACKUP_KEY = "portfolio_pre_cloud_backup";
let preCloudPromise = null;

export const CACHE_KEYS = {
  SETTINGS: "portfolio_site_settings_cache",
  PROJECTS: "portfolio_projects_cache",
  EXPERIENCE: "portfolio_experience_cache",
  SKILLS: "portfolio_skill_categories_cache",
  EDUCATION: "portfolio_education_cache",
  CERTS: "portfolio_certifications_cache",
  SERVICES: "portfolio_services_cache",
  MESSAGES: "portfolio_contact_messages",
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidUuid(value) {
  return typeof value === "string" && UUID_REGEX.test(value);
}

// Generate RFC4122 UUID so local records align with Postgres uuid keys
export function generateRecordId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// Snapshot unsynced IndexedDB state once before cloud reads overwrite cache
export function preserveLocalBeforeCloudSync() {
  if (!supabase) return Promise.resolve();
  if (preCloudPromise) return preCloudPromise;

  preCloudPromise = (async () => {
    try {
      const existing = await getLocalItem(PRE_CLOUD_BACKUP_KEY);
      if (existing) return;

      const [settings, projects, experience, skills, education, certs] =
        await Promise.all([
          getLocalItem(CACHE_KEYS.SETTINGS),
          getLocalItem(CACHE_KEYS.PROJECTS),
          getLocalItem(CACHE_KEYS.EXPERIENCE),
          getLocalItem(CACHE_KEYS.SKILLS),
          getLocalItem(CACHE_KEYS.EDUCATION),
          getLocalItem(CACHE_KEYS.CERTS),
        ]);

      const hasLocal =
        Boolean(settings) ||
        (Array.isArray(projects) && projects.length > 0) ||
        (Array.isArray(experience) && experience.length > 0) ||
        (Array.isArray(certs) && certs.length > 0);

      if (hasLocal) {
        await setLocalItem(PRE_CLOUD_BACKUP_KEY, {
          version: 1,
          savedAt: new Date().toISOString(),
          settings: settings || PERSONAL_INFO,
          projects: projects || PROJECTS,
          experience: experience || EXPERIENCE,
          skills: skills || SKILL_CATEGORIES,
          education: education || EDUCATION,
          certifications: certs || CERTIFICATIONS,
        });
      }
    } catch {
      // Ignore non-critical backup failures
    }
  })();

  return preCloudPromise;
}

export function notifyDataChanged() {
  broadcastDataSync();
}
