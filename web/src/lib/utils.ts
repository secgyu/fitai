export function formatDate(ts: unknown, locale: string = "en-US") {
  if (!ts || typeof ts !== "object") return "—";
  const date = (ts as { toDate: () => Date }).toDate();
  return date.toLocaleDateString(locale, { month: "short", day: "numeric", year: "numeric" });
}

export function downloadCSV(filename: string, csv: string) {
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
