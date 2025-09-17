import React, { useState } from "react";
import * as pdfjsLib from "pdfjs-dist/build/pdf";
import pdfWorker from "pdfjs-dist/build/pdf.worker?url";
import Papa from "papaparse";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

function App() {
  const [csvUrl, setCsvUrl] = useState(null);

  const handleFile = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const fileReader = new FileReader();
    fileReader.onload = async function () {
      const typedarray = new Uint8Array(this.result);
      const pdf = await pdfjsLib.getDocument({ data: typedarray }).promise;
      let text = "";

      // Extract text from all pages
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        text += content.items.map((s) => s.str).join(" ") + "\n";
      }

      console.log(text);

      // Regex for email
      const emailRegex =
        /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;

      // Split company entries (handles both "1." and "2 " etc.)
      const entries = text
        .split(/\n?\s*\d+[\.\s]\s*/g)
        .map((e) => e.trim())
        .filter((e) => e);

      const records = entries.map((entry) => {
        const lines = entry
          .split(/\n|,/) // split on newlines and commas
          .map((l) => l.trim())
          .filter((l) => l);

        // Company is the first line
        const company = lines[0];

        // Find email
        const emailMatch = entry.match(emailRegex);
        const email = emailMatch ? emailMatch[0] : "";

        // Remove unwanted lines (email, website, phone, fax, contacts)
        const excludePatterns =
          /(email|website|phone|fax|ph|contact)/i;

        const address = lines
          .filter(
            (l) =>
              l !== company &&
              !excludePatterns.test(l) &&
              !emailRegex.test(l)
          )
          .join(", ");

        return { company, address, email };
      });

      // Convert to CSV
      const csv = Papa.unparse(records);
      const blob = new Blob([csv], { type: "text/csv" });
      setCsvUrl(URL.createObjectURL(blob));
    };

    fileReader.readAsArrayBuffer(file);
  };

  return (
    <div className="App">
      <h1>PDF to CSV Extractor</h1>
      <input type="file" accept="application/pdf" onChange={handleFile} />
      {csvUrl && (
        <a href={csvUrl} download="companies.csv">
          Download CSV
        </a>
      )}
    </div>
  );
}

export default App;






// import React, { useState } from "react";
// import * as pdfjsLib from "pdfjs-dist/build/pdf";
// import pdfWorker from "pdfjs-dist/build/pdf.worker?url";
// import Papa from "papaparse";

// pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

// function PDF_to_CSV_Extractor() {
//   const [csvUrl, setCsvUrl] = useState(null);

//   const handleFile = async (event) => {
//     const file = event.target.files[0];
//     if (!file) return;

//     const fileReader = new FileReader();
//     fileReader.onload = async function () {
//       const typedarray = new Uint8Array(this.result);
//       const pdf = await pdfjsLib.getDocument({ data: typedarray }).promise;
//       let text = "";

//       // Extract text from all pages
//       for (let i = 1; i <= pdf.numPages; i++) {
//         const page = await pdf.getPage(i);
//         const content = await page.getTextContent();
//         text += content.items.map((s) => s.str).join(" ") + "\n";
//       }

//       console.log("Extracted PDF Text:", text);

//       // Regex for emails
//       const emailRegex = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;

//       // Split company entries based on numbering like "1." or "2 "
//       const entries = text
//         .split(/\n?\s*\d+[\.\s]\s*/g)
//         .map((e) => e.trim())
//         .filter((e) => e);

//       const records = entries.map((entry) => {
//         const lines = entry
//           .split(/\n|,/)
//           .map((l) => l.trim())
//           .filter((l) => l);

//         // Company name = first line
//         const company = lines[0] || "";

//         // Extract all emails (comma separated)
//         const emailMatches = entry.match(emailRegex);
//         const email = emailMatches ? emailMatches.join(", ") : "";

//         // Remove unwanted lines
//         const excludePatterns = /(email|website|phone|fax|ph|contact)/i;
//         const address = lines
//           .filter(
//             (l) =>
//               l !== company &&
//               !excludePatterns.test(l) &&
//               !emailRegex.test(l)
//           )
//           .join(", ");

//         return { company, address, email };
//       });

//       // Convert to CSV
//       const csv = Papa.unparse(records);
//       const blob = new Blob([csv], { type: "text/csv" });
//       setCsvUrl(URL.createObjectURL(blob));
//     };
//     fileReader.readAsArrayBuffer(file);
//   };

//   return (
//     <div className="App">
//       <h1>PDF to CSV Extractor</h1>
//       <input type="file" accept="application/pdf" onChange={handleFile} />
//       {csvUrl && (
//         <a href={csvUrl} download="companies.csv">
//           Download CSV
//         </a>
//       )}
//     </div>
//   );
// }

// export default PDF_to_CSV_Extractor;
