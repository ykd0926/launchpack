export function cleanText(value: unknown): string {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";
}

export function cleanList(values: unknown): string[] {
  if (!Array.isArray(values)) {
    return [];
  }

  return values.map(cleanText).filter(Boolean);
}

export function slugify(value: string): string {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug || "item";
}

export function stableId(prefix: string, value: string, index = 0): string {
  return `${prefix}-${slugify(value).slice(0, 48)}-${index + 1}`;
}

export function unique(values: string[]): string[] {
  return Array.from(new Set(values.filter(Boolean)));
}

export function firstOr(values: string[], fallback: string): string {
  return values.find(Boolean) ?? fallback;
}
