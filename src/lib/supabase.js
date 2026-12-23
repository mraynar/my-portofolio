// Compatibility barrel re-exporting modular Supabase data services
export {
  supabase,
  isSupabaseConfigured,
  generateRecordId,
  notifyDataChanged,
} from "./supabase/client";
export { checkIsAdmin, signInAdmin, signOutAdmin } from "./supabase/auth";
export { getSiteSettings, saveSiteSettings } from "./supabase/siteSettings";
export {
  getProjects,
  upsertProject,
  deleteProject,
  deleteProjectsBulk,
  reorderProjects,
} from "./supabase/projects";
export {
  getExperience,
  upsertExperience,
  deleteExperience,
  deleteExperiencesBulk,
  reorderExperience,
} from "./supabase/experience";
export {
  getServices,
  upsertService,
  deleteService,
} from "./supabase/services";
export {
  getSkillCategories,
  upsertSkillCategory,
  reorderSkillCategories,
  deleteSkillCategory,
  deleteSkillCategoriesBulk,
} from "./supabase/skills";
export {
  getEducation,
  upsertEducation,
  deleteEducation,
  deleteEducationBulk,
} from "./supabase/education";
export {
  LEGACY_STATIC_CERT_IDS,
  getCertifications,
  upsertCertification,
  reorderCertifications,
  deleteCertification,
  deleteCertificationsBulk,
  purgeLegacyStaticCertifications,
} from "./supabase/certifications";
export {
  submitContactMessage,
  getContactMessages,
  deleteContactMessagesBulk,
  uploadStorageFile,
} from "./supabase/messagesStorage";
export {
  getPreCloudBackupInfo,
  exportCmsSnapshot,
  syncLocalDataToSupabase,
  importCmsSnapshot,
} from "./supabase/backupSync";
