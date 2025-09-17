import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

// Read Excel and return ONLY email list from "email" column
export const readExcelFile = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: "array" });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(sheet);

        // Filter only "email" column
        const emails = rows
          .map((row) => row.email)
          .filter((e) => e && e.trim() !== "");

        resolve(emails);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsArrayBuffer(file);
  });
};

// Export list to Excel
export const exportToExcel = (list, filename) => {
  const ws = XLSX.utils.json_to_sheet(list.map(email => ({ email })));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Emails");
  const buffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  const blob = new Blob([buffer], { type: "application/octet-stream" });
  saveAs(blob, filename);
};