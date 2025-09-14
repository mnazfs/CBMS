import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function MaintenanceLogs() {
  const navigate = useNavigate();
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/maintenance-logs');
        if (!response.ok) throw new Error('Failed to fetch maintenance logs');
        const data = await response.json();
        setLogs(data);
      } catch (err) {
        setError(err.message);
      }
    };

    fetchLogs();
  }, []);

  const downloadReceipt = async (logId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/maintenance/${logId}/receipt`);
      if (!response.ok) throw new Error('Failed to fetch receipt');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `receipt_${logId}.jpg`; // or use the appropriate file extension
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
        <h2>Maintenance Logs</h2>
        {error && <div className="error-message">{error}</div>}
        {logs.length === 0 ? (
          <div className="no-data-message">No logs found</div>
        ) : (
          <ul>
            {logs.map(log => (
              <li key={log._id}>
                <strong>Bus No:</strong> {log.busNo} | <strong>Description:</strong> {log.description} | <strong>Date:</strong> {new Date(log.date).toLocaleString()} | <strong>Status:</strong> {log.status}
                {log.status === 'completed' && (
                  <>
                    <span> | <strong>Cost:</strong> ₹{log.cost}</span>
                    <button onClick={() => downloadReceipt(log._id)}>Download Receipt</button>
                  </>
                )}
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

export default MaintenanceLogs;