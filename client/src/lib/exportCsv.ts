/**
 * Converte um array de objectos para CSV e faz download
 */
export function exportToCsv(filename: string, data: Record<string, unknown>[]) {
  if (!data || data.length === 0) return;

  const headers = Object.keys(data[0]);
  const csvRows: string[] = [];

  // BOM para Excel reconhecer UTF-8
  csvRows.push(headers.join(";"));

  for (const row of data) {
    const values = headers.map(h => {
      const val = row[h];
      const str = val === null || val === undefined ? "" : String(val);
      // Escape quotes and wrap in quotes if contains separator or newline
      if (str.includes(";") || str.includes('"') || str.includes("\n")) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    });
    csvRows.push(values.join(";"));
  }

  const csvContent = "\uFEFF" + csvRows.join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
