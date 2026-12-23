import { EXACT_MAP_A } from "./exactMapA";
import { EXACT_MAP_B } from "./exactMapB";
import {
  MONTH_REPLACEMENTS,
  PHRASE_REPLACEMENTS,
  WORD_REPLACEMENTS,
  preserveCase,
} from "./phraseRules";

export const EXACT_TRANSLATIONS = {
  ...EXACT_MAP_A,
  ...EXACT_MAP_B,
};

const EXACT_LOWER_MAP = new Map();
const EXACT_EN_VALUES = new Set();

for (const [idText, enText] of Object.entries(EXACT_TRANSLATIONS)) {
  EXACT_LOWER_MAP.set(idText.trim().toLowerCase(), enText);
  EXACT_EN_VALUES.add(enText.trim().toLowerCase());
}

function parseStringArray(value) {
  if (Array.isArray(value)) return value;
  if (typeof value === "string" && value.trim().startsWith("[")) {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      return null;
    }
  }
  return null;
}

// Translate Indonesian text into English with exact lookup and pattern rules
export function translateText(text, lang = "en") {
  if (!text || typeof text !== "string" || lang !== "en") return text;
  const trimmed = text.trim();
  if (!trimmed) return text;
  const normalized = trimmed.replace(/\s+/g, " ");

  if (EXACT_TRANSLATIONS[trimmed]) return EXACT_TRANSLATIONS[trimmed];
  if (EXACT_TRANSLATIONS[normalized]) return EXACT_TRANSLATIONS[normalized];

  const lower = normalized.toLowerCase();
  if (EXACT_EN_VALUES.has(lower)) return normalized;
  if (EXACT_LOWER_MAP.has(lower)) return EXACT_LOWER_MAP.get(lower);

  const unquoted = normalized.replace(/^["“'”]+|["“'”]+$/g, "").trim();
  if (unquoted) {
    if (EXACT_TRANSLATIONS[unquoted]) return EXACT_TRANSLATIONS[unquoted];
    const lowerUnquoted = unquoted.toLowerCase();
    if (EXACT_EN_VALUES.has(lowerUnquoted)) return unquoted;
    if (EXACT_LOWER_MAP.has(lowerUnquoted)) {
      return EXACT_LOWER_MAP.get(lowerUnquoted);
    }
  }

  if (normalized.includes(": ")) {
    const parts = normalized.split(": ");
    if (parts.length === 2) {
      return `${translateText(parts[0], lang)}: ${translateText(parts[1], lang)}`;
    }
  }

  const tokens = normalized.split(/([.!?]\s+)/);
  if (tokens.length > 1) {
    return tokens
      .map((tok, idx) => (idx % 2 === 1 ? tok : translateText(tok, lang)))
      .join("");
  }

  let result = normalized;
  for (const [regex, replacement] of MONTH_REPLACEMENTS) {
    result = result.replace(regex, (m) => preserveCase(m, replacement));
  }
  for (const [regex, replacement] of PHRASE_REPLACEMENTS) {
    result = result.replace(regex, (m) => preserveCase(m, replacement));
  }
  for (const [regex, replacement] of WORD_REPLACEMENTS) {
    result = result.replace(regex, (m) => preserveCase(m, replacement));
  }

  return result;
}

export function translateInfo(info, lang = "en") {
  if (!info || typeof info !== "object" || lang !== "en") return info;

  return {
    ...info,
    kicker: translateText(info.kicker, lang),
    role: translateText(info.role, lang),
    statusBadge: translateText(info.statusBadge, lang),
    location: translateText(info.location, lang),
    status: translateText(info.status, lang),
    valueProp: translateText(info.valueProp, lang),
    aboutP1: translateText(info.aboutP1, lang),
    aboutP2: translateText(info.aboutP2, lang),
    aboutP3: translateText(info.aboutP3, lang),
    principleTitle: translateText(info.principleTitle, lang),
    principleQuote: translateText(info.principleQuote, lang),
    skillsSubtitle: translateText(info.skillsSubtitle, lang),
    projectsSubtitle: translateText(info.projectsSubtitle, lang),
    expSubtitle: translateText(info.expSubtitle, lang),
    certsSubtitle: translateText(info.certsSubtitle, lang),
    contactSubtitle: translateText(info.contactSubtitle, lang),
  };
}

export function translateEducation(edu, lang = "en") {
  if (!edu || typeof edu !== "object" || lang !== "en") return edu;
  return {
    ...edu,
    school: translateText(edu.school, lang),
    degree: translateText(edu.degree, lang),
    period: translateText(edu.period, lang),
    status: translateText(edu.status, lang),
    focus: translateText(edu.focus, lang),
    scoreLabel: translateText(edu.scoreLabel, lang),
  };
}

export function translateProject(project, lang = "en") {
  if (!project || typeof project !== "object" || lang !== "en") return project;

  const parsedArch = project.caseStudy
    ? parseStringArray(project.caseStudy.architecture)
    : null;

  const translatedCs = project.caseStudy
    ? {
        ...project.caseStudy,
        client: translateText(project.caseStudy.client, lang),
        role: translateText(project.caseStudy.role, lang),
        duration: translateText(project.caseStudy.duration, lang),
        background: translateText(project.caseStudy.background, lang),
        solution: translateText(project.caseStudy.solution, lang),
        impact: translateText(project.caseStudy.impact, lang),
        result: translateText(project.caseStudy.result, lang),
        challenges: translateText(project.caseStudy.challenges, lang),
        keyResults: translateText(project.caseStudy.keyResults, lang),
        architecture: parsedArch
          ? parsedArch.map((item) => translateText(item, lang))
          : translateText(project.caseStudy.architecture, lang),
      }
    : project.caseStudy;

  return {
    ...project,
    title: translateText(project.title, lang),
    year: translateText(project.year, lang),
    problem: translateText(project.problem, lang),
    solution: translateText(project.solution, lang),
    impact: translateText(project.impact, lang),
    repoNotice: translateText(project.repoNotice, lang),
    repoReason: translateText(project.repoReason, lang),
    caseStudy: translatedCs,
  };
}

export function translateExperience(exp, lang = "en") {
  if (!exp || typeof exp !== "object" || lang !== "en") return exp;
  return {
    ...exp,
    role: translateText(exp.role, lang),
    org: translateText(exp.org, lang),
    period: translateText(exp.period, lang),
    category: translateText(exp.category, lang),
    type: translateText(exp.type, lang),
    statusText: translateText(exp.statusText, lang),
    summary: translateText(exp.summary, lang),
    photoAlt: translateText(exp.photoAlt, lang),
    bullets: Array.isArray(exp.bullets)
      ? exp.bullets.map((b) => translateText(b, lang))
      : exp.bullets,
    tags: Array.isArray(exp.tags)
      ? exp.tags.map((t) => translateText(t, lang))
      : exp.tags,
  };
}

export function translateSkillCategory(cat, lang = "en") {
  if (!cat || typeof cat !== "object" || lang !== "en") return cat;
  return {
    ...cat,
    name: translateText(cat.name, lang),
  };
}

export function translateCertification(cert, lang = "en") {
  if (!cert || typeof cert !== "object" || lang !== "en") return cert;
  return {
    ...cert,
    title: translateText(cert.title, lang),
    date: translateText(cert.date, lang),
  };
}
