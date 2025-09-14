import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import QRCode from "qrcode";
import jsPDF from "jspdf";

function DailyTicketRequest() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = location.state?.user || null;
  const [date, setDate] = useState("");
  const [receipt, setReceipt] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [hasEPass, setHasEPass] = useState(false);
  const [qrCode, setQrCode] = useState('');

  useEffect(() => {
    // Fetch the latest user data to check if they have a pass
    const fetchUserData = async () => {
      try {
        const response = await fetch(`http://localhost:5000/api/staff/${user._id}`);
        if (!response.ok) throw new Error("Failed to fetch user data");
        const data = await response.json();
        setHasEPass(data.hasEPass);

        if (data.hasEPass) {
          // Generate QR code
          const qrData = JSON.stringify({
            staffId: user._id,
            busStop: user.busStop,
          });
          const qrImage = await QRCode.toDataURL(qrData);
          setQrCode(qrImage);
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };

    if (user) {
      fetchUserData();
    }
  }, [user]);

  const handleApply = async () => {
    if (!date || !receipt) {
      setErrorMsg("Please select a date and upload a receipt.");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("staffId", user._id);
      formData.append("date", date);
      formData.append("receipt", receipt);

      const response = await fetch("http://localhost:5000/api/daily-tickets", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Failed to apply for daily ticket");

      alert("Daily ticket request submitted successfully!");
      navigate("/");
    } catch (error) {
      console.error("Error applying for daily ticket:", error);
      setErrorMsg("Failed to apply for daily ticket.");
    }
  };

  const downloadQRCode = () => {
    const doc = new jsPDF();
    const img = new Image();
    img.src = qrCode;
    img.onload = () => {
      doc.addImage(img, 'PNG', 10, 10, 200, 200); // Add QR code to PDF
      doc.save('daily_ticket_qr.pdf');
    };
  };

  return (
    <div className="background">
      <div className="section">
        <h2>Daily Ticket</h2>
        {hasEPass ? (
          <div className="e-pass-container">
            <h3>Your Daily Ticket QR Code</h3>
            <div className="qr-code">
              {qrCode && <img src={qrCode} alt="Daily Ticket QR Code" />}
            </div>
            <button onClick={downloadQRCode} className="download-button">
              Download QR Code
            </button>
          </div>
        ) : (
          <div>
            <h3>UPI ID: 9876543210@ibl</h3>
            <h3>Amount: Rs.50 Per Day</h3>
            <div>
              <label>Select Date:</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div>
              <label>Upload Receipt:</label>
              <input
                type="file"
                onChange={(e) => setReceipt(e.target.files[0])}
              />
            </div>
            {errorMsg && <p className="error-text">{errorMsg}</p>}
            <button onClick={handleApply}>Submit Request</button>
          </div>
        )}
      </div>
    </div>
  );
}

export default DailyTicketRequest;
