import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function FuelBillEntry() {
  const navigate = useNavigate();
  const storedUser = localStorage.getItem('user');
  const user = storedUser ? JSON.parse(storedUser) : null;

  const [busNo, setBusNo] = useState('');
  const [buses, setBuses] = useState([]);
  const [fuellingTime, setFuellingTime] = useState('');
  const [amount, setAmount] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBuses = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/buses');
        if (!response.ok) throw new Error('Failed to fetch buses');
        const data = await response.json();
        setBuses(data);
      } catch (err) {
        setError(err.message);
      }
    };

    fetchBuses();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('busNo', busNo);
    formData.append('fuellingTime', fuellingTime);
    formData.append('driverName', user.fullName);
    formData.append('amount', amount);
    if (receipt) {
      formData.append('receipt', receipt);
    }

    try {
      const response = await fetch('http://localhost:5000/api/fuel-bills', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to submit fuel bill');
      }

      setSuccess('Fuel bill submitted successfully');
      setBusNo('');
      setFuellingTime('');
      setAmount('');
      setReceipt(null);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="background">
      <div className="section">
        <h2>Fuel Bill Entry</h2>
        {success && <div className="success-message">{success}</div>}
        {error && <div className="error-message">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Bus Number:</label>
            <select
              value={busNo}
              onChange={(e) => setBusNo(e.target.value)}
              required
            >
              <option value="">Select a bus</option>
              {buses.map((bus) => (
                <option key={bus._id} value={bus.busNo}>
                  {bus.busNo}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Fuelling Time:</label>
            <input
              type="datetime-local"
              value={fuellingTime}
              onChange={(e) => setFuellingTime(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Amount:</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Upload Receipt:</label>
            <input
              type="file"
              onChange={(e) => setReceipt(e.target.files[0])}
              accept="image/*"
            />
          </div>
          <button type="submit" className="button">Submit Fuel Bill</button>
        </form>
        <button onClick={() => navigate('/DrvDash')} className="back-button">
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}

export default FuelBillEntry; 