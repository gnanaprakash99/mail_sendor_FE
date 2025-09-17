import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

// Parse Excel -> extract email column
export function parseExcel(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: "array" });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json(sheet);

      // Look for "Email" column (case-insensitive)
      const emails = json.map((row) => {
        const key = Object.keys(row).find(
          (k) => k.toLowerCase() === "email" || k.toLowerCase() === "mail"
        );
        return row[key];
      });

      resolve(emails.filter((e) => e)); // remove empty
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}

// Export Excel (list of emails)
export function exportExcel(data, filename) {
  const ws = XLSX.utils.json_to_sheet(data.map((email) => ({ Email: email })));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Emails");
  const buffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  const blob = new Blob([buffer], { type: "application/octet-stream" });
  saveAs(blob, filename);
}