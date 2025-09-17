import React, { useState } from "react";
import { readExcelFile } from "../../utils/emailJsExcelUtiles";
import MailProcess from "./MailProcess";

export default function EmailJsMailForm() {
    const [sender, setSender] = useState("");
    const [subject, setSubject] = useState("");
    const [message, setMessage] = useState("");
    const [emails, setEmails] = useState([]);
    const [start, setStart] = useState(false);
    const [fileName, setFileName] = useState("");

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (file) {
            const emailList = await readExcelFile(file);
            setEmails(emailList);
            setFileName(file.name); // ✅ store selected file name
        }
    };

    const handleCancelFile = () => {
        setEmails([]);
        setFileName("");
        document.getElementById("fileInput").value = ""; // reset input field
    };

    if (start) {
        return (
            <MailProcess
                sender={sender}
                subject={subject}
                message={message}
                emails={emails}
            />
        );
    }

    return (
        <div className="p-6 max-w-lg mx-auto space-y-4">
            <h1 className="text-2xl font-bold">Mail Sender</h1>

            {/* Sender input */}
            <input
                type="email"
                placeholder="Sender Mail"
                value={sender}
                onChange={(e) => setSender(e.target.value)}
                className="w-full p-2 border rounded"
            />

            {/* Subject input */}
            <input
                type="text"
                placeholder="Subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full p-2 border rounded"
            />

            {/* Message input */}
            <textarea
                placeholder="Message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full p-2 border rounded h-32"
            />

            {/* File upload + Cancel */}
            <div className="flex items-center space-x-2">
                <input
                    id="fileInput"
                    type="file"
                    accept=".xlsx, .xls"
                    onChange={handleFileUpload}
                    className="w-full"
                />
                {fileName && (
                    <button
                        onClick={handleCancelFile}
                        className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600"
                    >
                        Cancel
                    </button>
                )}
            </div>

            {/* Show file name + email count */}
            {fileName && (
                <p className="text-gray-600 text-sm">
                    📂 File: <span className="font-medium">{fileName}</span>
                </p>
            )}
            {emails.length > 0 && (
                <p className="text-green-600 font-medium">
                    ✅ {emails.length} emails loaded from file
                </p>
            )}

            {/* Start Mailing Button */}
            <div className="flex justify-end">
                <button
                    disabled={!emails.length}
                    onClick={() => setStart(true)}
                    className={`px-4 py-2 rounded text-white ${emails.length
                            ? "bg-blue-600 hover:bg-blue-700"
                            : "bg-gray-400 cursor-not-allowed border"
                        }`}
                >
                    Start Mailing
                </button>
            </div>
        </div>
    );
}