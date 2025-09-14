import React, { useState, useEffect } from "react";
import "../index.css";

function PassValidity() {
  const [passValidity, setPassValidity] = useState("");
  const [currentValidity, setCurrentValidity] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchCurrentValidity = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/pass-validity");
      if (!response.ok) throw new Error("Failed to fetch pass validity");

      const validityData = await response.json();
      setCurrentValidity(validityData.validUpto);
    } catch (err) {
      console.error("❌ Error fetching current validity:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrentValidity();
  }, []);

  const handleSetPassValidity = async () => {
    if (!passValidity) {
      alert("Please select a validity date");
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/pass-validity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ validUpto: passValidity }),
      });

      if (!response.ok) throw new Error("Failed to set pass validity");

      alert("Pass validity updated successfully!");
      fetchCurrentValidity(); // Refresh current validity
      setPassValidity(""); // Reset input
    } catch (err) {
      console.error("❌ Error setting pass validity:", err);
      alert("Failed to set pass validity");
    }
  };

  return (
    <div className="background">
      <div className="content-wrapper" style={{ position: 'relative', zIndex: 1 }}>
        <div className="section">
            <h2>Pass Validity Management</h2>
        {loading ? (
          <p>Loading current validity...</p>
        ) : error ? (
          <p className="error-message">Error: {error}</p>
        ) : (
          <div className="validity-info">
            {currentValidity && (
              <p>Current Semester Pass Validity: {new Date(currentValidity).toLocaleDateString()}</p>
            )}
          </div>
        )}
        <div className="validity-form">
          <input
            type="date"
            value={passValidity}
            onChange={(e) => setPassValidity(e.target.value)}
            min={new Date().toISOString().split('T')[0]}
            className="input-field"
          />
          <button onClick={handleSetPassValidity}>Set Pass Validity</button>
        </div>
        </div>
      </div>
    </div>
  );
}

export default PassValidity;