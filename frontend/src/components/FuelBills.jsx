import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function FuelBills() {
  const navigate = useNavigate();
  const [bills, setBills] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBills = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/fuel-bills');
        if (!response.ok) throw new Error('Failed to fetch fuel bills');
        const data = await response.json();
        setBills(data);
      } catch (err) {
        setError(err.message);
      }
    };

    fetchBills();
  }, []);

  const downloadReceipt = async (billId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/fuel-bills/${billId}/receipt`);
      if (!response.ok) throw new Error('Failed to fetch receipt');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `receipt_${billId}.jpg`; // or use the appropriate file extension
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="background">
      <div className="section">
        <h2>Fuel Bills</h2>
        {error && <div className="error-message">{error}</div>}
        {bills.length === 0 ? (
          <div className="no-data-message">No bills found</div>
        ) : (
          <ul>
            {bills.map(bill => (
              <li key={bill._id}>
                <strong>Bus No:</strong> {bill.busNo} | <strong>Amount:</strong> ₹{bill.amount} | <strong>Date:</strong> {new Date(bill.fuellingTime).toLocaleString()}
                <button onClick={() => downloadReceipt(bill._id)}>Download Receipt</button>
              </li>
            ))}
          </ul>
        )}
        <button onClick={() => navigate('/SecDash')} className="back-button">
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}

export default FuelBills;