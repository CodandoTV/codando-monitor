/** Locale-aware count, plural selection, relative time, and repository names. */

/** Format a count with the page's locale grouping. */
export function count(value) {
  return typeof value === "number" ? value.toLocaleString() : "…";
}

/** Pick the singular or plural dictionary entry for a count. */
export function plural(t, base, amount, params = {}) {
  return t(`${base}.${amount === 1 ? "one" : "other"}`, { n: amount, ...params });
}

/** Compact relative time such as `3d ago`. */
export function timeAgo(iso, t, now = Date.now()) {
  const elapsed = Math.max(1, (now - new Date(iso).getTime()) / 1000);
  if (elapsed < 60) return t("time.now");
  const minutes = elapsed / 60;
  if (minutes < 60) return t("time.minutes", { n: Math.floor(minutes) });
  const hours = minutes / 60;
  if (hours < 24) return t("time.hours", { n: Math.floor(hours) });
  const days = hours / 24;
  if (days < 31) return t("time.days", { n: Math.floor(days) });
  const months = days / 30;
  if (months < 12) return t("time.months", { n: Math.floor(months) });
  return t("time.years", { n: Math.floor(months / 12) });
}

/** The repository segment of a `CodandoTV/name` full name. */
export function shortRepo(fullName) {
  const at = fullName.lastIndexOf("/");
  return at === -1 ? fullName : fullName.slice(at + 1);
}
