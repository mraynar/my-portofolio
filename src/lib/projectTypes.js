export const PROJECT_TYPES = ["Personal", "Client", "Internship", "Organization"];

const TYPE_FALLBACKS = {
  personal: "Personal",
  client: "Client",
  internship: "Internship",
  organization: "Organization",
};

export function getProjectTypeLabel(projectType, t) {
  const key = String(projectType || "Personal").toLowerCase();
  return t(`type_${key}`, TYPE_FALLBACKS[key] || "Personal");
}
