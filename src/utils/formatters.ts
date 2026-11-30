export function makeLessonKey(subjectId: string, slug: string): string {
  return `${subjectId}/${slug}`;
}

export function parseLessonKey(key: string): { subjectId: string; slug: string } | null {
  const parts = key.split("/");
  if (parts.length !== 2) return null;
  return { subjectId: parts[0], slug: parts[1] };
}

export function normalizeAnswer(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/;+$/, "")
    .replace(/['"`]/g, "'");
}

export function downloadCsv(filename: string, content: string): void {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
