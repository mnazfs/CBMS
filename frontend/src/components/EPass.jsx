import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import QRCode from "qrcode";
import jsPDF from "jspdf";
import "../index.css";

function EPass() {
  const navigate = useNavigate();
  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;
  const [qrCode, setQrCode] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [validityDate, setValidityDate] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (user && user.hasEPass) {
          // Fetch validity date
          const validityResponse = await fetch("http://localhost:5000/api/pass-validity");
          if (!validityResponse.ok) throw new Error("Failed to fetch validity");
          const validityData = await validityResponse.json();
          setValidityDate(validityData.validUpto);

          // Generate QR code
          const qrData = JSON.stringify({
            userId: user._id,
            userType: user.role, // 'student' or 'staff'
            busStop: user.busStop
          });
          const qrImage = await QRCode.toDataURL(qrData);
          setQrCode(qrImage);
        }
      } catch (err) {
        console.error("Error:", err);
        setError("Failed to load pass details");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const handleApplyClick = () => {
    setShowConfirm(true);
  };

  const handleProceed = async () => {
    setShowConfirm(false);
    try {
      const response = await fetch("http://localhost:5000/api/busPass/apply", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          universityRegNo: user.universityRegNo,
          admissionNo: user.admissionNo
        }),
      });

      if (!response.ok) throw new Error("Failed to apply for bus pass");
      const data = await response.json();
      alert(data.message);
      navigate("/");
    } catch (err) {
      console.error("Error:", err);
      setError("Failed to apply for bus pass");
    }
  };

  const handleCancel = () => {
    setShowConfirm(false);
  };

  const downloadBusPass = () => {
    const doc = new jsPDF();

    // Add QR code image
    const img = new Image();
    img.src = qrCode;
    img.onload = () => {
      doc.addImage(img, 'PNG', 10, 10, 200, 200); // Add QR code to PDF

      // Add text
      doc.setFontSize(30);
      doc.text(`Name: ${user.firstName} ${user.lastName}`, 50, 210);
      doc.text(`Bus Stop: ${user.busStop}`, 50, 223);
      doc.text(`Valid Until: ${validityDate ? new Date(validityDate).toLocaleDateString() : 'Not set'}`, 50, 236);

      // Save the PDF
      doc.save('bus_pass.pdf');
    };
  };

  if (!user) {
    return (
      <div className="background">
        <div className="no-data-message">
          No user data found. Please{" "}
          <button onClick={() => navigate("/")}>log in again</button>.
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="background">
        <div className="content-wrapper">
          <div className="e-pass-container">
            <h2>Loading E-Pass details...</h2>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="background">
        <div className="content-wrapper">
          <div className="e-pass-container">
            <h2>Error</h2>
            <p className="error">{error}</p>
            <button onClick={() => navigate(-1)}>Back to Dashboard</button>
          </div>
        </div>
      </div>
    );
  }

  if (!user.hasEPass) {
    return (
      <div className="background">
        <div className="content-wrapper">
          <div className="section">
            <h2>No Active Bus Pass</h2>
            <section className="click-section" onClick={handleApplyClick}>
              <h3>Apply for a Bus Pass</h3>
            </section>
            {showConfirm && (
              <div className="confirmation-dialog">
                <p>By applying for a bus pass, you are obliged  to pay the fee of 1000rs to the college. Do you want to continue?</p>
                <button onClick={handleProceed}>Proceed</button>
                <button onClick={handleCancel}>Cancel</button>
              </div>
            )}
            <button onClick={() => navigate(-1)} className="back-button">
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="background">
      <div className="content-wrapper">
        <div className="e-pass-container">
          <h2>E-Pass</h2>
          <div className="e-pass-box">
            <div className="qr-code">
              {qrCode && <img src={qrCode} alt="Bus Pass QR Code" />}
            </div>
            <div className="detail">
              <label>Name:</label>
              <span>{user.firstName} {user.lastName}</span>
            </div>
            <div className="detail">
              <label>Valid Until:</label>
              <span>{validityDate ? new Date(validityDate).toLocaleDateString() : 'Not set'}</span>
            </div>
            <div className="pass-status valid">
              Active Bus Pass
            </div>
            <button onClick={downloadBusPass} className="download-button">
              Download Bus Pass
            </button>
          </div>
          <button onClick={() => navigate(-1)}>Back to Dashboard</button>
        </div>
      </div>

      {showConfirm && (
        <div className="confirmation-dialog">
          <p>Do you want to continue?</p>
          <button onClick={handleProceed}>Proceed</button>
          <button onClick={handleCancel}>Cancel</button>
        </div>
      )}
    </div>
  );
}

export default EPass;