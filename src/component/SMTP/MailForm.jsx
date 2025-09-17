import React, { useState } from "react";
import { parseExcel, exportExcel } from "../../utils/excelUtils";

export default function MailForm() {
    const [sender, setSender] = useState("");
    const [subject, setSubject] = useState("");
    const [message, setMessage] = useState("");
    const [emails, setEmails] = useState([]);
    const [sentList, setSentList] = useState([]);
    const [failedList, setFailedList] = useState([]);
    const [loading, setLoading] = useState(false);

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (file) {
            const list = await parseExcel(file);
            console.log("Parsed Emails:", list);
            setEmails(list);
        }
    };

    const sendMails = async () => {
        setLoading(true);
        let sent = [];
        let failed = [];

        for (let i = 0; i < emails.length; i++) {
            const email = emails[i];
            try {
                const res = await fetch("http://localhost:4000/send-mail", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        from: sender,
                        to: email, // ✅ now always present
                        subject,
                        message,
                    }),
                });
                const data = await res.json();
                if (data.success) sent.push(email);
                else failed.push(email);
            } catch {
                failed.push(email);
            }
            await new Promise((r) => setTimeout(r, 2000)); // 2 sec delay
        }

        setSentList(sent);
        setFailedList(failed);
        setLoading(false);
    };

    return (
        <div className="p-6 space-y-4 max-w-lg mx-auto rounded">
            <h1 className="text-xl font-bold">Bulk Mail Sender (SMTP)</h1>

            <input
                type="email"
                placeholder="Sender Email"
                value={sender}
                onChange={(e) => setSender(e.target.value)}
                className="border p-2 w-full"
            />

            <input
                type="text"
                placeholder="Subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="border p-2 w-full"
            />

            <textarea
                placeholder="Message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="border p-2 w-full"
            />

            <input type="file" accept=".xlsx,.xls" onChange={handleFileUpload} />

            {emails.length > 0 && (
                <p>
                    Total Emails Loaded: <b>{emails.length}</b>
                </p>
            )}

            <div className="flex justify-center">
                <button
                    onClick={sendMails}
                    disabled={loading || emails.length === 0}
                    className="bg-blue-600 text-white px-4 py-2 rounded"
                >
                    {loading ? "Sending..." : "send"}
                </button>
            </div>

            <div className="flex justify-center">
                {!loading && (sentList.length + failedList.length > 0) && (
                    <div className="space-x-4 mt-4">
                        <button
                            onClick={() => exportExcel(sentList, "sent_list.xlsx")}
                            className="bg-green text-white px-3 py-1 rounded"
                        >
                            Sent List
                        </button>
                        <button
                            onClick={() => exportExcel(failedList, "failed_list.xlsx")}
                            className="bg-red-500 text-white px-3 py-1 rounded"
                        >
                            Not Sent List
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}