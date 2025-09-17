import React, { useState, useEffect } from "react";
import { exportToExcel } from "../../utils/emailJsExcelUtiles";
import emailjs from "emailjs-com";

export default function MailProcess({ sender, subject, message, emails }) {
  const [sentList, setSentList] = useState([]);
  const [failedList, setFailedList] = useState([]);
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState(false);

  // ✅ Load EmailJS keys from .env
  const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
  const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

  useEffect(() => {
    if (index < emails.length) {
      const timer = setTimeout(() => sendMail(emails[index]), 2000);
      return () => clearTimeout(timer);
    } else if (emails.length > 0) {
      setDone(true);
    }
  }, [index]);

  const sendMail = async (receiver) => {
    try {
      await emailjs.send(
        SERVICE_ID,
        TEMPLATE_ID,
        {
          from_email: sender,
          to_email: receiver,
          subject,
          message,
        },
        PUBLIC_KEY
      );
      setSentList((prev) => [...prev, receiver]);
    } catch (error) {
      setFailedList((prev) => [...prev, receiver]);
    } finally {
      setIndex((prev) => prev + 1);
    }
  };

  return (
    <div className="p-6 max-w-lg mx-auto space-y-4 rounded ">
      <h2 className="text-xl font-bold">Mailing Process</h2>
      <p>
        Sending {index}/{emails.length} emails...
      </p>

      {done && (
        <div className="space-x-4">
          <button
            onClick={() => exportToExcel(sentList, "sent_list.xlsx")}
            className="bg-green text-white px-3 py-2 rounded"
          >
            Mail Sent List
          </button>
          <button
            onClick={() => exportToExcel(failedList, "not_sent_list.xlsx")}
            className="bg-red-600 text-white px-3 py-2 rounded"
          >
            Mail Not Sent List
          </button>
        </div>
      )}
    </div>
  );
}