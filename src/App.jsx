import { useState } from "react";
import "./App.css";
import PDF_to_CSV_Extractor from "./component/PDF_to_CSV_Extractor/PDF_to_CSV_Extractor";
import EmailJsMailForm from "./component/emailJs/EmailJsMailForm";
import MailForm from "./component/SMTP/MailForm";

function App() {
  const [activeTab, setActiveTab] = useState("smtp");

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-primaryDark to-primaryLite bg-opacity-40 flex flex-col items-center justify-center z-[9999] p-6">
      {/* Buttons */}
      <div className="flex space-x-4 mb-6">
        <button
          onClick={() => setActiveTab("file")}
          className={`px-4 py-2 rounded font-semibold shadow ${
            activeTab === "file"
              ? "bg-blue-600 text-white"
              : "bg-white text-black"
          }`}
        >
          File Extract
        </button>
        <button
          onClick={() => setActiveTab("emailjs")}
          className={`px-4 py-2 rounded font-semibold shadow ${
            activeTab === "emailjs"
              ? "bg-blue-600 text-white"
              : "bg-white text-black"
          }`}
        >
          EmailJs
        </button>
        <button
          onClick={() => setActiveTab("smtp")}
          className={`px-4 py-2 rounded font-semibold shadow ${
            activeTab === "smtp"
              ? "bg-blue-600 text-white"
              : "bg-white text-black"
          }`}
        >
          SMTP
        </button>
      </div>

      {/* Active Component */}
      <div className="border p-5 flex justify-center items-center font-bold rounded-xl w-full max-w-2xl">
        {activeTab === "file" && <PDF_to_CSV_Extractor />}
        {activeTab === "emailjs" && <EmailJsMailForm />}
        {activeTab === "smtp" && <MailForm />}
      </div>
    </div>
  );
}

export default App;