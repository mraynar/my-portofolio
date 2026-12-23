/* eslint-disable react-refresh/only-export-components */
// Compatibility barrel exporting modular data slices
export {
  PERSONAL_INFO,
  NAV_LINKS,
  DEFAULT_SERVICES,
  WORKFLOW_STEPS,
} from "./data/personalInfo";
export { SKILL_CATEGORIES } from "./data/skillsData";
export { PROJECTS } from "./data/projectsData";
export {
  isInternshipExperience,
  isProgramExperience,
  parseExperienceDate,
  sortExperiencesLatestFirst,
} from "./data/experienceUtils";
export { EXPERIENCE, EDUCATION, CERTIFICATIONS } from "./data/experienceData";
