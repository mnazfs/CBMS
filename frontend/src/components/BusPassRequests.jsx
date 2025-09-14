import React, { useState, useEffect } from "react";
import jsPDF from "jspdf"; // Import jsPDF
import "../index.css";

function BusPassRequests() {
  const [busPasses, setBusPasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchBusPasses = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/buspasses");
      if (!response.ok) throw new Error("Failed to fetch bus passes");
      const data = await response.json();
      setBusPasses(data);
    } catch (err) {
      console.error("Error fetching bus passes:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBusPasses();
  }, []);

  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(12);
    doc.text("Bus Pass Details", 10, 10);
    doc.text("------------------------------------------------", 10, 20);
    busPasses.forEach((pass, index) => {
      doc.text(`Name: ${pass.firstName} ${pass.lastName}`, 10, 25 + index * 20);
      doc.text(`University Reg No: ${pass.universityRegNo}`, 10, 30 + index * 20);
      doc.text(`Admission No: ${pass.admissionNo}`, 10, 35 + index * 20);
      doc.text("------------------------------------------------", 10, 40 + index * 20);
    });
    doc.save("bus_pass_requests.pdf");
  };

  return (
    <div className="background">
      <div className="content-wrapper" style={{ position: 'relative', zIndex: 1 }}>
        <div className="section">
        <h1>Bus Pass Requests</h1>
        {loading && <p>Loading bus passes...</p>}
        {error && <p className="error">{error}</p>}
        {busPasses.length === 0 ? (
          <p>No bus pass requests found.</p>
        ) : (
          <div>
            <ol>
              {busPasses.map((pass) => (
                <li key={pass._id}>
                  {pass.firstName} {pass.lastName} - {pass.universityRegNo} - {pass.admissionNo}
                </li>
              ))}
            </ol>
          </div>
        )}
        <button 
          onClick={downloadPDF}
          disabled={busPasses.length === 0}
        >
          Download Bus Passes as PDF
        </button>
        </div>
      </div>
    </div>
  );
}

export default BusPassRequests;
