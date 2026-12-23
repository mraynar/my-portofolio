// Classify experience entries while separating cohorts from internships
export function isInternshipExperience(item) {
  const typeText = String(item?.type || "").trim().toLowerCase();
  const catText = String(item?.category || "").trim().toLowerCase();
  const roleText = String(item?.role || "").trim().toLowerCase();
  const orgText = String(item?.org || "").trim().toLowerCase();
  const combined = `${typeText} ${catText} ${roleText} ${orgText}`;

  // Dicoding ASAH and similar cohorts stay under program classification
  if (
    combined.includes("dicoding") ||
    combined.includes("asah") ||
    combined.includes("cohort") ||
    combined.includes("program") ||
    combined.includes("bootcamp")
  ) {
    return false;
  }

  if (
    typeText === "magang" ||
    typeText === "internship" ||
    typeText === "profesional" ||
    typeText === "professional"
  ) {
    return true;
  }

  if (
    typeText === "organisasi" ||
    typeText === "organization" ||
    typeText === "leadership" ||
    typeText === "kepemimpinan" ||
    typeText === "komunitas" ||
    typeText === "community"
  ) {
    return false;
  }

  const internWordRegex = /\bintern(ship|s)?\b/i;
  return (
    catText.includes("magang") ||
    internWordRegex.test(catText) ||
    catText.includes("industri") ||
    internWordRegex.test(roleText) ||
    roleText.includes("magang")
  );
}

export function isProgramExperience(item) {
  const typeText = String(item?.type || "").trim().toLowerCase();
  const combined = [item?.type, item?.category, item?.role, item?.org]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  if (
    combined.includes("dicoding") ||
    combined.includes("asah") ||
    /\bcohort(s)?\b/.test(combined) ||
    /\bbootcamp(s)?\b/.test(combined)
  ) {
    return true;
  }
  if (
    typeText === "organisasi" ||
    typeText === "organization" ||
    typeText === "komunitas" ||
    typeText === "community"
  ) {
    return false;
  }
  return /\bprogram(s)?\b/.test(combined) || combined.includes("kepemimpinan");
}

export function parseExperienceDate(item) {
  const isActive = Boolean(
    item.active ||
      item.current ||
      /sekarang|present|current/i.test(item.period || "")
  );

  const period = String(item.period || "");
  const years = period.match(/\b(20\d{2}|19\d{2})\b/g);

  let startYear = 0;
  let endYear = 0;
  if (years && years.length > 0) {
    startYear = parseInt(years[0], 10);
    endYear =
      years.length > 1 ? parseInt(years[1], 10) : isActive ? 9999 : startYear;
  }

  const months = [
    "januari", "februari", "maret", "april", "mei", "juni",
    "juli", "agustus", "september", "oktober", "november", "desember",
  ];
  let startMonth = 0;
  const lowerPeriod = period.toLowerCase();
  for (let m = 0; m < months.length; m++) {
    if (lowerPeriod.includes(months[m])) {
      startMonth = m + 1;
      break;
    }
  }

  return {
    isActive,
    endYear,
    startYear,
    startMonth,
    orderIndex: typeof item.order_index === "number" ? item.order_index : 0,
  };
}

export function sortExperiencesLatestFirst(list = []) {
  return [...list].sort((a, b) => {
    const hasOrderA = typeof a.order_index === "number" && a.order_index > 0;
    const hasOrderB = typeof b.order_index === "number" && b.order_index > 0;

    if (hasOrderA && hasOrderB && a.order_index !== b.order_index) {
      return a.order_index - b.order_index;
    }

    const keyA = parseExperienceDate(a);
    const keyB = parseExperienceDate(b);

    if (keyA.isActive !== keyB.isActive) return keyA.isActive ? -1 : 1;
    if (keyA.endYear !== keyB.endYear) return keyB.endYear - keyA.endYear;
    if (keyA.startYear !== keyB.startYear) return keyB.startYear - keyA.startYear;
    if (keyA.startMonth !== keyB.startMonth) return keyB.startMonth - keyA.startMonth;
    return keyA.orderIndex - keyB.orderIndex;
  });
}
